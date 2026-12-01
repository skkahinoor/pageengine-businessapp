// Copied from the website (frontend/src/lib/builder/themes.ts) so the app builds the same content. Keep them in step.
type CSSProperties = Record<string, string | number | undefined>
import type { TypographySettings } from './types'

export type { TypographySettings }

export type ThemeId = 'midnight' | 'navy' | 'paper' | 'purple' | 'emerald' | 'rose' | 'slate' | 'teal' | 'lime' | 'luxury' | 'sunset' | 'blaze' | 'pulse' | 'scholar' | 'spark' | 'brew' | 'saffron'

export interface BuilderTheme {
  id: ThemeId
  label: string
  pageBg: string
  headerBg: string
  headerText: string
  headerBorder: string
  heroBg: string
  heroText: string
  heroMuted: string
  accent: string
  accentText: string
  sectionBg: string
  sectionAltBg: string
  cardBg: string
  cardBorder: string
  heading: string
  muted: string
  ctaBg: string
  ctaText: string
  headingFont?: string
  bodyFont?: string
  fontFamily?: string
  /** Extra CSS variables. Ecommerce components read --ec-* and fall back to the Nova Luxe colors. */
  vars?: Record<string, string>
}

export const THEMES: Record<ThemeId, BuilderTheme> = {
  midnight: {
    id: 'midnight',
    label: 'Midnight Amber',
    pageBg: '#0a0a0a',
    headerBg: '#ffffff',
    headerText: '#0f172a',
    headerBorder: '#e5e7eb',
    heroBg: '#0a0a0a',
    heroText: '#ffffff',
    heroMuted: '#d4d4d4',
    accent: '#f59e0b',
    accentText: '#0a0a0a',
    sectionBg: '#0a0a0a',
    sectionAltBg: '#171717',
    cardBg: '#171717',
    cardBorder: '#262626',
    heading: '#f5f5f5',
    muted: '#a3a3a3',
    ctaBg: '#f59e0b',
    ctaText: '#0a0a0a',
  },
  navy: {
    id: 'navy',
    label: 'Deep Sapphire Navy',
    pageBg: '#090e17',
    headerBg: 'rgba(15, 23, 42, 0.90)',
    headerText: '#f8fafc',
    headerBorder: 'rgba(56, 189, 248, 0.20)',
    heroBg: '#090e17',
    heroText: '#f8fafc',
    heroMuted: '#94a3b8',
    accent: '#38bdf8',
    accentText: '#090e17',
    sectionBg: '#090e17',
    sectionAltBg: '#0f172a',
    cardBg: '#0f172a',
    cardBorder: 'rgba(56, 189, 248, 0.20)',
    heading: '#f8fafc',
    muted: '#94a3b8',
    ctaBg: '#38bdf8',
    ctaText: '#090e17',
  },
  paper: {
    id: 'paper',
    label: 'SaaS Paper',
    pageBg: '#ffffff',
    headerBg: '#ffffff',
    headerText: '#0f172a',
    headerBorder: '#e5e7eb',
    heroBg: '#ffffff',
    heroText: '#0F2340',
    heroMuted: '#5b6b80',
    accent: '#3b82f6',
    accentText: '#ffffff',
    sectionBg: '#ffffff',
    sectionAltBg: '#f8fafc',
    cardBg: '#ffffff',
    cardBorder: 'rgba(15,35,64,0.10)',
    heading: '#0F2340',
    muted: 'rgba(15,35,64,0.65)',
    ctaBg: '#3b82f6',
    ctaText: '#ffffff',
  },
  purple: {
    id: 'purple',
    label: 'Mobile App Neon',
    pageBg: '#09080e',
    headerBg: '#ffffff',
    headerText: '#0f172a',
    headerBorder: '#e5e7eb',
    heroBg: '#0d0b14',
    heroText: '#ffffff',
    heroMuted: '#d8b4fe',
    accent: '#a855f7',
    accentText: '#ffffff',
    sectionBg: '#09080e',
    sectionAltBg: '#13101c',
    cardBg: '#13101c',
    cardBorder: 'rgba(168,85,247,0.18)',
    heading: '#faf5ff',
    muted: '#c084fc',
    ctaBg: '#a855f7',
    ctaText: '#ffffff',
  },
  emerald: {
    id: 'emerald',
    label: 'Horizon Executive Academy',
    pageBg: '#0a0f0d',
    headerBg: '#0f1412',
    headerText: '#dfe4e0',
    headerBorder: 'rgba(60, 74, 66, 0.45)',
    heroBg: '#0f1412',
    heroText: '#dfe4e0',
    heroMuted: '#bbcabf',
    accent: '#10b981',
    accentText: '#002113',
    sectionBg: '#0f1412',
    sectionAltBg: '#111a16',
    cardBg: '#111a16',
    cardBorder: 'rgba(60, 74, 66, 0.45)',
    heading: '#dfe4e0',
    muted: '#bbcabf',
    ctaBg: '#10b981',
    ctaText: '#002113',
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    headingFont: "'Plus Jakarta Sans', sans-serif",
    bodyFont: "'Plus Jakarta Sans', sans-serif",
  },
  rose: {
    id: 'rose',
    label: 'NOVA LUXE Atelier',
    pageBg: '#131315',
    headerBg: '#1c1b1d',
    headerText: '#e5e1e4',
    headerBorder: 'rgba(91, 64, 65, 0.35)',
    heroBg: '#131315',
    heroText: '#e5e1e4',
    heroMuted: '#e3bdbf',
    accent: '#ff516a',
    accentText: '#5b0017',
    sectionBg: '#131315',
    sectionAltBg: '#1c1b1d',
    cardBg: '#1c1b1d',
    cardBorder: 'rgba(91, 64, 65, 0.40)',
    heading: '#e5e1e4',
    muted: '#e3bdbf',
    ctaBg: '#ff516a',
    ctaText: '#ffffff',
    headingFont: "'Bodoni Moda', serif",
    bodyFont: "'Plus Jakarta Sans', sans-serif",
    fontFamily: "'Plus Jakarta Sans', sans-serif",
  },
  sunset: {
    id: 'sunset',
    label: 'Sunset Market',
    pageBg: '#fffaf2',
    headerBg: '#fffdf8',
    headerText: '#241609',
    headerBorder: 'rgba(232, 200, 165, 0.7)',
    heroBg: '#fff5e6',
    heroText: '#241609',
    heroMuted: '#6f5b4b',
    accent: '#d9480f',
    accentText: '#ffffff',
    sectionBg: '#fffaf2',
    sectionAltBg: '#fff2e0',
    cardBg: '#ffffff',
    cardBorder: 'rgba(232, 200, 165, 0.8)',
    heading: '#241609',
    muted: '#6f5b4b',
    ctaBg: '#d9480f',
    ctaText: '#ffffff',
    headingFont: "'Quicksand', sans-serif",
    bodyFont: "'Quicksand', sans-serif",
    fontFamily: "'Quicksand', sans-serif",
    vars: {
      // PageEngine's own font, also for the small "mono" labels
      '--font-sans': "'Quicksand', sans-serif",
      '--font-mono': "'Quicksand', sans-serif",
      '--ec-bg': '#fffaf2',
      '--ec-surface': '#ffffff',
      '--ec-surface-2': '#fdf0dd',
      '--ec-text': '#2b1d12',
      '--ec-strong': '#241609',
      '--ec-muted': '#6f5b4b',
      '--ec-primary': '#d9480f',
      '--ec-primary-hover': '#c2410c',
      '--ec-on-primary': '#ffffff',
      '--ec-accent': '#c2410c',
      '--ec-success': '#2b8a3e',
      '--ec-bg-rgb': '255, 250, 242',
      '--ec-secondary-btn': '#ffffff',
      '--ec-on-whatsapp': '#ffffff',
      '--ec-line-rgb': '214, 158, 102',
      '--ec-primary-rgb': '217, 72, 15',
      '--ec-accent-rgb': '194, 65, 12',
      '--ec-success-rgb': '43, 138, 62',
    },
  },
  blaze: {
    id: 'blaze',
    label: 'Blaze Strength',
    pageBg: '#0c0a0a',
    headerBg: '#0c0a0a',
    headerText: '#fff7f4',
    headerBorder: 'rgba(120, 70, 60, 0.35)',
    heroBg: '#0c0a0a',
    heroText: '#fff7f4',
    heroMuted: '#c4aca6',
    accent: '#ff4d2e',
    accentText: '#140502',
    sectionBg: '#0c0a0a',
    sectionAltBg: '#151010',
    cardBg: '#1a1414',
    cardBorder: 'rgba(255, 77, 46, 0.22)',
    heading: '#fff7f4',
    muted: '#c4aca6',
    ctaBg: '#ff4d2e',
    ctaText: '#140502',
    headingFont: "'Montserrat', sans-serif",
    bodyFont: "'Inter', sans-serif",
    fontFamily: "'Inter', sans-serif",
    vars: {
      '--ec-bg': '#0c0a0a',
      '--ec-surface': '#1a1414',
      '--ec-surface-2': '#151010',
      '--ec-text': '#fff7f4',
      '--ec-strong': '#fff7f4',
      '--ec-muted': '#c4aca6',
      '--ec-primary': '#ff4d2e',
      '--ec-primary-hover': '#ff6a4f',
      '--ec-on-primary': '#140502',
      '--ec-accent': '#ff4d2e',
      '--ec-success': '#ff4d2e',
      '--ec-bg-rgb': '12, 10, 10',
      '--ec-line-rgb': '120, 70, 60',
      '--ec-primary-rgb': '255, 77, 46',
      '--ec-accent-rgb': '255, 77, 46',
      '--ec-success-rgb': '255, 77, 46',
    },
  },
  pulse: {
    id: 'pulse',
    label: 'Pulse Studio',
    pageBg: '#f8f7ff',
    headerBg: '#ffffff',
    headerText: '#1c1740',
    headerBorder: 'rgba(150, 138, 220, 0.35)',
    heroBg: '#f8f7ff',
    heroText: '#1c1740',
    heroMuted: '#5f5a80',
    accent: '#5b3df5',
    accentText: '#ffffff',
    sectionBg: '#f8f7ff',
    sectionAltBg: '#efecff',
    cardBg: '#ffffff',
    cardBorder: 'rgba(91, 61, 245, 0.16)',
    heading: '#1c1740',
    muted: '#5f5a80',
    ctaBg: '#5b3df5',
    ctaText: '#ffffff',
    headingFont: "'Quicksand', sans-serif",
    bodyFont: "'Quicksand', sans-serif",
    fontFamily: "'Quicksand', sans-serif",
    vars: {
      '--font-sans': "'Quicksand', sans-serif",
      '--font-mono': "'Quicksand', sans-serif",
      '--ec-bg': '#f8f7ff',
      '--ec-surface': '#ffffff',
      '--ec-surface-2': '#efecff',
      '--ec-text': '#1c1740',
      '--ec-strong': '#1c1740',
      '--ec-muted': '#5f5a80',
      '--ec-primary': '#5b3df5',
      '--ec-primary-hover': '#4a2fd6',
      '--ec-on-primary': '#ffffff',
      '--ec-accent': '#5b3df5',
      '--ec-success': '#5b3df5',
      '--ec-bg-rgb': '248, 247, 255',
      '--ec-line-rgb': '150, 138, 220',
      '--ec-primary-rgb': '91, 61, 245',
      '--ec-accent-rgb': '91, 61, 245',
      '--ec-success-rgb': '91, 61, 245',
    },
  },
  scholar: {
    id: 'scholar',
    label: 'Scholar Blue',
    pageBg: '#ffffff',
    headerBg: '#ffffff',
    headerText: '#0f1f45',
    headerBorder: 'rgba(130, 156, 214, 0.35)',
    heroBg: '#f2f6ff',
    heroText: '#0f1f45',
    heroMuted: '#52607d',
    accent: '#1d4ed8',
    accentText: '#ffffff',
    sectionBg: '#ffffff',
    sectionAltBg: '#f2f6ff',
    cardBg: '#ffffff',
    cardBorder: 'rgba(29, 78, 216, 0.16)',
    heading: '#0f1f45',
    muted: '#52607d',
    ctaBg: '#1d4ed8',
    ctaText: '#ffffff',
    headingFont: "'Poppins', sans-serif",
    bodyFont: "'Poppins', sans-serif",
    fontFamily: "'Poppins', sans-serif",
    vars: {
      '--font-sans': "'Poppins', sans-serif",
      '--font-mono': "'Poppins', sans-serif",
      '--ec-bg': '#ffffff',
      '--ec-surface': '#ffffff',
      '--ec-surface-2': '#f2f6ff',
      '--ec-text': '#0f1f45',
      '--ec-strong': '#0f1f45',
      '--ec-muted': '#52607d',
      '--ec-primary': '#d97706',
      '--ec-primary-hover': '#d97706',
      '--ec-on-primary': '#ffffff',
      '--ec-accent': '#1d4ed8',
      '--ec-success': '#1d4ed8',
      '--ec-bg-rgb': '255, 255, 255',
      '--ec-line-rgb': '130, 156, 214',
      '--ec-primary-rgb': '217, 119, 6',
      '--ec-accent-rgb': '29, 78, 216',
      '--ec-success-rgb': '29, 78, 216',
    },
  },
  spark: {
    id: 'spark',
    label: 'Spark Teal',
    pageBg: '#fcfdf9',
    headerBg: '#ffffff',
    headerText: '#12332f',
    headerBorder: 'rgba(126, 180, 166, 0.35)',
    heroBg: '#edf7f2',
    heroText: '#12332f',
    heroMuted: '#4f6b66',
    accent: '#0f766e',
    accentText: '#ffffff',
    sectionBg: '#fcfdf9',
    sectionAltBg: '#edf7f2',
    cardBg: '#ffffff',
    cardBorder: 'rgba(15, 118, 110, 0.18)',
    heading: '#12332f',
    muted: '#4f6b66',
    ctaBg: '#0f766e',
    ctaText: '#ffffff',
    headingFont: "'Outfit', sans-serif",
    bodyFont: "'Outfit', sans-serif",
    fontFamily: "'Outfit', sans-serif",
    vars: {
      '--font-sans': "'Outfit', sans-serif",
      '--font-mono': "'Outfit', sans-serif",
      '--ec-bg': '#ffffff',
      '--ec-surface': '#ffffff',
      '--ec-surface-2': '#edf7f2',
      '--ec-text': '#12332f',
      '--ec-strong': '#12332f',
      '--ec-muted': '#4f6b66',
      '--ec-primary': '#e0572f',
      '--ec-primary-hover': '#e0572f',
      '--ec-on-primary': '#ffffff',
      '--ec-accent': '#0f766e',
      '--ec-success': '#0f766e',
      '--ec-bg-rgb': '252, 253, 249',
      '--ec-line-rgb': '126, 180, 166',
      '--ec-primary-rgb': '224, 87, 47',
      '--ec-accent-rgb': '15, 118, 110',
      '--ec-success-rgb': '15, 118, 110',
    },
  },
  brew: {
    id: 'brew',
    label: 'Brew Lane',
    pageBg: '#fffaf4',
    headerBg: '#fffaf4',
    headerText: '#2e1d12',
    headerBorder: 'rgba(190, 155, 124, 0.35)',
    heroBg: '#fffaf4',
    heroText: '#2e1d12',
    heroMuted: '#75604f',
    accent: '#7a4a2b',
    accentText: '#ffffff',
    sectionBg: '#fffaf4',
    sectionAltBg: '#f6ecdf',
    cardBg: '#ffffff',
    cardBorder: 'rgba(122, 74, 43, 0.18)',
    heading: '#2e1d12',
    muted: '#75604f',
    ctaBg: '#7a4a2b',
    ctaText: '#ffffff',
    headingFont: "'Playfair Display', serif",
    bodyFont: "'DM Sans', sans-serif",
    fontFamily: "'DM Sans', sans-serif",
    vars: {
      '--font-sans': "'DM Sans', sans-serif",
      '--font-mono': "'DM Sans', sans-serif",
      '--ec-bg': '#fffaf4',
      '--ec-surface': '#ffffff',
      '--ec-surface-2': '#f6ecdf',
      '--ec-text': '#2e1d12',
      '--ec-strong': '#2e1d12',
      '--ec-muted': '#75604f',
      '--ec-primary': '#b7762c',
      '--ec-primary-hover': '#b7762c',
      '--ec-on-primary': '#ffffff',
      '--ec-accent': '#7a4a2b',
      '--ec-success': '#7a4a2b',
      '--ec-bg-rgb': '255, 250, 244',
      '--ec-line-rgb': '190, 155, 124',
      '--ec-primary-rgb': '183, 118, 44',
      '--ec-accent-rgb': '122, 74, 43',
      '--ec-success-rgb': '122, 74, 43',
    },
  },
  saffron: {
    id: 'saffron',
    label: 'Saffron Table',
    pageBg: '#12201a',
    headerBg: '#12201a',
    headerText: '#f7efe0',
    headerBorder: 'rgba(110, 130, 105, 0.35)',
    heroBg: '#12201a',
    heroText: '#f7efe0',
    heroMuted: '#bdb9a6',
    accent: '#e8a33d',
    accentText: '#1a1204',
    sectionBg: '#12201a',
    sectionAltBg: '#172922',
    cardBg: '#1d3229',
    cardBorder: 'rgba(232, 163, 61, 0.26)',
    heading: '#f7efe0',
    muted: '#bdb9a6',
    ctaBg: '#e8a33d',
    ctaText: '#1a1204',
    headingFont: "'Playfair Display', serif",
    bodyFont: "'Outfit', sans-serif",
    fontFamily: "'Outfit', sans-serif",
    vars: {
      '--font-sans': "'Outfit', sans-serif",
      '--font-mono': "'Outfit', sans-serif",
      '--ec-bg': '#12201a',
      '--ec-surface': '#1d3229',
      '--ec-surface-2': '#172922',
      '--ec-text': '#f7efe0',
      '--ec-strong': '#f7efe0',
      '--ec-muted': '#bdb9a6',
      '--ec-primary': '#e8a33d',
      '--ec-primary-hover': '#e8a33d',
      '--ec-on-primary': '#1a1204',
      '--ec-accent': '#e8a33d',
      '--ec-success': '#e8a33d',
      '--ec-bg-rgb': '18, 32, 26',
      '--ec-line-rgb': '110, 130, 105',
      '--ec-primary-rgb': '232, 163, 61',
      '--ec-accent-rgb': '232, 163, 61',
      '--ec-success-rgb': '232, 163, 61',
    },
  },
  slate: {
    id: 'slate',
    label: 'Lead Agency Cobalt',
    pageBg: '#0b1120',
    headerBg: '#ffffff',
    headerText: '#0f172a',
    headerBorder: '#e5e7eb',
    heroBg: '#0f172a',
    heroText: '#ffffff',
    heroMuted: '#94a3b8',
    accent: '#3b82f6',
    accentText: '#ffffff',
    sectionBg: '#0b1120',
    sectionAltBg: '#1e293b',
    cardBg: '#1e293b',
    cardBorder: 'rgba(59,130,246,0.20)',
    heading: '#f8fafc',
    muted: '#64748b',
    ctaBg: '#3b82f6',
    ctaText: '#ffffff',
  },
  teal: {
    id: 'teal',
    label: 'Azure Bay Luxury Resort',
    pageBg: '#0f141b',
    headerBg: 'rgba(27, 32, 39, 0.85)',
    headerText: '#dee2ed',
    headerBorder: 'rgba(230, 194, 119, 0.15)',
    heroBg: '#0f141b',
    heroText: '#dee2ed',
    heroMuted: '#bbcac6',
    accent: '#e6c277',
    accentText: '#0f141b',
    sectionBg: '#0f141b',
    sectionAltBg: '#171c23',
    cardBg: '#1b2027',
    cardBorder: 'rgba(230, 194, 119, 0.15)',
    heading: '#dee2ed',
    muted: '#bbcac6',
    ctaBg: '#e6c277',
    ctaText: '#0f141b',
    headingFont: "'Bodoni Moda', serif",
    bodyFont: "'Manrope', sans-serif",
    fontFamily: "'Manrope', sans-serif",
  },
  luxury: {
    id: 'luxury',
    label: 'Azure Bay Luxury Resort',
    pageBg: '#0f141b',
    headerBg: 'rgba(27, 32, 39, 0.85)',
    headerText: '#dee2ed',
    headerBorder: 'rgba(230, 194, 119, 0.15)',
    heroBg: '#0f141b',
    heroText: '#dee2ed',
    heroMuted: '#bbcac6',
    accent: '#e6c277',
    accentText: '#0f141b',
    sectionBg: '#0f141b',
    sectionAltBg: '#171c23',
    cardBg: '#1b2027',
    cardBorder: 'rgba(230, 194, 119, 0.15)',
    heading: '#dee2ed',
    muted: '#bbcac6',
    ctaBg: '#e6c277',
    ctaText: '#0f141b',
    headingFont: "'Bodoni Moda', serif",
    bodyFont: "'Manrope', sans-serif",
    fontFamily: "'Manrope', sans-serif",
  },
  lime: {
    id: 'lime',
    label: 'Apex Performance Gym',
    pageBg: '#131315',
    headerBg: '#131315',
    headerText: '#ffffff',
    headerBorder: 'rgba(163,230,53,0.18)',
    heroBg: '#131315',
    heroText: '#ffffff',
    heroMuted: '#c2cab0',
    accent: '#a3e635',
    accentText: '#121f00',
    sectionBg: '#131315',
    sectionAltBg: '#1c1b1d',
    cardBg: '#1c1b1d',
    cardBorder: 'rgba(163,230,53,0.20)',
    heading: '#ffffff',
    muted: '#94a3b8',
    ctaBg: '#a3e635',
    ctaText: '#121f00',
    headingFont: "'Anton', sans-serif",
    fontFamily: "'Inter', sans-serif",
  },
}

