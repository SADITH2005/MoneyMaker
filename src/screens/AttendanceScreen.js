import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
// FIXED: Added missing Icon import to prevent web crash
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { getSettings, getAllAttendance } from '../utils/salaryUtils';

export default function AttendanceScreen() {
  const [dateStr, setDateStr] = useState(new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState('07:15');
  const [endTime, setEndTime] = useState('20:15');
  const [isWeekend, setIsWeekend] = useState(false);
  const [isHalfDay, setIsHalfDay] = useState(false);
  const [attendanceHistory, setAttendanceHistory] = useState({});

  const [settings, setSettings] = useState({
    normalRate: '2500',
    otRate: '350',
    weekendRate: '3500',
    companyStartTime: '07:15',
    shiftCloseTime: '16:15',
    weekendStartTime: '07:15',
    weekendCloseTime: '12:15',
    normalShiftHours: '9',
  });

  const [metrics, setMetrics] = useState({
    totalHours: 0,
    normalHours: 0,
    otHours: 0,
    baseEarnings: 0,
    otEarnings: 0,
    totalDailySalary: 0,
  });

  useEffect(() => {
    loadSettingsAndEvaluate();
  }, [dateStr, startTime, endTime, isWeekend, isHalfDay]);

  const loadSettingsAndEvaluate = async () => {
    try {
      const activeSettings = await getSettings();
      setSettings(activeSettings);

      const history = await getAllAttendance();
      setAttendanceHistory(history);

      if (history[dateStr]) {
        setIsWeekend(history[dateStr].isWeekend || false);
        setIsHalfDay(history[dateStr].isHalfDay || false);
      }

      executeShiftCalculations(activeSettings);
    } catch (e) {
      console.error(e);
    }
  };

  const timeToMinutes = (timeStr) => {
    if (!timeStr) return 0;
    const sanitized = timeStr.replace('.', ':');
    const parts = sanitized.split(':');
    return (parseInt(parts[0], 10) || 0) * 60 + (parseInt(parts[1], 10) || 0);
  };

  const executeShiftCalculations = (activeSettings) => {
    const startMin = timeToMinutes(startTime);
    let endMin = timeToMinutes(endTime);

    if (endMin <= startMin) {
      setMetrics({ totalHours: 0, normalHours: 0, otHours: 0, baseEarnings: 0, otEarnings: 0, totalDailySalary: 0 });
      return;
    }

    const totalMinutesWorked = endMin - startMin;
    const totalHoursWorked = totalMinutesWorked / 60;
    const normalHoursLimit = parseFloat(activeSettings.normalShiftHours) || 9;
    let maxNormalMinutes = normalHoursLimit * 60;

    if (isWeekend) {
      const wkStart = timeToMinutes(activeSettings.weekendStartTime);
      const wkClose = timeToMinutes(activeSettings.weekendCloseTime);
      const wkDuration = wkClose - wkStart;
      if (wkDuration > 0) maxNormalMinutes = wkDuration;
    }

    if (isHalfDay) {
      maxNormalMinutes = maxNormalMinutes / 2;
    }

    let normalMinutes = Math.min(totalMinutesWorked, maxNormalMinutes);
    let otMinutes = Math.max(0, totalMinutesWorked - maxNormalMinutes);

    const finalNormalHours = normalMinutes / 60;
    const finalOtHours = otMinutes / 60;

    const normalRateVal = parseFloat(activeSettings.normalRate) || 0;
    const otRateVal = parseFloat(activeSettings.otRate) || 0;
    const weekendRateVal = parseFloat(activeSettings.weekendRate) || 0;

    let basePay = isWeekend ? weekendRateVal : normalRateVal;
    if (isHalfDay) basePay = basePay / 2;

    let otPay = finalOtHours * otRateVal;

    setMetrics({
      totalHours: parseFloat(totalHoursWorked.toFixed(2)),
      normalHours: parseFloat(finalNormalHours.toFixed(2)),
      otHours: parseFloat(finalOtHours.toFixed(2)),
      baseEarnings: parseFloat(basePay.toFixed(2)),
      otEarnings: parseFloat(otPay.toFixed(2)),
      totalDailySalary: parseFloat((basePay + otPay).toFixed(2)),
    });
  };

  const handleSaveAttendance = async () => {
    try {
      const currentRecords = await AsyncStorage.getItem('@attendance_records');
      const records = currentRecords ? JSON.parse(currentRecords) : {};
      
      records[dateStr] = {
        hours: metrics.totalHours,
        salary: metrics.totalDailySalary,
        otHours: metrics.otHours,
        isWeekend,
        isHalfDay,
      };
      
      await AsyncStorage.setItem('@attendance_records', JSON.stringify(records));
      Alert.alert('Success', `Attendance recorded for ${dateStr} successfully.`);
      
      const history = await getAllAttendance();
      setAttendanceHistory(history);
    } catch (e) {
      Alert.alert('Error', 'Failed to store entry.');
    }
  };

  const handleDeleteRecord = async (key) => {
    try {
      const currentRecords = await AsyncStorage.getItem('@attendance_records');
      if (currentRecords) {
        const records = JSON.parse(currentRecords);
        delete records[key];
        await AsyncStorage.setItem('@attendance_records', JSON.stringify(records));
        Alert.alert('Deleted', `Record for ${key} removed.`);
        const history = await getAllAttendance();
        setAttendanceHistory(history);
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        
        <View style={styles.card}>
          <Text style={styles.sectionHeader}>Record Shift Log</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Date Context (YYYY-MM-DD):</Text>
            <TextInput style={styles.input} value={dateStr} onChangeText={setDateStr} placeholder="2026-07-18" />
          </View>

          <View style={styles.row}>
            <View style={styles.flex1}>
              <Text style={styles.inputLabel}>Start Time (24h):</Text>
              <TextInput style={styles.input} value={startTime} onChangeText={setStartTime} />
            </View>
            <View style={[styles.flex1, { marginLeft: 10 }]}>
              <Text style={styles.inputLabel}>End Time (24h):</Text>
              <TextInput style={styles.input} value={endTime} onChangeText={setEndTime} />
            </View>
          </View>

          <View style={styles.metricsBox}>
            <Text style={styles.metricHeader}>Calculated Metrics Breakdown</Text>
            <View style={styles.divider} />
            <Text style={styles.metricText}>Total Worked Time: {metrics.totalHours} Hrs</Text>
            <Text style={styles.metricTextSub}>Normal Allocation: {metrics.normalHours} Hrs</Text>
            <Text style={styles.metricTextOT}>Overtime Segment: {metrics.otHours} Hrs</Text>
            <View style={styles.divider} />
            <Text style={styles.salaryText}>Base Earnings: LKR {metrics.baseEarnings.toLocaleString()}</Text>
            <Text style={styles.salaryText}>OT Earnings: LKR {metrics.otEarnings.toLocaleString()}</Text>
            <Text style={styles.netSalaryText}>Net Shift Payout: LKR {metrics.totalDailySalary.toLocaleString()}</Text>
          </View>

          <TouchableOpacity style={styles.checkboxRow} onPress={() => setIsWeekend(!isWeekend)}>
            <View style={[styles.checkbox, isWeekend && styles.checkboxChecked]} />
            <Text style={styles.checkboxLabel}>Weekend Shift Processing</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.checkboxRow} onPress={() => setIsHalfDay(!isHalfDay)}>
            <View style={[styles.checkbox, isHalfDay && styles.checkboxChecked]} />
            <Text style={styles.checkboxLabel}>Mark Session as Half Day</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.saveButton} onPress={handleSaveAttendance}>
            <Text style={styles.saveButtonText}>Commit Attendance</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.card, { marginTop: 20, marginBottom: 35 }]}>
          <Text style={styles.sectionHeader}>Attendance History Log</Text>
          <View style={styles.divider} />

          {Object.keys(attendanceHistory).length === 0 ? (
            <Text style={styles.emptyText}>No attendance records logged yet.</Text>
          ) : (
            Object.keys(attendanceHistory).sort((a,b) => new Date(b) - new Date(a)).map((key) => {
              const item = attendanceHistory[key];
              return (
                <View key={key} style={styles.historyRow}>
                  <View style={styles.historyInfo}>
                    <Text style={styles.historyDate}>{key}</Text>
                    <Text style={styles.historyMeta}>
                      Hours: {item.hours} Hrs | OT: {item.otHours || 0} Hrs
                    </Text>
                    <View style={styles.badgeContainer}>
                      {item.isWeekend && <Text style={[styles.badge, styles.badgeWk]}>Weekend</Text>}
                      {item.isHalfDay && <Text style={[styles.badge, styles.badgeHd]}>Half Day</Text>}
                    </View>
                  </View>
                  <View style={styles.historyAction}>
                    <Text style={styles.historySalary}>LKR {parseFloat(item.salary).toLocaleString()}</Text>
                    <TouchableOpacity onPress={() => handleDeleteRecord(key)} style={styles.deleteBtn}>
                      <Icon name="trash-can-outline" size={20} color="#dc2626" />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })
          )}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  scroll: { padding: 15 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 20, elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8 },
  sectionHeader: { fontSize: 18, fontWeight: '700', color: '#0f172a', marginBottom: 10 },
  row: { flexDirection: 'row', marginBottom: 15 },
  flex1: { flex: 1 },
  inputGroup: { marginBottom: 15 },
  inputLabel: { fontSize: 13, color: '#475569', marginBottom: 5, fontWeight: '500' },
  input: { borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 8, padding: 10, fontSize: 15, color: '#334155', backgroundColor: '#fff' },
  metricsBox: { backgroundColor: '#f8fafc', borderRadius: 8, padding: 15, marginVertical: 15, borderWidth: 1, borderColor: '#e2e8f0' },
  metricHeader: { fontSize: 14, fontWeight: '700', color: '#334155' },
  divider: { height: 1, backgroundColor: '#e2e8f0', marginVertical: 8 },
  metricText: { fontSize: 15, fontWeight: '700', color: '#1e40af' },
  metricTextSub: { fontSize: 13, color: '#475569', marginTop: 3 },
  metricTextOT: { fontSize: 13, color: '#dc2626', fontWeight: '600', marginTop: 2 },
  salaryText: { fontSize: 13, color: '#334155', marginTop: 3 },
  netSalaryText: { fontSize: 15, fontWeight: '700', color: '#16a34a', marginTop: 5 },
  checkboxRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  checkbox: { width: 22, height: 22, borderWidth: 2, borderColor: '#cbd5e1', borderRadius: 6, marginRight: 10 },
  checkboxChecked: { backgroundColor: '#3b82f6', borderColor: '#3b82f6' },
  checkboxLabel: { fontSize: 14, color: '#334155', fontWeight: '500' },
  saveButton: { backgroundColor: '#10b981', padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 15 },
  saveButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  emptyText: { color: '#64748b', textAlign: 'center', marginVertical: 15, fontSize: 14 },
  historyRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f1f5f9', alignItems: 'center' },
  historyInfo: { flex: 1 },
  historyDate: { fontSize: 15, fontWeight: '700', color: '#1e293b' },
  historyMeta: { fontSize: 12, color: '#64748b', marginTop: 2 },
  badgeContainer: { flexDirection: 'row', marginTop: 4 },
  badge: { fontSize: 10, fontWeight: '600', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, marginRight: 5, overflow: 'hidden' },
  badgeWk: { backgroundColor: '#e0f2fe', color: '#0369a1' },
  badgeHd: { backgroundColor: '#fef3c7', color: '#b45309' },
  historyAction: { alignItems: 'flex-end', justifyContent: 'center' },
  historySalary: { fontSize: 15, fontWeight: '700', color: '#0f172a' },
  deleteBtn: { marginTop: 4, padding: 4 },
});