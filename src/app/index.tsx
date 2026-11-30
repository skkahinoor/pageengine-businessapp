import { Feather } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '../auth';
import { Button } from '../components/Button';
import { COLORS, FONT, NICHES } from '../theme';

// Placeholder home until the business dashboard is built
export default function Home() {
  const { user, signOut } = useAuth();
  const insets = useSafeAreaInsets();
  if (!user) return null;
  const theme = NICHES.business;

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <View style={[styles.header, { backgroundColor: theme.primary, paddingTop: insets.top + 24 }]}>
        <Text style={[styles.badge, { backgroundColor: theme.accent }]}>{user.business_category?.name ?? theme.label}</Text>
        <Text style={styles.hello} accessibilityRole="header">
          Hello, {user.name}
        </Text>
        <Text style={styles.email}>{user.business_name || user.email}</Text>
      </View>
      <View style={[styles.body, { paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.empty}>
          <Feather name={theme.icon} size={36} color={theme.primary} />
          <Text style={styles.emptyTitle}>{theme.label} dashboard is coming soon</Text>
          <Text style={styles.emptyText}>Until then, use your dashboard on pageengine.in.</Text>
        </View>
        <Button title="Log out" color={theme.accent} onPress={signOut} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingHorizontal: 24, paddingBottom: 28, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, gap: 8 },
  badge: {
    alignSelf: 'flex-start',
    overflow: 'hidden',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    fontFamily: FONT.extrabold,
    fontSize: 12,
    color: COLORS.ink,
  },
  hello: { fontFamily: FONT.extrabold, fontSize: 28, color: '#FFFFFF' },
  email: { fontFamily: FONT.regular, fontSize: 15, color: '#E7E9F5' },
  body: { flex: 1, padding: 24, gap: 16 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  emptyTitle: { fontFamily: FONT.bold, fontSize: 18, color: COLORS.ink, textAlign: 'center' },
  emptyText: { fontFamily: FONT.regular, fontSize: 15, lineHeight: 22, color: COLORS.muted, textAlign: 'center' },
});
