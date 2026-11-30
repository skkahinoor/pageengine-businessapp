import { Feather } from '@expo/vector-icons';
import { useState, useSyncExternalStore, type ReactNode } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { FONT } from '../theme';
import { Body, Btn, Card, Chip, Gate, Row, S, Screen, type IconName } from '../ui';
import { useLoad } from '../useLoad';
import { businessApi, openSite, type Website } from './data';

let chosenId = 0;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export function chooseWebsite(id: number) {
  chosenId = id;
  listeners.forEach((listener) => listener());
}

/** Screens that work on one website share this loading and the website picker. */
export function WebsiteScreen({ title, subtitle, children }: { title: string; subtitle?: string; children: (website: Website) => ReactNode }) {
  const { data, error, loading, reload } = useLoad(() => businessApi.dashboard());
  const id = useSyncExternalStore(subscribe, () => chosenId);
  const website = data?.pages.find((page) => page.id === id) ?? data?.pages[0];

  return (
    <Screen title={title} subtitle={subtitle} onRefresh={reload} refreshing={loading && !!data}>
      <Gate loading={loading} error={error} retry={reload} ready={!!data} />
      {data && !website && (
        <Card>
          <Body>Create your website first. You can do that on pageengine.in.</Body>
          <Btn title="Create website" icon="external-link" kind="primary" onPress={() => openSite('/pages/create')} />
        </Card>
      )}
      {data && data.pages.length > 1 && website && (
        <Row>
          {data.pages.map((page) => (
            <Chip key={page.id} label={page.business_name ?? page.slug} selected={page.id === website.id} onPress={() => chooseWebsite(page.id)} />
          ))}
        </Row>
      )}
      {website && children(website)}
    </Screen>
  );
}

/** Runs one change at a time and shows what went wrong. */
export function useAction(after?: () => Promise<unknown>) {
  const [busy, setBusy] = useState('');
  const run = async (name: string, action: () => Promise<unknown>) => {
    setBusy(name);
    try {
      await action();
      await after?.();
      return true;
    } catch (e) {
      Alert.alert('Something went wrong', e instanceof Error ? e.message : '');
      return false;
    } finally {
      setBusy('');
    }
  };
  return { busy, run };
}

export function Menu({ items }: { items: { icon: IconName; title: string; hint: string; onPress: () => void }[] }) {
  return (
    <Card>
      {items.map((item, index) => (
        <Pressable
          key={item.title}
          onPress={item.onPress}
          accessibilityRole="button"
          style={({ pressed }) => [styles.item, index > 0 && styles.divider, pressed && { opacity: 0.6 }]}>
          <Feather name={item.icon} size={20} color={S.green} />
          <View style={{ flex: 1 }}>
            <Body bold>{item.title}</Body>
            <Body small muted>
              {item.hint}
            </Body>
          </View>
          <Feather name="chevron-right" size={20} color={S.muted} />
        </Pressable>
      ))}
    </Card>
  );
}

export function Numbers({ items }: { items: [string, string][] }) {
  return (
    <View style={styles.numbers}>
      {items.map(([label, value]) => (
        <View key={label} style={styles.number}>
          <Text style={styles.value}>{value}</Text>
          <Body small bold center>
            {label}
          </Body>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  item: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 56 },
  divider: { borderTopWidth: 1, borderColor: S.border, paddingTop: 8 },
  numbers: { flexDirection: 'row', gap: 8 },
  number: { flex: 1, alignItems: 'center', padding: 10, borderWidth: 1, borderColor: S.border, borderRadius: 12, backgroundColor: '#FFFFFF' },
  value: { fontFamily: FONT.extrabold, fontSize: 22, color: S.ink },
});
