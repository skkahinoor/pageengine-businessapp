import { Feather } from '@expo/vector-icons';
import { Image, StyleSheet, Text, View, type TextStyle } from 'react-native';

import { FONT } from '../theme';
import { imageUrl } from './api';
import { THEMES, type BuilderTheme } from './themes';
import type { BuilderDocument, BuilderSection } from './types';

type Props = Record<string, unknown>;

const text = (value: unknown) => (typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '');
const list = (value: unknown) => (Array.isArray(value) ? (value as unknown[]) : []);

/** Themes may name gradients or CSS variables; the first plain colour is used. */
function color(value: unknown, fallback: string): string {
  const raw = text(value);
  return raw.match(/#[0-9a-fA-F]{3,8}|rgba?\([^)]*\)/)?.[0] ?? fallback;
}

type Colors = { page: string; card: string; border: string; heading: string; muted: string; accent: string; onAccent: string };

function palette(theme: BuilderTheme) {
  return {
    page: color(theme.pageBg, '#FFFFFF'),
    section: color(theme.sectionBg, color(theme.pageBg, '#FFFFFF')),
    alt: color(theme.sectionAltBg, '#F4F5F8'),
    card: color(theme.cardBg, '#FFFFFF'),
    border: color(theme.cardBorder, '#E4E4E9'),
    heading: color(theme.heading, '#10173F'),
    muted: color(theme.muted, '#5C6488'),
    accent: color(theme.accent, '#1D4ED8'),
    onAccent: color(theme.accentText, '#FFFFFF'),
    hero: color(theme.heroBg, '#10173F'),
    heroText: color(theme.heroText, '#FFFFFF'),
    heroMuted: color(theme.heroMuted, '#C9D1FF'),
    header: color(theme.headerBg, '#FFFFFF'),
    headerText: color(theme.headerText, '#10173F'),
  };
}

function Button({ label, c, outline }: { label: string; c: Colors; outline?: boolean }) {
  if (!label) return null;
  return (
    <View style={[styles.button, { borderColor: c.accent, backgroundColor: outline ? 'transparent' : c.accent }]}>
      <Text style={[styles.buttonText, { color: outline ? c.heading : c.onAccent }]}>{label}</Text>
    </View>
  );
}

/** A card of a list: feature, plan, review, question, number, coach, class... */
function ItemCard({ item, c }: { item: unknown; c: Colors }) {
  if (typeof item === 'string') return <Text style={[styles.body, { color: c.muted }]}>• {item}</Text>;
  const p = (item ?? {}) as Props;
  const picture = imageUrl(p.image ?? p.avatar ?? p.photo);
  const title = text(p.title ?? p.name ?? p.question ?? p.author ?? p.value ?? p.day ?? p.time);
  const sub = text(p.role ?? p.subtitle ?? (p.value ? p.label : ''));
  const body = text(p.quote ?? p.description ?? p.answer ?? p.bio ?? (p.value ? '' : p.label));
  const price = text(p.price);
  const points = list(p.details).length ? list(p.details).map(text) : text(p.features).split('\n').filter(Boolean);

  return (
    <View style={[styles.card, { backgroundColor: c.card, borderColor: p.highlighted ? c.accent : c.border }]}>
      {!!picture && <Image source={{ uri: picture }} style={styles.cardImage} />}
      {!!text(p.badge ?? p.tag) && <Text style={[styles.badge, { color: c.accent }]}>{text(p.badge ?? p.tag)}</Text>}
      {!!title && <Text style={[styles.cardTitle, { color: c.heading }]}>{title}</Text>}
      {!!sub && <Text style={[styles.small, { color: c.muted }]}>{sub}</Text>}
      {!!price && (
        <Text style={[styles.price, { color: c.accent }]}>
          {price} <Text style={styles.small}>{text(p.period ?? p.price_label)}</Text>
        </Text>
      )}
      {!!body && <Text style={[styles.body, { color: c.muted }]}>{body}</Text>}
      {points.map((point, i) => (
        <Text key={i} style={[styles.small, { color: c.muted }]}>
          ✓ {point}
        </Text>
      ))}
      <Button label={text(p.cta ?? p.linkText)} c={c} outline />
    </View>
  );
}

function Section({ section, theme }: { section: BuilderSection; theme: ReturnType<typeof palette> }) {
  const p = section.props as unknown as Props;
  const dark = section.type === 'hero' || p.bgStyle === 'dark';
  const accent = p.bgStyle === 'accent';
  const background = color(
    p.bgStyle === 'custom' ? p.customBgColor : '',
    dark ? theme.hero : accent ? theme.accent : p.bgStyle === 'muted' ? theme.alt : theme.section,
  );
  const c: Colors = {
    ...theme,
    heading: dark ? theme.heroText : accent ? theme.onAccent : color(p.customTextColor, theme.heading),
    muted: dark ? theme.heroMuted : accent ? theme.onAccent : theme.muted,
    accent: accent ? theme.onAccent : theme.accent,
    onAccent: accent ? theme.accent : theme.onAccent,
    card: dark || accent ? 'rgba(255,255,255,0.08)' : theme.card,
    border: dark || accent ? 'rgba(255,255,255,0.18)' : theme.border,
  };
  const center: TextStyle = { textAlign: 'center' };

  if (section.type === 'spacer') return <View style={{ height: 32, backgroundColor: background }} />;

  const eyebrow = text(p.eyebrow ?? p.badge);
  const heading = text(p.headline ?? p.heading);
  const sub = text(p.subheadline ?? p.subheading ?? p.body ?? p.text);
  const picture = imageUrl(p.backgroundImage ?? p.src ?? p.productImage ?? p.image);
  const video = text(p.url).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/)?.[1];
  const items = list(p.items ?? p.plans ?? p.members ?? p.classes ?? p.days);
  const fields = section.type === 'form' ? [p.nameLabel, p.emailLabel, p.phoneLabel, p.selectLabel, p.messageLabel].map(text).filter(Boolean) : [];

  return (
    <View style={[styles.section, { backgroundColor: background }]}>
      {!!eyebrow && <Text style={[styles.eyebrow, { color: c.accent }, center]}>{eyebrow}</Text>}
      {!!heading && (
        <Text style={[section.type === 'hero' ? styles.headline : styles.heading, { color: c.heading }, center]}>
          {heading}
          {!!text(p.headlineHighlight) && <Text style={{ color: c.accent }}> {text(p.headlineHighlight)}</Text>}
        </Text>
      )}
      {!!sub && <Text style={[styles.body, { color: c.muted }, p.align === 'left' ? null : center]}>{sub}</Text>}
      {!!picture && <Image source={{ uri: picture }} style={styles.picture} />}
      {!!video && <Image source={{ uri: `https://i.ytimg.com/vi/${video}/hqdefault.jpg` }} style={styles.picture} />}
      <Button label={text(p.ctaText ?? (section.type === 'form' ? '' : p.buttonText) ?? p.linkText)} c={c} />
      <Button label={text(p.ctaSecondary)} c={c} outline />
      {list(p.stats).map((item, i) => (
        <ItemCard key={`stat-${i}`} item={item} c={c} />
      ))}
      {items.map((item, i) => (
        <ItemCard key={i} item={item} c={c} />
      ))}
      {fields.map((label) => (
        <View key={label} style={[styles.field, { borderColor: c.border, backgroundColor: c.card }]}>
          <Text style={[styles.small, { color: c.muted }]}>{label}</Text>
        </View>
      ))}
      {section.type === 'form' && <Button label={text(p.buttonText)} c={c} />}
    </View>
  );
}

