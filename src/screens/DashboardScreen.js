import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { getSettings, getAllAttendance } from '../utils/salaryUtils';

export default function DashboardScreen() {
  const isFocused = useIsFocused();
  const [loading, setLoading] = useState(true);

  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [displayMonthName, setDisplayMonthName] = useState('');
  const [payoutDateStr, setPayoutDateStr] = useState('');

  const [stats, setStats] = useState({
    todaySalary: 0,
    weekSalary: 0,
    monthSalary: 0,
    netMonthSalary: 0,
    epfDeduction: 0,
    totalDays: 0,
    totalOtHours: 0,
  });

  const monthNames = [
    "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
    "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"
  ];

  useEffect(() => {
    if (isFocused) {
      calculateDashboardStats();
    }
  }, [isFocused, selectedMonth, selectedYear]);

  const calculateDashboardStats = async () => {
    setLoading(true);
    const settings = await getSettings();
    const attendanceRecords = await getAllAttendance();

    setDisplayMonthName(`${monthNames[selectedMonth]} ${selectedYear}`);

    const delayDays = settings && settings.salaryDelayDays ? parseInt(settings.salaryDelayDays) : 10;
    const nextMonthDate = new Date(selectedYear, selectedMonth + 1, delayDays);
    setPayoutDateStr(nextMonthDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }));

    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];

    let todaySal = 0;
    let weekSal = 0;
    let monthSal = 0;
    let daysCount = 0;
    let otHoursCount = 0;

    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay() + (now.getDay() === 0 ? -6 : 1));
    startOfWeek.setHours(0, 0, 0, 0);

    if (attendanceRecords) {
      Object.keys(attendanceRecords).forEach((dateKey) => {
        const record = attendanceRecords[dateKey];
        const recordDate = new Date(dateKey);
        const recordSalary = parseFloat(record.salary) || 0;

        if (dateKey === todayStr) {
          todaySal = recordSalary;
        }

        if (recordDate >= startOfWeek && recordDate <= now) {
          weekSal += recordSalary;
        }

        if (recordDate.getMonth() === selectedMonth && recordDate.getFullYear() === selectedYear) {
          monthSal += recordSalary;
          daysCount += 1;
          otHoursCount += parseFloat(record.otHours || 0); 
        }
      });
    }

    const epfRate = settings && settings.epfRate ? parseFloat(settings.epfRate) : 0;
    const totalEpfDeduction = monthSal * (epfRate / 100);

    setStats({
      todaySalary: todaySal,
      weekSalary: weekSal,
      monthSalary: monthSal,
      netMonthSalary: monthSal - totalEpfDeduction,
      epfDeduction: totalEpfDeduction,
      totalDays: daysCount,
      totalOtHours: otHoursCount,
    });
    setLoading(false);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.centerContent}>
      <View style={styles.responsiveWrapper}>
        <View style={styles.header}>
          <View>
            <Text style={styles.welcomeText}>Welcome back 👋</Text>
            <Text style={styles.appTitle}>Salary Maker</Text>
          </View>
          <TouchableOpacity style={styles.refreshBtn} onPress={calculateDashboardStats}>
            <Icon name="refresh" size={22} color="#0284c7" />
          </TouchableOpacity>
        </View>

        <View style={styles.monthSelectorCard}>
          <TouchableOpacity style={styles.arrowBtn} onPress={() => selectedMonth === 0 ? (setSelectedMonth(11), setSelectedYear(selectedYear - 1)) : setSelectedMonth(selectedMonth - 1)}>
            <Icon name="chevron-left" size={24} color="#0f172a" />
          </TouchableOpacity>
          <Text style={styles.monthSelectorText}>{displayMonthName}</Text>
          <TouchableOpacity style={styles.arrowBtn} onPress={() => selectedMonth === 11 ? (setSelectedMonth(0), setSelectedYear(selectedYear + 1)) : setSelectedMonth(selectedMonth + 1)}>
            <Icon name="chevron-right" size={24} color="#0f172a" />
          </TouchableOpacity>
        </View>

        <View style={styles.mainNetCard}>
          <Text style={styles.netLabel}>ESTIMATED NET SALARY</Text>
          <Text style={styles.netAmount}>LKR {stats.netMonthSalary.toLocaleString('en-US', { minimumFractionDigits: 2 })}</Text>
          <View style={styles.payoutBadge}>
            <Icon name="credit-card-clock-outline" size={16} color="#38bdf8" />
            <Text style={styles.payoutBadgeText}>Pay Day: {payoutDateStr}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.breakdownRow}>
            <Text style={styles.breakdownLabel}>Gross Earnings:</Text>
            <Text style={styles.breakdownValue}>LKR {stats.monthSalary.toLocaleString()}</Text>
          </View>
          <View style={styles.breakdownRow}>
            <Text style={[styles.breakdownLabel, { color: '#f87171' }]}>Month-End EPF/ETF:</Text>
            <Text style={[styles.breakdownValue, { color: '#f87171' }]}>- LKR {stats.epfDeduction.toLocaleString()}</Text>
          </View>
        </View>

        <View style={styles.grid}>
          <View style={styles.miniCard}>
            <Text style={styles.cardLabel}>Today</Text>
            <Text style={styles.cardValue}>LKR {stats.todaySalary.toLocaleString()}</Text>
          </View>
          <View style={styles.miniCard}>
            <Text style={styles.cardLabel}>Weekly</Text>
            <Text style={styles.cardValue}>LKR {stats.weekSalary.toLocaleString()}</Text>
          </View>
        </View>

        <View style={styles.infoRowCard}>
          <Text style={styles.infoRowTitle}>OT Accumulated</Text>
          <Text style={styles.infoRowValue}>{stats.totalOtHours.toFixed(2)} Hrs</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  centerContent: { alignItems: 'center', padding: 20 },
  responsiveWrapper: { width: '100%', maxWidth: 500 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  welcomeText: { fontSize: 13, color: '#64748b' },
  appTitle: { fontSize: 24, fontWeight: '800', color: '#0f172a' },
  refreshBtn: { backgroundColor: '#fff', padding: 10, borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0' },
  monthSelectorCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: 12, borderRadius: 16, marginBottom: 16, borderWidth: 1, borderColor: '#e2e8f0' },
  monthSelectorText: { fontSize: 15, fontWeight: '700' },
  arrowBtn: { padding: 6, backgroundColor: '#f1f5f9', borderRadius: 10 },
  mainNetCard: { backgroundColor: '#1e293b', borderRadius: 20, padding: 24, marginBottom: 20 },
  netLabel: { color: '#94a3b8', fontSize: 11, fontWeight: '700' },
  netAmount: { color: '#fff', fontSize: 28, fontWeight: '800' },
  payoutBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#334155', padding: 6, borderRadius: 8, marginTop: 12, alignSelf: 'flex-start' },
  payoutBadgeText: { color: '#38bdf8', fontSize: 12, marginLeft: 6 },
  divider: { height: 1, backgroundColor: '#334155', marginVertical: 14 },
  breakdownRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  breakdownLabel: { color: '#cbd5e1', fontSize: 13 },
  breakdownValue: { color: '#fff', fontSize: 13 },
  grid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  miniCard: { backgroundColor: '#fff', width: '48%', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#e2e8f0' },
  cardLabel: { fontSize: 13, color: '#64748b' },
  cardValue: { fontSize: 16, fontWeight: '700' },
  infoRowCard: { backgroundColor: '#fff', flexDirection: 'row', justifyContent: 'space-between', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#e2e8f0' },
  infoRowTitle: { fontSize: 14, fontWeight: '600' },
  infoRowValue: { fontSize: 16, fontWeight: '700', color: '#f97316' },
});