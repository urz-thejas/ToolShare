import { format, formatDistanceToNow, parseISO, differenceInDays, isValid } from 'date-fns';

/**
 * Format a date for display
 * @param {string|Date} date
 * @returns {string} e.g. "21 Aug 2026"
 */
export const formatDate = (date) => {
  if (!date) return '';
  const d = typeof date === 'string' ? parseISO(date) : date;
  if (!isValid(d)) return '';
  return format(d, 'd MMM yyyy');
};

/**
 * Format a date range
 * @param {string|Date} start
 * @param {string|Date} end
 * @returns {string} e.g. "21 Aug – 25 Aug 2026"
 */
export const formatDateRange = (start, end) => {
  if (!start || !end) return '';
  const s = typeof start === 'string' ? parseISO(start) : start;
  const e = typeof end === 'string' ? parseISO(end) : end;
  if (!isValid(s) || !isValid(e)) return '';
  if (s.getFullYear() === e.getFullYear()) {
    return `${format(s, 'd MMM')} – ${format(e, 'd MMM yyyy')}`;
  }
  return `${format(s, 'd MMM yyyy')} – ${format(e, 'd MMM yyyy')}`;
};

/**
 * Format relative time
 * @param {string|Date} date
 * @returns {string} e.g. "3 hours ago"
 */
export const formatRelativeTime = (date) => {
  if (!date) return '';
  const d = typeof date === 'string' ? parseISO(date) : date;
  if (!isValid(d)) return '';
  return formatDistanceToNow(d, { addSuffix: true });
};

/**
 * Get number of days between two dates
 * @param {string|Date} start
 * @param {string|Date} end
 * @returns {number}
 */
export const getDaysBetween = (start, end) => {
  if (!start || !end) return 0;
  const s = typeof start === 'string' ? parseISO(start) : start;
  const e = typeof end === 'string' ? parseISO(end) : end;
  return Math.max(1, differenceInDays(e, s));
};

/**
 * Format to ISO date string for input[type=date]
 * @param {Date} date
 * @returns {string} e.g. "2026-08-21"
 */
export const toInputDate = (date) => {
  if (!date || !isValid(date)) return '';
  return format(date, 'yyyy-MM-dd');
};

/**
 * Get today's date as ISO string
 */
export const today = () => toInputDate(new Date());
