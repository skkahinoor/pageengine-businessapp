// Copied from the website (frontend/src/lib/builder/types.ts) so the app builds the same content. Keep them in step.
export type SectionType =
  | 'hero'
  | 'features'
  | 'stats'
  | 'logos'
  | 'banner'
  | 'countdown'
  | 'faq'
  | 'cta'
  | 'form'
  | 'image'
  | 'text'
  | 'testimonials'
  | 'pricing'
  | 'video'
  | 'spacer'
  | 'schedule'
  | 'team'

export interface TypographySettings {
  headingFont?: string
  bodyFont?: string
  headingLineHeight?: string
  bodyLineHeight?: string
  letterSpacing?: string
  headingWeight?: string
  fontSizeScale?: string
  textTransform?: string
}

export interface BaseSectionProps {
  hidden?: boolean
  bgStyle?: 'default' | 'muted' | 'accent' | 'dark' | 'custom'
  padding?: 'compact' | 'normal' | 'spacious' | 'hero'
  customBgColor?: string
  customTextColor?: string
  lineHeight?: string
  letterSpacing?: string
  fontSize?: string
}

export interface FeatureItem {
  title: string
  description: string
  badge?: string
  linkText?: string
  linkUrl?: string
  icon?: string
  details?: string[]
  image?: string
  price?: string
  originalPrice?: string
  rating?: string
  reviewsCount?: string
  category?: string
  tag?: string
  savingsBadge?: string
  actionUrl?: string
  duration?: string
  price_label?: string
}

export interface FaqItem {
  question: string
  answer: string
}

export interface TestimonialMetric {
  value: string
  label: string
}

export interface TestimonialItem {
  quote: string
  author: string
  role: string
  badge?: string
  image?: string
  avatar?: string
  metrics?: TestimonialMetric[]
  description?: string
}

export interface StatItem {
  value: string
  label: string
  description?: string
}

export interface LogoItem {
  name: string
  url?: string
}

export interface HeroSideCardItem {
  label: string
  value: string
  icon?: string
}

export interface HeroSideCard {
  title?: string
  subtitle?: string
  badge?: string
  items?: HeroSideCardItem[]
  footerText?: string
  footerSubtext?: string
  avatarInitials?: string[]
}

export interface HeroProps extends BaseSectionProps {
  eyebrow: string
  badge?: string
  headline: string
  headlineHighlight?: string
  subheadline: string
  ctaText: string
  ctaLink: string
  ctaSecondary: string
  ctaSecondaryLink: string
  backgroundImage: string
  stats?: StatItem[]
  endorsements?: string[]
  sideCard?: HeroSideCard
  productPrice?: string
  productOriginalPrice?: string
  productSavings?: string
  productImage?: string
  productBadge?: string
  productOverlays?: { position?: string; text: string; icon?: string }[]
  socialProof?: {
    avatars: string[]
    text: string
    guarantee?: string
  }
  bookingBar?: {
    checkIn?: string
    tier?: string
    guests?: string
    actionText?: string
    actionUrl?: string
  }
  variant?: string
  isSubpage?: boolean
  ctaUrl?: string
}

export interface FeaturesProps extends BaseSectionProps {
  eyebrow?: string
  heading: string
  subheading: string
  layout?: 'grid' | 'bento' | 'catalog' | 'trust-strip' | 'courses' | 'menu'
  filterTabs?: string[]
  items: FeatureItem[]
}

export interface StatsProps extends BaseSectionProps {
  eyebrow?: string
  heading: string
  subheading: string
  items: StatItem[]
}

export interface LogosProps extends BaseSectionProps {
  heading: string
  items: LogoItem[]
}

export interface BannerProps extends BaseSectionProps {
  badge: string
  text: string
  linkText: string
  linkUrl: string
}

export interface CountdownProps extends BaseSectionProps {
  heading: string
  subheading: string
  days: number
  hours: number
  minutes: number
  ctaText: string
  ctaUrl: string
}

export interface FaqProps extends BaseSectionProps {
  heading: string
  items: FaqItem[]
}

export interface CtaProps extends BaseSectionProps {
  heading: string
  body: string
  buttonText: string
  buttonUrl: string
}

