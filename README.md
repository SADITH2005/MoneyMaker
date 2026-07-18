# 💸 MoneyMaker (Salary Maker)

[![React Native](https://img.shields.io/badge/React_Native-081.5-61DAFB?logo=react&logoColor=black&style=flat-square)](https://reactnative.dev/)
[![Expo](https://img.shields.io/badge/Expo-54.0.0-000000?logo=expo&logoColor=white&style=flat-square)](https://expo.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=flat-square)](LICENSE)
[![Platform](https://img.shields.io/badge/Platform-Android%20%7C%20iOS%20%7C%20Web-blueviolet?style=flat-square)](#)

A premium, modern React Native (Expo) mobile application designed for shift workers, contract workers, and daily-wage employees. **MoneyMaker** simplifies shift-log bookkeeping, automates overtime (OT) calculations, and predicts monthly net earnings (including local Sri Lankan EPF/ETF statutory deductions) on a sleek, responsive interface.

---

## 📸 Preview

![MoneyMaker Banner](./assets/images/readme-banner.png)

---

## ✨ Features

- **⏱️ Precise Shift Logging & Bookkeeping**: Log daily shift timings (24-hour clock format) and categorize them as normal weekdays, weekend shifts, or half-days.
- **⚡ Real-Time Salary & OT Calculations**: Automatically calculates total worked hours, splits standard hours from overtime (OT), and computes daily shift payout instantly.
- **🎛️ Fully Customizable Rate Engine**: Configure normal daily wage rates, custom hourly OT rates, weekend rates, and custom standard shift durations (e.g., 9-hour limit) via system settings.
- **📊 Estimated Monthly Dashboard**: Get high-level analytics showing:
  - **Estimated Net Salary**: Calculated dynamically based on logs.
  - **Gross Earnings**: Total salary logged.
  - **EPF/ETF Deductions**: Automatic calculations based on your custom percentage (e.g., standard 8% employee contribution).
  - **Next Pay Day Countdown**: Displays expected payout date based on your configured payroll delay offset (e.g., 10 days delay).
- **💾 Localized AsyncStorage Persistence**: Secured local database storage ensuring your shift histories remain on your device.
- **🎨 Glassmorphic Premium UI**: Visually appealing dashboard inspired by glassmorphic panels, glowing neons, and an interactive dark slate card design.

---

## 🛠️ Tech Stack & Architecture

- **Framework**: [Expo v54.0.0](https://expo.dev/) & [React Native v0.81.5](https://reactnative.dev/)
- **Navigation**: [React Navigation v7](https://reactnavigation.org/) (Sleek Bottom Tabs)
- **Icons**: [@expo/vector-icons (MaterialCommunityIcons)](https://icons.expo.fyi/)
- **Storage**: `@react-native-async-storage/async-storage` for fast local caching.
- **UI Design System**: Vanilla StyleSheet design featuring custom dark-mode dashboard card layouts, soft margins, shadow elevations, and layout wrappers.

---

## 📂 Project Structure

```text
SalaryMaker/
├── FULL APK/              # Pre-compiled Android release binary (moneymaker.apk)
├── assets/                # App icons, splash screens, and README banner
│   └── images/
│       └── readme-banner.png
├── src/
│   ├── components/        # Reusable presentation UI elements
│   ├── navigation/        # Root navigator configurations (Bottom Tabs)
│   ├── screens/           # Core Screens (Dashboard, Attendance, Settings)
│   │   ├── DashboardScreen.js
│   │   ├── AttendanceScreen.js
│   │   └── SettingsScreen.js
│   └── utils/             # Business Logic & Utility Functions
│       ├── calculator.js
│       ├── calendarApi.js
│       ├── salaryUtils.js
│       └── storage.js
├── App.js                 # App entry hook
├── app.json               # Expo configuration manifest
├── eas.json               # Expo Application Services configuration
└── package.json           # Scripts and dependency matrix
```

---

## 📱 Pre-compiled Android APK

For quick deployment and testing on physical Android devices, a pre-compiled Release APK has been built and included directly in the repository:
* **Location**: [/FULL APK/moneymaker.apk](file:///d:/salary/SalaryMaker/FULL%20APK/moneymaker.apk)
* **Installation**: Download the `moneymaker.apk` file to your Android phone, enable installation from unknown sources in settings, and open the file to install the app.

---

## 🚀 Setup & Installation

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### 1. Clone the Repository
```bash
git clone https://github.com/SADITH2005/MoneyMaker.git
cd MoneyMaker
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run the Development Server
Launch the Metro bundler to run on iOS, Android, or Web:
```bash
# Start expo development server
npx expo start

# Run on Android
npx expo start --android

# Run on Web browser
npx expo start --web
```

### 4. Configure Google Calendar API (Optional)
To fetch Sri Lankan public holidays dynamically:
1. Obtain an API Key from the [Google Cloud Console](https://console.cloud.google.com/).
2. Enable the Google Calendar API for your project.
3. Open [src/utils/calendarApi.js](file:///d:/salary/SalaryMaker/src/utils/calendarApi.js) and replace the placeholder `GOOGLE_API_KEY` on line 4 with your credentials:
   ```javascript
   const GOOGLE_API_KEY = "YOUR_GOOGLE_API_KEY_HERE";
   ```

---

## 🛡️ License

This project is licensed under the **MIT License**. You are free to copy, modify, distribute, and build upon this code for personal or commercial projects. See the [LICENSE](LICENSE) file for more information.

---

## 🔍 SEO Meta & Search Discovery
`Salary Calculator` · `React Native` · `Expo App` · `Overtime Tracker` · `Shift Log` · `Sri Lanka EPF ETF` · `LKR Salary Manager` · `Attendance Logger` · `Personal Finance App` · `Daily Wage Tracker` · `Download Android APK` · `Google Calendar API Integration` · `Sri Lankan Public Holidays`