export function isThemeId(value: unknown): value is ThemeId {
  return (
    value === 'midnight' ||
    value === 'navy' ||
    value === 'paper' ||
    value === 'purple' ||
    value === 'emerald' ||
    value === 'rose' ||
    value === 'slate' ||
    value === 'teal' ||
    value === 'lime' ||
    value === 'luxury'
  )
}

export function themeFromTemplateSlug(slug?: string | null): ThemeId {
  const value = String(slug ?? '').toLowerCase()
  if (value.includes('sunset')) return 'sunset'
  if (value.includes('blaze')) return 'blaze'
  if (value.includes('pulse')) return 'pulse'
  if (value.includes('coaching-scholar')) return 'scholar'
  if (value.includes('coaching-spark')) return 'spark'
  if (value.includes('cafe-brew')) return 'brew'
  if (value.includes('restaurant-saffron')) return 'saffron'
  if (value.includes('education') || value.includes('academy') || value.includes('course') || value.includes('cohort')) return 'emerald'
  if (value.includes('ecommerce') || value.includes('store') || value.includes('shop') || value.includes('product') || value.includes('d2c')) return 'rose'
  if (value.includes('hotel') || value.includes('resort') || value.includes('stay') || value.includes('villa')) return 'luxury'
  if (value.includes('cafe') || value.includes('restaurant') || value.includes('bistro') || value.includes('dining')) return 'midnight'
  if (value.includes('gym') || value.includes('fitness') || value.includes('crossfit') || value.includes('workout')) return 'lime'
  return 'emerald'
}

