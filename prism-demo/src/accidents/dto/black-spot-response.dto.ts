import { ApiProperty } from '@nestjs/swagger';

export class BlackSpotAdditionalDetailsDto {
  @ApiProperty({
    example: ['ขับรถเร็วเกินกำหนด', 'เมาสุรา'],
    description: 'สาเหตุหลักการเกิดอุบัติเหตุ',
  })
  primaryCauses: string[];

  @ApiProperty({
    example: ['รถจักรยานยนต์', 'รถยนต์นั่งส่วนบุคคล'],
    description: 'ประเภทยานพาหนะที่เกี่ยวข้อง',
  })
  vehicleTypes: string[];

  @ApiProperty({ example: 12, description: 'จำนวนผู้ได้รับบาดเจ็บ' })
  injuryCount: number;

  @ApiProperty({ example: 2, description: 'จำนวนผู้เสียชีวิต' })
  fatalityCount: number;
}

export class BlackSpotItemDto {
  @ApiProperty({
    example: 'SPOT-001',
    description: 'รหัสอ้างอิงจุดเกิดอุบัติเหตุ',
  })
  locationId: string;

  @ApiProperty({
    example: 'ถนนพหลโยธิน กม. 32',
    description: 'ชื่อถนน / จุดเกิดเหตุ',
  })
  roadName: string;

  @ApiProperty({ example: 'กรุงเทพมหานคร', description: 'จังหวัด' })
  province: string;

  @ApiProperty({ example: 'จตุจักร', description: 'อำเภอ/เขต' })
  district: string;

  @ApiProperty({ example: 13.8124, description: 'พิกัดละติจูด' })
  latitude: number;

  @ApiProperty({ example: 100.5612, description: 'พิกัดลองจิจูด' })
  longitude: number;

  @ApiProperty({ example: 15, description: 'จำนวนอุบัติเหตุที่เกิดขึ้น' })
  accidentCount: number;

  @ApiProperty({ example: 5, description: 'ค่า threshold ที่ใช้เปรียบเทียบ' })
  threshold: number;

  @ApiProperty({
    example: true,
    description:
      'สถานะว่าเป็นจุดเสี่ยง (Black Spot) หรือไม่ (เกิน threshold ?)',
  })
  isBlackSpot: boolean;

  @ApiProperty({
    type: BlackSpotAdditionalDetailsDto,
    description: 'รายละเอียดเพิ่มเติม',
  })
  additionalDetails: BlackSpotAdditionalDetailsDto;
}

export class BlackSpotAnalysisSummaryDto {
  @ApiProperty({
    example: 10,
    description: 'จำนวนจุด/พื้นที่ทั้งหมดที่วิเคราะห์',
  })
  totalSpotsAnalyzed: number;

  @ApiProperty({
    example: 4,
    description: 'จำนวนจุดที่เป็นจุดเสี่ยง (Black Spot)',
  })
  blackSpotCount: number;

  @ApiProperty({ example: 6, description: 'จำนวนจุดที่เป็นพื้นที่ปกติ' })
  normalSpotCount: number;

  @ApiProperty({ example: 48, description: 'จำนวนอุบัติเหตุรวมทั้งหมด' })
  totalAccidents: number;
}

export class BlackSpotAnalysisPeriodDto {
  @ApiProperty({ example: 'custom', description: 'ประเภทช่วงเวลา' })
  periodType: string;

  @ApiProperty({ example: '2019-01-01', description: 'วันที่เริ่มต้น' })
  startDate: string;

  @ApiProperty({ example: '2019-12-31', description: 'วันที่สิ้นสุด' })
  endDate: string;
}

export class BlackSpotAppliedFiltersDto {
  @ApiProperty({
    example: 'กรุงเทพมหานคร',
    required: false,
    description: 'จังหวัดที่กรอง',
  })
  province?: string;

  @ApiProperty({
    example: 'จตุจักร',
    required: false,
    description: 'อำเภอที่กรอง',
  })
  district?: string;

  @ApiProperty({
    example: 'รถจักรยานยนต์',
    required: false,
    description: 'ประเภทรถที่กรอง',
  })
  vehicleType?: string;

  @ApiProperty({
    example: 'ขับรถเร็วเกินกำหนด',
    required: false,
    description: 'สาเหตุที่กรอง',
  })
  cause?: string;

  @ApiProperty({ example: 5, description: 'ค่า threshold ที่ใช้เปรียบเทียบ' })
  threshold: number;
}

export class BlackSpotAnalysisResponseDto {
  @ApiProperty({ example: true, description: 'สถานะการประมวลผล' })
  success: boolean;

  @ApiProperty({
    example: 'วิเคราะห์จุดเสี่ยงสำเร็จ พบ 4 จุดเสี่ยงจากทั้งหมด 10 พื้นที่',
    description: 'ข้อความสรุปผลการวิเคราะห์',
  })
  message: string;

  @ApiProperty({
    type: BlackSpotAnalysisPeriodDto,
    description: 'ช่วงเวลาที่ใช้วิเคราะห์',
  })
  period: BlackSpotAnalysisPeriodDto;

  @ApiProperty({
    type: BlackSpotAppliedFiltersDto,
    description: 'เงื่อนไข filter ที่ใช้',
  })
  appliedFilters: BlackSpotAppliedFiltersDto;

  @ApiProperty({
    type: BlackSpotAnalysisSummaryDto,
    description: 'สรุปภาพรวมจุดเสี่ยง',
  })
  summary: BlackSpotAnalysisSummaryDto;

  @ApiProperty({
    type: [BlackSpotItemDto],
    description: 'รายการจุดเกิดเหตุ จัดเรียงตามจำนวนอุบัติเหตุจากมากไปน้อย',
  })
  data: BlackSpotItemDto[];
}
