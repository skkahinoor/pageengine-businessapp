// The app's own popup, used in place of the phone's alert on Android and iOS.
// Call showAlert like Alert.alert.
import { Feather } from '@expo/vector-icons';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Animated, Easing, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { FONT } from './theme';
import { useReduceMotion } from './useReduceMotion';

export type AlertButton = { text: string; style?: 'default' | 'cancel' | 'destructive'; onPress?: () => void };
export type AlertTone = 'info' | 'success' | 'error';
type Popup = { id: number; title: string; message?: string; buttons: AlertButton[]; tone: AlertTone };

let queue: Popup[] = [];
let hosts: number[] = [];
let ids = 0;
const listeners = new Set<() => void>();
const changed = () => listeners.forEach((listener) => listener());
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export function showAlert(title: string, message?: string, buttons?: AlertButton[], tone: AlertTone = 'info') {
  queue = [...queue, { id: ++ids, title, message, tone, buttons: buttons?.length ? buttons : [{ text: 'OK' }] }];
  changed();
}

function close(popup: Popup, button?: AlertButton) {
  queue = queue.filter((item) => item.id !== popup.id);
  changed();
  button?.onPress?.();
}

const LOOK = {
  info: { icon: 'info', color: '#1A2C8F', soft: '#EEF1FF' },
  success: { icon: 'check', color: '#0F7B4F', soft: '#E3F6EC' },
  error: { icon: 'alert-triangle', color: '#B91C1C', soft: '#FEF2F2' },
  danger: { icon: 'trash-2', color: '#B91C1C', soft: '#FEF2F2' },
  question: { icon: 'help-circle', color: '#1A2C8F', soft: '#EEF1FF' },
} as const;

function Card({ popup }: { popup: Popup }) {
  const reduce = useReduceMotion();
  const [shown] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(shown, { toValue: 1, duration: reduce ? 0 : 200, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [shown, reduce]);

  const cancel = popup.buttons.find((button) => button.style === 'cancel');
  const destructive = popup.buttons.some((button) => button.style === 'destructive');
  const look = LOOK[destructive ? 'danger' : popup.buttons.length > 1 && popup.tone === 'info' ? 'question' : popup.tone];
  // Back button and tapping outside never run an action the user did not pick
  const dismiss = popup.buttons.length === 1 ? () => close(popup, popup.buttons[0]) : cancel ? () => close(popup, cancel) : undefined;

  return (
    <Modal transparent visible animationType="none" statusBarTranslucent onRequestClose={() => dismiss?.()}>
      <Animated.View style={[styles.backdrop, { opacity: shown }]}>
        <Pressable style={styles.fill} onPress={dismiss} accessible={false} />
        <Animated.View
          style={[styles.card, { transform: [{ scale: shown.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) }] }]}
          accessibilityViewIsModal
          accessibilityRole="alert">
          <View style={[styles.icon, { backgroundColor: look.soft }]}>
            <Feather name={look.icon} size={26} color={look.color} />
          </View>
          <Text style={styles.title}>{popup.title}</Text>
          {!!popup.message && (
            <ScrollView style={styles.scroll}>
              <Text style={styles.message} selectable>
                {popup.message}
              </Text>
            </ScrollView>
          )}
          <View style={[styles.buttons, popup.buttons.length > 2 && styles.stacked]}>
            {popup.buttons.map((button) => {
              const quiet = button.style === 'cancel';
              const background = quiet ? '#FFFFFF' : button.style === 'destructive' ? '#B91C1C' : '#1A2C8F';
              return (
                <Pressable
                  key={button.text}
                  onPress={() => close(popup, button)}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.button, popup.buttons.length <= 2 && styles.fill, { backgroundColor: background }, quiet && styles.quiet, pressed && styles.pressed]}>
                  <Text style={[styles.buttonText, quiet && { color: '#14161F' }]}>{button.text}</Text>
                </Pressable>
              );
            })}
          </View>
        </Animated.View>
        <View style={styles.fill} />
      </Animated.View>
    </Modal>
  );
}

/**
 * Put one at the root and one inside every Modal: the newest one draws the popup,
 * so it is never hidden behind an open sheet (iOS cannot show a popup over one otherwise).
 */
export function AlertHost() {
  const [host] = useState(() => ++ids);
  const state = useSyncExternalStore(subscribe, () => (hosts[hosts.length - 1] === host ? queue[0] : undefined));

  useEffect(() => {
    hosts = [...hosts, host];
    changed();
    return () => {
      hosts = hosts.filter((item) => item !== host);
      changed();
    };
  }, [host]);

  return state ? <Card key={state.id} popup={state} /> : null;
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  backdrop: { flex: 1, paddingHorizontal: 28, backgroundColor: 'rgba(10,15,45,0.6)' },
  card: { alignItems: 'center', gap: 12, maxHeight: '75%', padding: 22, borderRadius: 26, backgroundColor: '#FFFFFF', elevation: 12 },
  icon: { width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: FONT.extrabold, fontSize: 19, lineHeight: 26, color: '#14161F', textAlign: 'center' },
  scroll: { flexGrow: 0, flexShrink: 1, alignSelf: 'stretch' },
  message: { fontFamily: FONT.regular, fontSize: 14, lineHeight: 21, color: '#4B5270', textAlign: 'center' },
  buttons: { flexDirection: 'row', alignSelf: 'stretch', gap: 10, marginTop: 6 },
  stacked: { flexDirection: 'column' },
  button: { minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14, borderRadius: 14 },
  quiet: { borderWidth: 1.5, borderColor: '#D9DCEA' },
  pressed: { opacity: 0.8, transform: [{ scale: 0.98 }] },
  buttonText: { fontFamily: FONT.bold, fontSize: 15, color: '#FFFFFF' },
});
