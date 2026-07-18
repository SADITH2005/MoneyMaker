import AsyncStorage from '@react-native-async-storage/async-storage';

// Google Calendar API Credentials
const GOOGLE_API_KEY = "your api key in Google api key";
const SRI_LANKA_HOLIDAY_CALENDAR_ID = "en.lk#holiday@group.v.calendar.google.com";

/**
 * Fetches Sri Lankan public holidays from Google Calendar API and persists them locally.
 */
export const fetchSriLankanHolidays = async () => {
  try {
    const currentYear = new Date().getFullYear();
    const timeMin = `${currentYear}-01-01T00:00:00Z`;
    const timeMax = `${currentYear}-12-31T23:59:59Z`;

    const encodedCalendarId = encodeURIComponent(SRI_LANKA_HOLIDAY_CALENDAR_ID);
    const url = `https://www.googleapis.com/calendar/v3/calendars/${encodedCalendarId}/events?key=${GOOGLE_API_KEY}&timeMin=${timeMin}&timeMax=${timeMax}&singleEvents=true&maxResults=250`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.error) {
      console.error("Google API Error:", data.error);
      return {};
    }

    if (data.items) {
      const holidayMap = {};

      data.items.forEach((event) => {
        if (event.start && event.start.date) {
          const dateKey = event.start.date; // Format: "YYYY-MM-DD"
          holidayMap[dateKey] = {
            name: event.summary,
            isHoliday: true,
          };
        }
      });

      await AsyncStorage.setItem('@sl_holidays_map', JSON.stringify(holidayMap));
      return holidayMap;
    }

    return {};
  } catch (error) {
    console.error("Google Calendar Fetch Error:", error);
    const savedHolidays = await AsyncStorage.getItem('@sl_holidays_map');
    return savedHolidays ? JSON.parse(savedHolidays) : {};
  }
};

/**
 * Checks if a given date string is a recorded public holiday.
 */
export const checkHolidayStatus = async (dateString) => {
  try {
    const savedHolidays = await AsyncStorage.getItem('@sl_holidays_map');
    if (savedHolidays) {
      const holidayMap = JSON.parse(savedHolidays);

      if (holidayMap[dateString]) {
        return {
          isHoliday: true,
          name: holidayMap[dateString].name,
        };
      }
    }
  } catch (e) {
    console.error("Holiday check error:", e);
  }

  return { isHoliday: false, name: "" };
};