export function resolveTheme(id?: unknown, templateSlug?: string | null): BuilderTheme {
  if (templateSlug) {
    const slugTheme = themeFromTemplateSlug(templateSlug)
    // If id is valid and not legacy default 'navy', respect custom theme; otherwise use the authentic template theme
    if (isThemeId(id) && id !== 'navy') {
      return THEMES[id]
    }
    return THEMES[slugTheme]
  }
  if (isThemeId(id)) {
    return THEMES[id]
  }
  return THEMES.luxury
}

export interface FontOption {
  label: string
  value: string
  family: string
  category: 'sans' | 'serif' | 'display' | 'mono'
}

export const FONT_OPTIONS: FontOption[] = [
  { label: 'Anton (High-Impact Athletic Display)', value: "'Anton', sans-serif", family: 'Anton', category: 'display' },
  { label: 'Bodoni Moda (Luxury Editorial Serif)', value: "'Bodoni Moda', serif", family: 'Bodoni Moda', category: 'serif' },
  { label: 'Plus Jakarta Sans (Sleek SaaS & Academy)', value: "'Plus Jakarta Sans', sans-serif", family: 'Plus Jakarta Sans', category: 'sans' },
  { label: 'Manrope (Modern Clean Neo-Grotesk)', value: "'Manrope', sans-serif", family: 'Manrope', category: 'sans' },
  { label: 'Inter (Modern Clean Sans)', value: "'Inter', sans-serif", family: 'Inter', category: 'sans' },
  { label: 'JetBrains Mono (Technical Monospace)', value: "'JetBrains Mono', monospace", family: 'JetBrains Mono', category: 'mono' },
  { label: 'Outfit (Clean Geometric)', value: "'Outfit', sans-serif", family: 'Outfit', category: 'sans' },
  { label: 'Space Grotesk (Editorial / Tech)', value: "'Space Grotesk', sans-serif", family: 'Space Grotesk', category: 'display' },
  { label: 'Poppins (Friendly & Rounded)', value: "'Poppins', sans-serif", family: 'Poppins', category: 'sans' },
  { label: 'Montserrat (Bold Marketing)', value: "'Montserrat', sans-serif", family: 'Montserrat', category: 'sans' },
  { label: 'Playfair Display (Luxury Serif)', value: "'Playfair Display', serif", family: 'Playfair Display', category: 'serif' },
  { label: 'DM Sans (Minimalist Product)', value: "'DM Sans', sans-serif", family: 'DM Sans', category: 'sans' },
  { label: 'Syne (High Impact Display)', value: "'Syne', sans-serif", family: 'Syne', category: 'display' },
  { label: 'Cinzel (Classical Luxury)', value: "'Cinzel', serif", family: 'Cinzel', category: 'serif' },
  { label: 'Roboto (Standard Sans)', value: "'Roboto', sans-serif", family: 'Roboto', category: 'sans' },
]

