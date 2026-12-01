import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { createContext, useContext, type ReactNode } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AlertHost } from './alert';
import { FONT } from './theme';

export type IconName = keyof typeof Feather.glyphMap;

export const S = {
  green: '#1A2C8F',
  lime: '#FFC53D',
  ink: '#14161F',
  muted: '#4B5270',
  bg: '#F5F6FC',
  border: '#D9DCEA',
  soft: '#EEF1FF',
  danger: '#B91C1C',
  dangerSoft: '#FEF2F2',
  warn: '#8A4B08',
  warnSoft: '#FEF3C7',
};

/** Opens the side menu; screens without a back button show it in their header. */
export const MenuContext = createContext<(() => void) | null>(null);

/** `green` is the niche's main colour and `lime` its accent. */
export const PaletteContext = createContext(S);
export const usePalette = () => useContext(PaletteContext);

type ScreenProps = {
  title: string;
  subtitle?: string;
  back?: boolean;
  children: ReactNode;
  onRefresh?: () => void;
  refreshing?: boolean;
  /** Fixed at the bottom, above the keyboard. */
  footer?: ReactNode;
};

export function ScreenHeader({ title, subtitle, back }: { title: string; subtitle?: string; back?: boolean }) {
  const insets = useSafeAreaInsets();
  const P = usePalette();
  const openMenu = useContext(MenuContext);

  return (
    <View style={[styles.header, { paddingTop: insets.top + 10, backgroundColor: P.green }]}>
      <StatusBar style="light" />
      {back && (
        <Pressable onPress={() => router.back()} style={styles.back} accessibilityRole="button" accessibilityLabel="Go back">
          <Feather name="arrow-left" size={22} color="#FFFFFF" />
        </Pressable>
      )}
      {!back && openMenu && (
        <Pressable onPress={openMenu} style={styles.menu} accessibilityRole="button" accessibilityLabel="Open menu">
          <Feather name="menu" size={22} color="#FFFFFF" />
        </Pressable>
      )}
      <View style={styles.flex}>
        <Text style={styles.title} accessibilityRole="header" numberOfLines={1}>
          {title}
        </Text>
        {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
    </View>
  );
}

export function Screen({ title, subtitle, back, children, onRefresh, refreshing, footer }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const P = usePalette();

  return (
    <View style={[styles.screen, { backgroundColor: P.bg }]}>
      <ScreenHeader title={title} subtitle={subtitle} back={back} />
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={P.green} /> : undefined}>
          {children}
        </ScrollView>
        {footer && <View style={[styles.footer, { paddingBottom: back ? insets.bottom + 10 : 10 }]}>{footer}</View>}
      </KeyboardAvoidingView>
    </View>
  );
}

export function Card({ children, title, icon, tone = 'white', style }: {
  children?: ReactNode;
  title?: string;
  icon?: IconName;
  tone?: 'white' | 'green' | 'lime';
  style?: StyleProp<ViewStyle>;
}) {
  const P = usePalette();
  const dark = tone === 'green';
  return (
    <View style={[styles.card, tone === 'green' && { backgroundColor: P.green }, tone === 'lime' && { backgroundColor: P.lime }, style]}>
      {!!title && (
        <View style={styles.cardHead}>
          {icon && <Feather name={icon} size={18} color={dark ? P.lime : P.green} />}
          <Text style={[styles.cardTitle, dark && { color: '#FFFFFF' }]} accessibilityRole="header">
            {title}
          </Text>
        </View>
      )}
      {children}
    </View>
  );
}

export function Body({ children, muted, light, bold, small, center }: {
  children: ReactNode;
  muted?: boolean;
  light?: boolean;
  bold?: boolean;
  small?: boolean;
  center?: boolean;
}) {
  return (
    <Text
      style={[
        styles.body,
        muted && { color: S.muted },
        light && { color: '#FFFFFF' },
        bold && { fontFamily: FONT.bold },
        small && { fontSize: 12, lineHeight: 18 },
        center && { textAlign: 'center' },
      ]}>
      {children}
    </Text>
  );
}

export function Btn({ title, onPress, icon, kind = 'secondary', disabled, busy, label }: {
  title?: string;
  onPress: () => void;
  icon?: IconName;
  kind?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  busy?: boolean;
  label?: string;
}) {
  const P = usePalette();
  const color = kind === 'primary' ? '#FFFFFF' : kind === 'danger' ? S.danger : S.ink;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || busy}
      accessibilityRole="button"
      accessibilityLabel={label ?? title}
      accessibilityState={{ disabled: !!disabled, busy: !!busy }}
      style={({ pressed }) => [
        styles.btn,
        kind === 'primary' && { backgroundColor: P.green, borderColor: P.green },
        kind === 'danger' && { borderColor: S.danger },
        pressed && { opacity: 0.75, transform: [{ scale: 0.98 }] },
        disabled && { opacity: 0.45 },
      ]}>
      {busy ? <ActivityIndicator size="small" color={color} /> : icon && <Feather name={icon} size={16} color={color} />}
      {!!title && <Text style={[styles.btnText, { color }]}>{title}</Text>}
    </Pressable>
  );
}

