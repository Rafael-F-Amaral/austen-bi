import { describe, expect, it } from 'vitest';
import { formatDateWithMonthName, formatFullDateWithMonthName } from '../utils/dateFormatters';
import { formatCappedTime, formatHumanTime, formatKpiTime } from '../utils/timeFormatters';

describe('dateFormatters & timeFormatters', () => {
  it('formats ISO dates with Portuguese month abbreviations', () => {
    expect(formatDateWithMonthName('2026-01-05')).toBe('05/Jan');
    expect(formatFullDateWithMonthName('2026-04-15')).toBe('15/Abr/2026');
    expect(formatDateWithMonthName('')).toBe('');
    expect(formatFullDateWithMonthName('invalid')).toBe('invalid');
  });

  it('preserves formatHumanTime behavior (DesempenhoOperadora)', () => {
    expect(formatHumanTime(0)).toBe('0 min');
    expect(formatHumanTime(-1)).toBe('0 min');
    expect(formatHumanTime(0.5)).toBe('30 min');
    expect(formatHumanTime(2)).toBe('2h');
    expect(formatHumanTime(2.25)).toBe('2h 15m');
  });

  it('preserves formatKpiTime without cap (ProducaoDiversos KPI)', () => {
    expect(formatKpiTime(0)).toBe('0h 00m');
    expect(formatKpiTime(Number.NaN)).toBe('0h 00m');
    expect(formatKpiTime(12.5)).toBe('12h 30m');
    expect(formatKpiTime(10.0833)).toBe('10h 05m');
  });

  it('preserves formatCappedTime capped strictly at 8.47h (8h 28m)', () => {
    expect(formatCappedTime(0)).toBe('0h 00m');
    expect(formatCappedTime(4.5)).toBe('4h 30m');
    expect(formatCappedTime(8.47)).toBe('8h 28m');
    expect(formatCappedTime(14.2)).toBe('8h 28m');
  });
});
