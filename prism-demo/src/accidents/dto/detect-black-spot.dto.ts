import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Min,
} from 'class-validator';

export enum PeriodType {
  DAY = 'day',
  MONTH = 'month',
  YEAR = 'year',
  CUSTOM = 'custom',
}

export class DetectBlackSpotDto {
  @ApiProperty({
    description:
      'เลือกช่วงเวลา (day: วัน, month: เดือน, year: ปี, custom: กำหนดเอง)',
    enum: PeriodType,
    example: PeriodType.CUSTOM,
  })
  @IsEnum(PeriodType, {
    message: 'periodType ต้องเป็น day, month, year หรือ custom เท่านั้น',
  })
  @IsNotEmpty({ message: 'ระบุช่วงเวลาเป็นข้อมูลที่จำเป็น' })
  periodType: PeriodType;

  @ApiProperty({
    description: 'วันที่เริ่มต้นของช่วงเวลา (รูปแบบ: YYYY-MM-DD)',
    example: '2019-01-01',
  })
  @IsString()
  @IsNotEmpty({ message: 'ระบุวันที่เริ่มต้นเป็นข้อมูลที่จำเป็น' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'startDate ต้องอยู่ในรูปแบบ YYYY-MM-DD',
  })
  startDate: string;

  @ApiProperty({
    description: 'วันที่สิ้นสุดของช่วงเวลา (รูปแบบ: YYYY-MM-DD)',
    example: '2019-12-31',
  })
  @IsString()
  @IsNotEmpty({ message: 'ระบุวันที่สิ้นสุดเป็นข้อมูลที่จำเป็น' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'endDate ต้องอยู่ในรูปแบบ YYYY-MM-DD',
  })
  endDate: string;

  @ApiProperty({
    description: 'ตัวกรองเพิ่มเติม: จังหวัด',
    example: 'กรุงเทพมหานคร',
    required: false,
  })
  @IsOptional()
  @IsString()
  province?: string;

  @ApiProperty({
    description: 'ตัวกรองเพิ่มเติม: อำเภอ',
    example: 'ห้วยขวาง',
    required: false,
  })
  @IsOptional()
  @IsString()
  district?: string;

  @ApiProperty({
    description:
      'ตัวกรองเพิ่มเติม: ประเภทรถ (เช่น รถจักรยานยนต์, รถยนต์นั่งส่วนบุคคล)',
    example: 'รถจักรยานยนต์',
    required: false,
  })
  @IsOptional()
  @IsString()
  vehicleType?: string;

  @ApiProperty({
    description:
      'ตัวกรองเพิ่มเติม: สาเหตุการเกิดอุบัติเหตุ (เช่น ขับรถเร็วเกินกำหนด, เมาสุรา)',
    example: 'ขับรถเร็วเกินกำหนด',
    required: false,
  })
  @IsOptional()
  @IsString()
  cause?: string;

  @ApiProperty({
    description:
      'ค่า threshold สำหรับเปรียบเทียบเพื่อจัดเป็นจุดเสี่ยง (Black Spot)',
    example: 5,
    default: 5,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'threshold ต้องเป็นตัวเลขจำนวนเต็ม' })
  @Min(1, { message: 'threshold ต้องมีค่าอย่างน้อย 1' })
  threshold?: number = 5;
}
