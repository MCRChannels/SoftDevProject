import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
} from 'class-validator';
import { CaseType } from '../entities/accident-stat.entity';

export class CalculateAccidentStatsDto {
  @ApiProperty({
    description: 'Name of the festival (e.g. songkran, new_year, loy_krathong)',
    example: 'songkran',
  })
  @IsString()
  @IsNotEmpty({ message: 'ระบุชื่อเทศกาลเป็นข้อมูลที่จำเป็น' })
  festival: string;

  @ApiProperty({
    description: 'Year of statistics (e.g. 2019 or 2562)',
    example: 2019,
  })
  @Type(() => Number)
  @IsInt({ message: 'ปีต้องเป็นตัวเลขจำนวนเต็ม' })
  @Min(2000, { message: 'ปีต้องไม่ต่ำกว่า 2000 (หรือ ค.ศ./พ.ศ. ที่ถูกต้อง)' })
  @Max(2600, { message: 'ปีต้องไม่เกิน 2600' })
  @IsNotEmpty({ message: 'ระบุปีที่ต้องการตรวจสอบเป็นข้อมูลที่จำเป็น' })
  year: number;

  @ApiProperty({
    description: 'Start date of checking period (Format: YYYY-MM-DD)',
    example: '2019-04-11',
    required: false,
  })
  @IsOptional()
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'startDate ต้องอยู่ในรูปแบบ YYYY-MM-DD',
  })
  startDate?: string;

  @ApiProperty({
    description: 'End date of checking period (Format: YYYY-MM-DD)',
    example: '2019-04-17',
    required: false,
  })
  @IsOptional()
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'endDate ต้องอยู่ในรูปแบบ YYYY-MM-DD',
  })
  endDate?: string;

  @ApiProperty({
    description: 'Type of case to inspect (accident, injury, fatality, all)',
    enum: CaseType,
    example: CaseType.ALL,
  })
  @IsEnum(CaseType, {
    message: 'ประเภทเคสต้องเป็น accident, injury, fatality หรือ all เท่านั้น',
  })
  @IsNotEmpty({ message: 'ระบุประเภทเคสที่ต้องการตรวจสอบเป็นข้อมูลที่จำเป็น' })
  caseType: CaseType;
}
