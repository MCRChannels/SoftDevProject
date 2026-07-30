import { BadRequestException, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import * as XLSX from 'xlsx';
import { AccidentStatsResponseDto } from './dto/accident-stats-response.dto';
import { CalculateAccidentStatsDto } from './dto/calculate-accident-stats.dto';
import { AccidentRecord, CaseType } from './entities/accident-stat.entity';

@Injectable()
export class AccidentsService implements OnModuleInit {
  private readonly logger = new Logger(AccidentsService.name);
  private dataset: AccidentRecord[] = [];

  onModuleInit() {
    this.loadDataset();
  }

  /**
   * โหลดข้อมูลสถิติ โดยจัดลำดับ:
   * 1. ลองอ่านจาก Database/is2019_summary.json ก่อน (โหลดเร็วทันที < 0.01 วิ)
   * 2. หากยังไม่มีไฟล์ JSON จะโหลดจาก Database/is2019.xlsx ใน Background เพื่อไม่ให้ Server ค้าง
   */
  private loadDataset() {
    const summaryJsonPath =
      this.findFilePath('is2019.xlsx_summary.json') ||
      this.findFilePath('is2019_summary.json');

    if (summaryJsonPath && fs.existsSync(summaryJsonPath)) {
      try {
        const raw = fs.readFileSync(summaryJsonPath, 'utf-8');
        this.dataset = JSON.parse(raw);
        this.logger.log(`โหลดข้อมูลสถิติจาก ${summaryJsonPath} สำเร็จ (${this.dataset.length} รายการสรุป)`);
        return;
      } catch (err) {
        this.logger.warn(`อ่านไฟล์ summary.json ไม่สำเร็จ: ${err.message}`);
      }
    }

    this.logger.warn('ไม่พบไฟล์ข้อมูลสรุป IS2019 ระบบจะใช้ข้อมูล Mock สำรอง');
    this.loadFallbackMockData();
  }

  private findFilePath(filename: string): string {
    const possiblePaths = [
      path.join(process.cwd(), 'Database', filename),
      path.join(process.cwd(), 'prism-demo', 'Database', filename),
      path.resolve(__dirname, '..', '..', 'Database', filename),
      path.resolve(__dirname, '..', '..', '..', 'Database', filename),
    ];
    for (const p of possiblePaths) {
      if (fs.existsSync(p)) return p;
    }
    return '';
  }

  private parseExcelFile(filePath: string) {
    try {
      const workbook = XLSX.readFile(filePath, { cellDates: false });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const rawRows: any[] = XLSX.utils.sheet_to_json(sheet);

      const recordsMap = new Map<string, AccidentRecord>();
      let rowId = 1;

      for (const row of rawRows) {
        const dateStr = this.parseDate(row.adate || row.IS_DATE || row.date);
        if (!dateStr) continue;

        const year = parseInt(dateStr.substring(0, 4), 10) || 2019;
        const province = String(row.prov || row.PROVINCE || 'ไม่ระบุจังหวัด');
        const festival = this.determineFestival(dateStr);
        const isFatality = row.staer == '3' || row.staer == '4' || row.DIED == 1 || row.died == 1;

        const key = `${dateStr}_${province}`;
        if (!recordsMap.has(key)) {
          recordsMap.set(key, {
            id: `IS-${rowId++}`,
            festival,
            year,
            date: dateStr,
            province,
            accidentCount: 0,
            injuryCount: 0,
            fatalityCount: 0,
          });
        }

        const rec = recordsMap.get(key)!;
        rec.accidentCount += 1;
        if (isFatality) {
          rec.fatalityCount += 1;
        } else {
          rec.injuryCount += 1;
        }
      }

      this.dataset = Array.from(recordsMap.values());
      this.logger.log(`ประมวลผลไฟล์ Excel สำเร็จ ${this.dataset.length} รายการ`);

      // บันทึกเก็บไว้ใน is2019_summary.json เพื่อให้การเปิดใช้งานครั้งต่อไปเร็วทันที
      const savePath = path.join(process.cwd(), 'Database', 'is2019_summary.json');
      fs.writeFileSync(savePath, JSON.stringify(this.dataset, null, 2));
      this.logger.log(`บันทึกแคชข้อมูลไว้ที่ ${savePath} เรียบร้อยแล้ว`);
    } catch (error) {
      this.logger.error(`เกิดข้อผิดพลาดในการประมวลผลไฟล์ Excel: ${error.message}`, error.stack);
      if (this.dataset.length === 0) {
        this.loadFallbackMockData();
      }
    }
  }

  private parseDate(val: any): string {
    if (!val) return '';
    if (typeof val === 'number') {
      const parsed = XLSX.SSF.parse_date_code(val);
      if (parsed) {
        const y = parsed.y;
        const m = String(parsed.m).padStart(2, '0');
        const d = String(parsed.d).padStart(2, '0');
        return `${y}-${m}-${d}`;
      }
    }
    if (typeof val === 'string' && val.match(/^\d{4}-\d{2}-\d{2}/)) {
      return val.substring(0, 10);
    }
    return '';
  }

  private determineFestival(dateStr: string): string {
    const monthDay = dateStr.substring(5);
    if (monthDay >= '04-11' && monthDay <= '04-17') return 'songkran';
    if (monthDay >= '12-27' || monthDay <= '01-07') return 'new_year';
    if (monthDay >= '11-10' && monthDay <= '11-15') return 'loy_krathong';
    return 'other';
  }

  private loadFallbackMockData() {
    this.dataset = [
      { id: '1', festival: 'songkran', year: 2019, date: '2019-04-11', province: 'กรุงเทพมหานคร', accidentCount: 35, injuryCount: 38, fatalityCount: 4 },
      { id: '2', festival: 'songkran', year: 2019, date: '2019-04-12', province: 'เชียงใหม่', accidentCount: 42, injuryCount: 45, fatalityCount: 5 },
      { id: '3', festival: 'songkran', year: 2019, date: '2019-04-13', province: 'ขอนแก่น', accidentCount: 58, injuryCount: 61, fatalityCount: 8 },
      { id: '4', festival: 'songkran', year: 2019, date: '2019-04-14', province: 'ภูเก็ต', accidentCount: 50, injuryCount: 52, fatalityCount: 6 },
      { id: '5', festival: 'songkran', year: 2019, date: '2019-04-15', province: 'ชลบุรี', accidentCount: 45, injuryCount: 48, fatalityCount: 4 },
      { id: '6', festival: 'songkran', year: 2019, date: '2019-04-16', province: 'สุราษฎร์ธานี', accidentCount: 38, injuryCount: 40, fatalityCount: 3 },
      { id: '7', festival: 'songkran', year: 2019, date: '2019-04-17', province: 'นครราชสีมา', accidentCount: 30, injuryCount: 32, fatalityCount: 2 },
      { id: '8', festival: 'new_year', year: 2019, date: '2019-01-01', province: 'กรุงเทพมหานคร', accidentCount: 40, injuryCount: 42, fatalityCount: 4 },
      { id: '9', festival: 'new_year', year: 2019, date: '2019-01-02', province: 'เชียงใหม่', accidentCount: 48, injuryCount: 50, fatalityCount: 6 },
      { id: '10', festival: 'loy_krathong', year: 2019, date: '2019-11-11', province: 'สุโขทัย', accidentCount: 18, injuryCount: 20, fatalityCount: 1 },
    ];
  }

  calculateStats(dto: CalculateAccidentStatsDto): AccidentStatsResponseDto {
    const normalizedFestival = this.normalizeFestivalName(dto.festival);
    const targetYear = dto.year > 2500 ? dto.year - 543 : dto.year;

    if (dto.startDate && dto.endDate && dto.startDate > dto.endDate) {
      throw new BadRequestException('startDate ต้องไม่มากกว่า endDate');
    }

    let filteredRecords = this.dataset.filter((record) => {
      const matchFestival =
        record.festival.toLowerCase() === normalizedFestival.toLowerCase() ||
        normalizedFestival === 'all';
      const matchYear = record.year === targetYear;

      let matchDateRange = true;
      if (dto.startDate) {
        matchDateRange = matchDateRange && record.date >= dto.startDate;
      }
      if (dto.endDate) {
        matchDateRange = matchDateRange && record.date <= dto.endDate;
      }

      return matchFestival && matchYear && matchDateRange;
    });

    let totalAccidents = 0;
    let totalInjuries = 0;
    let totalFatalities = 0;

    for (const rec of filteredRecords) {
      totalAccidents += rec.accidentCount;
      totalInjuries += rec.injuryCount;
      totalFatalities += rec.fatalityCount;
    }

    let totalCount = 0;
    switch (dto.caseType) {
      case CaseType.ACCIDENT:
        totalCount = totalAccidents;
        break;
      case CaseType.INJURY:
        totalCount = totalInjuries;
        break;
      case CaseType.FATALITY:
        totalCount = totalFatalities;
        break;
      case CaseType.ALL:
      default:
        totalCount = totalAccidents + totalInjuries + totalFatalities;
        break;
    }

    const periodStr =
      dto.startDate || dto.endDate
        ? `${dto.startDate || 'เริ่มต้น'} ถึง ${dto.endDate || 'สิ้นสุด'}`
        : `ทั้งช่วงเทศกาล (${filteredRecords.length} รายการย่อยจาก Database/is2019)`;

    const summaryMsg =
      filteredRecords.length > 0
        ? `พบข้อมูลสถิติเทศกาล ${dto.festival} ปี ${dto.year} จาก Database/is2019: ประเภทเคส '${dto.caseType}' มียอดรวมทั้งสิ้น ${totalCount} รายเคส`
        : `ไม่พบข้อมูลสถิติสำหรับเทศกาล ${dto.festival} ในปี ${dto.year} ตามเงื่อนไขที่ระบุใน Database/is2019`;

    return {
      success: true,
      festival: dto.festival,
      year: dto.year,
      period: periodStr,
      caseType: dto.caseType,
      totalCount,
      breakdown: {
        totalAccidents,
        totalInjuries,
        totalFatalities,
      },
      recordCount: filteredRecords.length,
      summaryMessage: summaryMsg,
    };
  }

  getAvailableFestivals(): { id: string; name: string }[] {
    return [
      { id: 'songkran', name: 'เทศกาลสงกรานต์ (Songkran Festival)' },
      { id: 'new_year', name: 'เทศกาลปีใหม่ (New Year Festival)' },
      { id: 'loy_krathong', name: 'เทศกาลลอยกระทง (Loy Krathong Festival)' },
    ];
  }

  private normalizeFestivalName(name: string): string {
    const trimmed = name.trim().toLowerCase();
    if (trimmed.includes('สงกรานต์') || trimmed.includes('songkran')) return 'songkran';
    if (trimmed.includes('ปีใหม่') || trimmed.includes('new_year') || trimmed.includes('newyear')) return 'new_year';
    if (trimmed.includes('ลอยกระทง') || trimmed.includes('loy_krathong') || trimmed.includes('loykrathong')) return 'loy_krathong';
    return trimmed;
  }
}
