import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';

import { FONT } from '../theme';
import { useReduceMotion } from '../useReduceMotion';

const TRACK = 160;

export function SplashView() {
  const reduce = useReduceMotion();
  const [mark] = useState(() => new Animated.Value(0));
  const [text] = useState(() => new Animated.Value(0));
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (reduce) {
      mark.setValue(1);
      text.setValue(1);
      progress.setValue(1);
      return;
    }
    Animated.parallel([
      Animated.sequence([
        Animated.spring(mark, { toValue: 1, friction: 7, tension: 55, useNativeDriver: true }),
        Animated.timing(text, { toValue: 1, duration: 360, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
      Animated.timing(progress, { toValue: 1, duration: 2000, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, [reduce, mark, text, progress]);

  const rise = { opacity: text, transform: [{ translateY: text.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] };

  return (
    <View style={styles.screen} accessible accessibilityLabel="PageEngine Business is loading">
      <StatusBar style="light" />
      <View style={[styles.glow, styles.glowTop]} />
      <View style={[styles.glow, styles.glowBottom]} />

      <Animated.View style={[styles.tile, { opacity: mark, transform: [{ scale: mark.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) }] }]}>
        <Animated.Image source={require('../../assets/brand/mark.png')} resizeMode="contain" style={styles.mark} fadeDuration={0} />
      </Animated.View>

      <Animated.View style={[styles.words, rise]}>
        <Text style={styles.name}>
          Page<Text style={styles.nameAccent}>Engine</Text>
        </Text>
        <Text style={styles.pill}>BUSINESS</Text>
      </Animated.View>

      <Animated.View style={[styles.footer, rise]}>
        <View style={styles.track}>
          <Animated.View
            style={[styles.bar, { transform: [{ translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [-TRACK, 0] }) }] }]}
          />
        </View>
        <Text style={styles.tagline}>WE BUILD · LAUNCH · GROW</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#101B5C', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  glow: { position: 'absolute', width: 420, height: 420, borderRadius: 210 },
  glowTop: { top: -170, right: -150, backgroundColor: 'rgba(36,76,220,0.45)' },
  glowBottom: { bottom: -210, left: -170, backgroundColor: 'rgba(255,197,61,0.16)' },
  tile: {
    width: 136,
    height: 136,
    borderRadius: 36,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 14,
    shadowColor: '#000000',
    shadowOpacity: 0.3,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 14 },
  },
  mark: { width: 90, height: 90 },
  words: { alignItems: 'center', gap: 14, marginTop: 28 },
  name: { fontFamily: FONT.extrabold, fontSize: 36, color: '#FFFFFF', letterSpacing: -0.8 },
  nameAccent: { color: '#5AB4FF' },
  pill: {
    overflow: 'hidden',
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#FFC53D',
    fontFamily: FONT.extrabold,
    fontSize: 12,
    letterSpacing: 3,
    color: '#10173F',
  },
  footer: { position: 'absolute', bottom: 64, alignItems: 'center', gap: 16 },
  track: { width: TRACK, height: 4, borderRadius: 2, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.18)' },
  bar: { width: TRACK, height: 4, borderRadius: 2, backgroundColor: '#FFC53D' },
  tagline: { fontFamily: FONT.semibold, fontSize: 11, color: '#C9D1FF', letterSpacing: 3 },
});
