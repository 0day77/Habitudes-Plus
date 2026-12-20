export const UNCATEGORIZED_LABEL = 'Uncategorized';

export const RESERVED_CATEGORY_NAMES = ['today', 'all', 'uncategorized'];

export const HABIT_CATEGORIES = [
  { id: 'fitness', name: 'Fitness', color: '#a3e088', icon: 'dumbbell' },
  { id: 'learning', name: 'Learning', color: '#8ec5f8', icon: 'book' },
  { id: 'wellness', name: 'Wellness', color: '#72d5c4', icon: 'droplets' },
  { id: 'focus', name: 'Focus', color: '#f3c46c', icon: 'target' },
  { id: 'mindfulness', name: 'Mindfulness', color: '#c1a5f4', icon: 'leaf' },
];

export const GOAL_UNITS = [
  { value: 'minutes', label: 'Minutes' },
  { value: 'pages', label: 'Pages' },
  { value: 'liters', label: 'Liters' },
  { value: 'repetitions', label: 'Repetitions' },
];

export const WEEKDAY_OPTIONS = [
  { value: 1, short: 'Mon', label: 'Monday' },
  { value: 2, short: 'Tue', label: 'Tuesday' },
  { value: 3, short: 'Wed', label: 'Wednesday' },
  { value: 4, short: 'Thu', label: 'Thursday' },
  { value: 5, short: 'Fri', label: 'Friday' },
  { value: 6, short: 'Sat', label: 'Saturday' },
  { value: 0, short: 'Sun', label: 'Sunday' },
];

export const HABIT_COLORS = [
  { id: 'mint', label: 'Sage', value: '#a3e088' },
  { id: 'amber', label: 'Amber', value: '#f3c46c' },
  { id: 'sky', label: 'Sky', value: '#8ec5f8' },
  { id: 'coral', label: 'Coral', value: '#f29b82' },
  { id: 'lavender', label: 'Iris', value: '#c1a5f4' },
  { id: 'teal', label: 'Teal', value: '#72d5c4' },
];

export const HABIT_ICONS = [
  { id: 'none', label: 'None' },
  { id: 'activity', label: 'Activity' },
  { id: 'dumbbell', label: 'Strength' },
  { id: 'book', label: 'Reading' },
  { id: 'droplets', label: 'Water' },
  { id: 'target', label: 'Focus' },
  { id: 'brain', label: 'Mind' },
  { id: 'heart', label: 'Health' },
  { id: 'leaf', label: 'Calm' },
  { id: 'sun', label: 'Morning' },
  { id: 'moon', label: 'Evening' },
  { id: 'music', label: 'Music' },
  { id: 'briefcase', label: 'Work' },
  { id: 'flame', label: 'Energy' },
  { id: 'palette', label: 'Creative' },
  { id: 'folder', label: 'General' },
];

export const CATEGORY_ICONS = HABIT_ICONS.filter((item) => item.id !== 'none');

export function formatGoalText(goalValue, goalUnit) {
  const numeric = Number(goalValue);
  const amount = Number.isFinite(numeric) && numeric > 0 ? numeric : 1;
  const labels = {
    minutes: amount === 1 ? 'minute' : 'minutes',
    pages: amount === 1 ? 'page' : 'pages',
    liters: amount === 1 ? 'liter' : 'liters',
    repetitions: amount === 1 ? 'rep' : 'reps',
  };
  return `${amount} ${labels[goalUnit] || goalUnit}`;
}

export function formatFrequencyLabel(frequency, selectedDays = []) {
  if (frequency !== 'weekdays') {
    return 'Daily';
  }
  const daySet = new Set(selectedDays);
  if (daySet.size === 7 || daySet.size === 0) {
    return 'Daily';
  }
  return WEEKDAY_OPTIONS.filter((day) => daySet.has(day.value))
    .map((day) => day.short)
    .join(', ');
}