export const HEADING_LINE_HEIGHTS = [
  { label: 'Tight (1.1)', value: '1.1' },
  { label: 'Snug (1.2)', value: '1.2' },
  { label: 'Normal (1.35)', value: '1.35' },
  { label: 'Relaxed (1.5)', value: '1.5' },
]

export const BODY_LINE_HEIGHTS = [
  { label: 'Tight (1.4)', value: '1.4' },
  { label: 'Normal (1.6)', value: '1.6' },
  { label: 'Relaxed (1.75)', value: '1.75' },
  { label: 'Loose (2.0)', value: '2.0' },
]

export const LETTER_SPACINGS = [
  { label: 'Tighter (-0.05em)', value: '-0.05em' },
  { label: 'Tight (-0.025em)', value: '-0.025em' },
  { label: 'Normal (0em)', value: '0em' },
  { label: 'Wide (+0.025em)', value: '0.025em' },
  { label: 'Wider (+0.05em)', value: '0.05em' },
  { label: 'Widest (+0.1em)', value: '0.1em' },
]

export const FONT_SIZE_SCALES = [
  { label: 'Compact (14px)', value: 'sm' },
  { label: 'Default (16px)', value: 'base' },
  { label: 'Large (18px)', value: 'lg' },
  { label: 'Spacious (20px)', value: 'xl' },
]

