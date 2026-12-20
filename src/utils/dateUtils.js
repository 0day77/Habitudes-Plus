import { format, subDays, addDays, startOfDay, isSameDay, getDay, isAfter } from 'date-fns';

export const DATE_KEY_FORMAT = 'yyyy-MM-dd';
const DATE_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function isValidDateKey(dateKey) {
  if (typeof dateKey !== 'string' || !DATE_KEY_REGEX.test(dateKey)) {
    return false;
  }
  const [year, month, day] = dateKey.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

export function parseDateKey(dateKey) {
  if (dateKey instanceof Date) {
    return startOfDay(dateKey);
  }
  if (!isValidDateKey(dateKey)) {
    return startOfDay(new Date());
  }
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function getTodayDate() {
  return startOfDay(new Date());
}

export function getTodayKey(referenceDate = new Date()) {
  return format(startOfDay(referenceDate), DATE_KEY_FORMAT);
}

export function toDateKey(date) {
  if (typeof date === 'string' && isValidDateKey(date)) {
    return date;
  }
  return format(startOfDay(date), DATE_KEY_FORMAT);
}

export function shiftLocalDays(date, amount) {
  const base = parseDateKey(date);
  return amount >= 0 ? addDays(base, amount) : subDays(base, Math.abs(amount));
}

export function getPastDateKeys(daysCount, referenceDate = new Date()) {
  const today = startOfDay(referenceDate);
  const keys = [];
  for (let i = daysCount - 1; i >= 0; i -= 1) {
    keys.push(format(subDays(today, i), DATE_KEY_FORMAT));
  }
  return keys;
}

export function getUniqueValidDateKeys(dates = [], maxDateKey = null) {
  const valid = new Set();
  dates.forEach((key) => {
    if (!isValidDateKey(key)) {
      return;
    }
    if (maxDateKey && key > maxDateKey) {
      return;
    }
    valid.add(key);
  });
  return [...valid].sort();
}

export function formatReadableDate(date = new Date()) {
  return format(startOfDay(date), 'EEEE, MMM d');
}

export function formatShortStartDate(dateKey) {
  return format(parseDateKey(dateKey), 'd MMM yyyy');
}

export function formatWeekdayShort(dateKey) {
  return format(parseDateKey(dateKey), 'EEE');
}

export function formatDayNumber(dateKey) {
  return format(parseDateKey(dateKey), 'd');
}

export function isTodayKey(dateKey, referenceDate = new Date()) {
  if (!isValidDateKey(dateKey)) {
    return false;
  }
  return isSameDay(parseDateKey(dateKey), startOfDay(referenceDate));
}

export function isFutureDateKey(dateKey, referenceDate = new Date()) {
  if (!isValidDateKey(dateKey)) {
    return false;
  }
  return isAfter(parseDateKey(dateKey), startOfDay(referenceDate));
}

export function getEffectiveHabitStartKey(habit, referenceDate = new Date()) {
  const todayKey = getTodayKey(referenceDate);
  const createdKey = isValidDateKey(habit?.createdAt) ? habit.createdAt : todayKey;
  const logged = getUniqueValidDateKeys(habit?.completedDates, todayKey);
  if (logged.length === 0) {
    return createdKey > todayKey ? todayKey : createdKey;
  }
  const earliest = logged[0] < createdKey ? logged[0] : createdKey;
  return earliest > todayKey ? todayKey : earliest;
}

export function isHabitActiveOnDate(habit, dateOrKey = new Date(), referenceDate = new Date()) {
  if (!habit) {
    return false;
  }
  const dateKey = toDateKey(dateOrKey);
  const startKey = getEffectiveHabitStartKey(habit, referenceDate);
  return dateKey >= startKey;
}

export function isHabitScheduledOnDate(habit, dateOrKey = new Date()) {
  if (!habit) {
    return false;
  }
  if (habit.frequency !== 'weekdays') {
    return true;
  }
  const days = Array.isArray(habit.selectedDays) ? habit.selectedDays : [];
  if (days.length === 0) {
    return true;
  }
  const date = typeof dateOrKey === 'string' ? parseDateKey(dateOrKey) : startOfDay(dateOrKey);
  return days.includes(getDay(date));
}

export function isHabitDueOnDate(habit, dateOrKey = new Date(), referenceDate = new Date()) {
  if (!isHabitActiveOnDate(habit, dateOrKey, referenceDate)) {
    return false;
  }
  return isHabitScheduledOnDate(habit, dateOrKey);
}
