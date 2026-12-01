import { Feather } from '@expo/vector-icons';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useEffect, useState } from 'react';
import { Animated, Keyboard, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FONT } from '../theme';
import { S, type IconName } from '../ui';
import { useReduceMotion } from '../useReduceMotion';
import { openDrawer } from './Drawer';

const ITEMS: Record<string, { label: string; icon: IconName }> = {
  index: { label: 'Home', icon: 'home' },
  websites: { label: 'Websites', icon: 'globe' },
  manage: { label: 'Manage', icon: 'package' },
  enquiries: { label: 'Enquiries', icon: 'inbox' },
};

/** A floating bar with a pill that slides to the open tab; "Menu" opens the side menu. */
export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const reduce = useReduceMotion();
  const [width, setWidth] = useState(0);
  const [position] = useState(() => new Animated.Value(state.index));
  const [typing, setTyping] = useState(false);
  const slot = width / (state.routes.length + 1);

  useEffect(() => {
    if (reduce) position.setValue(state.index);
    else Animated.spring(position, { toValue: state.index, useNativeDriver: true, speed: 18, bounciness: 6 }).start();
  }, [state.index, reduce, position]);

  // Out of the way while the keyboard is up
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setTyping(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setTyping(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  if (typing) return null;

  const item = (key: string, label: string, icon: IconName, active: boolean, onPress: () => void) => (
    <Pressable
      key={key}
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      accessibilityLabel={label}
      style={({ pressed }) => [styles.item, pressed && { transform: [{ scale: 0.94 }] }]}>
      <Feather name={icon} size={21} color={active ? '#FFFFFF' : '#5C6488'} />
      <Text style={[styles.label, active && { color: '#FFFFFF' }]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );

  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <View style={styles.bar}>
        <View style={styles.row} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
          {width > 0 && (
            <Animated.View style={[styles.pill, { width: slot, transform: [{ translateX: Animated.multiply(position, slot) }] }]} />
          )}
          {state.routes.map((route, index) => {
            const info = ITEMS[route.name];
            if (!info) return null;
            const active = state.index === index;
            return item(route.key, info.label, info.icon, active, () => {
              const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!active && !event.defaultPrevented) navigateToTab(route.key);
            });
          })}
          {item('menu', 'Menu', 'menu', false, openDrawer)}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 12, paddingTop: 6, backgroundColor: S.bg },
  bar: {
    padding: 6,
    borderRadius: 26,
    backgroundColor: '#FFFFFF',
    elevation: 10,
    shadowColor: '#101B5C',
    shadowOpacity: 0.14,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
  },
  row: { flexDirection: 'row' },
  pill: { position: 'absolute', top: 0, bottom: 0, left: 0, borderRadius: 20, backgroundColor: S.green },
  item: { flex: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center', gap: 3 },
  label: { fontFamily: FONT.bold, fontSize: 10, color: '#5C6488' },
});