export function Chip({ label, selected, locked, onPress, disabled }: {
  label: string;
  selected?: boolean;
  locked?: boolean;
  onPress: () => void;
  disabled?: boolean;
}) {
  const P = usePalette();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || locked}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected, disabled: !!(disabled || locked) }}
      accessibilityLabel={locked ? `${label}, paid plan` : label}
      style={[styles.chip, selected && { backgroundColor: P.green, borderColor: P.green }, (locked || disabled) && { opacity: 0.5 }]}>
      {locked && <Feather name="lock" size={12} color={S.ink} />}
      <Text style={[styles.chipText, selected && { color: '#FFFFFF' }]}>{label}</Text>
    </Pressable>
  );
}

export const Row = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => <View style={[styles.row, style]}>{children}</View>;

export function Input({ label, ...props }: TextInputProps & { label: string }) {
  const P = usePalette();
  return (
    <View style={{ gap: 5 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...props}
        accessibilityLabel={label}
        placeholderTextColor="#6B756F"
        selectionColor={P.green}
        style={[styles.input, props.multiline && styles.multiline, props.editable === false && { opacity: 0.6 }]}
      />
    </View>
  );
}

export function Note({ children, tone = 'info' }: { children: ReactNode; tone?: 'info' | 'warn' | 'error' }) {
  const P = usePalette();
  const color = tone === 'error' ? S.danger : tone === 'warn' ? S.warn : P.green;
  const backgroundColor = tone === 'error' ? S.dangerSoft : tone === 'warn' ? S.warnSoft : P.soft;
  return (
    <View style={[styles.note, { backgroundColor }]} accessibilityRole={tone === 'error' ? 'alert' : undefined}>
      <Feather name={tone === 'info' ? 'info' : 'alert-circle'} size={16} color={color} />
      <Text style={[styles.noteText, { color }]}>{children}</Text>
    </View>
  );
}

/** Spinner on first load, a retry button when it failed. */
export function Gate({ loading, error, retry, ready }: { loading: boolean; error: string; retry: () => void; ready: boolean }) {
  const P = usePalette();
  if (ready) return error ? <Note tone="error">{error}</Note> : null;
  if (loading) return <ActivityIndicator size="large" color={P.green} style={{ marginTop: 40 }} />;
  return (
    <Card>
      <Body>{error || 'Could not load.'}</Body>
      <Btn title="Try again" icon="refresh-cw" onPress={retry} />
    </Card>
  );
}

/** Bottom popup. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const insets = useSafeAreaInsets();

  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.backdrop} behavior="padding">
        <Pressable style={styles.flex} onPress={onClose} accessibilityLabel="Close" />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.sheetHead}>
            <Text style={styles.sheetTitle} accessibilityRole="header">
              {title}
            </Text>
            <Pressable onPress={onClose} style={styles.close} accessibilityRole="button" accessibilityLabel="Close">
              <Feather name="x" size={22} color={S.ink} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={{ gap: 10 }} keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
      <AlertHost />
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(8,20,16,0.55)' },
  sheet: { maxHeight: '85%', gap: 12, padding: 16, backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  sheetHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sheetTitle: { flex: 1, fontFamily: FONT.extrabold, fontSize: 19, color: S.ink },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: S.border, borderRadius: 12 },
  screen: { flex: 1, backgroundColor: S.bg },
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingBottom: 18, backgroundColor: S.green, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  menu: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.14)' },
  back: { width: 44, height: 44, marginLeft: -10, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: FONT.extrabold, fontSize: 22, color: '#FFFFFF' },
  subtitle: { fontFamily: FONT.regular, fontSize: 13, lineHeight: 18, color: '#DBE1FF' },
  content: { padding: 16, gap: 14, paddingBottom: 32 },
  footer: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingTop: 10, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderColor: S.border },
  card: {
    gap: 10,
    padding: 16,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    elevation: 2,
    shadowColor: '#101B5C',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { flex: 1, fontFamily: FONT.extrabold, fontSize: 16, color: S.ink },
  body: { fontFamily: FONT.regular, fontSize: 14, lineHeight: 21, color: S.ink },
  btn: {
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 46,
    minWidth: 46,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    borderColor: S.border,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
  },
  btnText: { fontFamily: FONT.bold, fontSize: 14 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minHeight: 44,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    borderColor: S.border,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
  },
  chipText: { fontFamily: FONT.bold, fontSize: 13, color: S.ink },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  label: { fontFamily: FONT.bold, fontSize: 13, color: S.ink },
  input: {
    minHeight: 48,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1.5,
    borderColor: S.border,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    fontFamily: FONT.regular,
    fontSize: 16,
    color: S.ink,
  },
  multiline: { minHeight: 100, textAlignVertical: 'top' },
  note: { flexDirection: 'row', gap: 8, padding: 12, borderRadius: 12 },
  noteText: { flex: 1, fontFamily: FONT.semibold, fontSize: 13, lineHeight: 19 },
});
