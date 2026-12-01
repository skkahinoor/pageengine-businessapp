import { Image, Modal, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AlertHost } from '../alert';
import { Body, Btn, Row, S, ScreenHeader } from '../ui';
import type { Template } from './api';
import { getTemplateBlueprint } from './migrate';
import { Preview } from './Preview';
import { templateShot } from './TemplateCard';

type Props = { template: Template; businessName?: string; chooseLabel: string; onClose: () => void; onChoose: () => void };

/** The design's screenshot first, then every section with sample content. */
export function TemplatePreview({ template, businessName, chooseLabel, onClose, onChoose }: Props) {
  const insets = useSafeAreaInsets();
  const shot = templateShot(template);

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, paddingBottom: insets.bottom, backgroundColor: S.bg }}>
        <ScreenHeader title={template.name} subtitle="Sample content" />
        <ScrollView>
          {shot && (
            <View style={{ padding: 12, gap: 8 }}>
              <Image source={shot} style={{ width: '100%', aspectRatio: 3 / 2, borderRadius: 16 }} resizeMode="cover" />
              <Body small muted center>
                The design on a computer screen. Its sections follow below.
              </Body>
            </View>
          )}
          <Preview doc={getTemplateBlueprint(template.slug, businessName)} />
        </ScrollView>
        <Row style={{ padding: 12 }}>
          <Btn title="Close" icon="x" onPress={onClose} />
          <Btn title={chooseLabel} icon="check" kind="primary" onPress={onChoose} />
        </Row>
      </View>
      <AlertHost />
    </Modal>
  );
}
