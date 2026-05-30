import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';

const STORAGE_KEY = '@leafly/plants';

export type Plant = {
  id: string;
  name: string;
  wateringIntervalDays: number;
  lastWateredAt: string; // YYYY-MM-DD
  notificationIds: string[];
};

export function getDaysUntilWatering(plant: Plant): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const last = new Date(plant.lastWateredAt);
  last.setHours(0, 0, 0, 0);
  const next = new Date(last);
  next.setDate(next.getDate() + plant.wateringIntervalDays);
  return Math.round((next.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}

export async function loadPlants(): Promise<Plant[]> {
  const json = await AsyncStorage.getItem(STORAGE_KEY);
  return json ? JSON.parse(json) : [];
}

async function savePlants(plants: Plant[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(plants));
}

export async function addPlant(
  name: string,
  wateringIntervalDays: number,
): Promise<Plant> {
  const plants = await loadPlants();
  const plant: Plant = {
    id: Date.now().toString(),
    name,
    wateringIntervalDays,
    lastWateredAt: todayISO(),
    notificationIds: [],
  };
  plants.push(plant);
  await savePlants(plants);
  return plant;
}

export async function updatePlant(
  id: string,
  updates: Partial<Omit<Plant, 'id'>>,
): Promise<Plant | null> {
  const plants = await loadPlants();
  const idx = plants.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  plants[idx] = { ...plants[idx], ...updates };
  await savePlants(plants);
  return plants[idx];
}

export async function deletePlant(id: string): Promise<void> {
  const plants = await loadPlants();
  const plant = plants.find((p) => p.id === id);
  if (plant) {
    for (const nid of plant.notificationIds) {
      await Notifications.cancelScheduledNotificationAsync(nid).catch(() => {});
    }
  }
  await savePlants(plants.filter((p) => p.id !== id));
}

export async function markAsWatered(id: string): Promise<void> {
  await updatePlant(id, { lastWateredAt: todayISO() });
}

export async function scheduleNotificationsForPlant(
  plant: Plant,
  hour: number,
  minute: number,
): Promise<string[]> {
  for (const nid of plant.notificationIds) {
    await Notifications.cancelScheduledNotificationAsync(nid).catch(() => {});
  }

  const daysUntil = getDaysUntilWatering(plant);
  const now = new Date();
  const ids: string[] = [];

  const makeDate = (daysFromNow: number) => {
    const d = new Date();
    d.setDate(d.getDate() + daysFromNow);
    d.setHours(hour, minute, 0, 0);
    return d;
  };

  if (daysUntil <= 0) {
    // Overdue or due today: schedule for today and next 6 days
    const startOffset = makeDate(0) > now ? 0 : 1;
    for (let i = startOffset; i < startOffset + 7; i++) {
      const triggerDate = makeDate(i);
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: `${plant.name} needs watering! 💧`,
          body: `Don't forget to water ${plant.name} today.`,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: triggerDate,
        },
      });
      ids.push(id);
    }
  } else {
    const triggerDate = makeDate(daysUntil);
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: `Time to water ${plant.name}! 💧`,
        body: `${plant.name} is ready for its drink today.`,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
      },
    });
    ids.push(id);
  }

  return ids;
}

/**
 * DEV ONLY: backdate a plant so it is due for watering today (daysUntil = 0),
 * letting you test the "needs watering" UI and the water button.
 */
export async function devSetPlantDue(id: string): Promise<void> {
  const plants = await loadPlants();
  const plant = plants.find((p) => p.id === id);
  if (!plant) return;
  const d = new Date();
  d.setDate(d.getDate() - plant.wateringIntervalDays);
  await updatePlant(id, { lastWateredAt: d.toISOString().split('T')[0] });
}

/**
 * DEV ONLY: fire a real "needs watering" notification a few seconds from now so
 * you can verify delivery + permissions without waiting for the scheduled time.
 */
export async function devSendTestNotification(plantName: string): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: `${plantName} needs watering! 💧`,
      body: `Don't forget to water ${plantName} today.`,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
    },
  });
}

export async function rescheduleAllNotifications(
  hour: number,
  minute: number,
): Promise<void> {
  const plants = await loadPlants();
  for (const plant of plants) {
    const ids = await scheduleNotificationsForPlant(plant, hour, minute);
    await updatePlant(plant.id, { notificationIds: ids });
  }
}
