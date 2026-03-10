import { calculateHoursBetween } from './dateUtils';
import { differenceInDays } from 'date-fns';

export const calculateOvertime = (shifts, employeeId) => {
  const employeeShifts = shifts.filter((s) => s.employeeId === employeeId);
  let totalHours = 0;

  employeeShifts.forEach((shift) => {
    const hours = calculateHoursBetween(shift.startTime, shift.endTime);
    totalHours += hours;
  });

  return Math.max(0, totalHours - 160);
};

export const detectShiftConflicts = (newShift, existingShifts) => {
  const conflicts = [];

  existingShifts.forEach((existingShift) => {
    if (newShift.date === existingShift.date && newShift.employeeId === existingShift.employeeId) {
      const newStart = parseInt(newShift.startTime.replace(':', ''));
      const newEnd = parseInt(newShift.endTime.replace(':', ''));
      const existStart = parseInt(existingShift.startTime.replace(':', ''));
      const existEnd = parseInt(existingShift.endTime.replace(':', ''));

      if (newStart < existEnd && newEnd > existStart) {
        conflicts.push({
          id: `conflict-${newShift.id}-${existingShift.id}`,
          type: 'overlap',
          shiftId: existingShift.id,
          message: `Overlaps with existing shift at ${existingShift.startTime} - ${existingShift.endTime}`,
        });
      }
    }

    if (newShift.employeeId === existingShift.employeeId) {
      const newDate = new Date(newShift.date);
      const existDate = new Date(existingShift.date);
      const daysDiff = Math.abs(differenceInDays(newDate, existDate));

      if (daysDiff === 1) {
        const restHours = 24 - parseInt(existingShift.endTime.split(':')[0]) + parseInt(newShift.startTime.split(':')[0]);
        if (restHours < 8) {
          conflicts.push({
            id: `conflict-rest-${newShift.id}-${existingShift.id}`,
            type: 'insufficient_rest',
            shiftId: existingShift.id,
            message: `Only ${restHours} hours rest between shifts (minimum: 8 hours)`,
          });
        }
      }
    }
  });

  return conflicts;
};

export const calculateShiftDuration = (startTime, endTime) => {
  return calculateHoursBetween(startTime, endTime);
};

export const getShiftsByDateRange = (shifts, startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);

  return shifts.filter((shift) => {
    const shiftDate = new Date(shift.date);
    return shiftDate >= start && shiftDate <= end;
  });
};

export const getShiftsByEmployee = (shifts, employeeId) => {
  return shifts.filter((shift) => shift.employeeId === employeeId);
};

export const calculateWeeklyHours = (shifts, employeeId) => {
  const employeeShifts = getShiftsByEmployee(shifts, employeeId);
  let totalHours = 0;

  employeeShifts.forEach((shift) => {
    totalHours += calculateShiftDuration(shift.startTime, shift.endTime);
  });

  return totalHours;
};
