import {
  format,
  parse,
  addDays,
  startOfWeek,
  endOfWeek,
  isWithinInterval,
  differenceInHours,
  differenceInDays,
} from 'date-fns';

export const formatShiftTime = (date) => {
  try {
    return format(new Date(date), 'MMM dd, yyyy');
  } catch {
    return '';
  }
};

export const getWeekDates = (date) => {
  const start = startOfWeek(new Date(date));
  const end = endOfWeek(new Date(date));
  const dates = [];

  let current = start;
  while (current <= end) {
    dates.push(format(current, 'yyyy-MM-dd'));
    current = addDays(current, 1);
  }

  return dates;
};

export const isDateInRange = (date, startDate, endDate) => {
  try {
    const checkDate = new Date(date);
    const start = new Date(startDate);
    const end = new Date(endDate);

    return isWithinInterval(checkDate, { start, end });
  } catch {
    return false;
  }
};

export const calculateHoursBetween = (start, end) => {
  try {
    const startTime = parse(start, 'HH:mm', new Date());
    const endTime = parse(end, 'HH:mm', new Date());

    let hours = differenceInHours(endTime, startTime);
    if (hours < 0) {
      hours += 24;
    }

    return hours;
  } catch {
    return 0;
  }
};

export const getNextSevenDays = () => {
  const dates = [];
  const today = new Date();

  for (let i = 0; i < 7; i++) {
    dates.push(addDays(today, i));
  }

  return dates;
};

export const formatDateRange = (startDate, endDate) => {
  try {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = differenceInDays(end, start) + 1;

    return `${format(start, 'MMM dd')} - ${format(end, 'MMM dd, yyyy')} (${days} days)`;
  } catch {
    return '';
  }
};
