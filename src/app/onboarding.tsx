import { router } from 'expo-router';
import { useRef, useState } from 'react';
import {
  Animated,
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

import { PlantMascot } from '@/components/illustrations/PlantMascot';
import { WateringCan } from '@/components/illustrations/WateringCan';
import { WaterDrop } from '@/components/illustrations/WaterDrop';
import { ThoughtBubble } from '@/components/ThoughtBubble';
import { WaterDrops } from '@/components/WaterDrops';
import { Leafly, Radius } from '@/constants/leafly';
import { addPlant } from '@/store/plants';
import { saveSettings } from '@/store/settings';

type Step = 'welcome' | 'name' | 'interval' | 'finish';
const STEPS: Step[] = ['welcome', 'name', 'interval', 'finish'];

export default function OnboardingScreen() {
  const [stepIndex, setStepIndex] = useState(0);
  const [plantName, setPlantName] = useState('');
  const [interval, setInterval] = useState('');
  const [nameError, setNameError] = useState('');
  const [intervalError, setIntervalError] = useState('');
  const fade = useRef(new Animated.Value(1)).current;

  const step = STEPS[stepIndex];

  const transitionTo = (next: number) => {
    Animated.timing(fade, { toValue: 0, duration: 120, useNativeDriver: true }).start(() => {
      setStepIndex(next);
      Animated.timing(fade, { toValue: 1, duration: 200, useNativeDriver: true }).start();
    });
  };

  const goNext = async () => {
    if (step === 'name') {
      if (!plantName.trim()) {
        setNameError('Please enter a plant name.');
        return;
      }
      setNameError('');
    }
    if (step === 'interval') {
      const num = parseInt(interval, 10);
      if (!interval || isNaN(num) || num < 1) {
        setIntervalError('Please enter a number of days (minimum 1).');
        return;
      }
      setIntervalError('');
    }
    if (step === 'finish') {
      await addPlant(plantName.trim(), parseInt(interval, 10));
      await saveSettings({ onboardingCompleted: true });
      router.replace('/');
      return;
    }
    transitionTo(stepIndex + 1);
  };

  const buttonLabel =
    step === 'welcome' ? 'Get started' : step === 'finish' ? 'Finish' : 'Next';

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          showsVerticalScrollIndicator={false}>
          <Animated.View style={[styles.content, { opacity: fade }]}>
            {step === 'welcome' && <WelcomeStep />}
            {step === 'name' && (
              <NameStep
                value={plantName}
                onChange={(v) => { setPlantName(v); setNameError(''); }}
                error={nameError}
              />
            )}
            {step === 'interval' && (
              <IntervalStep
                value={interval}
                onChange={(v) => { setInterval(v.replace(/[^0-9]/g, '')); setIntervalError(''); }}
                error={intervalError}
              />
            )}
            {step === 'finish' && <FinishStep />}
          </Animated.View>
        </ScrollView>

        <TouchableOpacity style={styles.button} onPress={goNext} activeOpacity={0.85}>
          <Text style={styles.buttonText}>{buttonLabel}</Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function WelcomeStep() {
  return (
    <View style={styles.stepContainer}>
      <Text style={styles.brand}>Leafly</Text>
      <Text style={styles.brandSub}>Plant watering reminder</Text>
      <View style={styles.heroRow}>
        <PlantMascot height={220} />
        <View style={styles.heroDrop}>
          <WaterDrop height={34} />
        </View>
      </View>
      <Text style={styles.tagline}>Never forget{'\n'}to water your plants</Text>
    </View>
  );
}

function NameStep({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (v: string) => void;
  error: string;
}) {
  return (
    <View style={styles.stepContainer}>
      <ThoughtBubble>Hi! My name is Leafly.{'\n'}Let&apos;s add your first plant!</ThoughtBubble>
      <PlantMascot height={150} />
      <View style={styles.field}>
        <Text style={styles.fieldLabel}>Plant name:</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter name here"
          placeholderTextColor={Leafly.placeholder}
          value={value}
          onChangeText={onChange}
          returnKeyType="next"
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
    </View>
  );
}

function IntervalStep({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (v: string) => void;
  error: string;
}) {
  return (
    <View style={styles.stepContainer}>
      <ThoughtBubble>How often{'\n'}do you want to water{'\n'}your plant?</ThoughtBubble>
      <View style={styles.sideBySide}>
        <PlantMascot height={120} />
        <WateringCan height={120} />
      </View>
      <View style={styles.field}>
        <Text style={styles.fieldLabel}>Every:</Text>
        <View style={styles.intervalRow}>
          <TextInput
            style={[styles.input, styles.intervalInput]}
            placeholder="5 days"
            placeholderTextColor={Leafly.placeholder}
            value={value}
            onChangeText={onChange}
            keyboardType="number-pad"
            returnKeyType="done"
          />
          <Text style={styles.daysLabel}>days</Text>
        </View>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <View style={styles.dropsPreview}>
          <WaterDrops total={parseInt(value, 10) || 0} filled={parseInt(value, 10) || 0} size={22} />
        </View>
      </View>
    </View>
  );
}

function FinishStep() {
  return (
    <View style={styles.stepContainer}>
      <ThoughtBubble>Good job! Your plant{'\n'}is in good hands now!</ThoughtBubble>
      <WateringCan height={200} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Leafly.bg,
  },
  flex: {
    flex: 1,
    paddingHorizontal: 32,
    paddingBottom: 24,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  content: {
    justifyContent: 'center',
  },
  stepContainer: {
    alignItems: 'center',
    gap: 24,
  },
  brand: {
    fontSize: 44,
    fontWeight: '800',
    color: Leafly.brandTeal,
    fontFamily: 'ui-rounded',
    textAlign: 'center',
  },
  brandSub: {
    fontSize: 18,
    fontWeight: '600',
    color: Leafly.green,
    fontFamily: 'ui-rounded',
    textAlign: 'center',
    marginTop: -16,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroDrop: {
    marginLeft: 8,
    marginBottom: 40,
  },
  tagline: {
    fontSize: 16,
    fontWeight: '700',
    color: Leafly.green,
    textAlign: 'center',
    lineHeight: 24,
    fontFamily: 'ui-rounded',
  },
  sideBySide: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 16,
  },
  field: {
    alignSelf: 'stretch',
    gap: 10,
  },
  fieldLabel: {
    fontSize: 17,
    color: Leafly.orange,
    fontWeight: '700',
    fontFamily: 'ui-rounded',
    textAlign: 'center',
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
    alignSelf: 'stretch',
    fontFamily: 'ui-rounded',
  },
  intervalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  intervalInput: {
    flex: 1,
    alignSelf: 'auto',
  },
  daysLabel: {
    fontSize: 16,
    color: Leafly.green,
    fontWeight: '600',
    fontFamily: 'ui-rounded',
  },
  dropsPreview: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginTop: 4,
  },
  error: {
    fontSize: 13,
    color: Leafly.error,
    fontFamily: 'ui-rounded',
  },
  button: {
    backgroundColor: Leafly.button,
    borderRadius: Radius.pill,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 16,
    shadowColor: '#2E5A1B',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  buttonText: {
    color: Leafly.buttonText,
    fontSize: 20,
    fontWeight: '800',
    fontFamily: 'ui-rounded',
  },
});
