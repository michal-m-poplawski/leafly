import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PlantCard } from '@/components/PlantCard';
import { PlantMascot } from '@/components/illustrations/PlantMascot';
import { Leafly, Radius } from '@/constants/leafly';
import { usePlants } from '@/hooks/usePlants';
import { Plant } from '@/store/plants';

export default function HomeScreen() {
  const { plants, loading, refresh, add, water } = usePlants();
  const [showAddModal, setShowAddModal] = useState(false);
  const [addName, setAddName] = useState('');
  const [addInterval, setAddInterval] = useState('');
  const [addNameError, setAddNameError] = useState('');
  const [addIntervalError, setAddIntervalError] = useState('');
  const [saving, setSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  const resetForm = () => {
    setAddName('');
    setAddInterval('');
    setAddNameError('');
    setAddIntervalError('');
  };

  const handleAddPlant = async () => {
    let valid = true;
    if (!addName.trim()) {
      setAddNameError('Please enter a plant name.');
      valid = false;
    }
    const num = parseInt(addInterval, 10);
    if (!addInterval || isNaN(num) || num < 1) {
      setAddIntervalError('Please enter a number of days (minimum 1).');
      valid = false;
    }
    if (!valid) return;

    setSaving(true);
    await add(addName.trim(), num);
    setSaving(false);
    setShowAddModal(false);
    resetForm();
  };

  const closeModal = () => {
    setShowAddModal(false);
    resetForm();
  };

  const renderPlant = ({ item }: { item: Plant }) => (
    <PlantCard
      plant={item}
      onPress={() => router.push(`/plant/${item.id}`)}
      onWater={() => water(item.id)}
    />
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <PlantMascot height={48} />
          <Text style={styles.brand}>Leafly</Text>
        </View>
        <TouchableOpacity
          style={styles.menuBtn}
          onPress={() => router.push('/settings')}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <View style={styles.menuLine} />
          <View style={styles.menuLine} />
          <View style={styles.menuLine} />
        </TouchableOpacity>
      </View>

      {/* Plant list */}
      {loading ? null : plants.length === 0 ? (
        <View style={styles.emptyState}>
          <PlantMascot height={140} />
          <Text style={styles.emptyText}>No plants yet.{'\n'}Add your first plant!</Text>
        </View>
      ) : (
        <FlatList
          data={plants}
          keyExtractor={(item) => item.id}
          renderItem={renderPlant}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Add button */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => setShowAddModal(true)}
        activeOpacity={0.85}>
        <Text style={styles.addButtonText}>Add a new plant</Text>
      </TouchableOpacity>

      {/* Add plant modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent
        onRequestClose={closeModal}>
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <TouchableOpacity style={styles.modalBackdrop} onPress={closeModal} activeOpacity={1} />
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={styles.modalTitle}>New plant</Text>

              <Text style={styles.inputLabel}>Plant name</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Monstera"
                placeholderTextColor={Leafly.placeholder}
                value={addName}
                onChangeText={(v) => { setAddName(v); setAddNameError(''); }}
                autoFocus
                returnKeyType="next"
              />
              {addNameError ? <Text style={styles.inputError}>{addNameError}</Text> : null}

              <Text style={styles.inputLabel}>Water every (days)</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 7"
                placeholderTextColor={Leafly.placeholder}
                value={addInterval}
                onChangeText={(v) => { setAddInterval(v.replace(/[^0-9]/g, '')); setAddIntervalError(''); }}
                keyboardType="number-pad"
                returnKeyType="done"
              />
              {addIntervalError ? <Text style={styles.inputError}>{addIntervalError}</Text> : null}

              <TouchableOpacity
                style={[styles.modalAddBtn, saving && styles.modalAddBtnDisabled]}
                onPress={handleAddPlant}
                disabled={saving}
                activeOpacity={0.85}>
                <Text style={styles.addButtonText}>{saving ? 'Adding...' : 'Add plant'}</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
    paddingVertical: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brand: {
    fontSize: 34,
    fontWeight: '800',
    color: Leafly.brandBlue,
    fontFamily: 'ui-rounded',
  },
  menuBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  menuLine: {
    width: 24,
    height: 3,
    borderRadius: 2,
    backgroundColor: Leafly.greenDark,
  },
  list: {
    paddingTop: 8,
    paddingBottom: 16,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: Leafly.green,
    textAlign: 'center',
    lineHeight: 24,
    fontFamily: 'ui-rounded',
  },
  addButton: {
    backgroundColor: Leafly.button,
    borderRadius: Radius.pill,
    paddingVertical: 18,
    alignItems: 'center',
    marginBottom: 8,
    marginTop: 8,
    shadowColor: '#2E5A1B',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  addButtonText: {
    color: Leafly.buttonText,
    fontSize: 18,
    fontWeight: '800',
    fontFamily: 'ui-rounded',
  },
  // Modal
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  modalSheet: {
    backgroundColor: Leafly.bg,
    borderTopLeftRadius: Radius.pill,
    borderTopRightRadius: Radius.pill,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 40,
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: Leafly.cardBorder,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: Leafly.greenDark,
    fontFamily: 'ui-rounded',
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    color: Leafly.green,
    fontWeight: '700',
    fontFamily: 'ui-rounded',
    marginBottom: 6,
  },
  input: {
    backgroundColor: Leafly.inputBg,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Leafly.inputBorder,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: Leafly.textDark,
    marginBottom: 4,
    fontFamily: 'ui-rounded',
  },
  inputError: {
    fontSize: 13,
    color: Leafly.error,
    marginBottom: 8,
    fontFamily: 'ui-rounded',
  },
  modalAddBtn: {
    backgroundColor: Leafly.button,
    borderRadius: Radius.pill,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 20,
  },
  modalAddBtnDisabled: {
    opacity: 0.6,
  },
});
