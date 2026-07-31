import { ApiProperty } from '@nestjs/swagger';

export enum CaseType {
  ACCIDENT = 'accident',
  INJURY = 'injury',
  FATALITY = 'fatality',
  ALL = 'all',
}

export enum FestivalType {
  SONGKRAN = 'songkran',
  NEW_YEAR = 'new_year',
  LOY_KRATHONG = 'loy_krathong',
  OTHER = 'other',
}

export class AccidentRecord {
  @ApiProperty({
    example: 'REC-001',
    description: 'Unique identifier for record',
  })
  id: string;

  @ApiProperty({ enum: FestivalType, example: FestivalType.SONGKRAN })
  festival: string;

  @ApiProperty({ example: 2025, description: 'Year of the record' })
  year: number;

  @ApiProperty({
    example: '2025-04-13',
    description: 'Date of incident (YYYY-MM-DD)',
  })
  date: string;

  @ApiProperty({ example: 'Bangkok', description: 'Province or location' })
  province: string;

  @ApiProperty({ example: 12, description: 'Number of accidents on this day' })
  accidentCount: number;

  @ApiProperty({ example: 14, description: 'Number of injuries on this day' })
  injuryCount: number;

  @ApiProperty({ example: 2, description: 'Number of fatalities on this day' })
  fatalityCount: number;
}
