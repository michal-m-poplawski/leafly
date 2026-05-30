import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Leafly, Radius } from '@/constants/leafly';
import { Plant, getDaysUntilWatering } from '@/store/plants';
import { WaterDrop } from './illustrations/WaterDrop';
import { WaterDrops } from './WaterDrops';

type Props = {
  plant: Plant;
  onPress: () => void;
  onWater: () => void;
};

export function PlantCard({ plant, onPress, onWater }: Props) {
  const days = getDaysUntilWatering(plant);
  const isDue = days <= 0;

  return (
    <TouchableOpacity
      style={[styles.card, isDue && styles.cardDue]}
      onPress={onPress}
      activeOpacity={0.85}>
      <View style={styles.row}>
        <View style={styles.info}>
          <Text style={styles.name}>{plant.name}</Text>
          <Text style={[styles.subtitle, isDue && styles.subtitleDue]}>
            {isDue ? 'Water now!' : `Water in ${days} day${days === 1 ? '' : 's'}!`}
          </Text>
          <WaterDrops total={plant.wateringIntervalDays} filled={days} size={15} />
        </View>
        <TouchableOpacity
          style={[styles.waterBtn, isDue && styles.waterBtnDue]}
          onPress={onWater}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <WaterDrop height={22} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Leafly.card,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Leafly.cardBorder,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#2E5A1B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  cardDue: {
    backgroundColor: Leafly.dueBg,
    borderColor: Leafly.dueText,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  info: {
    flex: 1,
    gap: 6,
  },
  name: {
    fontSize: 17,
    fontWeight: '700',
    color: Leafly.green,
    fontFamily: 'ui-rounded',
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Leafly.brandBlue,
    fontFamily: 'ui-rounded',
  },
  subtitleDue: {
    color: Leafly.dueText,
  },
  waterBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Leafly.brandBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  waterBtnDue: {
    backgroundColor: Leafly.dueText,
  },
});
