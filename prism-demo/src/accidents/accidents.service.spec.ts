import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AccidentsService } from './accidents.service';
import { CaseType } from './entities/accident-stat.entity';

describe('AccidentsService', () => {
  let service: AccidentsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AccidentsService],
    }).compile();

    service = module.get<AccidentsService>(AccidentsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should calculate stats for Songkran 2025 correctly', () => {
    const result = service.calculateStats({
      festival: 'songkran',
      year: 2025,
      caseType: CaseType.ALL,
    });

    expect(result.success).toBe(true);
    expect(result.festival).toBe('songkran');
    expect(result.year).toBe(2025);
    expect(result.recordCount).toBe(7);
    expect(result.breakdown.totalAccidents).toBe(305);
    expect(result.breakdown.totalInjuries).toBe(324);
    expect(result.breakdown.totalFatalities).toBe(29);
    expect(result.totalCount).toBe(305 + 324 + 29);
  });

  it('should filter by specific case type (e.g. fatality)', () => {
    const result = service.calculateStats({
      festival: 'songkran',
      year: 2025,
      caseType: CaseType.FATALITY,
    });

    expect(result.caseType).toBe(CaseType.FATALITY);
    expect(result.totalCount).toBe(29);
  });

  it('should throw BadRequestException if startDate > endDate', () => {
    expect(() =>
      service.calculateStats({
        festival: 'songkran',
        year: 2025,
        startDate: '2025-04-15',
        endDate: '2025-04-11',
        caseType: CaseType.ALL,
      }),
    ).toThrow(BadRequestException);
  });
});
