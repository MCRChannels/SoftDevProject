import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AccidentsService } from './accidents.service';
import { AccidentStatsResponseDto } from './dto/accident-stats-response.dto';
import { CalculateAccidentStatsDto } from './dto/calculate-accident-stats.dto';
import { DetectBlackSpotDto } from './dto/detect-black-spot.dto';
import { BlackSpotAnalysisResponseDto } from './dto/black-spot-response.dto';

@ApiTags('Accident Statistics')
@Controller('accidents')
export class AccidentsController {
  constructor(private readonly accidentsService: AccidentsService) {}

  @Post('calculate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'คำนวณและดูสถิติการเกิดอุบัติเหตุ/บาดเจ็บ/เสียชีวิต ในช่วงเทศกาล',
    description:
      'รับข้อมูล เทศกาล, ปี, ช่วงวันที่ (ถ้ามี), และประเภทเคส เพื่อคำนวณยอดสรุปสถิติจาก Dataset ตามขั้นตอนใน Activity Diagram',
  })
  @ApiResponse({
    status: 200,
    description: 'คำนวณและสรุปผลสถิติสำเร็จ',
    type: AccidentStatsResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'กรอก Input ไม่ถูกต้อง (Validation Error)',
  })
  calculateStats(
    @Body() dto: CalculateAccidentStatsDto,
  ): AccidentStatsResponseDto {
    return this.accidentsService.calculateStats(dto);
  }

  @Get('festivals')
  @ApiOperation({
    summary: 'ดึงรายชื่อเทศกาลที่มีในระบบ',
    description: 'ส่งคืนรายชื่อเทศกาลที่รองรับการค้นหาสถิติ',
  })
  getAvailableFestivals() {
    return this.accidentsService.getAvailableFestivals();
  }

  @ApiTags('Black Spot Detection')
  @Post('black-spots/analyze')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'วิเคราะห์และจัดอันดับจุดเสี่ยง (Black Spot Detection)',
    description:
      'ระบบวิเคราะห์จุดเสี่ยง: รับช่วงเวลา (วัน, เดือน, ปี หรือ กำหนดเอง), ตัวกรองเพิ่มเติม (จังหวัด, อำเภอ, ประเภทรถ, สาเหตุ) ตรวจสอบความถูกต้อง ดึงข้อมูล รวบรวมและจัดกลุ่มตามพิกัด/ถนน คำนวณจำนวนอุบัติเหตุ เปรียบเทียบ threshold (เป็น black spot หรือ พื้นที่ปกติ) และจัดเรียงผลลัพธ์ตามจำนวนอุบัติเหตุ',
  })
  @ApiResponse({
    status: 200,
    description: 'วิเคราะห์และจัดอันดับจุดเสี่ยงสำเร็จ',
    type: BlackSpotAnalysisResponseDto,
  })
  @ApiResponse({
    status: 400,
    description:
      'ข้อมูลไม่ถูกต้อง กรุณาตรวจสอบช่วงเวลาและเงื่อนไขการค้นหา (Validation Error)',
  })
  analyzeBlackSpots(
    @Body() dto: DetectBlackSpotDto,
  ): BlackSpotAnalysisResponseDto {
    return this.accidentsService.analyzeBlackSpots(dto);
  }
}