export const HEADING_WEIGHTS = [
  { label: 'Semi-Bold (600)', value: '600' },
  { label: 'Bold (700)', value: '700' },
  { label: 'Extra Bold (800)', value: '800' },
  { label: 'Black (900)', value: '900' },
]

export const TEXT_TRANSFORMS = [
  { label: 'Normal', value: 'none' },
  { label: 'UPPERCASE', value: 'uppercase' },
  { label: 'Capitalize', value: 'capitalize' },
]

export function themeToCssVars(
  theme: BuilderTheme,
  typography?: import('./types').TypographySettings
): CSSProperties {
  const baseSize =
    typography?.fontSizeScale === 'sm'
      ? '14px'
      : typography?.fontSizeScale === 'lg'
      ? '18px'
      : typography?.fontSizeScale === 'xl'
      ? '20px'
      : '16px'

  return {
    ...theme.vars,
    '--pe-page': theme.pageBg,
    '--pe-header-bg': theme.headerBg,
    '--pe-header-text': theme.headerText,
    '--pe-header-border': theme.headerBorder,
    '--pe-hero-bg': theme.heroBg,
    '--pe-hero-text': theme.heroText,
    '--pe-hero-muted': theme.heroMuted,
    '--pe-accent': theme.accent,
    '--pe-accent-text': theme.accentText,
    '--pe-section': theme.sectionBg,
    '--pe-section-alt': theme.sectionAltBg,
    '--pe-card': theme.cardBg,
    '--pe-card-border': theme.cardBorder,
    '--pe-heading': theme.heading,
    '--pe-muted': theme.muted,
    '--pe-cta-bg': theme.ctaBg,
    '--pe-cta-text': theme.ctaText,
    '--pe-heading-font': typography?.headingFont || theme.headingFont || 'inherit',
    '--pe-body-font': typography?.bodyFont || theme.fontFamily || 'inherit',
    '--pe-heading-line-height': typography?.headingLineHeight || '1.25',
    '--pe-body-line-height': typography?.bodyLineHeight || '1.6',
    '--pe-letter-spacing': typography?.letterSpacing || 'normal',
    '--pe-heading-weight': typography?.headingWeight || '800',
    '--pe-heading-transform': typography?.textTransform || 'none',
    '--pe-base-font-size': baseSize,
  } as CSSProperties
}
