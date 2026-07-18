import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Saves global salary configuration settings.
 */
export const saveSettings = async (settings) => {
  try {
    await AsyncStorage.setItem('@salary_settings', JSON.stringify(settings));
  } catch (e) {
    console.error('Settings save error:', e);
  }
};

/**
 * Retrieves global salary configuration settings.
 */
export const getSettings = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem('@salary_settings');
    return jsonValue != null
      ? JSON.parse(jsonValue)
      : {
          normalRate: '2500',
          otRate: '350',
          weekendRate: '3500',
          epfRate: '8',
          salaryDelayDays: '10',
        };
  } catch (e) {
    console.error('Settings load error:', e);
    return {
      normalRate: '2500',
      otRate: '350',
      weekendRate: '3500',
      epfRate: '8',
      salaryDelayDays: '10',
    };
  }
};

/**
 * Saves attendance record for a specific date.
 */
export const saveAttendance = async (date, attendanceData) => {
  try {
    const existingData = await AsyncStorage.getItem('@attendance_records');
    const records = existingData ? JSON.parse(existingData) : {};
    records[date] = attendanceData;
    await AsyncStorage.setItem('@attendance_records', JSON.stringify(records));
  } catch (e) {
    console.error('Attendance save error:', e);
  }
};

/**
 * Retrieves all saved attendance records.
 */
export const getAllAttendance = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem('@attendance_records');
    return jsonValue != null ? JSON.parse(jsonValue) : {};
  } catch (e) {
    console.error('Attendance load error:', e);
    return {};
  }
};

/**
 * Deletes an attendance record for a specific date.
 */
export const deleteAttendance = async (date) => {
  try {
    const existingData = await AsyncStorage.getItem('@attendance_records');
    if (existingData) {
      const records = JSON.parse(existingData);
      delete records[date];
      await AsyncStorage.setItem('@attendance_records', JSON.stringify(records));
    }
  } catch (e) {
    console.error('Attendance delete error:', e);
  }
};