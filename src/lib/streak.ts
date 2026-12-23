import { formatInTimeZone } from 'date-fns-tz';
import { differenceInCalendarDays, parseISO } from 'date-fns';

export function getEffectiveStreak(
  currentStreak: number,
  lastActiveDate: string | null,
  timezone = 'Asia/Jakarta'
) {
  if (!lastActiveDate || currentStreak === 0) return 0;
  const todayStr = formatInTimeZone(new Date(), timezone, 'yyyy-MM-dd');
  const diffDays = differenceInCalendarDays(parseISO(todayStr), parseISO(lastActiveDate));
  return diffDays <= 1 ? currentStreak : 0;
}
