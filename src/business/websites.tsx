// The website switcher of the website's sidebar: one website is "active" and the screens show its data
import { Feather } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAuth } from '../auth';
import { FONT } from '../theme';
import { Btn, S, Sheet } from '../ui';
import { openCreate, type Website } from './data';

let chosenId = 0;
let storageKey = '';
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
const set = (id: number) => {
  chosenId = id;
  listeners.forEach((listener) => listener());
};

export function chooseWebsite(id: number) {
  set(id);
  if (storageKey) SecureStore.setItemAsync(storageKey, String(id)).catch(() => {});
}

/** Brings back the website this account had open last time. */
export function useRememberedWebsite() {
  const { user } = useAuth();
  useEffect(() => {
    if (!user) return;
    storageKey = `pe_website_${user.id}`;
    set(0);
    SecureStore.getItemAsync(storageKey).then((saved) => {
      if (saved && !chosenId) set(Number(saved));
    }, () => {});
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** The chosen website, or the first one when nothing (or a deleted one) is chosen. */
export function useActiveWebsite(websites: Website[] | undefined) {
  const id = useSyncExternalStore(subscribe, () => chosenId);
  return websites?.find((site) => site.id === id) ?? websites?.[0];
}

export const websiteName = (site: Website) => site.business_name ?? site.title ?? site.slug;

export function WebsiteSwitcher({ websites, active, canCreate }: { websites: Website[]; active: Website; canCreate: boolean }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        style={({ pressed }) => [styles.current, pressed && { opacity: 0.8 }]}
        accessibilityRole="button"
        accessibilityLabel={`Website ${websiteName(active)}. Switch website`}>
        <View style={styles.badge}>
          <Feather name="globe" size={18} color="#FFFFFF" />
        </View>
        <View style={styles.flex}>
          <Text style={styles.name} numberOfLines={1}>
            {websiteName(active)}
          </Text>
          <Text style={styles.sub} numberOfLines={1}>
            {[active.business_category?.name, active.status === 'published' ? 'Published' : 'Draft'].filter(Boolean).join(' · ')}
          </Text>
        </View>
        <Text style={styles.switch}>Switch</Text>
        <Feather name="chevron-down" size={18} color={S.green} />
      </Pressable>

      {open && (
        <Sheet title="Your websites" onClose={() => setOpen(false)}>
          {websites.map((site) => {
            const selected = site.id === active.id;
            return (
              <Pressable
                key={site.id}
                onPress={() => {
                  chooseWebsite(site.id);
                  setOpen(false);
                }}
                style={[styles.option, selected && styles.selected]}
                accessibilityRole="button"
                accessibilityState={{ selected }}>
                <View style={styles.flex}>
                  <Text style={styles.name} numberOfLines={1}>
                    {websiteName(site)}
                  </Text>
                  <Text style={styles.sub} numberOfLines={1}>
                    pageengine.in/{site.slug}
                  </Text>
                </View>
                {selected && <Feather name="check-circle" size={20} color={S.green} />}
              </Pressable>
            );
          })}
          <Btn
            title="Add new website"
            icon="plus"
            kind="primary"
            onPress={() => {
              setOpen(false);
              // The create screen explains the plan limit when there is no website left
              openCreate();
            }}
          />
          {!canCreate && <Text style={styles.sub}>Your plan has no website left. Upgrade to add more.</Text>}
        </Sheet>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  current: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 60, paddingHorizontal: 12, borderRadius: 18, borderWidth: 1.5, borderColor: S.border, backgroundColor: '#FFFFFF' },
  badge: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: S.green },
  name: { fontFamily: FONT.extrabold, fontSize: 15, color: S.ink },
  sub: { fontFamily: FONT.regular, fontSize: 12, color: S.muted },
  switch: { fontFamily: FONT.bold, fontSize: 12, color: S.green },
  option: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 14, borderWidth: 1.5, borderColor: S.border },
  selected: { borderColor: S.green, backgroundColor: S.soft },
});
