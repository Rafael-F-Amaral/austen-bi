import { MAX_DECIMAL_HOURS } from '../constants/production';

/**
 * Formats decimal hours as "2h 15m", "3h", or "45 min" (used in DesempenhoOperadora).
 */
export function formatHumanTime(hours: number): string {
  if (!hours || hours <= 0 || isNaN(hours) || !isFinite(hours)) return '0 min';
  const totalMinutes = Math.round(hours * 60);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h > 0 && m > 0) return `${h}h ${m}m`;
  if (h > 0) return `${h}h`;
  return `${m} min`;
}

/**
 * Formats total accumulated decimal hours as "HHh MMm" without cap (used in KPI cards).
 */
export function formatKpiTime(decimalHours: number): string {
  if (isNaN(decimalHours) || !isFinite(decimalHours) || decimalHours <= 0) return '0h 00m';
  const totalMinutes = Math.round(decimalHours * 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${minutes.toString().padStart(2, '0')}m`;
}

/**
 * Formats decimal hours as "HHh MMm" capped at MAX_DECIMAL_HOURS (8.47h) for shift table rows.
 */
export function formatCappedTime(decimalHours: number, maxHours = MAX_DECIMAL_HOURS): string {
  if (isNaN(decimalHours) || !isFinite(decimalHours) || decimalHours <= 0) return '0h 00m';
  const clamped = Math.min(decimalHours, maxHours);
  const totalMinutes = Math.round(clamped * 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${minutes.toString().padStart(2, '0')}m`;
}
