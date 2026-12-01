import { Feather } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';

import { FONT } from '../theme';
import { Btn, Row, S } from '../ui';
import { imageUrl, type Template } from './api';
import { resolveTemplateCategory } from './migrate';

// Screenshots of each design itself
const SHOTS: Record<string, ImageSourcePropType> = {
  'education-academy': require('../../assets/templates/education-academy.jpg'),
  'coaching-scholar': require('../../assets/templates/coaching-scholar.jpg'),
  'coaching-spark': require('../../assets/templates/coaching-spark.jpg'),
  'ecommerce-store': require('../../assets/templates/ecommerce-store.jpg'),
  'ecommerce-sunset': require('../../assets/templates/ecommerce-sunset.jpg'),
  'gym-fitness': require('../../assets/templates/gym-fitness.jpg'),
  'gym-blaze': require('../../assets/templates/gym-blaze.jpg'),
  'gym-pulse': require('../../assets/templates/gym-pulse.jpg'),
  'cafe-restaurant': require('../../assets/templates/cafe-restaurant.jpg'),
  'cafe-brew': require('../../assets/templates/cafe-brew.jpg'),
  'restaurant-saffron': require('../../assets/templates/restaurant-saffron.jpg'),
  'hotel-resort': require('../../assets/templates/hotel-resort.jpg'),
};

// What the website lists for each category
const FEATURES: Record<string, string[]> = {
  education: ['Courses and syllabus', 'Faculty section', 'Admission form'],
  ecommerce: ['Product showcase', 'Order on WhatsApp', 'Customer reviews'],
  hotel: ['Rooms and rates', 'Date search', 'Booking form'],
  restaurant: ['Menu with prices', 'Table reservation', 'Chef specials'],
  gym: ['Class schedule', 'Coaches', 'Free trial form'],
  other: ['Lead form', 'Works on phones', 'SEO ready'],
};

/** A picture set by the admin comes first, then the screenshot kept in the app. */
export function templateShot(template: Template): ImageSourcePropType | null {
  const own = imageUrl(template.thumbnail);
  return own ? { uri: own } : (SHOTS[template.slug] ?? null);
}

export function TemplateImage({ template, onPress }: { template: Template; onPress?: () => void }) {
  const source = templateShot(template);
  return (
    <Pressable onPress={onPress} disabled={!onPress} accessibilityRole="imagebutton" accessibilityLabel={`${template.name} design`} style={styles.frame}>
      {source ? (
        <Image source={source} style={styles.image} resizeMode="cover" fadeDuration={150} />
      ) : (
        <View style={styles.empty}>
          <Feather name="layout" size={36} color={S.muted} />
        </View>
      )}
    </Pressable>
  );
}

type Props = {
  template: Template;
  onPreview: () => void;
  onChoose: () => void;
  /** Marks the design picked on the create screen. */
  selected?: boolean;
  chooseLabel: string;
};

export function TemplateCard({ template, onPreview, onChoose, selected, chooseLabel }: Props) {
  const category = template.business_category?.slug ?? resolveTemplateCategory(template.slug);

  return (
    <View style={[styles.card, selected && { borderColor: S.green }]}>
      <View>
        <TemplateImage template={template} onPress={onPreview} />
        <Text style={styles.category}>{(template.business_category?.name ?? category).toUpperCase()}</Text>
        {selected && (
          <View style={styles.tick}>
            <Feather name="check" size={18} color="#FFFFFF" />
          </View>
        )}
      </View>

      <View style={styles.body}>
        <Text style={styles.name}>{template.name}</Text>
        {!!template.description && (
          <Text style={styles.description} numberOfLines={2}>
            {template.description}
          </Text>
        )}
        <Row style={{ gap: 6 }}>
          {(FEATURES[category] ?? FEATURES.other).map((feature) => (
            <Text key={feature} style={styles.feature}>
              {feature}
            </Text>
          ))}
        </Row>
        <Row>
          <Btn title="Preview" icon="eye" label={`Preview ${template.name}`} onPress={onPreview} />
          <Btn title={chooseLabel} icon={selected ? 'check' : 'arrow-right'} kind="primary" label={`${chooseLabel} ${template.name}`} onPress={onChoose} />
        </Row>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#101B5C',
    shadowOpacity: 0.1,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
  },
  frame: { width: '100%', aspectRatio: 3 / 2, backgroundColor: '#E9EBF5' },
  image: { width: '100%', height: '100%' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  category: {
    position: 'absolute',
    left: 10,
    bottom: 10,
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#FFC53D',
    fontFamily: FONT.extrabold,
    fontSize: 10,
    letterSpacing: 0.6,
    color: '#10173F',
  },
  tick: { position: 'absolute', right: 10, top: 10, width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: S.green },
  body: { gap: 10, padding: 14 },
  name: { fontFamily: FONT.extrabold, fontSize: 17, color: S.ink },
  description: { fontFamily: FONT.regular, fontSize: 13, lineHeight: 19, color: S.muted },
  feature: { overflow: 'hidden', paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8, backgroundColor: S.soft, fontFamily: FONT.semibold, fontSize: 11, color: S.green },
});
