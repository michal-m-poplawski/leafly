import AsyncStorage from '@react-native-async-storage/async-storage';

const SETTINGS_KEY = '@leafly/settings';

export type AppSettings = {
  onboardingCompleted: boolean;
  notificationHour: number | null;
  notificationMinute: number | null;
};

const DEFAULTS: AppSettings = {
  onboardingCompleted: false,
  notificationHour: null,
  notificationMinute: null,
};

export async function loadSettings(): Promise<AppSettings> {
  const json = await AsyncStorage.getItem(SETTINGS_KEY);
  return json ? { ...DEFAULTS, ...JSON.parse(json) } : { ...DEFAULTS };
}

export async function saveSettings(
  updates: Partial<AppSettings>,
): Promise<AppSettings> {
  const current = await loadSettings();
  const next = { ...current, ...updates };
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  return next;
}
