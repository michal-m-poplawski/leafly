import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DayPicker } from '@/components/DayPicker';
import { PlantMascot } from '@/components/illustrations/PlantMascot';
import { TrashCan } from '@/components/illustrations/TrashCan';
import { WaterDrop } from '@/components/illustrations/WaterDrop';
import { WaterDrops } from '@/components/WaterDrops';
import { Leafly, Radius } from '@/constants/leafly';
import { usePlants } from '@/hooks/usePlants';
import { Plant, getDaysUntilWatering } from '@/store/plants';

export default function PlantDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { plants, update, remove, water, devMakeDue, devTestNotification } = usePlants();

  const [plant, setPlant] = useState<Plant | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editInterval, setEditInterval] = useState(7);
  const [nameError, setNameError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const found = plants.find((p) => p.id === id) ?? null;
    setPlant(found);
    if (found && !isEditing) {
      setEditName(found.name);
      setEditInterval(found.wateringIntervalDays);
    }
  }, [plants, id]);

  if (!plant) return null;

  const days = getDaysUntilWatering(plant);
  const isDue = days <= 0;

  const handleSave = async () => {
    if (!editName.trim()) {
      setNameError('Please enter a plant name.');
      return;
    }

    setSaving(true);
    await update(id, { name: editName.trim(), wateringIntervalDays: editInterval });
    setSaving(false);
    setIsEditing(false);
  };

  const handleDelete = () => {
    Alert.alert('Delete plant', `Are you sure you want to delete ${plant.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await remove(id);
          router.back();
        },
      },
    ]);
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setEditName(plant.name);
    setEditInterval(plant.wateringIntervalDays);
    setNameError('');
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>

          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Text style={styles.backText}>‹ Back</Text>
          </TouchableOpacity>

          {/* Plant header */}
          <View style={styles.plantHeader}>
            <PlantMascot height={56} />
            <Text style={styles.plantName} numberOfLines={1}>{plant.name}</Text>
          </View>

          {/* Detail card */}
          <View style={[styles.card, isDue && styles.cardDue]}>
            {isEditing ? (
              <View style={styles.editForm}>
                <Text style={styles.editLabel}>Plant name</Text>
                <TextInput
                  style={styles.editInput}
                  value={editName}
                  onChangeText={(v) => { setEditName(v); setNameError(''); }}
                  autoFocus
                  returnKeyType="next"
                />
                {nameError ? <Text style={styles.errorText}>{nameError}</Text> : null}

                <Text style={styles.editLabel}>Water every</Text>
                <DayPicker value={editInterval} onChange={setEditInterval} />

                <View style={styles.editActions}>
                  <TouchableOpacity style={styles.cancelBtn} onPress={cancelEdit}>
                    <Text style={styles.cancelBtnText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
                    onPress={handleSave}
                    disabled={saving}>
                    <Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'Save'}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <View style={styles.displayForm}>
                <Text style={[styles.bigStatus, isDue && styles.bigStatusDue]}>
                  {isDue
                    ? days === 0
                      ? 'Water today!'
                      : `${Math.abs(days)} day${Math.abs(days) === 1 ? '' : 's'} overdue!`
                    : `Water in ${days} day${days === 1 ? '' : 's'}!`}
                </Text>
                <Text style={styles.intervalText}>
                  Waters every {plant.wateringIntervalDays}{' '}
                  {plant.wateringIntervalDays === 1 ? 'day' : 'days'}
                </Text>
                <WaterDrops total={plant.wateringIntervalDays} filled={days} size={18} />

                <View style={styles.cardActions}>
                  <TouchableOpacity style={styles.editBtn} onPress={() => setIsEditing(true)}>
                    <Text style={styles.editBtnText}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.deleteBtn}
                    onPress={handleDelete}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                    <TrashCan height={28} shadow={false} />
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>

          {__DEV__ && !isEditing && (
            <View style={styles.devBox}>
              <Text style={styles.devTitle}>Dev tools</Text>
              <TouchableOpacity
                style={styles.devBtn}
                onPress={() => devMakeDue(id)}
                activeOpacity={0.85}>
                <Text style={styles.devBtnText}>Make this plant due now</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.devBtn}
                onPress={async () => {
                  await devTestNotification(plant.name);
                  Alert.alert(
                    'Test notification scheduled',
                    'It will arrive in ~5 seconds. Background the app to see the banner.',
                  );
                }}
                activeOpacity={0.85}>
                <Text style={styles.devBtnText}>Send test notification (5s)</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>

        {/* Bottom button */}
        <TouchableOpacity style={styles.waterButton} onPress={() => water(id)} activeOpacity={0.85}>
          <WaterDrop height={20} color="#FFFFFF" />
          <Text style={styles.waterButtonText}>Mark as watered</Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Leafly.bg },
  flex: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingBottom: 8 },
  backBtn: { paddingVertical: 12, alignSelf: 'flex-start' },
  backText: {
    fontSize: 17,
    color: Leafly.greenDark,
    fontWeight: '700',
    fontFamily: 'ui-rounded',
  },
  plantHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  plantName: {
    flex: 1,
    fontSize: 30,
    fontWeight: '800',
    color: Leafly.brandBlue,
    fontFamily: 'ui-rounded',
  },
  card: {
    backgroundColor: Leafly.card,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: Leafly.cardBorder,
    padding: 20,
    marginTop: 8,
    shadowColor: '#2E5A1B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  cardDue: {
    backgroundColor: Leafly.dueBg,
    borderColor: Leafly.dueText,
  },
  // Display mode
  displayForm: { gap: 12 },
  bigStatus: {
    fontSize: 22,
    fontWeight: '800',
    color: Leafly.brandBlue,
    fontFamily: 'ui-rounded',
  },
  bigStatusDue: { color: Leafly.dueText },
  intervalText: {
    fontSize: 15,
    color: Leafly.textMuted,
    fontFamily: 'ui-rounded',
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#EAF3E4',
  },
  editBtn: { paddingVertical: 6, paddingHorizontal: 4 },
  editBtnText: {
    fontSize: 16,
    color: Leafly.green,
    fontWeight: '700',
    fontFamily: 'ui-rounded',
  },
  deleteBtn: { padding: 4 },
  // Edit mode
  editForm: { gap: 8 },
  editLabel: {
    fontSize: 14,
    color: Leafly.green,
    fontWeight: '700',
    fontFamily: 'ui-rounded',
    marginTop: 4,
  },
  editInput: {
    backgroundColor: '#F4FAF1',
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Leafly.inputBorder,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: Leafly.textDark,
    fontFamily: 'ui-rounded',
  },
  errorText: {
    fontSize: 13,
    color: Leafly.error,
    fontFamily: 'ui-rounded',
  },
  editActions: { flexDirection: 'row', gap: 12, marginTop: 8 },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: Radius.pill,
    alignItems: 'center',
    backgroundColor: '#E4EFDC',
  },
  cancelBtnText: {
    fontSize: 16,
    color: Leafly.greenDark,
    fontWeight: '700',
    fontFamily: 'ui-rounded',
  },
  saveBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: Radius.pill,
    alignItems: 'center',
    backgroundColor: Leafly.button,
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: {
    fontSize: 16,
    color: Leafly.buttonText,
    fontWeight: '800',
    fontFamily: 'ui-rounded',
  },
  // Bottom buttons
  waterButton: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: Leafly.brandBlue,
    borderRadius: Radius.pill,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    marginBottom: 10,
  },
  waterButtonText: {
    color: Leafly.buttonText,
    fontSize: 17,
    fontWeight: '800',
    fontFamily: 'ui-rounded',
  },
  devBox: {
    marginTop: 24,
    padding: 16,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Leafly.textMuted,
    gap: 10,
  },
  devTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: Leafly.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontFamily: 'ui-rounded',
  },
  devBtn: {
    paddingVertical: 12,
    borderRadius: Radius.sm,
    alignItems: 'center',
    backgroundColor: '#E4EFDC',
  },
  devBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: Leafly.greenDark,
    fontFamily: 'ui-rounded',
  },
});
