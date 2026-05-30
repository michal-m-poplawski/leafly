import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Leafly } from '@/constants/leafly';

type Props = {
  children: ReactNode;
};

/** White cloud-style thought bubble with a trailing tail, matching the mockup. */
export function ThoughtBubble({ children }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.cloud}>
        <Text style={styles.text}>{children}</Text>
      </View>
      <View style={styles.tail}>
        <View style={[styles.puff, styles.puffLg]} />
        <View style={[styles.puff, styles.puffSm]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
  },
  cloud: {
    backgroundColor: '#FFFFFF',
    borderRadius: 44,
    paddingHorizontal: 28,
    paddingVertical: 24,
    maxWidth: 320,
    shadowColor: '#2E5A1B',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
  },
  text: {
    fontSize: 18,
    lineHeight: 26,
    fontWeight: '700',
    color: Leafly.orange,
    textAlign: 'center',
    fontFamily: 'ui-rounded',
  },
  tail: {
    alignSelf: 'flex-start',
    marginLeft: 36,
    marginTop: 6,
    gap: 4,
  },
  puff: {
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
  },
  puffLg: {
    width: 18,
    height: 18,
  },
  puffSm: {
    width: 10,
    height: 10,
    marginLeft: 2,
  },
});