export interface FormProps extends BaseSectionProps {
  eyebrow?: string
  heading: string
  subheading?: string
  body: string
  nameLabel: string
  emailLabel: string
  phoneLabel?: string
  selectLabel?: string
  selectOptions?: string[]
  goalLabel?: string
  messageLabel: string
  buttonText: string
  checkInLabel?: string
  checkOutLabel?: string
  guestsLabel?: string
  guestsOptions?: string[]
  transferLabel?: string
  transferOptions?: string[]
}

export interface ImageProps extends BaseSectionProps {
  src: string
  alt: string
  caption: string
  fullWidth: boolean
}

export interface TextProps extends BaseSectionProps {
  heading: string
  body: string
  align: 'left' | 'center'
}

export interface TestimonialsProps extends BaseSectionProps {
  eyebrow?: string
  heading: string
  ratingBadge?: string
  badges?: string[]
  items: TestimonialItem[]
}

export interface PricingPlan {
  name: string
  subtitle?: string
  price: string
  originalPrice?: string
  savingsBadge?: string
  period: string
  features: string
  cta: string
  ctaLink?: string
  highlighted: boolean
  badge?: string
  tag?: string
  image?: string
  description?: string
}

export interface PricingProps extends BaseSectionProps {
  eyebrow?: string
  heading: string
  subheading: string
  plans: PricingPlan[]
}

export interface VideoProps extends BaseSectionProps {
  heading: string
  url: string
}

export interface SpacerProps extends BaseSectionProps {
  height: string
}

export interface ScheduleSlot {
  time: string
  title: string
  subtitle: string
  actionText: string
  actionUrl?: string
}

export interface ScheduleProps extends BaseSectionProps {
  eyebrow?: string
  heading: string
  subheading: string
  days: string[]
  activeDay?: string
  slots: ScheduleSlot[]
}

export interface TeamMemberItem {
  name: string
  role: string
  bio?: string
  image?: string
  badges?: string[]
}

export interface TeamProps extends BaseSectionProps {
  eyebrow?: string
  heading: string
  subheading?: string
  items: TeamMemberItem[]
}

export type SectionPropsMap = {
  hero: HeroProps
  features: FeaturesProps
  stats: StatsProps
  logos: LogosProps
  banner: BannerProps
  countdown: CountdownProps
  faq: FaqProps
  cta: CtaProps
  form: FormProps
  image: ImageProps
  text: TextProps
  testimonials: TestimonialsProps
  pricing: PricingProps
  video: VideoProps
  spacer: SpacerProps
  schedule: ScheduleProps
  team: TeamProps
}

export interface BuilderSection<T extends SectionType = SectionType> {
  id: string
  type: T
  props: SectionPropsMap[T]
}

export interface NavLink {
  label: string
  url: string
}

export interface NavProps {
  brandText?: string
  logoIcon?: string
  logoImage?: string
  links: NavLink[]
  ctaText?: string
  ctaUrl?: string
  cartCount?: number
  currency?: string
  secondaryCtaText?: string
  secondaryCtaUrl?: string
}

export interface FooterLink {
  label: string
  url: string
}

export interface FooterProps {
  brandText?: string
  copyrightText?: string
  tagline?: string
  badge?: string
  infoItems?: string[]
  links?: FooterLink[]
  col2Heading?: string
  col2Links?: FooterLink[]
  col3Heading?: string
  col3Text?: string
  col3Links?: FooterLink[]
  ctaText?: string
  ctaUrl?: string
  bottomTags?: string[]
  coordinates?: string
  socialLinks?: FooterLink[]
}

export interface AnnouncementProps {
  enabled?: boolean
  badge?: string
  text?: string
  unitsText?: string
  deliveryText?: string
  showTimer?: boolean
  timerInitialSeconds?: number
  timerTargetDate?: string
  timerMode?: 'duration' | 'target_date'
  timerLabel?: string
}

export interface BuilderDocument {
  version: 2
  theme: import('./themes').ThemeId
  typography?: TypographySettings
  sections: BuilderSection[]
  nav?: NavProps
  footer?: FooterProps
  announcement?: AnnouncementProps
}

export const SECTION_META: Record<
  SectionType,
  { label: string; description: string; icon: string; category?: string }