/** The website drawn with native views: its theme colours, text and images in the same order. */
export function Preview({ doc }: { doc: BuilderDocument }) {
  const theme = palette(THEMES[doc.theme] ?? THEMES.midnight);
  const { announcement, nav, footer } = doc;

  return (
    <View style={{ backgroundColor: theme.page }}>
      {!!announcement?.enabled && !!announcement.text && (
        <Text style={[styles.announcement, { backgroundColor: theme.accent, color: theme.onAccent }]}>{announcement.text}</Text>
      )}
      {nav && (
        <View style={[styles.nav, { backgroundColor: theme.header }]}>
          {imageUrl(nav.logoImage) ? <Image source={{ uri: imageUrl(nav.logoImage) }} style={styles.logo} resizeMode="contain" /> : null}
          <Text style={[styles.brand, { color: theme.headerText }]} numberOfLines={1}>
            {nav.brandText}
          </Text>
          <Feather name="menu" size={20} color={theme.headerText} />
        </View>
      )}
      {doc.sections
        .filter((section) => !section.props.hidden)
        .map((section) => (
          <Section key={section.id} section={section} theme={theme} />
        ))}
      {footer && (
        <View style={[styles.section, { backgroundColor: theme.hero }]}>
          <Text style={[styles.cardTitle, { color: theme.heroText }]}>{footer.brandText ?? nav?.brandText}</Text>
          {!!footer.tagline && <Text style={[styles.body, { color: theme.heroMuted }]}>{footer.tagline}</Text>}
          {[...(footer.links ?? []), ...(footer.col2Links ?? [])].map((link, i) => (
            <Text key={i} style={[styles.small, { color: theme.heroMuted }]}>
              {link.label}
            </Text>
          ))}
          {!!footer.copyrightText && <Text style={[styles.small, { color: theme.heroMuted }]}>{footer.copyrightText}</Text>}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  announcement: { padding: 8, fontFamily: FONT.bold, fontSize: 12, textAlign: 'center' },
  nav: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 14 },
  logo: { width: 28, height: 28 },
  brand: { flex: 1, fontFamily: FONT.extrabold, fontSize: 16 },
  section: { gap: 12, paddingHorizontal: 18, paddingVertical: 28 },
  eyebrow: { fontFamily: FONT.bold, fontSize: 11, letterSpacing: 1 },
  headline: { fontFamily: FONT.extrabold, fontSize: 28, lineHeight: 34 },
  heading: { fontFamily: FONT.extrabold, fontSize: 22, lineHeight: 28 },
  body: { fontFamily: FONT.regular, fontSize: 14, lineHeight: 21 },
  small: { fontFamily: FONT.regular, fontSize: 12, lineHeight: 18 },
  picture: { width: '100%', aspectRatio: 16 / 10, borderRadius: 14 },
  button: { alignSelf: 'center', paddingHorizontal: 20, paddingVertical: 11, borderRadius: 10, borderWidth: 1.5 },
  buttonText: { fontFamily: FONT.bold, fontSize: 14, textAlign: 'center' },
  card: { gap: 6, padding: 14, borderRadius: 14, borderWidth: 1 },
  cardImage: { width: '100%', aspectRatio: 16 / 10, borderRadius: 10 },
  badge: { fontFamily: FONT.bold, fontSize: 11 },
  cardTitle: { fontFamily: FONT.bold, fontSize: 16 },
  price: { fontFamily: FONT.extrabold, fontSize: 20 },
  field: { padding: 12, borderRadius: 10, borderWidth: 1 },
});
