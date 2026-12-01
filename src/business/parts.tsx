import { Feather } from '@expo/vector-icons';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { showAlert } from '../alert';
import { FONT } from '../theme';
import { Body, Btn, Card, Gate, S, Screen, type IconName } from '../ui';
import { useLoad } from '../useLoad';
import { businessApi, openCreate, type Website } from './data';
import { useActiveWebsite, WebsiteSwitcher } from './websites';

/** Screens that work on one website share this loading and the website switcher. */
export function WebsiteScreen({ title, subtitle, children }: { title: string; subtitle?: string; children: (website: Website) => ReactNode }) {
  const { data, error, loading, reload } = useLoad(() => businessApi.dashboard());
  const website = useActiveWebsite(data?.pages);

  return (
    <Screen title={title} subtitle={subtitle} onRefresh={reload} refreshing={loading && !!data}>
      <Gate loading={loading} error={error} retry={reload} ready={!!data} />
      {data && !website && (
        <Card>
          <Body>Create your website first.</Body>
          <Btn title="Create website" icon="plus" kind="primary" onPress={() => openCreate()} />
        </Card>
      )}
      {data && website && <WebsiteSwitcher websites={data.pages} active={website} canCreate={data.can_create_website} />}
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
      showAlert('Something went wrong', e instanceof Error ? e.message : '', undefined, 'error');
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