> = {
  banner: { label: 'Announcement', description: 'Urgent top notice or deal', icon: '!', category: 'Notice' },
  hero: { label: 'Hero Header', description: 'Main headline, value prop, CTA', icon: '✦', category: 'Header' },
  logos: { label: 'Logo Cloud', description: 'Partner logos & trust badges', icon: '❖', category: 'Proof' },
  stats: { label: 'Metrics & Stats', description: 'Key performance numbers', icon: '%', category: 'Proof' },
  features: { label: 'Features Grid', description: 'Benefits and feature cards', icon: '▣', category: 'Product' },
  testimonials: { label: 'Testimonials', description: 'Quotes and reviews from users', icon: '★', category: 'Proof' },
  countdown: { label: 'Countdown Timer', description: 'Urgency offer timer bar', icon: '⏱', category: 'Conversion' },
  pricing: { label: 'Pricing Plans', description: 'Plan comparison cards', icon: '$', category: 'Conversion' },
  cta: { label: 'Call to Action', description: 'High-conversion banner', icon: '→', category: 'Conversion' },
  form: { label: 'Lead Capture Form', description: 'Contact & inquiry fields', icon: '@', category: 'Form' },
  text: { label: 'Text Block', description: 'Formatted heading and body', icon: 'T', category: 'Content' },
  image: { label: 'Image Showcase', description: 'Full-width visual or screenshot', icon: '■', category: 'Media' },
  video: { label: 'Video Embed', description: 'YouTube or video presentation', icon: '▶', category: 'Media' },
  faq: { label: 'FAQ Accordion', description: 'Frequently asked questions', icon: '?', category: 'Support' },
  spacer: { label: 'Spacer', description: 'Vertical breathing room', icon: '↕', category: 'Layout' },
  schedule: { label: 'Live Schedule', description: 'Weekly class or agenda timetable', icon: '≡', category: 'Product' },
  team: { label: 'Master Team / Coaches', description: 'Expert coaches and instructors', icon: '◆', category: 'Proof' },
}

export function createSectionId(): string {
  return `sec_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`
}

