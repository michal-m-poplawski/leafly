import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  Platform,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Leafly, Radius } from '@/constants/leafly';
import { usePlants } from '@/hooks/usePlants';
import { useSettings } from '@/hooks/useSettings';

export default function SettingsScreen() {
  const { settings, update } = useSettings();
  const { rescheduleAll } = usePlants();

  const [notificationsOn, setNotificationsOn] = useState(false);
  const [hourInput, setHourInput] = useState('08');
  const [minuteInput, setMinuteInput] = useState('00');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings) {
      const hasTime =
        settings.notificationHour !== null && settings.notificationMinute !== null;
      setNotificationsOn(hasTime);
      if (hasTime) {
        setHourInput(String(settings.notificationHour!).padStart(2, '0'));
        setMinuteInput(String(settings.notificationMinute!).padStart(2, '0'));
      }
    }
  }, [settings]);

  const handleToggle = async (value: boolean) => {
    if (value) {
      const { status } = await Notifications.requestPermissionsAsync({
        ios: { allowAlert: true, allowBadge: true, allowSound: true },
      });
      if (status !== 'granted') {
        Alert.alert(
          'Permission required',
          'Please enable notifications for Leafly in your iOS Settings.',
          [{ text: 'OK' }],
        );
        return;
      }
    }
    setNotificationsOn(value);
    if (!value) {
      await Notifications.cancelAllScheduledNotificationsAsync();
      await update({ notificationHour: null, notificationMinute: null });
    }
  };

  const handleSave = async () => {
    const hour = parseInt(hourInput, 10);
    const minute = parseInt(minuteInput, 10);

    if (isNaN(hour) || hour < 0 || hour > 23) {
      Alert.alert('Invalid time', 'Hour must be between 0 and 23.');
      return;
    }
    if (isNaN(minute) || minute < 0 || minute > 59) {
      Alert.alert('Invalid time', 'Minute must be between 0 and 59.');
      return;
    }

    setSaving(true);
    await update({ notificationHour: hour, notificationMinute: minute });
    if (notificationsOn) {
      await rescheduleAll(hour, minute);
    }
    setSaving(false);
    router.back();
  };

  const handleResetData = () => {
    Alert.alert(
      'Reset all data?',
      'This deletes every plant and resets onboarding. Dev only.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await Notifications.cancelAllScheduledNotificationsAsync();
            await AsyncStorage.multiRemove(['@leafly/plants', '@leafly/settings']);
            router.replace('/onboarding');
          },
        },
      ],
    );
  };

  if (!settings) return null;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
        <TouchableOpacity onPress={() => router.back()} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notifications</Text>

        <View style={styles.row}>
          <Text style={styles.rowLabel}>Daily reminders</Text>
          <Switch
            value={notificationsOn}
            onValueChange={handleToggle}
            trackColor={{ false: '#C5D6BB', true: Leafly.button }}
            thumbColor={Platform.OS === 'ios' ? undefined : '#FFFFFF'}
          />
        </View>

        {notificationsOn && (
          <View style={styles.timeRow}>
            <Text style={styles.rowLabel}>Reminder time</Text>
            <View style={styles.timeInputs}>
              <TextInput
                style={styles.timeInput}
                value={hourInput}
                onChangeText={(v) => setHourInput(v.replace(/[^0-9]/g, '').slice(0, 2))}
                keyboardType="number-pad"
                maxLength={2}
                selectTextOnFocus
              />
              <Text style={styles.timeSep}>:</Text>
              <TextInput
                style={styles.timeInput}
                value={minuteInput}
                onChangeText={(v) => setMinuteInput(v.replace(/[^0-9]/g, '').slice(0, 2))}
                keyboardType="number-pad"
                maxLength={2}
                selectTextOnFocus
              />
            </View>
          </View>
        )}
      </View>

      <Text style={styles.hint}>
        We&apos;ll remind you every day at this time while a plant needs watering.
      </Text>

      <TouchableOpacity
        style={[styles.saveButton, saving && styles.saveButtonDisabled]}
        onPress={handleSave}
        disabled={saving}
        activeOpacity={0.85}>
        <Text style={styles.saveButtonText}>{saving ? 'Saving...' : 'Save settings'}</Text>
      </TouchableOpacity>

      {__DEV__ && (
        <TouchableOpacity style={styles.resetButton} onPress={handleResetData} activeOpacity={0.85}>
          <Text style={styles.resetButtonText}>Reset all data (dev)</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Leafly.bg,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: Leafly.greenDark,
    fontFamily: 'ui-rounded',
  },
  closeText: {
    fontSize: 20,
    color: Leafly.green,
    fontWeight: '700',
  },
  section: {
    backgroundColor: Leafly.card,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: Leafly.cardBorder,
    padding: 20,
    gap: 16,
    shadowColor: '#2E5A1B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: Leafly.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontFamily: 'ui-rounded',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowLabel: {
    fontSize: 16,
    color: Leafly.textDark,
    fontFamily: 'ui-rounded',
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timeInputs: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timeInput: {
    backgroundColor: '#F4FAF1',
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Leafly.inputBorder,
    width: 54,
    height: 46,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '700',
    color: Leafly.textDark,
    fontFamily: 'ui-rounded',
  },
  timeSep: {
    fontSize: 20,
    fontWeight: '800',
    color: Leafly.green,
  },
  hint: {
    fontSize: 13,
    color: Leafly.textMuted,
    fontFamily: 'ui-rounded',
    marginTop: 14,
    paddingHorizontal: 4,
    lineHeight: 19,
  },
  saveButton: {
    backgroundColor: Leafly.button,
    borderRadius: Radius.pill,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 'auto',
    marginBottom: 12,
    shadowColor: '#2E5A1B',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  saveButtonDisabled: { opacity: 0.6 },
  saveButtonText: {
    color: Leafly.buttonText,
    fontSize: 17,
    fontWeight: '800',
    fontFamily: 'ui-rounded',
  },
  resetButton: {
    borderRadius: Radius.pill,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: Leafly.error,
  },
  resetButtonText: {
    color: Leafly.error,
    fontSize: 15,
    fontWeight: '700',
    fontFamily: 'ui-rounded',
  },
});
