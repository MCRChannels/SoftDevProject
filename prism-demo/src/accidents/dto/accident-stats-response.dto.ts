import { ApiProperty } from '@nestjs/swagger';
import { CaseType } from '../entities/accident-stat.entity';

export class BreakdownDto {
  @ApiProperty({ example: 150, description: 'Total accidents' })
  totalAccidents: number;

  @ApiProperty({ example: 165, description: 'Total injuries' })
  totalInjuries: number;

  @ApiProperty({ example: 18, description: 'Total fatalities' })
  totalFatalities: number;
}

export class AccidentStatsResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 'Songkran', description: 'Selected festival' })
  festival: string;

  @ApiProperty({ example: 2025, description: 'Selected year' })
  year: number;

  @ApiProperty({
    example: '2025-04-11 ~ 2025-04-17',
    description: 'Date period',
  })
  period: string;

  @ApiProperty({ enum: CaseType, example: CaseType.ALL })
  caseType: CaseType;

  @ApiProperty({
    example: 333,
    description:
      'Total count of requested case type (or total of all cases if all)',
  })
  totalCount: number;

  @ApiProperty({ type: BreakdownDto })
  breakdown: BreakdownDto;

  @ApiProperty({ example: 7, description: 'Number of records/days analyzed' })
  recordCount: number;

  @ApiProperty({
    example:
      'สถิติการเกิดอุบัติเหตุเทศกาล Songkran ปี 2025: รวมทั้งหมด 333 รายเคส',
  })
  summaryMessage: string;
}