export function defaultPropsFor(type: SectionType): SectionPropsMap[SectionType] {
  switch (type) {
    case 'banner':
      return {
        badge: 'NEW RELEASE',
        text: 'Special launch pricing available for a limited time only.',
        linkText: 'Claim Offer →',
        linkUrl: '#pricing',
        hidden: false,
        bgStyle: 'accent',
        padding: 'compact',
      }
    case 'hero':
      return {
        eyebrow: 'Welcome',
        headline: 'Your Compelling Headline Goes Here',
        subheadline: 'Explain your core value proposition in one clear, irresistible sentence.',
        ctaText: 'Get Started Now',
        ctaLink: '#pricing',
        ctaSecondary: 'Explore Features',
        ctaSecondaryLink: '#features',
        backgroundImage: '',
        hidden: false,
        bgStyle: 'default',
        padding: 'normal',
      }
    case 'logos':
      return {
        heading: 'Trusted by innovative teams worldwide',
        items: [
          { name: 'Acme Corp' },
          { name: 'Globex' },
          { name: 'Soylent' },
          { name: 'Initech' },
          { name: 'Umbrella' },
        ],
        hidden: false,
        bgStyle: 'muted',
        padding: 'compact',
      }
    case 'stats':
      return {
        heading: 'Proven Results at Scale',
        subheading: 'Numbers that speak for our reliability and excellence.',
        items: [
          { value: '10K+', label: 'Active Users', description: 'Growing worldwide' },
          { value: '99.9%', label: 'Uptime SLA', description: 'Enterprise-grade stability' },
          { value: '4.9/5', label: 'Customer Rating', description: 'From 500+ verified reviews' },
          { value: '2.5x', label: 'Average ROI', description: 'Within the first 30 days' },
        ],
        hidden: false,
        bgStyle: 'default',
        padding: 'normal',
      }
    case 'features':
      return {
        heading: 'Features Built for High Growth',
        subheading: 'Everything you need to launch, scale, and convert visitors.',
        items: [
          { title: 'Lightning Fast Deployment', description: 'Launch standalone pages in under 60 seconds.' },
          { title: 'AI-Generated Copy', description: 'Pre-optimized headlines, benefits, and call-to-actions.' },
          { title: 'Mobile First Design', description: 'Pixel-perfect responsive design across all devices.' },
        ],
        hidden: false,
        bgStyle: 'default',
        padding: 'normal',
      }
    case 'countdown':
      return {
        heading: 'Limited Time Launch Offer Ends Soon',
        subheading: 'Lock in your early-bird pricing before rates increase.',
        days: 3,
        hours: 14,
        minutes: 45,
        ctaText: 'Claim Your Discount Now',
        ctaUrl: '#pricing',
        hidden: false,
        bgStyle: 'dark',
        padding: 'normal',
      }
    case 'faq':
      return {
        heading: 'Frequently Asked Questions',
        items: [
          { question: 'How quickly can I publish a website?', answer: 'Your website is published instantly with an optimized public URL.' },
          { question: 'Can I create multiple pages for my website?', answer: 'Yes! Pro plans support adding sub-pages like About, Contact, and Services.' },
        ],
        hidden: false,
        bgStyle: 'muted',
        padding: 'normal',
      }
    case 'cta':
      return {
        heading: 'Ready to Accelerate Your Growth?',
        body: 'Join thousands of creators who trust PageEngine to turn visitors into paying customers.',
        buttonText: 'Start Building Now',
        buttonUrl: '#',
        hidden: false,
        bgStyle: 'accent',
        padding: 'normal',
      }
    case 'form':
      return {
        heading: 'Get in Touch with Our Team',
        body: 'Tell us about your requirements and we will get back to you within 24 hours.',
        nameLabel: 'Your Full Name',
        emailLabel: 'Business Email',
        messageLabel: 'How can we help you?',
        buttonText: 'Send Inquiry',
        hidden: false,
        bgStyle: 'default',
        padding: 'normal',
      }
    case 'image':
      return {
        src: 'https://images.unsplash.com/photo-1551434678-e076c223a692?w=1200&q=80',
        alt: 'Product showcase',
        caption: 'High-resolution application preview',
        fullWidth: true,
        hidden: false,
        bgStyle: 'default',
        padding: 'normal',
      }
    case 'text':
      return {
        heading: 'Deep-Dive Overview',
        body: 'Share your philosophy, detailed product breakdown, or background story here with clean typography.',
        align: 'left',
        hidden: false,
        bgStyle: 'default',
        padding: 'normal',
      }
    case 'testimonials':
      return {
        heading: 'Loved by Founders and Marketers',
        items: [
          { quote: 'PageEngine transformed our conversion rates overnight. It is by far our best marketing investment.', author: 'Alex Rivera', role: 'CEO at ScaleUp' },
          { quote: 'The cleanest website builder I have used. Lightning fast and beautifully designed.', author: 'Sam Chen', role: 'Growth Lead' },
        ],
        hidden: false,
        bgStyle: 'muted',
        padding: 'normal',
      }
    case 'pricing':
      return {
        heading: 'Transparent, Simple Pricing',
        subheading: 'Choose the ideal plan to scale your digital presence.',
        plans: [
          {
            name: 'Starter',
            price: 'Free',
            period: 'forever',
            features: '1 Active Build Slot\nAI Copy Generation\nStandard Support',
            cta: 'Get Started Free',
            ctaLink: '#cta',
            highlighted: false,
          },
          {
            name: 'Pro Unlimited',
            price: '₹1,499',
            period: '/mo',
            features: 'Unlimited Pages & Clones\nCustom CNAME Domains\nNo Watermark',
            cta: 'Upgrade to Pro',
            ctaLink: '#cta',
            highlighted: true,
          },
        ],
        hidden: false,
        bgStyle: 'default',
        padding: 'normal',
      }
    case 'video':
      return {
        heading: 'See PageEngine in Action',
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        hidden: false,
        bgStyle: 'default',
        padding: 'normal',
      }
    case 'spacer':
      return {
        height: '48',
        hidden: false,
        bgStyle: 'default',
        padding: 'compact',
      }
    case 'schedule':
      return {
        eyebrow: 'Time Table',
        heading: 'Weekly Live Class Schedule',
        subheading: 'Choose your session, reserve your lifting station, and train alongside driven athletes.',
        days: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
        activeDay: 'MON',
        slots: [
          { time: '05:00 AM - 06:30 AM', title: 'CrossFit WOD', subtitle: 'Platform 1-8 • Coach Marcus', actionText: 'Book', actionUrl: '#join' },
          { time: '07:00 AM - 08:30 AM', title: 'Olympic Weightlifting', subtitle: 'Platform 3-10 • Coach Elena', actionText: 'Book', actionUrl: '#join' },
          { time: '12:00 PM - 01:00 PM', title: 'Open Gym / HYROX', subtitle: 'Turf Area • Self-Directed', actionText: 'Book', actionUrl: '#join' },
          { time: '04:30 PM - 05:30 PM', title: 'Strength & Conditioning', subtitle: 'Main Rig • Coach Jax', actionText: 'Book', actionUrl: '#join' },
          { time: '06:00 PM - 07:15 PM', title: 'CrossFit WOD', subtitle: 'Full Facility • Coach Sarah', actionText: 'Book', actionUrl: '#join' },
          { time: '07:30 PM - 08:30 PM', title: 'Mobility & Recovery', subtitle: 'Studio B • Coach Elena', actionText: 'Book', actionUrl: '#join' },
        ],
        hidden: false,
        bgStyle: 'dark',
        padding: 'spacious',
      }
    case 'team':
      return {
        eyebrow: 'Expert Guidance',
        heading: 'Certified Master Coaches',
        subheading: 'Decades of combined elite competitive experience, rigorous certifications, and obsessive dedication to human mechanics.',
        items: [
          {
            name: 'Marcus Vance',
            role: 'Head Coach',
            bio: 'CrossFit Level 3, USAW Advanced Weightlifting Coach, CSCS.',
            image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDPAVh4CDCIUJy_2KuZVJPbGaLrbt_Sf5I1CYxBMP2d8yXPYz4EXJXNkR0xJ_P_JrMIQSRXuWVX8lmvJwTQNE1qPrCuFKJKJnhi2uA0flDnSLMuYDy3k1hxPb2xUqgx4yaK4gCJtodkn-BS6G9QO5LbhmUwqmmjg516v6br_Ts0iaCoWCGQNVrphcC3sXKjYTh37G59IO6r8Yq4l75IYIN6tDLRA4wz0TsWK1u28PekLAv41ff1HZ9-8zIM4XMX4crOtLWtsZuf6mPY',
            badges: ['CF-L3', 'USAW-2', 'CSCS'],
          },
          {
            name: 'Elena Rostova',
            role: 'Director of Weightlifting',
            bio: 'Former National Weightlifting Champion, USAW International Coach.',
            image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCzYDo9yYA2UaKY7RM_gsL1LJrlG8kJdgHKyyUIkE9nWAnPF7blBK2mWx6zNRro47Hf5XbxQcOz-uo0qWvkk5Yr43OHe80GFsIcBuMsfF-WSRaQiey_uDxtXCwGEUwWfphyKCNAxKNDzvUnTA0LGGTNmXt3pyukapR44nyxdMdYuXshdS1TBVHZcmMh-wPt8sOCAGIbu89m-AHRIY4Hjj3SbCtWD9dkQj_tk9BAWS3npEc_iYivc_KqByI-eL7SSC3YUwW-8vp8DXLJ',
            badges: ['USAW-INT', 'CrossFit L-2'],
          },
          {
            name: 'Jaxson Thorne',
            role: 'Endurance & HYROX Lead',
            bio: 'HYROX Elite Master Trainer, NASM Performance Enhancement Specialist.',
            image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAPddmN1G6IEC2Lj_ux-FpxTR_ZdQZtoHpqLdINSjK5S_yBVcbyTFkCnZNGmkqt914mvH4ql-y3RWrRhcO4wUDuxcfNkHFQQwmZMZ4FCrLp16PMMR9b-BA-FAxrVpVn68wR-InCIXWMvibZqr7x2m0DguRYF65inaBDghWNNMGBUEqUCBxQ7PHN2g4vGD69HWm3xnagqCPC-tG__ZNVZx-C4FFhxth2kCRhudedPKUEwLikY0QwR8ms-t1nFYYeP6oPTYQKlNOjnRp0',
            badges: ['HYROX-E', 'NASM-PES'],
          },
        ],
        hidden: false,
        bgStyle: 'default',
        padding: 'spacious',
      }
  }
}

export function createSection(type: SectionType): BuilderSection {
  return {
    id: createSectionId(),
    type,
    props: defaultPropsFor(type),
  } as BuilderSection
}
