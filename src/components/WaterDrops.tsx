import { StyleSheet, View } from 'react-native';

import { WaterDrop } from './illustrations/WaterDrop';

type Props = {
  /** Total drops to show — the plant's watering interval in days. */
  total: number;
  /** How many are still "full" — days remaining until the next watering. */
  filled: number;
  size?: number;
};

export function WaterDrops({ total, filled, size = 16 }: Props) {
  const count = Math.max(Math.floor(total), 0);
  const active = Math.min(Math.max(filled, 0), count);

  return (
    <View style={styles.row}>
      {Array.from({ length: count }, (_, i) => (
        <WaterDrop key={i} height={size} faded={i >= active} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 3,
  },
});
