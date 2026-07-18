/**
 * Calculates the total hours between two 24-hour format time strings (e.g., "08:00", "20:00").
 * Handles overnight shifts automatically.
 */
export const calculateHoursBetween = (startTime, endTime) => {
  if (!startTime || !endTime) return 12;

  const [startHrs, startMins] = startTime.split(':').map(Number);
  const [endHrs, endMins] = endTime.split(':').map(Number);

  let startDate = new Date(2026, 0, 1, startHrs, startMins);
  let endDate = new Date(2026, 0, 1, endHrs, endMins);

  // Handle overnight shifts crossing midnight
  if (endDate < startDate) {
    endDate.setDate(endDate.getDate() + 1);
  }

  const diffInMs = endDate - startDate;
  const diffInHours = diffInMs / (1000 * 60 * 60);

  return parseFloat(diffInHours.toFixed(2));
};

/**
 * Calculates daily salary, overtime (OT) hours, and OT earnings based on shift settings.
 */
export const calculateDailySalary = (
  hoursWorked,
  isWeekend,
  isSpecialDay,
  multiplier,
  settings,
  weekendMode = 'standard'
) => {
  const numHoursWorked = parseFloat(hoursWorked) || 0;
  const normalRate = parseFloat(settings?.normalRate) || 0;
  const otRate = parseFloat(settings?.otRate) || 0;
  const weekendRate = parseFloat(settings?.weekendRate) || 0;
  const multVal = isSpecialDay && multiplier ? parseFloat(multiplier) : 1;

  let baseSalary = 0;
  let otHours = 0;
  let otEarnings = 0;

  // 1. Weekend Shift Calculation Logic
  if (isWeekend) {
    if (weekendMode === 'full_ot') {
      // Option A: Entire shift calculated as Overtime (Base Salary = 0)
      baseSalary = 0;
      otHours = numHoursWorked;
      otEarnings = otHours * otRate;
    } else {
      // Option B: Standard Weekend Shift (Base pay up to 5 hours, OT after 5 hours)
      baseSalary = weekendRate;
      if (numHoursWorked > 5) {
        otHours = numHoursWorked - 5;
        otEarnings = otHours * otRate;
      }
    }
  } 
  // 2. Regular Weekday Calculation Logic
  else {
    baseSalary = normalRate;
    if (numHoursWorked > 12) {
      otHours = numHoursWorked - 12;
      otEarnings = otHours * otRate;
    }
  }

  // 3. Special Holiday Multiplier Application
  if (isSpecialDay) {
    baseSalary = baseSalary * multVal;
    otEarnings = otEarnings * multVal;
  }

  const totalDailySalary = parseFloat((baseSalary + otEarnings).toFixed(2));

  return {
    baseSalary,
    otHours,
    otEarnings,
    totalDailySalary,
  };
};