import { Feather } from '@expo/vector-icons';
import { router, usePathname, type Href } from 'expo-router';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Animated, BackHandler, Easing, Image, PanResponder, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { showAlert } from '../alert';
import { useAuth } from '../auth';
import { FONT } from '../theme';
import { S, type IconName } from '../ui';
import { useReduceMotion } from '../useReduceMotion';
import { completion, ProgressBar, profileApi, type Profile } from './profile';

let open = false;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
const setOpen = (value: boolean) => {
  open = value;
  listeners.forEach((listener) => listener());
};

export const openDrawer = () => setOpen(true);
const closeDrawer = () => setOpen(false);

type Entry = { icon: IconName; title: string; path: string };

const GROUPS: { title: string; items: Entry[] }[] = [
  {
    title: 'Workspace',
    items: [
      { icon: 'home', title: 'Dashboard', path: '/business' },
      { icon: 'globe', title: 'Websites', path: '/business/websites' },
      { icon: 'package', title: 'Manage content', path: '/business/manage' },
      { icon: 'inbox', title: 'Enquiries', path: '/business/enquiries' },
      { icon: 'plus-circle', title: 'Create website', path: '/business/create' },
      { icon: 'layout', title: 'Templates', path: '/business/templates' },
      { icon: 'bar-chart-2', title: 'Analytics', path: '/business/analytics' },
    ],
  },
  {
    title: 'Account',
    items: [
      { icon: 'user', title: 'Profile & settings', path: '/business/profile' },
      { icon: 'credit-card', title: 'Billing & plan', path: '/business/billing' },
      { icon: 'database', title: 'Credits wallet', path: '/business/credits' },
    ],
  },
  {
    title: 'More',
    items: [
      { icon: 'at-sign', title: 'Custom domain', path: '/business/domain' },
      { icon: 'tool', title: 'Hire us', path: '/business/hire' },
      { icon: 'help-circle', title: 'Help and support', path: '/business/support' },
    ],
  },
];

