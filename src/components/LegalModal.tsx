import { Feather } from '@expo/vector-icons';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AlertHost } from '../alert';
import { LEGAL, type LegalDoc } from '../legal';
import { COLORS, FONT } from '../theme';

export function LegalModal({ doc, onClose }: { doc: LegalDoc | null; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const page = doc ? LEGAL[doc] : null;

  return (
    <Modal visible={!!page} animationType="slide" onRequestClose={onClose}>
      {page && (
        <View style={[styles.screen, { paddingTop: insets.top + 8 }]}>
          <View style={styles.head}>
            <View style={styles.flex}>
              <Text style={styles.title} accessibilityRole="header">
                {page.title}
              </Text>
              <Text style={styles.updated}>{page.updated}</Text>
            </View>
            <Pressable onPress={onClose} style={styles.close} accessibilityRole="button" accessibilityLabel="Close">
              <Feather name="x" size={22} color={COLORS.ink} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
            {page.lines.map((line, i) =>
              line.startsWith('## ') ? (
                <Text key={i} style={styles.heading} accessibilityRole="header">
                  {line.slice(3)}
                </Text>
              ) : (
                <Text key={i} style={styles.text}>
                  {line}
                </Text>
              ),
            )}
          </ScrollView>
        </View>
      )}
      <AlertHost />
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  flex: { flex: 1 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 20, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  title: { fontFamily: FONT.extrabold, fontSize: 20, color: COLORS.ink },
  updated: { fontFamily: FONT.regular, fontSize: 12, color: COLORS.muted },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  content: { padding: 20, gap: 10 },
  heading: { fontFamily: FONT.extrabold, fontSize: 16, color: COLORS.ink, marginTop: 10 },
  text: { fontFamily: FONT.regular, fontSize: 14, lineHeight: 22, color: COLORS.muted },
});
