import { useCallback, useEffect, useState } from 'react';

import {
  Plant,
  addPlant,
  deletePlant,
  devSendTestNotification,
  devSetPlantDue,
  loadPlants,
  markAsWatered,
  rescheduleAllNotifications,
  scheduleNotificationsForPlant,
  updatePlant,
} from '@/store/plants';
import { loadSettings } from '@/store/settings';

export function usePlants() {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const data = await loadPlants();
    setPlants(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const add = useCallback(
    async (name: string, wateringIntervalDays: number) => {
      const plant = await addPlant(name, wateringIntervalDays);
      const settings = await loadSettings();
      if (settings.notificationHour !== null && settings.notificationMinute !== null) {
        const ids = await scheduleNotificationsForPlant(
          plant,
          settings.notificationHour,
          settings.notificationMinute,
        );
        await updatePlant(plant.id, { notificationIds: ids });
      }
      await refresh();
    },
    [refresh],
  );

  const update = useCallback(
    async (id: string, updates: Partial<Omit<Plant, 'id'>>) => {
      const updated = await updatePlant(id, updates);
      const settings = await loadSettings();
      if (
        updated &&
        settings.notificationHour !== null &&
        settings.notificationMinute !== null
      ) {
        const ids = await scheduleNotificationsForPlant(
          updated,
          settings.notificationHour,
          settings.notificationMinute,
        );
        await updatePlant(id, { notificationIds: ids });
      }
      await refresh();
    },
    [refresh],
  );

  const remove = useCallback(
    async (id: string) => {
      await deletePlant(id);
      await refresh();
    },
    [refresh],
  );

  const water = useCallback(
    async (id: string) => {
      await markAsWatered(id);
      const plants = await loadPlants();
      const plant = plants.find((p) => p.id === id);
      const settings = await loadSettings();
      if (
        plant &&
        settings.notificationHour !== null &&
        settings.notificationMinute !== null
      ) {
        const ids = await scheduleNotificationsForPlant(
          plant,
          settings.notificationHour,
          settings.notificationMinute,
        );
        await updatePlant(id, { notificationIds: ids });
      }
      await refresh();
    },
    [refresh],
  );

  const rescheduleAll = useCallback(
    async (hour: number, minute: number) => {
      await rescheduleAllNotifications(hour, minute);
      await refresh();
    },
    [refresh],
  );

  const devMakeDue = useCallback(
    async (id: string) => {
      await devSetPlantDue(id);
      await refresh();
    },
    [refresh],
  );

  const devTestNotification = useCallback(async (plantName: string) => {
    await devSendTestNotification(plantName);
  }, []);

  return {
    plants,
    loading,
    refresh,
    add,
    update,
    remove,
    water,
    rescheduleAll,
    devMakeDue,
    devTestNotification,
  };
}
