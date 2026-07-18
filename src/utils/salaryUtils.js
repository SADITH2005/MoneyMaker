import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Global configurations (@salary_settings) save සහ load කිරීම.
 */
export const saveSettings = async (settings) => {
  try {
    await AsyncStorage.setItem('@salary_settings', JSON.stringify(settings));
  } catch (e) {
    console.error('Settings save error:', e);
  }
};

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
          companyStartTime: '07:15',
          shiftCloseTime: '16:15',
          weekendStartTime: '07:15',
          weekendCloseTime: '12:15',
          normalShiftHours: '9',
        };
  } catch (e) {
    console.error('Settings load error:', e);
    return {
      normalRate: '2500',
      otRate: '350',
      weekendRate: '3500',
      epfRate: '8',
      salaryDelayDays: '10',
      companyStartTime: '07:15',
      shiftCloseTime: '16:15',
      weekendStartTime: '07:15',
      weekendCloseTime: '12:15',
      normalShiftHours: '9',
    };
  }
};

/**
 * Attendance records operations.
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