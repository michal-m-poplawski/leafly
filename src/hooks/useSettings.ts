import { useCallback, useEffect, useState } from 'react';

import { AppSettings, loadSettings, saveSettings } from '@/store/settings';

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings | null>(null);

  const refresh = useCallback(async () => {
    const data = await loadSettings();
    setSettings(data);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const update = useCallback(
    async (updates: Partial<AppSettings>) => {
      const next = await saveSettings(updates);
      setSettings(next);
      return next;
    },
    [],
  );

  return { settings, refresh, update };
}
