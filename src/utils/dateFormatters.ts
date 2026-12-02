import { MONTHS_PT } from '../constants/production';

export function formatDateWithMonthName(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const day = parts[2];
    const monthIdx = parseInt(parts[1], 10) - 1;
    const monthName = MONTHS_PT[monthIdx] || parts[1];
    return `${day}/${monthName}`;
  }
  return dateStr;
}

export function formatFullDateWithMonthName(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const day = parts[2];
    const monthIdx = parseInt(parts[1], 10) - 1;
    const monthName = MONTHS_PT[monthIdx] || parts[1];
    const year = parts[0];
    return `${day}/${monthName}/${year}`;
  }
  return dateStr;
}
