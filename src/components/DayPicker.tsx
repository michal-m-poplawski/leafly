import { Picker } from '@react-native-picker/picker';
import { Platform, StyleSheet, View } from 'react-native';

import { Leafly } from '@/constants/leafly';

export const MAX_INTERVAL_DAYS = 30;

type Props = {
  /** Selected number of days (1..MAX_INTERVAL_DAYS). */
  value: number;
  onChange: (days: number) => void;
};

/** iOS-style spinning wheel for picking a watering interval in days. */
export function DayPicker({ value, onChange }: Props) {
  return (
    <View style={styles.wrap}>
      <Picker
        selectedValue={value}
        onValueChange={(v) => onChange(Number(v))}
        itemStyle={styles.item}
        style={styles.picker}>
        {Array.from({ length: MAX_INTERVAL_DAYS }, (_, i) => i + 1).map((d) => (
          <Picker.Item
            key={d}
            label={`${d} ${d === 1 ? 'day' : 'days'}`}
            value={d}
            color={Platform.OS === 'android' ? Leafly.textDark : undefined}
          />
        ))}
      </Picker>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'stretch',
  },
  picker: {
    width: '100%',
  },
  item: {
    fontSize: 22,
    fontWeight: '700',
    color: Leafly.textDark,
    fontFamily: 'ui-rounded',
    height: 150,
  },
});
