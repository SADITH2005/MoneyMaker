import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getSettings, saveSettings as saveGlobalSettings } from '../utils/salaryUtils';

export default function SettingsScreen() {
  const [config, setConfig] = useState({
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
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const savedConfig = await getSettings();
    setConfig({
      normalRate: savedConfig?.normalRate || '2500',
      otRate: savedConfig?.otRate || '350',
      weekendRate: savedConfig?.weekendRate || '3500',
      epfRate: savedConfig?.epfRate || '8',
      salaryDelayDays: savedConfig?.salaryDelayDays || '10',
      companyStartTime: savedConfig?.companyStartTime || '07:15',
      shiftCloseTime: savedConfig?.shiftCloseTime || '16:15',
      weekendStartTime: savedConfig?.weekendStartTime || '07:15',
      weekendCloseTime: savedConfig?.weekendCloseTime || '12:15',
      normalShiftHours: savedConfig?.normalShiftHours || '9',
    });
  };

  const handleSaveSettings = async () => {
    await saveGlobalSettings(config);
    Alert.alert('Success', 'Global rates and shift configurations saved successfully.');
  };

  const updateField = (key, value) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.headerTitle}>System Settings & Rates</Text>
        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Salary & Contribution Rates</Text>
        <View style={styles.grid}>
          <View style={styles.inputGroupHalf}>
            <Text style={styles.label}>Normal Day Rate (LKR)</Text>
            <TextInput style={styles.input} value={config.normalRate || ''} onChangeText={(val) => updateField('normalRate', val)} keyboardType="numeric" />
          </View>
          <View style={styles.inputGroupHalf}>
            <Text style={styles.label}>OT Hourly Rate (LKR)</Text>
            <TextInput style={styles.input} value={config.otRate || ''} onChangeText={(val) => updateField('otRate', val)} keyboardType="numeric" />
          </View>
        </View>

        <View style={styles.grid}>
          <View style={styles.inputGroupHalf}>
            <Text style={styles.label}>Weekend Base Rate (LKR)</Text>
            <TextInput style={styles.input} value={config.weekendRate || ''} onChangeText={(val) => updateField('weekendRate', val)} keyboardType="numeric" />
          </View>
          <View style={styles.inputGroupHalf}>
            <Text style={styles.label}>EPF/ETF Employee %</Text>
            <TextInput style={styles.input} value={config.epfRate || ''} onChangeText={(val) => updateField('epfRate', val)} keyboardType="numeric" />
          </View>
        </View>

        <Text style={styles.sectionTitle}>Standard Weekday Shift Times</Text>
        <View style={styles.grid}>
          <View style={styles.inputGroupHalf}>
            <Text style={styles.label}>Start Time (HH:MM)</Text>
            <TextInput style={styles.input} value={config.companyStartTime || ''} onChangeText={(val) => updateField('companyStartTime', val)} placeholder="07:15" />
          </View>
          <View style={styles.inputGroupHalf}>
            <Text style={styles.label}>Shift Close Time (HH:MM)</Text>
            <TextInput style={styles.input} value={config.shiftCloseTime || ''} onChangeText={(val) => updateField('shiftCloseTime', val)} placeholder="16:15" />
          </View>
        </View>

        <Text style={styles.sectionTitle}>Weekend Shift Times & Rules</Text>
        <View style={styles.grid}>
          <View style={styles.inputGroupHalf}>
            <Text style={styles.label}>Weekend Start (HH:MM)</Text>
            <TextInput style={styles.input} value={config.weekendStartTime || ''} onChangeText={(val) => updateField('weekendStartTime', val)} placeholder="07:15" />
          </View>
          <View style={styles.inputGroupHalf}>
            <Text style={styles.label}>Weekend Close (HH:MM)</Text>
            <TextInput style={styles.input} value={config.weekendCloseTime || ''} onChangeText={(val) => updateField('weekendCloseTime', val)} placeholder="12:15" />
          </View>
        </View>

        <View style={styles.inputGroup} style={{ marginBottom: 20 }}>
          <Text style={styles.label}>Standard Normal Max Hours (e.g., 9 or 12)</Text>
          <TextInput style={styles.input} value={config.normalShiftHours || ''} onChangeText={(val) => updateField('normalShiftHours', val)} keyboardType="numeric" />
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={handleSaveSettings}>
          <Text style={styles.saveButtonText}>Save Master Configurations</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  scrollContainer: { padding: 20 },
  headerTitle: { fontSize: 22, fontWeight: '700', color: '#1e293b' },
  divider: { height: 2, backgroundColor: '#e2e8f0', marginVertical: 15 },
  sectionTitle: { fontSize: 15, fontWeight: '600', color: '#0284c7', marginTop: 15, marginBottom: 10 },
  grid: { flexDirection: 'row', justifyContent: 'space-between' },
  inputGroup: { marginBottom: 15 },
  inputGroupHalf: { marginBottom: 15, width: '48%' },
  label: { fontSize: 13, color: '#475569', marginBottom: 5, fontWeight: '500' },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 8, padding: 10, fontSize: 15, color: '#0f172a' },
  saveButton: { backgroundColor: '#10b981', padding: 14, borderRadius: 8, alignItems: 'center', marginBottom: 30 },
  saveButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});