/** The side menu. It slides over whichever screen is open. */
export function Drawer() {
  const visible = useSyncExternalStore(subscribe, () => open);
  const { user, signOut } = useAuth();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reduce = useReduceMotion();
  const pathname = usePathname();
  const panel = Math.min(width * 0.82, 340);

  // Stays mounted while it slides out
  const [mounted, setMounted] = useState(false);
  const [profile, setProfile] = useState<Profile>();
  const [slide] = useState(() => new Animated.Value(0));

  if (visible && !mounted) setMounted(true);

  useEffect(() => {
    if (!mounted) return;
    Animated.timing(slide, {
      toValue: visible ? 1 : 0,
      // leaving is quicker than arriving
      duration: reduce ? 0 : visible ? 280 : 200,
      easing: visible ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished && !visible) setMounted(false);
    });
  }, [visible, mounted, reduce, slide]);

  useEffect(() => {
    if (!visible) return;
    profileApi.get().then((res) => setProfile(res.user), () => {});
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      closeDrawer();
      return true;
    });
    return () => back.remove();
  }, [visible]);

  // A drawer left open must not come back after the next sign in
  useEffect(() => closeDrawer, []);

  // Swipe the panel to the left to close it
  const swipe = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => g.dx < -10 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
    onPanResponderMove: (_, g) => slide.setValue(Math.max(0, 1 + Math.min(0, g.dx) / panel)),
    onPanResponderRelease: (_, g) => {
      if (g.dx < -panel * 0.3 || g.vx < -0.5) closeDrawer();
      else Animated.spring(slide, { toValue: 1, useNativeDriver: true, bounciness: 0 }).start();
    },
  });

  if (!mounted) return null;

  const go = (entry: Entry) => {
    closeDrawer();
    if (entry.path !== pathname) router.navigate(entry.path as Href);
  };

  const logout = () =>
    showAlert('Log out?', undefined, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: () => {
          closeDrawer();
          signOut();
        },
      },
    ]);

  const status = profile && completion(profile);

  return (
    <View style={styles.layer} accessibilityViewIsModal>
      <Animated.View style={[styles.layer, styles.backdrop, { opacity: slide }]}>
        <Pressable style={styles.flex} onPress={closeDrawer} accessibilityRole="button" accessibilityLabel="Close menu" />
      </Animated.View>

      <Animated.View
        {...swipe.panHandlers}
        style={[styles.panel, { width: panel, transform: [{ translateX: slide.interpolate({ inputRange: [0, 1], outputRange: [-panel, 0] }) }] }]}>
        <View style={[styles.head, { paddingTop: insets.top + 16 }]}>
          <View style={styles.brandRow}>
            <View style={styles.logo}>
              <Image source={require('../../assets/brand/mark.png')} style={styles.logoImage} resizeMode="contain" fadeDuration={0} />
            </View>
            <Text style={styles.brand}>PageEngine</Text>
            <Pressable onPress={closeDrawer} style={styles.close} accessibilityRole="button" accessibilityLabel="Close menu">
              <Feather name="x" size={22} color="#FFFFFF" />
            </Pressable>
          </View>
          <Text style={styles.name} numberOfLines={1}>
            {profile?.business_name || user?.business_name || user?.name}
          </Text>
          <Text style={styles.email} numberOfLines={1}>
            {user?.email}
          </Text>
          {status && status.done < status.total && (
            <Pressable
              onPress={() => go({ icon: 'user', title: '', path: '/business/profile' })}
              style={styles.progress}
              accessibilityRole="button"
              accessibilityLabel={`Profile ${status.percent} percent complete. Open profile`}>
              <Text style={styles.progressText}>Profile {status.percent}% complete</Text>
              <ProgressBar percent={status.percent} light />
            </Pressable>
          )}
        </View>

        <ScrollView contentContainerStyle={{ padding: 12, paddingBottom: insets.bottom + 16 }}>
          {GROUPS.map((group) => (
            <View key={group.title} style={{ marginBottom: 12 }}>
              <Text style={styles.group}>{group.title}</Text>
              {group.items.map((item) => {
                const active = item.path === pathname;
                return (
                  <Pressable
                    key={item.title}
                    onPress={() => go(item)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    style={({ pressed }) => [styles.item, active && styles.itemActive, pressed && !active && { backgroundColor: S.soft }]}>
                    <Feather name={item.icon} size={20} color={active ? '#FFFFFF' : S.green} />
                    <Text style={[styles.itemText, active && { color: '#FFFFFF' }]}>{item.title}</Text>
                  </Pressable>
                );
              })}
            </View>
          ))}
          <Pressable onPress={logout} style={styles.item} accessibilityRole="button">
            <Feather name="log-out" size={20} color={S.danger} />
            <Text style={[styles.itemText, { color: S.danger }]}>Log out</Text>
          </Pressable>
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  flex: { flex: 1 },
  backdrop: { backgroundColor: 'rgba(10,15,45,0.55)' },
  panel: { position: 'absolute', top: 0, bottom: 0, left: 0, backgroundColor: '#FFFFFF', borderTopRightRadius: 28, borderBottomRightRadius: 28, overflow: 'hidden', elevation: 24 },
  head: { paddingHorizontal: 20, paddingBottom: 20, backgroundColor: S.green },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 18 },
  logo: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  logoImage: { width: 28, height: 28 },
  brand: { flex: 1, fontFamily: FONT.extrabold, fontSize: 18, color: '#FFFFFF' },
  close: { width: 44, height: 44, marginRight: -10, alignItems: 'center', justifyContent: 'center' },
  name: { fontFamily: FONT.extrabold, fontSize: 18, color: '#FFFFFF' },
  email: { fontFamily: FONT.regular, fontSize: 13, color: '#C9D1FF', marginTop: 2 },
  progress: { gap: 8, marginTop: 14, padding: 12, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.1)' },
  progressText: { fontFamily: FONT.bold, fontSize: 13, color: '#FFFFFF' },
  group: { fontFamily: FONT.bold, fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: S.muted, paddingHorizontal: 12, paddingVertical: 8 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 48, paddingHorizontal: 12, borderRadius: 14 },
  itemActive: { backgroundColor: S.green },
  itemText: { flex: 1, fontFamily: FONT.bold, fontSize: 15, color: S.ink },
});
