// Copied from the website (frontend/src/lib/builder/migrate.ts) so the app builds the same content. Keep them in step.
import {
  createSection,
  createSectionId,
  type BuilderDocument,
  type BuilderSection,
  type NavProps,
  type FooterProps,
  type TypographySettings,
} from './types'
import { isThemeId, themeFromTemplateSlug, type ThemeId } from './themes'
import { getExtraCafeFooter, getExtraCafeSections, isExtraCafeSlug } from './cafeBlueprints'
import { getExtraCoachingFooter, getExtraCoachingSections, isExtraCoachingSlug } from './coachingBlueprints'

export type TemplateCategory =
  | 'education'
  | 'ecommerce'
  | 'hotel'
  | 'restaurant'
  | 'gym'
  | 'mobile'

export const DEFAULT_TEMPLATE_BRANDS: Record<TemplateCategory, string> = {
  education: 'Horizon Academy',
  ecommerce: 'NOVA LUXE',
  gym: 'APEX ATHLETICS',
  hotel: 'AZURE BAY RESORT & VILLAS',
  restaurant: 'VELVET BEAN CAFE & BISTRO',
  mobile: 'AppForge',
}

export function isDefaultTemplateBrand(name?: string | null): boolean {
  if (!name) return true
  const n = name.trim().toLowerCase()
  if (n === '' || n === 'your brand' || n === 'business' || n === 'apex' || n === 'page' || n === 'official website') return true
  return Object.values(DEFAULT_TEMPLATE_BRANDS).some((b) => b.toLowerCase() === n)
}

export function resolveEffectiveBrandName(templateSlug?: string | null, businessName?: string | null): string {
  const category = resolveTemplateCategory(templateSlug)
  if (isDefaultTemplateBrand(businessName)) {
    return DEFAULT_TEMPLATE_BRANDS[category]
  }
  const n = (businessName || '').toLowerCase()
  if (category === 'hotel' && (n.includes('fitness') || n.includes('gym') || n.includes('workout') || n.includes('crossfit') || n.includes('coaching') || n.includes('academy') || n.includes('store') || n.includes('shop') || n.includes('cafe'))) {
    return DEFAULT_TEMPLATE_BRANDS.hotel
  }
  return (businessName && businessName.trim()) ? businessName.trim() : DEFAULT_TEMPLATE_BRANDS[category]
}

export function resolveTemplateCategory(slug?: string | null): TemplateCategory {
  const s = String(slug ?? '').toLowerCase()
  if (s.includes('ecommerce') || s.includes('store') || s.includes('shop') || s.includes('product') || s.includes('d2c')) return 'ecommerce'
  if (s.includes('hotel') || s.includes('resort') || s.includes('stay') || s.includes('villa') || s.includes('vacation')) return 'hotel'
  if (s.includes('cafe') || s.includes('restaurant') || s.includes('bistro') || s.includes('dining') || s.includes('food')) return 'restaurant'
  if (s.includes('gym') || s.includes('fitness') || s.includes('crossfit') || s.includes('workout') || s.includes('trainer')) return 'gym'
  if (s.includes('mobile') || s.includes('app')) return 'mobile'
  return 'education'
}

export function getTemplateSectionSummary(slug?: string | null): string[] {
  const category = resolveTemplateCategory(slug)
  switch (category) {
    case 'education':
      return [
        '✦ Executive Strategy & AI Hero with Fellowship Card',
        '📊 Key Outcomes & $84k Salary Lift Stats',
        '▣ Featured Coaching Courses & Batches',
        '◆ World-Class Operator & Scholar Faculty',
        '★ Verified Executive Career Trajectory Shifts',
        '💳 Tuition Investment & Corporate Sponsorship Plans',
        '@ Upcoming Fellowship Cohort Admissions Application',
      ]
    case 'ecommerce':
      return [
        'Limited Launch Drop Notice',
        'Flagship D2C Product Hero',
        'Pan-India Trust Guarantees Strip',
        'Curated Product Catalog Grid',
        'Precision Titanium Engineering',
        'Customer Reviews in India',
        'Shipping & WhatsApp Order FAQ',
      ]
    case 'hotel':
      return [
        '✦ Amalfi Coast Sanctuary Hero with Quick Booking Bar',
        '🏰 Masterpieces of Coastal Architecture (Villas Showcase)',
        '🌿 Sanctuaries of Indulgence (Amenities & Experiences)',
        '★ Global Accolades & Verified Guest Reflections',
        '📅 Bespoke Reservation Module (Direct VIP Booking)',
      ]
    case 'restaurant':
      return [
        'Chef Harvest Tasting Menu Notice',
        'Artisanal Bistro Atmosphere Hero',
        'Michelin & Food Critic Honors',
        'Hearth Cooking & Wine Features',
        '14-Year Heritage & 4.9 Foodie Stats',
        'Chef Tasting Menus & Wine Pairings',
        'Food Critic & Guest Reviews',
        'Table Reservation & Events Form',
        'Operating Hours & Dining FAQ',
        'Reserve Your Table Tonight CTA',
      ]
    case 'gym':
      return [
        'High-Performance Gym & CrossFit Hero with Stats',
        'Signature Programs Grid',
        'Weekly Live Class Schedule Timetable',
        'Certified Master Coaches Roster',
        'Member Milestones & Transformations',
        'Membership Pricing Tiers',
        'Claim 7-Day Free VIP Pass Form',
      ]
    default:
      return [
        'Admissions & Scholarship Notice',
        'Academy & Masterclasses Hero',
        'Accredited Partner Logos',
        '94.8% Placement & Career Stats',
        'High-Impact Learning Features',
        'Transparent Tuition & Financing Plans',
        'Alumni Transformation Stories',
        'Academic Counseling Form',
        'Admissions Logistics FAQ',
        'Apply to Academy CTA',
      ]
  }
}

export interface CatalogContextData {
  website_id?: number | string | null
  items?: Array<{
    id?: number
    website_id?: number | string | null
    type?: string | null
    name: string
    description?: string | null
    price?: string | number | null
    price_label?: string | null
    image_url?: string | null
    is_active?: boolean
    sort_order?: number
    metadata?: any
  }> | null
  settings?: {
    order_button_label?: string | null
    order_button_url?: string | null
  } | null
  staff?: Array<{
    id?: number
    website_id?: number | string | null
    name: string
    role: string
    qualification?: string | null
    subjects?: string | null
    phone?: string | null
    email?: string | null
    bio?: string | null
    avatar_url?: string | null
    rating?: string | null
    is_active?: boolean
    sort_order?: number
  }> | null
  syllabuses?: Array<{
    id?: number
    website_id?: number | string | null
    title: string
    course_name?: string | null
    duration?: string | null
    topics?: string | null
    file_url?: string | null
    is_active?: boolean
    sort_order?: number
  }> | null
}

/**
 * Builds a direct WhatsApp order deep link, respecting the user's phone number or URL.
 */
export function buildWhatsAppOrderLink(
  rawInput?: string | null,
  productName?: string,
  price?: string
): string {
  if (!rawInput) {
    const text = productName
      ? `?text=${encodeURIComponent(`Hi, I want to order ${productName}${price ? ` at ${price}` : ''}`)}`
      : ''
    return `https://wa.me/919876543210${text}`
  }

  const clean = rawInput.trim()
  let phone = ''

  if (clean.includes('wa.me/')) {
    phone = clean.split('wa.me/')[1]?.split('?')[0]?.replace(/\D+/g, '') || ''
  } else {
    phone = clean.replace(/\D+/g, '')
    if (phone.length === 10) phone = '91' + phone
  }

  if (!phone) phone = '919876543210'

  const textMsg = productName
    ? `Hi, I want to order ${productName}${price ? ` at ${price}` : ''}`
    : `Hi, I want to inquire about your products`

  return `https://wa.me/${phone}?text=${encodeURIComponent(textMsg)}`
}

/**
 * Builds the complete, specialized body sections and theme for a specific template category.
 * Every category is 100% unique in copy, section types, features, stats, testimonials, forms, and layout.
 */
export function getTemplateBlueprint(
  templateSlug?: string | null,
  businessName?: string,
  _existingContent?: Record<string, unknown> | null,
  catalogData?: CatalogContextData | null
): BuilderDocument {
  const category = resolveTemplateCategory(templateSlug)
  const theme: ThemeId = themeFromTemplateSlug(templateSlug)
  const brand = resolveEffectiveBrandName(templateSlug, businessName)

  const sections: BuilderSection[] = []

  switch (category) {
    case 'education': {
      const academyBrand = brand

      if (isExtraCoachingSlug(templateSlug)) {
        sections.push(...getExtraCoachingSections(templateSlug as string, brand).map((s) => ({ ...s, id: createSectionId() }) as unknown as BuilderSection))
        break
      }

      sections.push({
        id: createSectionId(),
        type: 'hero',
        props: {
          eyebrow: 'ACCREDITED EXECUTIVE LEADERSHIP COHORT 2025 • AACSB & EQUIS ALIGNED',
          badge: '✦ ACCREDITED EXECUTIVE LEADERSHIP COHORT 2025 • AACSB & EQUIS ALIGNED',
          headline: 'Master Executive Strategy, AI Orchestration & High-Stakes Leadership',
          headlineHighlight: 'AI Orchestration',
          subheadline: 'An intensive 12-week fellowship for VPs, Founders, and C-Suite leaders designed by Fortune 50 executives, Stanford lecturers, and top tier operators.',
          ctaText: 'Apply For Spring Cohort →',
          ctaLink: '#admissions',
          ctaSecondary: 'Download Syllabus & Case Studies',
          ctaSecondaryLink: '#curriculum',
          backgroundImage: '',
          endorsements: ['AACSB Accredited', 'EQUIS Certified', 'Forbes Council', 'FT Top Executive Program'],
          sideCard: {
            title: 'Spring Cohort XV',
            subtitle: 'UPCOMING FELLOWSHIP',
            badge: 'Admissions Open',
            items: [
              { label: 'Duration', value: '12 Weeks • Live Virtual & Salons' },
              { label: 'Cohort Limit', value: '35 Senior Executives max' },
              { label: 'Time Commitment', value: '4–6 Hours / Week' },
              { label: 'Credentials', value: 'Horizon Fellow Key + CEUs' },
            ],
            footerText: 'Stanford & Fortune 50 Faculty',
            footerSubtext: 'Direct Weekly Office Hours',
            avatarInitials: ['ER', 'MV', 'PS'],
          },
          stats: [
            { value: '98%', label: 'Completion Rate', description: 'Cohort peer accountability groups' },
            { value: '14,200+', label: 'Alumni Leaders', description: 'C-Suite & Founder network worldwide' },
            { value: '4.9 / 5.0', label: 'Executive Rating', description: 'Evaluated across 32 cohorts' },
            { value: '$84,000', label: 'Average Compensation Lift', description: 'Within 12 months post-completion' },
          ],
        },
      })

      sections.push({
        id: createSectionId(),
        type: 'features',
        props: {
          eyebrow: 'ACADEMIC COURSES & BATCHES',
          heading: 'Explore Our Comprehensive Coaching Programs',
          subheading: 'Structured CBSE & competitive curriculum engineered for concept mastery, school exams, and foundational academic excellence.',
          layout: 'courses',
          items: [
            {
              badge: 'FOUNDATION • CLASSES 1 – 4',
              title: 'Early Learning & Basic Fundamentals',
              description: 'Build strong reading, writing, and mathematical foundations with engaging visual aids, interactive activities, and stress-free learning.',
              price: '₹2,500',
              price_label: 'per month',
              duration: 'Full Academic Year',
              linkText: 'Enroll Now →',
              linkUrl: '#admissions',
              details: [
                'Activity-Based Learning: Interactive Math & Science Labs',
                'Weekly Deliverable: Fundamental Skills Assessment & Feedback',
                'Expert Faculty: Primary Education Specialists',
              ],
            },
            {
              badge: 'DEVELOPMENT • CLASSES 5 – 7',
              title: 'Core Subject Mastery & Analytical Thinking',
              description: 'Transition smoothly into advanced middle school concepts. Strengthen problem-solving skills in Mathematics, Science, and Social Studies.',
              price: '₹3,500',
              price_label: 'per month',
              duration: 'Full Academic Year',
              linkText: 'Enroll Now →',
              linkUrl: '#admissions',
              details: [
                'Concept Mastery: Mathematics & Integrated Science Focus',
                'Weekly Deliverable: Chapter-wise Problem Worksheets & Quizzes',
                'Dedicated 1-on-1 Doubt Clearing Sessions',
              ],
            },
            {
              badge: 'BOARD PREP • CLASSES 8 – 10',
              title: 'Intensive CBSE Board Exam Preparation',
              description: "Master complex CBSE syllabus topics, solve previous years' question papers, and undergo rigorous mock tests to conquer exam fear.",
              price: '₹4,500',
              price_label: 'per month',
              duration: 'Board Exam Batch',
              linkText: 'Enroll Now →',
              linkUrl: '#admissions',
              details: [
                'Complete Board Syllabus Coverage & Revision Cycles',
                'Weekly Deliverable: Timed Mock Tests & Answer Writing Clinics',
                'Topper Mentorship: Strategy Sessions for 95%+ Scores',
              ],
            },
            {
              badge: 'SUPPORT • ALL CLASSES',
              title: 'Personalized Mentorship & Doubt Clearing',
              description: 'Ensure no student is left behind with dedicated one-on-one doubt clearing hours, remedial classes, and continuous parent-teacher communication.',
              price: '₹1,500',
              price_label: 'add-on / month',
              duration: 'Flexible Schedule',
              linkText: 'Enroll Now →',
              linkUrl: '#admissions',
              details: [
                '1-on-1 Faculty Attention on Weak Subject Areas',
                'Customized Study Plans & Progress Monitoring Reports',
                'Bi-Weekly Parent-Teacher Consultation Meetings',
              ],
            },
          ],
        },
      })

      sections.push({
        id: createSectionId(),
        type: 'team',
        props: {
          eyebrow: 'Intellectual Distinction',
          heading: 'Taught by World-Class Operators & Scholars',
          subheading: 'No pure academics. Every Horizon faculty member has held P&L accountability for at least $500M+ enterprise assets.',
          items: [
            {
              name: 'Dr. Elena Rostova',
              role: 'Former CSO at Tier-1 Tech • Stanford GSB Lecturer',
              bio: 'Scaled Enterprise Strategy & Cross-Market Dominance. Author of "The Horizon Shift".',
              image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCZ1BU5maojkOXxTmRRXlPZbieY4IQd7cYJXWrQl9jS2HLpFZ_NFJBd-wcz_a6PRfcHYVb-4h6CeAoW2PDqmoH-0D7zbo945rU4__sm6-AIDL4cnHjw3EVz9OxzrMPfHefysiCcsCW1VKuL3R4opO4wN0if6UBrBcBZ87eyR4_9helqy8FZroat65tZ4jxlGxKGgVYbFCRZTHSfUYZXDSw3Cb5sP58oRzkdd7hnSGrpNaENP8z6lVq1aLdqxgiS_je7esfqTuJ6RTLR',
              badges: ['4.98 ★ RATING', 'Stanford GSB'],
            },
            {
              name: 'Marcus Vance',
              role: 'Partner, Global Venture Partners • Ex-Fortune 100 COO',
              bio: 'High-Stakes M&A, Capital Synthesis & Board Dynamics. $14B+ deal volume executed across global acquisitions.',
              image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDQTth-T52mmWXX3nRaa4wDrsBCUZW26252MqaBAMKL-MyIFuzqGpP6ZhpZaeRPYaNPqrlxFB8Ut6kK9ZCKDVRCbepK-clDa8mKnN25effh2ypzqS8Qucpr2EmOvSu3BNq5Bjfj8CUkIAe68-c0gOLzpOH8ydbRDHQnkqCGYNx0QQLz_MUe5ssSrI_toAvhWD49SBjzVnNF5eKt8RbnehSDRcbL9oithkt3O1Jrj96zegb6bj0uLLK1V4F5LO4PSEGXzOwaiJDnCh74',
              badges: ['4.95 ★ RATING', '$14B+ Deals'],
            },
            {
              name: 'Priya Sundaram',
              role: 'Head of Applied AI & Robotics • ex-DeepMind',
              bio: 'Generative AI Integration & Production Unit Economics. 18 international patents in deep learning architectures.',
              image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB0XsGNM06LXm4HtS1dXgZOkXfdGPYlLfFDIMvYxo0lTCf-4v8peaBuFT92yYTkdIONoUhVHj0pgqF3VvRTz7gipztv6zWrEenkVh4Lmj8C42FtbdAh8DbRuyVV017KH1cLJhffIkh-vBwutxPiuE3K9AeWXmgVbafCH3Lc9CmHmz2INuxxvrjuWABLgwbPqd6mXwwCEZ_CfMZW3Z-r0F-d5mjRUU6nBDuM3z-dr5Jfz-ihcaZmx9lu7SJbMmHtZSi_BlqNAHsoh5Nf',
              badges: ['5.0 ★ RATING', 'ex-DeepMind'],
            },
            {
              name: 'Julian Thorne',
              role: 'Master Negotiator & Crisis Advisor to WEF Leaders',
              bio: 'Hostile Takeover Defense & Media Under Fire. Counsel to 19 sovereign entities and Fortune 50 boards.',
              image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB-Sot7DIz6SingL2eu8JItxYiJ06HNphRk8oU0G-CTjlaTsPyHIY_B8YKGq3OOKPruOli4Zkws4tHcGvI-V2Dqe_-9mMnfmPW_CGBhIvE_dMBFlKCV1i0JTtaAjIWHp-Asu9WJCJLUuuPdcIBxcYzu8--pdVstYheHAkz-GyJzaEilBrDzHKFpsbJATrsBMF3TZCyPfw-qPF6BM4asxqLzfFWjE5mGwRNz5dSlrul_n_w4pG3aj4WuJfpohcAICZ8ryQePa27CZqmb',
              badges: ['4.97 ★ RATING', 'WEF Advisor'],
            },
          ],
        },
      })

      sections.push({
        id: createSectionId(),
        type: 'testimonials',
        props: {
          eyebrow: 'The Fellowship Network',
          heading: 'Verified Career Trajectory Shifts',
          ratingBadge: '4.95 / 5.0 Rating Across 32 Executive Cohorts',
          items: [
            {
              quote: '"Horizon shifted how I approach board presentations and multi-million-dollar AI infrastructure decisions. The frameworks taught by Priya and Elena are now our team\'s standard operating playbook."',
              author: 'Thomas Chen',
              role: 'VP of Engineering at CloudScale',
              badge: 'COHORT XI FELLOW',
              metrics: [
                { value: '76%', label: 'Promoted' },
                { value: '$95k', label: 'Salary Lift' },
              ],
            },
            {
              quote: '"The peer network alone is worth 10x the tuition. My cohort includes leaders I collaborate with weekly. It eliminated the executive isolation that comes with senior C-Suite roles."',
              author: 'Sarah Lindqvist',
              role: 'Chief Product Officer at FinTech Global',
              badge: 'COHORT IX FELLOW',
              metrics: [
                { value: '92%', label: 'Scope Expanded' },
                { value: '100%', label: 'Board Ready' },
              ],
            },
            {
              quote: '"Secured my first public company board seat 4 months after graduating. The board simulation module prepared me for the proxy committee inquiries better than anything else."',
              author: 'David Al-Mansoor',
              role: 'Founder & CEO at Omnia Systems',
              badge: 'COHORT VII FELLOW',
              metrics: [
                { value: '1st', label: 'Public Seat' },
                { value: 'Series B', label: 'Led Growth' },
              ],
            },
          ],
        },
      })

      // Education/Coaching does not need package section per requirement
      sections.push({
        id: createSectionId(),
        type: 'form',
        props: {
          eyebrow: 'Admissions Open',
          heading: 'Enroll for Academic Excellence',
          body: 'Fill out this quick form. Our academic counseling team will contact you with batch timings, course details, and demo class schedules.',
          nameLabel: 'Student Full Name',
          emailLabel: 'Email Address (Optional)',
          phoneLabel: 'Mobile / WhatsApp Number',
          messageLabel: 'Any Message or Specific Query (Optional)',
          buttonText: 'Submit Admission Inquiry',
        },
      })
      break
    }

    case 'hotel': {
      sections.push({
        id: createSectionId(),
        type: 'hero',
        props: {
          eyebrow: 'AMALFI COAST SANCTUARY • STARTING AT $650 / NIGHT',
          badge: 'Amalfi Coast Sanctuary • Starting at $650 / Night',
          headline: 'Where Azure Horizons Meet Timeless Serenity',
          headlineHighlight: 'Timeless Serenity',
          subheadline: 'Perched above crystalline waters, experience private cliffside estates, uncompromising starlight butler service, and secluded Mediterranean restorative seclusion.',
          ctaText: 'Check Availability',
          ctaLink: '#reserve',
          ctaSecondary: 'Virtual 360° Tour',
          ctaSecondaryLink: '#villas',
          backgroundImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCoQFDdM8fh9EK3Q4MsoE5oczg0-TKO9kN6lD29101OU950hPMR3-_ZIvSIQefMPJvvvvmOIn-Bs7jLHicP1Zb3ipVzfAg4KG78qNj9-PDf9bSNH-czy3qNx2XCBZ0tb9St0dvD0tgh6FzpHQqRVHxEjBLm21ijw1INZI9Qi7izoEptrvag5_OJbJ9MHmPtfFozEACM67goHSS_GFs4GQ3c2OPUqO0nFWW3LL52GRm-JhMcPHfFJ5hCwe3_FM_whKST4ZmTQXDnLgqo',
          bookingBar: {
            checkIn: 'Oct 12 - Oct 19, 2025',
            tier: 'Presidential Azure Estate',
            guests: '2 Adults, 0 Children',
            actionText: 'Explore Rates',
            actionUrl: '#reserve',
          },
        },
      })

      sections.push({
        id: createSectionId(),
        type: 'pricing',
        props: {
          eyebrow: 'Private Collections',
          heading: 'Masterpieces of Coastal Architecture',
          subheading: 'Each residence is meticulously designed to merge indoor sanctuary with sweeping panoramic Mediterranean horizons.',
          plans: [
            {
              name: 'Overwater Ocean Bungalow',
              badge: 'Overwater Collection',
              price: '$850',
              period: 'night',
              description: 'Suspended directly above crystalline cove waters featuring private direct sea access, glass floor viewing portals, and teak sundeck.',
              features: '1,250 sq.ft\nDirect Sea Access\nPlunge Pool',
              cta: 'Reserve Bungalow',
              ctaLink: '#reserve',
              image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCj63vP1gv6wSoH6GUUYY0Ys_TCiMb6BXYoExYJIyCpz_-uJAeqYe4HLwVj-zkvPCgYoupuuq8cqHnQ5frzg_l8HY9sdfSRFUgP5_HjKnwgSoH6EDMKG9GQTTp3CCfj0ErPQcE_7zx_m3B7njROaV6k3L6lK5bBRgkXpuhUQz-dfyqCnoWiZ5V4mjcdXGrsuNE0TJxW4cxBeQRidxks2z5W8vB5LSXN0xho0tuEABzElVjaxspOdYIXveqLoVSi-0s9MuJvVvHAgBuy',
              highlighted: false,
            },
            {
              name: 'Cliffside Sunset Villa',
              badge: 'Cliffside Sanctuary',
              tag: 'Most Requested',
              price: '$1,400',
              period: 'night',
              description: 'Carved directly into the dramatic Amalfi cliffs with unobstructed sunset views, private heated infinity pool, and outdoor rain showers.',
              features: '2,400 sq.ft\nSunset Panorama\nButler Service',
              cta: 'Reserve Villa',
              ctaLink: '#reserve',
              image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD48NP-Y_sIixNAFEo6OTWBRWJjAB9KlfXCtTt78MmnCIn3be8VCEI5FseYa549VmH8ylUPdrB7gGMJJRCw2j8tOgSGIfHcLEOeRrqjvdFoLzcFwPaCS45WyKTtIlrhvO_iG74rGsTjmFYwGGMEn8jmWVazBEEe14N7CbuJTtEV14HGwa9WfOm4tQpXqbFOtkKWu2D-g8MlYL6NKgqVkFsaDkpRSK1Qq2MfBkgS00SHC1ZTk_CSQRb5NFAO7poZAm-pMNCfjhgwlqFK',
              highlighted: true,
            },
            {
              name: 'Presidential Azure Estate',
              badge: 'Estate Collection',
              price: '$3,200',
              period: 'night',
              description: 'Our crown jewel featuring three master suites, private helipad landing rights, dedicated butler staff, and subterranean wine grotto.',
              features: '5,800 sq.ft\nHelipad Access\n3 Master Suites',
              cta: 'Reserve Estate',
              ctaLink: '#reserve',
              image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBYD25Qp6yta8EdkQ-sQPyJZ4TTp-Janeu7KnlOBl3fHNmJjK6rrMYElhV9ZIjjPZix5iG47SsVVEH-scHBNkKJMJM57f2W-GrF5JKx5ucdTcUWsvzx2O0Y8Za6BlmkURozKNOUWcNgFaFVDcmwzbsxY3FwPyJp9sfulXJHRl0jKImi7t_lFGP0dvHL9-5341AM6YDFMnOSdPahzUFSlkmjaK5ixHaiGmvfSeIncDStoGFhb9fcSqGLh-D2YRtF1eqIBzkfZHKZ2AJg',
              highlighted: false,
            },
          ],
        },
      })

      sections.push({
        id: createSectionId(),
        type: 'features',
        props: {
          eyebrow: 'Bespoke Curation',
          heading: 'Sanctuaries of Indulgence',
          subheading: 'Elevate your stay with rare coastal rituals, aquatic exploration, and uncompromising personalized hospitality.',
          items: [
            {
              badge: 'Wellness Sanctuary',
              icon: 'spa',
              title: 'Thalassotherapy & Ayurvedic Spa',
              description: 'Rejuvenate with nutrient-dense Mediterranean seawater hydrotherapy, private cliffside massage pavilions, and customized Ayurvedic alignment.',
              linkText: 'Explore Spa Rituals →',
              linkUrl: '#reserve',
              image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBLhPhTG2cUwzgZGNQrj1MF7iXiSiVGBPdg8lejnCrzPnLGMp4gBNO2nrAxehXminrex8HfhLb846W9hhgZN2GX0D0V235DUCCpsAEiu5aGJruCWxqO36RKXxEfkoF-YingCVFfblLq67yOYbFs0YtIVeo9mb5W6lxRWvS9W1CIcaKzY_blZV_Ypi4OXPOE_A9hSOi09J-tHFV58Hiqf2moRyZLcPnLiHOsXul8e-KKiwJ4_qB2DV7jGAcfWlflHY-MohYaDG4G4pmc',
            },
            {
              badge: 'Maritime Charter',
              icon: 'sailing',
              title: 'Private Riva Yacht Charters',
              description: 'Navigate secluded Capri grottoes and hidden Amalfi coves aboard our private vintage Riva fleet with dedicated captain and sommelier service.',
              linkText: 'Charter Details →',
              linkUrl: '#reserve',
              image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAMRlAQAH2JcsfsGUuinJ5XTYvQ13gffdjw5vUm5OLNEsnA0W0-28wPWON429TSDyoQt3hxwob3ljOIC5HAgAQq-pMe0YfMdZ6W__n-FvGqF6xufq3RTy1pVRe8fOJ-_YQlAigdzVKVRobIKGVZYYfcgnpZkFwGCjqD00vD9JRTTyd5WSRPu1CPCRuHHF_54DQGFlVrCYbCAipl4n_gkw1OOBPXQ_usLUbIhQbEwwhXojBhBUTSqfgEU8Fs0IfKyX7LLcY5n0zrFp6W',
            },
            {
              badge: 'Gastronomy',
              icon: 'restaurant',
              title: 'Underwater Wine Cellar Dinners',
              description: 'Savor Michelin-starred multi-course tasting menus paired with century-old vintages inside our subterranean basalt grotto 15 meters below sea level.',
              linkText: 'Reserve Dining →',
              linkUrl: '#reserve',
              image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA8nU7d-l0HifzEbGP-1NGdfscy738A1CK6F-cN8FWMnk7SCCHRPk9qTuw-4fcTo712dJg4gSUJynWUPXdL2gl7MeJL49i_8i2srHy4xdwzJbPTld6v22D3OJb-3X7QVDpy_bIGozMccTKKdI3a-pRlaO2JaQOfJzbbK69ro-RAwjVEJ4EJTdFPxdH9Nw1D6TtOskj3SUUz_tFV6ybTB17UVfKrjl68YSSPHOJ9_Cvk9guV-sC6oMhqVsmsVzr-DTRK1C03X-LvGvfu',
            },
            {
              badge: 'Hospitality',
              icon: 'room_service',
              title: '24/7 Starlight Butler Guild',
              description: 'Discreet, intuitive, and anticipatory service tailored to every nuance of your preference, from unpackaged wardrobes to private stargazing setups.',
              linkText: 'Meet the Guild →',
              linkUrl: '#reserve',
              image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCUkrCBNiGsSbfvYy5JtE9hSWCVcAO8ibRO-GciykN8sObllS3_GkkCEBcTzT26lr5_4Y0WCyl7SXz9m6OhcN8qg9gG4DnOEF7kVg43o_qEdu_UPwyNc3IzJ4MYEFXILSNa6oobZnY-flpbgd3KAB-PFAYZ6dbTrtU8qVDgd1kmtkoJPG2nremGmLlbM3yGgOJ19MQRRml9pkDB5cdOX99Nua8ee9e-SUY1GJH4EjQsGfujGhvuUBPMPAyAzQ6H5yGiQkDcEEg08wua',
            },
          ],
        },
      })

      sections.push({
        id: createSectionId(),
        type: 'testimonials',
        props: {
          eyebrow: 'Global Accolades',
          heading: 'Recognized Among World Sanctuaries',
          badges: [
            'Condé Nast Gold List 2024',
            'Forbes Travel Guide Five-Star',
            'Michelin Guide Key Distinction',
          ],
          items: [
            {
              quote: '"An otherworldly escape. The Cliffside Sunset Villa and the intuitive starlight butler service redefined our standard for luxury travel entirely."',
              author: 'Victoria Sinclair',
              role: 'Estate Guest • October 2024',
              avatar: 'VS',
            },
            {
              quote: '"Dining in the underwater wine cellar was the most breathtaking culinary experience of my life. Azure Bay is absolute perfection."',
              author: 'Matthias Hamilton',
              role: 'Gastronomy Patron • September 2024',
              avatar: 'MH',
            },
            {
              quote: '"The privacy, the Riva yacht charters, and the thalassotherapy spa offer a level of restorative serenity that is simply unmatched anywhere else."',
              author: 'Eleanor Laurent',
              role: 'Wellness Member • August 2024',
              avatar: 'EL',
            },
          ],
        },
      })

      sections.push({
        id: createSectionId(),
        type: 'form',
        props: {
          eyebrow: 'Secure Your Sanctuary',
          heading: 'Bespoke Reservation Module',
          body: 'Please submit your dates and residence preference for immediate VIP processing and concierge contact.',
          checkInLabel: 'Check-In Date',
          checkOutLabel: 'Check-Out Date',
          selectLabel: 'Residence Category',
          selectOptions: [
            'Overwater Ocean Bungalow ($850/nt)',
            'Cliffside Sunset Villa ($1,400/nt)',
            'Presidential Azure Estate ($3,200/nt)',
          ],
          guestsLabel: 'Guests',
          guestsOptions: [
            '1 Guest',
            '2 Guests',
            '3 - 4 Guests',
            '5+ Guests (Estate Suite)',
          ],
          transferLabel: 'VIP Transfer Preferences',
          transferOptions: [
            'Private Helipad Transfer from Naples / Rome',
            'Private Riva Yacht Coastal Transfer',
            'Chauffeur-Driven Rolls-Royce Phantom',
            'Standard Arrival Coordination',
          ],
          nameLabel: 'Lead Guest Full Name',
          emailLabel: 'Contact Email Address',
          messageLabel: 'Special Concierge Inquiries & Itinerary Notes',
          buttonText: 'Reserve Now - Instant Confirmation',
        },
      })
      break
    }

    case 'restaurant': {
      if (isExtraCafeSlug(templateSlug)) {
        sections.push(...getExtraCafeSections(templateSlug as string, brand).map((s) => ({ ...s, id: createSectionId() }) as unknown as BuilderSection))
        break
      }
      sections.push({
        id: createSectionId(),
        type: 'banner',
        props: {
          badge: 'CHEF’S TASTING MENU',
          text: `Autumn harvest reservations are now open at ${brand} • Indulge in 6 courses of organic farm-to-table cuisine and sommelier reserve pairings.`,
          linkText: 'Explore Menu & Reserve →',
          linkUrl: '#menu',
          bgStyle: 'accent',
        },
      })
      sections.push({
        id: createSectionId(),
        type: 'hero',
        props: {
          eyebrow: 'Artisanal Roastery • Wood-Fired Kitchen • Craft Cellar',
          headline: `Artisanal Flavors, Locally Sourced & Passionately Crafted — ${brand}`,
          subheadline: `Step into an inviting sanctuary where freshly roasted single-origin espresso, rustic wood-fired hearth classics, and natural cellar wines come together to celebrate honest gastronomy.`,
          ctaText: 'Reserve a Table',
          ctaLink: '#reservations',
          ctaSecondary: 'Browse Daily Menu',
          ctaSecondaryLink: '#menu',
          backgroundImage: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1920&q=80',
        },
      })
      sections.push({
        id: createSectionId(),
        type: 'logos',
        props: {
          heading: 'Recognized by Culinary Guilds & Premier Food Critics',
          items: [
            { name: 'Michelin Guide Selected' },
            { name: 'James Beard Foundation' },
            { name: 'Eater 38 Essential' },
            { name: 'Wine Spectator Award of Excellence' },
            { name: 'Zagat Rated 9.8' },
          ],
        },
      })
      sections.push({
        id: createSectionId(),
        type: 'features',
        props: {
          heading: 'Rooted in Seasonality, Craftsmanship & Community',
          subheading: 'From sunrise pour-overs to intimate candlelit dinners, our kitchen honors the purity of seasonal ingredients and traditional hearth techniques.',
          items: [
            {
              title: 'Single-Origin Micro-Batch Coffee',
              description: 'Ethically sourced fair-trade beans roasted in-house daily, dialed in for pour-overs, nitro cold brews, and silky cortados.',
            },
            {
              title: 'Open Hearth Wood-Fired Cooking',
              description: 'Heritage ironwood ovens delivering blistered sourdough, charred garden vegetables, and ember-roasted wild seafood.',
            },
            {
              title: '100% Regenerative Local Farms',
              description: 'Every ingredient is harvested within a 60-mile radius from certified organic family growers, orchards, and dairies.',
            },
            {
              title: 'Natural & Biodynamic Wine Cellar',
              description: 'A living collection of over 240 minimal-intervention low-intervention wines curated by our resident master sommelier.',
            },
          ],
        },
      })
      sections.push({
        id: createSectionId(),
        type: 'stats',
        props: {
          heading: 'A Culinary Staple Celebrated by Food Enthusiasts',
          subheading: 'Delivering warmth, flavor, and unforgettable memories for over a decade.',
          items: [
            { value: '14 Years', label: 'Culinary Craft', description: 'Serving our community since 2012' },
            { value: '4.9 ★', label: 'Critic & Diner Rating', description: 'Over 3,400 verified dining reviews' },
            { value: '96%', label: 'Locally Sourced', description: 'Ingredients harvested from local farms' },
            { value: '120k+', label: 'Happy Guests Welcomed', description: 'Brunches, dinners & celebratory toasts' },
          ],
        },
      })
      sections.push({
        id: createSectionId(),
        type: 'pricing',
        props: {
          heading: 'Chef Curated Dining Menus & Experiences',
          subheading: 'Explore our seasonal menus crafted for quick artisan lunches, lazy weekend brunches, or decadent multi-course dinners.',
          plans: [
            {
              name: 'Weekday Artisan Lunch Prix Fixe',
              price: '$38',
              period: 'per guest',
              features: 'Choice of Seasonal Soup or Heirloom Salad\nChoice of Hearth Flatbread or Wild Caught Catch\nSingle-Origin Espresso or Cold Brew\nArtisan Brioche Dessert Mini\nAvailable Mon–Fri 11am–3pm',
              cta: 'Reserve Lunch Table',
              ctaLink: '#reservations',
              highlighted: false,
            },
            {
              name: 'Chef’s 5-Course Harvest Tasting',
              price: '$95',
              period: 'per guest',
              features: 'Welcome Smoked Brioche & Amuse-Bouche\nDry-Aged Wagyu Tartare or Foraged Morel Tart\nWood-Fired Wild Halibut or Duck Breast\nHandmade Truffle Agnolotti Pasta\nDark Chocolate Ganache & Salted Caramel Tart\nTable Reservation Guaranteed',
              cta: 'Reserve Tasting Dinner',
              ctaLink: '#reservations',
              highlighted: true,
            },
            {
              name: 'Grand Sommelier Reserve Pairing',
              price: '$165',
              period: 'per guest',
              features: 'Complete 5-Course Harvest Tasting Menu\n5 Curated Grand Cru & Biodynamic Wine Pairings\nPrivate Kitchen Tour & Meet the Executive Chef\nHandmade Petits Fours Gift Box to Take Home\nPriority Chef’s Table Seating Area',
              cta: 'Reserve Sommelier Table',
              ctaLink: '#reservations',
              highlighted: false,
            },
          ],
        },
      })
      sections.push({
        id: createSectionId(),
        type: 'testimonials',
        props: {
          heading: 'Praised by Culinary Critics & Discerning Diners',
          items: [
            {
              quote: `The wood-fired halibut was the single most transcendent seafood dish I have tasted all year. ${brand} elevates honest dining into an unforgettable art form.`,
              author: 'Jonathan Gold Review Syndicate',
              role: 'Senior Food Critic',
            },
            {
              quote: `From the morning espresso to the dinner tasting menu, the atmosphere is cozy, vibrant, and effortlessly chic. The natural wine selection is without equal.`,
              author: 'Claire Delacroix',
              role: 'Lifestyle Editor & Local Resident',
            },
            {
              quote: `We hosted our intimate wedding rehearsal dinner here and our guests are still raving about the sourdough pasta and the impeccable hospitality.`,
              author: 'Sebastian & Nina Wright',
              role: 'Verified Event Hosts',
            },
          ],
        },
      })
      sections.push({
        id: createSectionId(),
        type: 'form',
        props: {
          heading: 'Book Your Table or Private Dining Room',
          body: 'We accommodate walk-ins at the espresso and wine bar. For dining room seatings and celebrations of 6+ guests, advance reservations are warmly recommended.',
          nameLabel: 'Host Full Name',
          emailLabel: 'Contact Email & Phone Number',
          messageLabel: 'Desired Date, Seating Time, Guest Count & Dietary Notes',
          buttonText: 'Confirm Table Booking',
        },
      })
      sections.push({
        id: createSectionId(),
        type: 'faq',
        props: {
          heading: 'Hours, Reservations & Dining Policies',
          items: [
            {
              question: 'What are your operating hours?',
              answer: 'Espresso & Bakery: Daily 7:00 AM – 3:00 PM. Lunch: Mon–Fri 11:30 AM – 2:30 PM. Dinner: Tue–Sun 5:00 PM – 10:30 PM.',
            },
            {
              question: 'Do you accommodate plant-based or celiac diets?',
              answer: 'Yes! Over 40% of our menu is inherently vegetarian or gluten-free, with dedicated preparation stations to ensure zero cross-contamination.',
            },
            {
              question: 'Is there a dress code?',
              answer: 'Smart casual. We want you to feel relaxed, stylish, and comfortable whether you are enjoying a latte or celebrating an anniversary.',
            },
            {
              question: 'Can I bring my own special vintage wine?',
              answer: 'We allow corkage for up to two 750ml bottles not present on our current wine list for a fee of $35 per bottle.',
            },
          ],
        },
      })
      sections.push({
        id: createSectionId(),
        type: 'cta',
        props: {
          heading: `Gather Around the Hearth at ${brand}`,
          body: 'Experience the warmth of artisanal cooking. Reserve your table online in seconds or stop by our morning espresso counter.',
          buttonText: 'Reserve Your Table Tonight',
          buttonUrl: '#reservations',
        },
      })
      break
    }

    case 'gym': {
      sections.push({
        id: createSectionId(),
        type: 'hero',
        props: {
          badge: 'Elite Performance Facility • Starting at ₹999/mo',
          eyebrow: `${brand.toUpperCase()} • PERFORMANCE`,
          headline: `Unleash Peak Human Performance`,
          headlineHighlight: 'Human Performance',
          subheadline: `Olympic lifting platforms, world-class CrossFit coaches, biometric tracking, and an elite community built for those who demand absolute excellence.`,
          ctaText: 'Claim Free VIP Pass',
          ctaLink: '#join',
          ctaSecondary: 'View Class Schedule',
          ctaSecondaryLink: '#schedule',
          backgroundImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBmo_K_BNUYqFWKG2jDhJ0SrFRjrnA63euOb8pe1VixVO6Vg6WzoOMNBynaYz4Wkgx_fQ-J3YcoNoWQSUDJ8V4Wn9hEqK1aM9fSvc73xrpfT3QtRqO7gQrVeftLnO7uFMT9laVZNZVva8PMIDI6gcgPLx8N4TWOP579uckrDSSkstjRNeWdBKvdJyJdgfatnxwEZgN1rtXSY5y9fO0AlzDqjfGzo8PBxV9Vtp8R6HZHTEm7bjbp77jR80rJVzCFaLPKao3JAEFd603U',
          stats: [
            { value: '12K+', label: 'Sq Ft Training Arena' },
            { value: '15+', label: 'Elite Coaches' },
            { value: '100%', label: 'Eleiko & Rogue Gear' },
            { value: '4.9', label: 'Member Rating' },
          ],
        },
      })
      sections.push({
        id: createSectionId(),
        type: 'features',
        props: {
          eyebrow: 'Discipline & Mastery',
          heading: 'Signature Programs',
          subheading: 'Engineered training tracks designed to push your physiological limits, build bulletproof durability, and optimize raw power output.',
          items: [
            {
              badge: 'METCON',
              title: 'High-Intensity CrossFit & WOD',
              description: 'Constantly varied functional movements executed at high intensity. Build unmatched cardiovascular endurance and explosive strength capacity.',
              linkText: 'Explore Track →',
              linkUrl: '#join',
            },
            {
              badge: 'OLYMPIC LIFTING',
              title: 'Olympic Weightlifting & Power',
              description: 'Master the snatch and clean & jerk. Expert technical coaching on professional Eleiko platforms to maximize force generation and bar speed.',
              linkText: 'Explore Track →',
              linkUrl: '#join',
            },
            {
              badge: 'ENDURANCE',
              title: 'HYROX & Conditioning Sprints',
              description: 'Rigorous hybrid fitness racing preparation combining ergonomic ergometers, sled pushes, farmer carries, and high-cadence running.',
              linkText: 'Explore Track →',
              linkUrl: '#join',
            },
            {
              badge: 'BIOMETRICS',
              title: '1-on-1 Elite Coach Biomechanics',
              description: 'Deep dive motion analysis, lactate threshold testing, and bespoke programming tailored entirely to your physiological profile.',
              linkText: 'Explore Track →',
              linkUrl: '#join',
            },
          ],
        },
      })
      sections.push({
        id: createSectionId(),
        type: 'schedule',
        props: {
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
        },
      })
      sections.push({
        id: createSectionId(),
        type: 'team',
        props: {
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
        },
      })
      sections.push({
        id: createSectionId(),
        type: 'testimonials',
        props: {
          eyebrow: 'Proven Results',
          heading: 'Member Milestones',
          ratingBadge: '4.9 / 5.0 Rating across 450+ Athlete Reviews',
          items: [
            {
              author: 'David K.',
              role: 'Member for 8 Months',
              badge: '+20kg PR Clean & Jerk',
              quote: `"${brand} transformed my entire training methodology. The combination of Olympic lifting platforms and individualized biometric feedback helped me break plateaus I've been stuck at for three years."`,
              metrics: [
                { value: '-12%', label: 'Body Fat' },
                { value: '+18kg', label: 'Muscle Mass' },
                { value: '99.8%', label: 'Attendance' },
              ],
            },
            {
              author: 'Samantha R.',
              role: 'Member for 1 Year',
              badge: 'HYROX World Qualifier',
              quote: `"The coaching staff here is world-class. They don't just count reps; they analyze your movement patterns and optimize every single session for maximum physiological return."`,
              metrics: [
                { value: '-4:15', label: '5K Split Time' },
                { value: '130kg', label: 'Back Squat' },
                { value: '100%', label: 'Injury Free' },
              ],
            },
          ],
        },
      })
      sections.push({
        id: createSectionId(),
        type: 'pricing',
        props: {
          eyebrow: 'Investment in Performance',
          heading: 'Membership Pricing Tiers',
          subheading: 'No hidden fees. Full facility access, elite programming, and uncompromising equipment.',
          plans: [
            {
              name: 'Starter Punch Pass',
              price: '₹999',
              period: '/mo',
              features: '8 Classes per month\nFull Eleiko & Rogue Floor Access\nWorkout Tracking App',
              cta: 'Get Started',
              ctaLink: '#join',
              highlighted: false,
            },
            {
              name: 'Unlimited Elite',
              price: '₹1,999',
              period: '/mo',
              features: 'Unlimited classes & open gym\n24/7 recovery lounge access\nFree towel service & nutrition guide\nQuarterly body composition scan',
              cta: 'Claim Unlimited Pass',
              ctaLink: '#join',
              highlighted: true,
              badge: 'Most Popular',
            },
            {
              name: 'VIP Athlete Pro',
              price: '₹3,999',
              period: '/mo',
              features: '1-on-1 monthly coaching session\nMonthly biometric body composition scan\nCustomized nutrition programming\nPriority class reservations',
              cta: 'Join as VIP Pro',
              ctaLink: '#join',
              highlighted: false,
            },
          ],
        },
      })
      sections.push({
        id: createSectionId(),
        type: 'form',
        props: {
          eyebrow: 'Limited Time Offer',
          heading: 'Claim 7-Day VIP Pass',
          body: `Experience full access to ${brand}. Fill out your details below to activate your pass instantly.`,
          nameLabel: 'Full Name',
          emailLabel: 'Email Address',
          phoneLabel: 'Phone Number',
          selectLabel: 'Preferred Class',
          selectOptions: [
            'High-Intensity CrossFit & WOD',
            'Olympic Weightlifting & Powerlifting',
            'HYROX & Conditioning Sprints',
            'Open Gym Access',
          ],
          goalLabel: 'Primary Fitness Goal',
          messageLabel: 'How can we help you?',
          buttonText: 'Get My Free Pass',
        },
      })
      break
    }

    case 'mobile': {
      sections.push({
        id: createSectionId(),
        type: 'banner',
        props: {
          badge: 'VERSION 2.4 IS LIVE',
          text: `The new ${brand} mobile update is now featured on the App Store with sub-second offline synchronization.`,
          linkText: 'Explore Features →',
          linkUrl: '#features',
          bgStyle: 'accent',
        },
      })
      sections.push({
        id: createSectionId(),
        type: 'hero',
        props: {
          eyebrow: 'Available on iOS & Android',
          headline: `The Daily Assistant Built for Everyday Clarity — ${brand}`,
          subheadline: `Simplify your daily routines, master your focus, and track essential habits with an ultra-fluid mobile experience designed for peace of mind.`,
          ctaText: 'Download on App Store',
          ctaLink: '#download',
          ctaSecondary: 'Get on Google Play',
          ctaSecondaryLink: '#download',
          backgroundImage: '',
        },
      })
      sections.push({
        id: createSectionId(),
        type: 'logos',
        props: {
          heading: 'Featured & Celebrated by Industry Tech Leaders',
          items: [
            { name: 'TechCrunch' },
            { name: 'Product Hunt #1' },
            { name: 'The Verge' },
            { name: 'Wired' },
            { name: "Apple Editor's Pick" },
          ],
        },
      })
      sections.push({
        id: createSectionId(),
        type: 'features',
        props: {
          heading: 'Engineered for Frictionless Daily Use',
          subheading: 'Every micro-interaction is tuned for maximum speed, biometric privacy, and tactile satisfaction.',
          items: [
            {
              title: 'Instant Offline Synchronization',
              description: 'Work anywhere without an active connection. Your encrypted data syncs securely the instant you reconnect.',
            },
            {
              title: 'Biometric FaceID & Vault Privacy',
              description: 'Lock your private notes, habits, and journals behind FaceID or TouchID with zero third-party tracking.',
            },
            {
              title: 'Interactive Dynamic Widgets',
              description: 'Keep key metrics, daily streaks, and quick action shortcuts front-and-center right on your home and lock screens.',
            },
            {
              title: 'Ultra-Smooth 120Hz ProMotion Animations',
              description: 'Fluid haptics and motion designed to make daily habit logging feel completely effortless.',
            },
          ],
        },
      })
      sections.push({
        id: createSectionId(),
        type: 'stats',
        props: {
          heading: 'Loved by Over One Million Mobile Users',
          subheading: 'Consistently ranked in the Top 10 productivity apps across major app stores.',
          items: [
            { value: '1.2M+', label: 'Active Installs', description: '+45% growth this quarter' },
            { value: '4.9 ★', label: 'App Store Rating', description: 'From 48k+ user ratings' },
            { value: '99.98%', label: 'Sync Reliability', description: 'Sub-second cloud sync' },
            { value: '140+', label: 'Countries Supported', description: 'Localized in 18 languages' },
          ],
        },
      })
      sections.push({
        id: createSectionId(),
        type: 'testimonials',
        props: {
          heading: 'Real Stories from Verified App Store Reviewers',
          items: [
            {
              quote: `This app single-handedly organized my chaotic daily schedule. The interface is gorgeous, lightweight, and genuinely fun to use every morning.`,
              author: 'Chloe Martin',
              role: 'Verified App Store Reviewer',
            },
            {
              quote: 'Clean, lightning-fast, and respects my privacy. The home screen widgets alone are worth every single penny.',
              author: 'Liam Gallagher',
              role: 'Tech Enthusiast & Founder',
            },
          ],
        },
      })
      sections.push({
        id: createSectionId(),
        type: 'faq',
        props: {
          heading: 'App Store & Download Questions',
          items: [
            {
              question: `Is ${brand} free to download and use?`,
              answer: 'Yes! The core application and habit tracking are 100% free forever. Premium unlocks advanced cross-device cloud sync and custom widget styling.',
            },
            {
              question: 'Can I sync data between my iPhone and Android tablet?',
              answer: 'Absolutely. Simply sign in with your account to access seamless encrypted real-time sync across all your phones and tablets.',
            },
            {
              question: 'How is my personal data protected?',
              answer: 'All your data is encrypted at rest using AES-256 and never sold to advertisers or third parties.',
            },
          ],
        },
      })
      sections.push({
        id: createSectionId(),
        type: 'cta',
        props: {
          heading: `Download Free & Transform Your Routine with ${brand}`,
          body: 'Join over 1.2 million productive individuals. Available now for iPhone, iPad, and Android devices.',
          buttonText: 'Download on App Store Now',
          buttonUrl: '#download',
        },
      })
      break
    }

    case 'ecommerce': {
      const atelierBrand = brand

      const activeProducts = (catalogData?.items || []).filter(
        (item) => item.is_active !== false && Boolean(item.name?.trim())
      )
      const hasCustomProducts = activeProducts.length > 0
      const customOrderLabel = catalogData?.settings?.order_button_label?.trim() || 'Order on WhatsApp'
      const customOrderUrl = catalogData?.settings?.order_button_url?.trim() || null

      const firstProduct = hasCustomProducts ? activeProducts[0] : null
      const firstProductPrice = firstProduct?.price != null && firstProduct.price !== ''
        ? `₹${Number(firstProduct.price).toLocaleString('en-IN')}`
        : '₹2,499'
      const firstProductImage = firstProduct?.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80'
      const heroHeadline = firstProduct?.name || `${atelierBrand} Signature Collection`
      const heroSubheadline = firstProduct?.description || 'Crafted with premium materials and engineered for perfection. Experience unmatched quality, verified authenticity, and fast doorstep delivery across India.'
      const heroCtaLink = buildWhatsAppOrderLink(customOrderUrl, heroHeadline, firstProductPrice)

      // 1. HERO - Flagship Product Drop with INR Pricing & Express WhatsApp CTA
      sections.push({
        id: createSectionId(),
        type: 'hero',
        props: {
          badge: hasCustomProducts ? `Official Brand Store • Direct Orders` : 'Special Launch Offer • Limited Stock',
          eyebrow: hasCustomProducts ? `${atelierBrand.toUpperCase()} VERIFIED CATALOG` : 'PREMIUM QUALITY GUARANTEED',
          headline: heroHeadline,
          headlineHighlight: heroHeadline,
          subheadline: heroSubheadline,
          ctaText: `${customOrderLabel} — ${firstProductPrice}`,
          ctaLink: heroCtaLink,
          ctaSecondary: 'Explore Catalog',
          ctaSecondaryLink: '#catalog',
          backgroundImage: '',
          productPrice: firstProductPrice,
          productOriginalPrice: firstProduct?.price_label || (hasCustomProducts ? '' : '₹4,999'),
          productSavings: hasCustomProducts ? 'Direct Order via WhatsApp' : 'Save 50% Today',
          productBadge: '100% GENUINE',
          productImage: firstProductImage,
          productOverlays: [
            { position: 'top-left', text: '100% GENUINE' },
            { position: 'bottom-right', text: 'FAST DISPATCH', icon: 'local_shipping' },
          ],
          socialProof: {
            avatars: [],
            text: `Joined by 5,000+ satisfied buyers across India.`,
            guarantee: 'Cash on Delivery (COD) Available • 7-Day Hassle-Free Returns',
          },
        },
      })

      // 2. TRUST / VALUE PROPS STRIP - Pan-India E-Commerce Guarantees
      sections.push({
        id: createSectionId(),
        type: 'features',
        props: {
          layout: 'trust-strip',
          eyebrow: 'Shopping Guarantee',
          heading: `Why Customers Trust ${atelierBrand}`,
          subheading: 'Seamless direct-to-consumer shopping experience across all pin codes in India.',
          items: [
            {
              badge: 'PAN-INDIA',
              icon: 'truck',
              title: 'Free Pan-India Delivery',
              description: 'Fast express courier delivery within 2–4 days across all major Indian cities. Free shipping on all orders.',
            },
            {
              badge: 'COD & UPI',
              icon: 'shield-check',
              title: 'Cash on Delivery & Instant UPI',
              description: 'Pay comfortably via Cash or scan QR code on doorstep arrival. 100% verified risk-free shopping.',
            },
            {
              badge: '7-DAY RETURNS',
              icon: 'rotate-ccw',
              title: '7-Day Easy Replacement',
              description: 'Not 100% satisfied with your item? Simple doorstep pickup and instant replacement guaranteed.',
            },
            {
              badge: '100% GENUINE',
              icon: 'award',
              title: 'Official Quality Guarantee',
              description: 'Certified Grade-A materials with complete authenticity and comprehensive brand warranty.',
            },
          ],
        },
      })

      // 3. PRODUCT CATALOG GRID - Multi-Product Store Showcase (Dynamically Replaced by User Catalog)
      const catalogItems = hasCustomProducts
        ? activeProducts.map((prod, idx) => {
            const formattedPrice = prod.price != null && prod.price !== ''
              ? `₹${Number(prod.price).toLocaleString('en-IN')}`
              : '₹999'
            const itemOrderUrl = buildWhatsAppOrderLink(customOrderUrl, prod.name, formattedPrice)
            return {
              id: prod.id,
              badge: idx === 0 ? 'BESTSELLER' : (prod.price_label || 'VERIFIED PRODUCT'),
              category: 'Products',
              title: prod.name,
              price: formattedPrice,
              originalPrice: prod.price_label && !prod.price_label.startsWith('₹') ? prod.price_label : '',
              savingsBadge: '',
              rating: '4.9 (Verified)',
              description: prod.description || `Handcrafted quality guaranteed by ${atelierBrand}.`,
              image: prod.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80',
              additionalImages: Array.isArray((prod.metadata as any)?.additional_images)
                ? (prod.metadata as any).additional_images
                : (Array.isArray((prod as any).additionalImages) ? (prod as any).additionalImages : []),
              linkText: customOrderLabel,
              linkUrl: itemOrderUrl,
            }
          })
        : [
            {
              badge: 'BESTSELLER',
              category: 'Chronometers',
              title: 'The Nova Chrono I — Stealth Obsidian',
              price: '₹2,499',
              originalPrice: '₹4,999',
              savingsBadge: '50% OFF',
              rating: '4.9 (1,420)',
              description: 'Micro-blasted Grade 5 titanium chassis, scratch-proof ceramic tachymeter, and double sapphire crystal.',
              image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80',
              linkText: customOrderLabel,
              linkUrl: buildWhatsAppOrderLink(customOrderUrl, 'The Nova Chrono I — Stealth Obsidian', '₹2,499'),
            },
            {
              badge: '45% OFF',
              category: 'Chronometers',
              title: 'Nova Chrono I — Imperial Rose Gold',
              price: '₹2,799',
              originalPrice: '₹5,199',
              savingsBadge: '46% OFF',
              rating: '4.8 (890)',
              description: '18k rose gold ion-plated accents with genuine Italian saddle-stitched leather strap and dual-regulator movement.',
              image: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=600&auto=format&fit=crop&q=80',
              linkText: customOrderLabel,
              linkUrl: buildWhatsAppOrderLink(customOrderUrl, 'Nova Chrono I — Imperial Rose Gold', '₹2,799'),
            },
            {
              badge: 'TOP RATED',
              category: 'Audio Gear',
              title: 'Acoustic Pro Wireless Earbuds',
              price: '₹1,799',
              originalPrice: '₹3,499',
              savingsBadge: '48% OFF',
              rating: '4.9 (2,180)',
              description: 'Hybrid Active Noise Cancellation (42dB), titanium composite diaphragm, and 40-hour rapid Qi battery.',
              image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&auto=format&fit=crop&q=80',
              linkText: customOrderLabel,
              linkUrl: buildWhatsAppOrderLink(customOrderUrl, 'Acoustic Pro Wireless Earbuds', '₹1,799'),
            },
            {
              badge: 'POPULAR',
              category: 'Accessories',
              title: 'Nova Milanese Titanium Mesh Band',
              price: '₹899',
              originalPrice: '₹1,799',
              savingsBadge: '50% OFF',
              rating: '4.7 (640)',
              description: 'Magnetic clasp titanium mesh weave. Ultra-breathable, sweat-resistant, and compatible with 20mm/22mm lugs.',
              image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=600&auto=format&fit=crop&q=80',
              linkText: customOrderLabel,
              linkUrl: buildWhatsAppOrderLink(customOrderUrl, 'Nova Milanese Titanium Mesh Band', '₹899'),
            },
            {
              badge: 'LIMITED DROP',
              category: 'Accessories',
              title: 'Obsidian Mag-Fast Qi Charging Plinth',
              price: '₹1,199',
              originalPrice: '₹2,399',
              savingsBadge: '50% OFF',
              rating: '4.8 (910)',
              description: '15W rapid wireless magnetic inductive charging dock carved from solid obsidian stone with smart thermal cooling.',
              image: 'https://images.unsplash.com/photo-1622445262464-84b1456045b6?w=600&auto=format&fit=crop&q=80',
              linkText: customOrderLabel,
              linkUrl: buildWhatsAppOrderLink(customOrderUrl, 'Obsidian Mag-Fast Qi Charging Plinth', '₹1,199'),
            },
            {
              badge: 'NEW ARRIVAL',
              category: 'Accessories',
              title: 'Luxe Horology 3-Slot Leather Travel Roll',
              price: '₹1,299',
              originalPrice: '₹2,599',
              savingsBadge: '50% OFF',
              rating: '4.9 (430)',
              description: 'Hand-stitched full-grain top leather with plush microfiber pillows to secure your watches on travels.',
              image: 'https://images.unsplash.com/photo-1585123334904-845d60e97b29?w=600&auto=format&fit=crop&q=80',
              linkText: customOrderLabel,
              linkUrl: buildWhatsAppOrderLink(customOrderUrl, 'Luxe Horology 3-Slot Leather Travel Roll', '₹1,299'),
            },
            {
              badge: 'LIMITED DROP',
              category: 'Accessories',
              title: 'Aeroflex Grade 5 Titanium Link Bracelet',
              price: '₹1,999',
              originalPrice: '₹3,999',
              savingsBadge: '50% OFF',
              rating: '4.9 (320)',
              description: 'Ultra-lightweight Ti-6Al-4V titanium links with invisible butterfly deployment buckle.',
              image: 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=600&auto=format&fit=crop&q=80',
              linkText: customOrderLabel,
              linkUrl: buildWhatsAppOrderLink(customOrderUrl, 'Aeroflex Grade 5 Titanium Link Bracelet', '₹1,999'),
            },
            {
              badge: 'BESTSELLER',
              category: 'Audio Gear',
              title: 'Horizon Studio Acoustic ANC Headset',
              price: '₹3,499',
              originalPrice: '₹6,999',
              savingsBadge: '50% OFF',
              rating: '5.0 (580)',
              description: 'Custom 50mm beryllium acoustic transducers with active hybrid spatial audio staging.',
              image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80',
              linkText: customOrderLabel,
              linkUrl: buildWhatsAppOrderLink(customOrderUrl, 'Horizon Studio Acoustic ANC Headset', '₹3,499'),
            },
            {
              badge: 'EXCLUSIVE',
              category: 'Accessories',
              title: 'Sovereign Automatic Watch Winder Plinth',
              price: '₹4,499',
              originalPrice: '₹8,999',
              savingsBadge: '50% OFF',
              rating: '4.8 (210)',
              description: 'Silent Japanese Mabuchi motor rotor encased in piano-lacquer carbon fibre casing.',
              image: 'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?w=600&auto=format&fit=crop&q=80',
              linkText: customOrderLabel,
              linkUrl: buildWhatsAppOrderLink(customOrderUrl, 'Sovereign Automatic Watch Winder Plinth', '₹4,499'),
            },
            {
              badge: 'POPULAR',
              category: 'Accessories',
              title: 'Precision Micro-Fibre Horology Care Kit',
              price: '₹599',
              originalPrice: '₹1,199',
              savingsBadge: '50% OFF',
              rating: '4.9 (740)',
              description: 'Non-abrasive optic cloths, ionic casing spray, and precision anti-static detailing brushes.',
              image: 'https://images.unsplash.com/photo-1600003014755-ba31aa59c4b6?w=600&auto=format&fit=crop&q=80',
              linkText: customOrderLabel,
              linkUrl: buildWhatsAppOrderLink(customOrderUrl, 'Precision Micro-Fibre Horology Care Kit', '₹599'),
            },
          ]

      sections.push({
        id: createSectionId(),
        type: 'features',
        props: {
          layout: 'catalog',
          eyebrow: 'Curated Store Catalog',
          heading: hasCustomProducts ? `Explore Our Products Collection` : 'Explore Our Bestselling Collection',
          subheading: hasCustomProducts
            ? `Browse our authentic collection from ${atelierBrand}. Select your item below to place your order directly via WhatsApp.`
            : 'Handcrafted luxury chronometers, acoustic audio, and titanium accessories. Select your piece below with direct checkout.',
          filterTabs: [],
          items: catalogItems,
        },
      })

      // 4. CRAFTSMANSHIP & ENGINEERING BENTO SPECIFICATIONS
      sections.push({
        id: createSectionId(),
        type: 'features',
        props: {
          layout: 'bento',
          eyebrow: 'Features & Craftsmanship',
          heading: 'Features & Key Highlights',
          subheading: 'Crafted under Class 100 cleanroom conditions with 0.005mm micro-milling accuracy. Every millimeter is dedicated to lifelong acoustic and structural resilience.',
          items: [
            {
              badge: 'COMPONENT 01',
              title: 'Aerospace Grade 5 Titanium Chassis',
              description: 'Machined from solid billets of Ti-6Al-4V titanium alloy, boasting twice the tensile strength of surgical steel at 45% less weight. Finished with micro-bead obsidian PVD, rendering the chassis impervious to scratches, marine saltwater, and extreme thermal cycling.',
              details: [
                'Weight: 42.5 Grams',
                'Hardness: 950 HV PVD',
                'Tolerance: ± 0.003 mm',
              ],
            },
            {
              badge: 'POWER RESERVE',
              title: '48-Hour Continuous High-Performance Battery',
              description: 'High-density solid-state lithium cell architecture backed by rapid Qi wireless magnetic induction. Reach 80% charge in just 22 minutes on the included dock.',
              details: ['Qi Rapid Charge: 22 Min Quick-Top'],
            },
            {
              badge: 'ACOUSTIC PRECISION',
              title: 'Swiss Dual-Regulator Horological Core',
              description: 'Features an anti-magnetic silicon hairspring and dual micro-oscillators calibrated to ±1 sec/month, harmonized with haptic micro-resonance feedback.',
              details: ['Frequency: 28,800 VPH'],
            },
            {
              badge: 'OPTICS & DEPTH',
              title: '50M Sapphire Crystal Hermetic Seal',
              description: 'Double-domed synthetic sapphire crystal with dual-sided multi-layer anti-reflective purplish coatings. Sealed with Viton fluoroelastomer gaskets, tested to withstand 5 ATM static depth pressure.',
              details: ['Mohs 9 Hardness', 'Helium Valve Safe', 'AR Color-Neutral'],
            },
          ],
        },
      })

      // 5. TESTIMONIALS - Real Verified Customer Reviews in India
      sections.push({
        id: createSectionId(),
        type: 'testimonials',
        props: {
          eyebrow: '48,000+ Verified Customer Reviews',
          heading: 'Acclaimed by Discerning Watch Lovers Across India',
          ratingBadge: '4.9 / 5.0 • Verified Buyer Post-Delivery Audits',
          items: [
            {
              author: 'Dr. Rohan Verma',
              role: 'Verified Buyer • Mumbai, MH',
              badge: 'Order #IN-8420',
              quote: '“Ordered via Cash on Delivery in Mumbai. Delivered in just 2 days. The titanium weight balance and finish matches timepieces priced above ₹60,000.”',
            },
            {
              author: 'Vikram Sengupta',
              role: 'Verified Buyer • Bengaluru, KA',
              badge: 'Order #IN-9021',
              quote: '“Unbox experience was straight out of a Geneva atelier. The micro-milling around the crown pushers is flawless. It immediately became my daily driver.”',
            },
            {
              author: 'Priya Mehra',
              role: 'Verified Buyer • New Delhi, DL',
              badge: 'Order #IN-7314',
              quote: '“The matte obsidian PVD finish rejects fingerprints completely. Customer support on WhatsApp answered my strap sizing question within 2 minutes.”',
            },
          ],
        },
      })

      // 6. E-COMMERCE FAQ SECTION
      sections.push({
        id: createSectionId(),
        type: 'faq',
        props: {
          eyebrow: 'Frequently Asked Questions',
          heading: 'Everything You Need To Know Before Ordering',
          subheading: 'Clear answers on delivery, Cash on Delivery, returns, warranty, and WhatsApp ordering.',
          items: [
            {
              question: 'How do I place an order via WhatsApp?',
              answer: 'Simply click any "Order on WhatsApp" button on this page. It will automatically open WhatsApp with the product details. Send us your delivery address and name to instantly book your order!',
            },
            {
              question: 'Is Cash on Delivery (COD) available across India?',
              answer: 'Yes! We provide 100% Cash on Delivery across 25,000+ pincodes in India. You can inspect the outer packaging and pay via cash or scan UPI upon doorstep delivery.',
            },
            {
              question: 'How fast is the delivery to my city?',
              answer: 'All orders are dispatched within 24 hours via premium express couriers (BlueDart & Delhivery). Metro cities (Mumbai, Delhi NCR, Bengaluru, Hyderabad, Chennai, Kolkata) arrive in 2–3 business days. Rest of India takes 3–5 business days.',
            },
            {
              question: 'What is your return and exchange policy?',
              answer: 'We provide a 7-day hassle-free replacement and return guarantee. If there is any defect or sizing issue, simply ping us on WhatsApp or request doorstep pickup for an immediate replacement or full refund.',
            },
            {
              question: 'Can I pay online via UPI, Google Pay, or PhonePe?',
              answer: 'Yes! You can pay through UPI (Google Pay, PhonePe, Paytm, BHIM) upon delivery or receive a secure payment link on WhatsApp before dispatch.',
            },
            {
              question: 'Does the product come with an official warranty?',
              answer: 'Every purchase includes an official 2-year manufacturer warranty card, an NFC authenticity chip, and lifetime customer support via WhatsApp & phone.',
            },
          ],
        },
      })
      break
    }

    default:
  }

  const typography = getTemplateTypography(templateSlug)
  const nav = getDefaultNav(templateSlug, brand)
  const footer = getDefaultFooter(templateSlug, brand)
  const announcement = getDefaultAnnouncement(templateSlug)

  return {
    version: 2,
    theme,
    typography,
    sections,
    nav,
    footer,
    announcement,
  }
}

/**
 * Apply a fresh template blueprint onto existing content, generating the specialized category sections.
 */
export function applyTemplateBlueprint(
  _existingDocOrContent: Record<string, unknown> | BuilderDocument | null,
  newTemplateSlug: string,
  businessName?: string
): BuilderDocument {
  return getTemplateBlueprint(newTemplateSlug, businessName)
}

export function getTemplateTypography(templateSlug?: string | null): TypographySettings {
  const category = resolveTemplateCategory(templateSlug)
  if (templateSlug?.includes('cafe-brew')) {
    return {
      headingFont: "'Playfair Display', serif",
      bodyFont: "'DM Sans', sans-serif",
      headingLineHeight: '1.18',
      bodyLineHeight: '1.65',
      letterSpacing: '-0.005em',
      headingWeight: '700',
      textTransform: 'none',
      fontSizeScale: '16px',
    }
  }
  if (templateSlug?.includes('restaurant-saffron')) {
    return {
      headingFont: "'Playfair Display', serif",
      bodyFont: "'Outfit', sans-serif",
      headingLineHeight: '1.18',
      bodyLineHeight: '1.65',
      letterSpacing: '-0.005em',
      headingWeight: '700',
      textTransform: 'none',
      fontSizeScale: '16px',
    }
  }
  if (templateSlug?.includes('coaching-scholar')) {
    return {
      headingFont: "'Poppins', sans-serif",
      bodyFont: "'Poppins', sans-serif",
      headingLineHeight: '1.15',
      bodyLineHeight: '1.65',
      letterSpacing: '-0.02em',
      headingWeight: '700',
      textTransform: 'none',
      fontSizeScale: '16px',
    }
  }
  if (templateSlug?.includes('coaching-spark')) {
    return {
      headingFont: "'Outfit', sans-serif",
      bodyFont: "'Outfit', sans-serif",
      headingLineHeight: '1.15',
      bodyLineHeight: '1.65',
      letterSpacing: '-0.01em',
      headingWeight: '700',
      textTransform: 'none',
      fontSizeScale: '16px',
    }
  }
  if (templateSlug?.includes('blaze')) {
    return {
      headingFont: "'Montserrat', sans-serif",
      bodyFont: "'Inter', sans-serif",
      headingLineHeight: '1.05',
      bodyLineHeight: '1.6',
      letterSpacing: '-0.02em',
      headingWeight: '900',
      textTransform: 'uppercase',
      fontSizeScale: '16px',
    }
  }
  if (templateSlug?.includes('pulse')) {
    return {
      headingFont: "'Quicksand', sans-serif",
      bodyFont: "'Quicksand', sans-serif",
      headingLineHeight: '1.15',
      bodyLineHeight: '1.6',
      letterSpacing: '-0.01em',
      headingWeight: '700',
      textTransform: 'none',
      fontSizeScale: '16px',
    }
  }
  if (templateSlug?.includes('sunset')) {
    return {
      headingFont: "'Quicksand', sans-serif",
      bodyFont: "'Quicksand', sans-serif",
      headingLineHeight: '1.15',
      bodyLineHeight: '1.6',
      letterSpacing: '-0.01em',
      headingWeight: '700',
      textTransform: 'none',
      fontSizeScale: '16px',
    }
  }
  switch (category) {
    case 'gym':
      return {
        headingFont: "'Anton', sans-serif",
        bodyFont: "'Inter', sans-serif",
        headingLineHeight: '1.0',
        bodyLineHeight: '1.5',
        letterSpacing: '-0.02em',
        headingWeight: '400',
        textTransform: 'uppercase',
        fontSizeScale: '16px',
      }
    case 'hotel':
      return {
        headingFont: "'Bodoni Moda', serif",
        bodyFont: "'Manrope', sans-serif",
        headingLineHeight: '1.1',
        bodyLineHeight: '1.6',
        letterSpacing: '-0.02em',
        headingWeight: '600',
        textTransform: 'uppercase',
        fontSizeScale: '16px',
      }
    case 'ecommerce':
      return {
        headingFont: "'Bodoni Moda', serif",
        bodyFont: "'Plus Jakarta Sans', sans-serif",
        headingLineHeight: '1.15',
        bodyLineHeight: '1.6',
        letterSpacing: '-0.015em',
        headingWeight: '700',
        textTransform: 'uppercase',
        fontSizeScale: '16px',
      }
    case 'restaurant':
      return {
        headingFont: "'Plus Jakarta Sans', sans-serif",
        bodyFont: "'Inter', sans-serif",
        headingLineHeight: '1.2',
        bodyLineHeight: '1.6',
        letterSpacing: '0em',
        headingWeight: '800',
        textTransform: 'none',
        fontSizeScale: '16px',
      }
    case 'education':
    default:
      return {
        headingFont: "'Plus Jakarta Sans', sans-serif",
        bodyFont: "'Plus Jakarta Sans', sans-serif",
        headingLineHeight: '1.14',
        bodyLineHeight: '1.6',
        letterSpacing: '-0.025em',
        headingWeight: '700',
        textTransform: 'none',
        fontSizeScale: '16px',
      }
  }
}

export function getDefaultAnnouncement(templateSlug?: string | null): import('./types').AnnouncementProps {
  return {
    enabled: false,
    badge: '',
    text: '',
    unitsText: '',
    deliveryText: '',
    showTimer: false,
    timerMode: 'duration',
    timerInitialSeconds: 3600,
    timerLabel: '',
  }
}

export function getDefaultNav(
  templateSlug?: string | null,
  businessName?: string,
  catalogData?: CatalogContextData | null
): NavProps {
  const category = resolveTemplateCategory(templateSlug)
  const brand = resolveEffectiveBrandName(templateSlug, businessName)

  if (category === 'gym') {
    return {
      brandText: brand,
      logoIcon: 'dumbbell',
      links: [],
      ctaText: 'Claim 7-Day Pass',
      ctaUrl: '#join',
    }
  }

  if (category === 'ecommerce') {
    const customLabel = catalogData?.settings?.order_button_label?.trim() || 'Order on WhatsApp'
    const customUrl = buildWhatsAppOrderLink(catalogData?.settings?.order_button_url?.trim(), brand)
    return {
      brandText: brand,
      logoIcon: 'watch',
      links: [],
      ctaText: customLabel,
      ctaUrl: customUrl,
      currency: 'INR ₹',
    }
  }

  if (category === 'hotel') {
    return {
      brandText: brand,
      logoIcon: 'hotel',
      links: [],
      secondaryCtaText: 'VIP Concierge',
      secondaryCtaUrl: '#reserve',
      ctaText: 'Book Villa',
      ctaUrl: '#reserve',
    }
  }

  if (category === 'restaurant') {
    return {
      brandText: brand,
      logoIcon: 'coffee',
      links: [],
      ctaText: 'Reserve Table',
      ctaUrl: '#reservations',
    }
  }

  return {
    brandText: brand,
    // The "school" icon is the academy's own monogram
    logoIcon: isExtraCoachingSlug(templateSlug) ? '' : 'school',
    links: [],
    ctaText: 'Apply Now',
    ctaUrl: '#admissions',
  }
}

export function getDefaultFooter(templateSlug?: string | null, businessName?: string): FooterProps {
  const category = resolveTemplateCategory(templateSlug)
  const brand = resolveEffectiveBrandName(templateSlug, businessName)

  if (isExtraCafeSlug(templateSlug)) {
    return getExtraCafeFooter(templateSlug as string, brand)
  }

  if (isExtraCoachingSlug(templateSlug)) {
    return getExtraCoachingFooter(templateSlug as string, brand)
  }

  if (category === 'gym') {
    return {
      brandText: brand,
      tagline: '',
      badge: '',
      copyrightText: `© ${new Date().getFullYear()} ${brand}. All rights reserved.`,
      infoItems: [
        'Open Daily: 5:00 AM - 11:00 PM',
        'Free Dedicated Lot Parking Available',
        'Equipped with Eleiko & Rogue Fitness',
      ],
      links: [
        { label: 'Operating Hours', url: '#' },
        { label: 'Valet Info', url: '#' },
        { label: 'Privacy Policy', url: '#' },
      ],
      bottomTags: [],
    }
  }

  if (category === 'hotel') {
    return {
      brandText: brand,
      tagline: 'An ultra-exclusive sanctuary of twilight sophistication on the Amalfi Coast. Designed for high-net-worth travelers seeking absolute privacy and bespoke hospitality.',
      copyrightText: `© 2025 ${brand}. 40°38'02.4"N 14°36'11.2"E Amalfi Coast, Italy. All Rights Reserved.`,
      coordinates: 'Coordinates: 40°38\'02.4"N 14°36\'11.2"E • Amalfi Coast, Italy',
      col2Heading: 'Resort Collections',
      col2Links: [
        { label: 'Suites & Private Estates', url: '#villas' },
        { label: 'The Azure Thalasso Spa', url: '#amenities' },
        { label: 'Michelin Gastronomy', url: '#dining' },
        { label: 'Helipad & Yacht Charter', url: '#amenities' },
      ],
      col3Heading: 'Concierge & Legal',
      col3Links: [
        { label: 'Private Transfer Inquiries', url: '#reserve' },
        { label: 'Condé Nast Gold List 2024', url: '#' },
        { label: 'Privacy & Bespoke Terms', url: '#' },
      ],
      ctaText: 'Book Villa',
      ctaUrl: '#reserve',
      socialLinks: [
        { label: 'Instagram', url: '#' },
        { label: 'Vogue Living', url: '#' },
        { label: 'Forbes Travel', url: '#' },
      ],
      bottomTags: ['Amalfi Sanctuary', 'Helipad Access', 'Private Riva Charter'],
    }
  }

  if (category === 'ecommerce') {
    return {
      brandText: brand,
      tagline: 'Precision titanium horology, acoustic instruments, and bespoke wearables for discerning creators. Handcrafted with 2-year warranty and free express Pan-India delivery.',
      badge: 'Free Express Shipping Across 25,000+ Indian Pincodes • COD Available',
      copyrightText: `© ${new Date().getFullYear()} ${brand}. All rights reserved.`,
      col2Heading: 'Customer Care & Orders',
      infoItems: [
        'WhatsApp Support: +91 98765 43210',
        'Helpline: Mon–Sat 9:30 AM to 7:00 PM',
        'Pan-India Shipping via BlueDart & Delhivery',
      ],
      col2Links: [],
      col3Heading: 'WhatsApp Orders & Inquiries',
      col3Text: 'Connect directly with our team on WhatsApp for instant catalogs, custom designs, and fast order booking.',
      ctaText: 'Chat on WhatsApp',
      ctaUrl: 'https://wa.me/919876543210',
      links: [],
      bottomTags: [],
    }
  }

  if (category === 'restaurant') {
    return {
      brandText: brand,
      tagline: 'Artisanal dining celebrating seasonal farm-to-table cuisine, heirloom espresso blends, and curated organic wine selections.',
      copyrightText: `© ${new Date().getFullYear()} ${brand}. All rights reserved.`,
      infoItems: [
        'Daily Espresso & Bakery: 7:00 AM – 3:00 PM',
        'Harvest Dinner Seatings: 5:00 PM – 10:30 PM',
        'Locally Sourced Organic Ingredients',
      ],
      col2Heading: 'Dining Room & Cafe',
      links: [
        { label: 'Seasonal Menu', url: '#menu' },
        { label: 'Table Reservations', url: '#reservations' },
        { label: 'Chef Tasting Menu', url: '#pricing' },
        { label: 'Private Events', url: '#reservations' },
      ],
      col3Heading: 'Private Dining & Sommelier',
      col3Text: 'Host your intimate reception or tasting dinner with personalized wine pairings.',
      ctaText: 'Reserve Table',
      ctaUrl: '#reservations',
      bottomTags: ['Organic Certified', 'Sommelier Selection', 'Pet Friendly Patio'],
    }
  }

  return {
    brandText: brand,
    tagline: 'The premier coaching and academic excellence institution dedicated to CBSE and board success for students.',
    badge: '',
    copyrightText: `© ${new Date().getFullYear()} ${brand}. All rights reserved.`,
    infoItems: [
      'Admissions Helpline: +91 98274 72688',
      'Board & Competitive Coaching',
      'Baripada Study Center',
    ],
    col2Heading: 'Baripada Study Centers',
    links: [],
    col3Heading: 'Academic Support & Guidance',
    col3Links: [
      { label: 'Home', url: '/' },
      { label: 'About', url: '/about' },
    ],
    ctaText: 'Download Curriculum Brochure',
    ctaUrl: '#curriculum',
    bottomTags: [],
  }
}

export function sanitizeFooterForCategory(
  storedFooter: FooterProps | undefined,
  templateSlug: string | null | undefined,
  brand: string
): FooterProps {
  const category = resolveTemplateCategory(templateSlug)
  const defaultFooter = getDefaultFooter(templateSlug, brand)
  if (!storedFooter) return defaultFooter

  // Check if storedFooter clearly belongs to another template category
  const textContent = JSON.stringify(storedFooter).toLowerCase()
  const isForeignCategory =
    (category === 'gym' && (
      textContent.includes('nova luxe') ||
      textContent.includes('private concierge') ||
      textContent.includes('fellowship') ||
      textContent.includes('aacsb') ||
      textContent.includes('horizon academy') ||
      textContent.includes('atelier dispatch')
    )) ||
    (category === 'ecommerce' && (
      textContent.includes('apex athletics') ||
      textContent.includes('eleiko') ||
      textContent.includes('aacsb') ||
      textContent.includes('fellowship') ||
      textContent.includes('horizon academy') ||
      textContent.includes('operating hours')
    )) ||
    (category === 'education' && (
      textContent.includes('apex athletics') ||
      textContent.includes('eleiko') ||
      textContent.includes('nova luxe') ||
      textContent.includes('private concierge') ||
      textContent.includes('operating hours')
    ))

  if (isForeignCategory) {
    return defaultFooter
  }

  // If gym footer stored old nav links (Programs, Coaches, Schedule, Pricing, VIP Pass) instead of true footer links
  let links = storedFooter.links && storedFooter.links.length > 0 ? storedFooter.links : defaultFooter.links
  if (category === 'gym' && links && links.some((l) => ['Programs', 'Schedule', 'Coaches', 'VIP Pass', 'Join'].includes(l.label))) {
    links = defaultFooter.links
  }

  const mergedFooter = {
    ...defaultFooter,
    ...storedFooter,
    brandText: isDefaultTemplateBrand(storedFooter.brandText) ? brand : (storedFooter.brandText || brand),
    copyrightText: storedFooter.copyrightText || defaultFooter.copyrightText,
    infoItems: storedFooter.infoItems && storedFooter.infoItems.length > 0 ? storedFooter.infoItems : defaultFooter.infoItems,
    links,
    col2Heading: storedFooter.col2Heading || defaultFooter.col2Heading,
    col2Links: storedFooter.col2Links && storedFooter.col2Links.length > 0 ? storedFooter.col2Links : defaultFooter.col2Links,
    col3Heading: storedFooter.col3Heading || defaultFooter.col3Heading,
    col3Text: storedFooter.col3Text || defaultFooter.col3Text,
    col3Links: storedFooter.col3Links && storedFooter.col3Links.length > 0 ? storedFooter.col3Links : defaultFooter.col3Links,
    ctaText: storedFooter.ctaText || defaultFooter.ctaText,
    ctaUrl: storedFooter.ctaUrl || defaultFooter.ctaUrl,
    bottomTags: storedFooter.bottomTags && storedFooter.bottomTags.length > 0 ? storedFooter.bottomTags : defaultFooter.bottomTags,
  }

  if (category === 'education') {
    if (mergedFooter.badge && /aacsb|equis|fellowship|executive/i.test(mergedFooter.badge)) {
      mergedFooter.badge = ''
    }
    if (mergedFooter.copyrightText && /executive leadership|aacsb|equis|executive council/i.test(mergedFooter.copyrightText)) {
      mergedFooter.copyrightText = `© ${new Date().getFullYear()} ${brand}. All rights reserved.`
    }
    if (mergedFooter.tagline && /executive leadership|senior decision-makers|systemic disruption/i.test(mergedFooter.tagline)) {
      mergedFooter.tagline = defaultFooter.tagline
    }
    if (mergedFooter.bottomTags && Array.isArray(mergedFooter.bottomTags)) {
      mergedFooter.bottomTags = mergedFooter.bottomTags.filter(
        (t) => !/security protocol|fellow portal|protocol|privacy policy|terms of service/i.test(t)
      )
    }
  }

  return mergedFooter
}

// Template dummy text that catalog sync may replace. Same rules as backend CatalogPageSyncService.
const DUMMY_TEXT = {
  catalogHeading: /^(Explore Our (Products|Bestselling) Collection|Official Handcrafted Collection)$/,
  catalogSubheading: /^(Browse our (authentic collection from|verified products)|Handcrafted luxury chronometers)/,
  teamEyebrow: /^(Intellectual Distinction|Educational Excellence)$/,
  teamHeading: /^Taught by (World-Class Operators & Scholars|Experienced & Passionate Educators)$/,
  teamSubheading: /^No (pure academics|amateur tutors)\./,
}

/** Keep text written by AI or the user; fill in only empty or dummy values. */
function syncedText(props: any, key: string, value: string, dummy: RegExp): string {
  const current = String(props?.[key] ?? '').trim()
  if (props?._edited?.includes(key)) return current
  if (!current || current === props?._synced?.[key] || dummy.test(current)) return value
  return current
}

function dynamicallySyncEcommerceSections(
  sections: BuilderSection[],
  brand: string,
  catalogData?: CatalogContextData | null
): BuilderSection[] {
  const activeProducts = (catalogData?.items || []).filter((item: any) => {
    if (item.is_active === false) return false
    if (!item.name?.trim()) return false
    // Strict isolation: Never allow courses to appear as ecommerce products
    if (item.type === 'course') return false
    // Strict website isolation: if catalogData has website_id, ensure item belongs to this website
    if (catalogData?.website_id && item.website_id && Number(item.website_id) !== Number(catalogData.website_id)) {
      return false
    }
    return true
  })
  if (activeProducts.length === 0) return sections

  const customOrderLabel = catalogData?.settings?.order_button_label?.trim() || 'Order on WhatsApp'
  const customOrderUrl = catalogData?.settings?.order_button_url?.trim() || null
  const firstProduct = activeProducts[0]
  const firstProductPrice = firstProduct.price != null && firstProduct.price !== ''
    ? `₹${Number(firstProduct.price).toLocaleString('en-IN')}`
    : '₹999'
  const heroCtaLink = buildWhatsAppOrderLink(customOrderUrl, firstProduct.name, firstProductPrice)

  const formattedCatalogItems = activeProducts.map((prod, idx) => {
    const formattedPrice = prod.price != null && prod.price !== ''
      ? `₹${Number(prod.price).toLocaleString('en-IN')}`
      : '₹999'
    const itemOrderUrl = buildWhatsAppOrderLink(customOrderUrl, prod.name, formattedPrice)
    return {
      id: prod.id,
      badge: idx === 0 ? 'BESTSELLER' : (prod.price_label || 'VERIFIED PRODUCT'),
      category: 'Products',
      title: prod.name,
      price: formattedPrice,
      originalPrice: '',
      savingsBadge: '',
      rating: '4.9 (Verified)',
      description: prod.description || `Handcrafted quality guaranteed by ${brand}.`,
      image: prod.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80',
      additionalImages: Array.isArray((prod.metadata as any)?.additional_images)
        ? (prod.metadata as any).additional_images
        : (Array.isArray((prod as any).additionalImages) ? (prod as any).additionalImages : []),
      linkText: customOrderLabel,
      linkUrl: itemOrderUrl,
    }
  })

  return sections.map((sec) => {
    if (sec.type === 'hero') {
      const hp = sec.props as any
      const isWatchHero = !hp.headline || hp.headline.includes('Nova Chrono') || hp.headline === 'Your compelling headline'
      return {
        ...sec,
        props: {
          ...sec.props,
          badge: hp.badge || 'Official Store • Direct Orders',
          eyebrow: hp.eyebrow || 'PREMIUM QUALITY GUARANTEED',
          headline: isWatchHero ? firstProduct.name : hp.headline,
          headlineHighlight: isWatchHero ? firstProduct.name : (hp.headlineHighlight || firstProduct.name),
          subheadline: isWatchHero && firstProduct.description ? firstProduct.description : hp.subheadline,
          ctaText: hp.ctaText || `${customOrderLabel} — ${firstProductPrice}`,
          ctaLink: hp.ctaLink || heroCtaLink,
          productPrice: firstProductPrice,
          productOriginalPrice: (hp.productOriginalPrice || '₹4,999').replace(/\s*Retail\s*$/i, ''),
          productSavings: hp.productSavings || 'Save 50% Today',
          productBadge: hp.productBadge || '100% GENUINE',
          productImage: firstProduct.image_url || hp.productImage,
        },
      }
    }

    const fp = sec.props as any
    if (
      sec.type === 'features' &&
      (fp.layout === 'catalog' ||
        (!fp.layout &&
          (/catalog|collection|product/i.test(fp.heading || '') ||
            (Array.isArray(fp.items) && fp.items.some((it: any) => String(it.title || '').includes('Chrono'))))))
    ) {
      return {
        ...sec,
        props: {
          ...sec.props,
          layout: 'catalog',
          items: formattedCatalogItems,
          heading: syncedText(fp, 'heading', 'Official Handcrafted Collection', DUMMY_TEXT.catalogHeading),
          subheading: syncedText(fp, 'subheading', 'Browse our verified products. Click any item to order immediately via WhatsApp.', DUMMY_TEXT.catalogSubheading),
        },
      }
    }

    return sec
  })
}

function dynamicallySyncEducationSections(
  sections: BuilderSection[],
  brand: string,
  catalogData?: CatalogContextData | null
): BuilderSection[] {
  if (!catalogData) return sections

  let updated = [...sections]

  // 1. Staff sync
  const activeStaff = (catalogData.staff || []).filter((s: any) => {
    if (s.is_active === false) return false
    if (!s.name?.trim()) return false
    if (catalogData.website_id && s.website_id && Number(s.website_id) !== Number(catalogData.website_id)) return false
    return true
  })

  if (activeStaff.length > 0) {
    const formattedStaff = activeStaff.map((s: any) => {
      const ratingBadge = s.rating ? `${s.rating} ★ RATING` : '4.9 ★ RATING'
      const subjectBadge = s.subjects?.trim() || s.qualification?.trim() || 'Faculty'
      let roleText = s.role || 'Faculty Member'
      if (s.subjects && !roleText.toLowerCase().includes(s.subjects.toLowerCase())) {
        roleText += ` • ${s.subjects}`
      }
      const bioText = s.bio?.trim()
        || (s.qualification ? `Qualified educator (${s.qualification}) dedicated to concept clarity and academic excellence.` : 'Dedicated CBSE faculty member committed to academic excellence and proven student results.')

      return {
        name: s.name,
        role: roleText,
        bio: bioText,
        image: s.avatar_url || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&auto=format&fit=crop&q=80',
        badges: [ratingBadge, subjectBadge],
      }
    })

    let teamFound = false
    updated = updated.map((sec) => {
      const type = sec.type
      const heading = String((sec.props as any)?.heading || '').toLowerCase()
      const secId = sec.id
      if (
        type === 'team' ||
        secId === 'sec_fukj2oti_mv9uwhrv' ||
        (type === 'features' && !(sec.props as any)?.layout && /educator|faculty|teacher|mentor|team/.test(heading))
      ) {
        teamFound = true
        return {
          ...sec,
          type: 'team',
          props: {
            ...(sec.props as any),
            eyebrow: syncedText(sec.props, 'eyebrow', 'Educational Excellence', DUMMY_TEXT.teamEyebrow),
            heading: syncedText(sec.props, 'heading', 'Taught by Experienced & Passionate Educators', DUMMY_TEXT.teamHeading),
            subheading: syncedText(sec.props, 'subheading', `No amateur tutors. Every ${brand} faculty member brings years of dedicated CBSE teaching experience and proven results.`, DUMMY_TEXT.teamSubheading),
            items: formattedStaff,
          },
        } as BuilderSection
      }
      return sec
    })

    if (!teamFound) {
      updated.push({
        id: createSectionId(),
        type: 'team',
        props: {
          eyebrow: 'Educational Excellence',
          heading: 'Taught by Experienced & Passionate Educators',
          subheading: `No amateur tutors. Every ${brand} faculty member brings years of dedicated CBSE teaching experience and proven results.`,
          items: formattedStaff,
        },
      } as BuilderSection)
    }
  }

  // 2. Syllabus sync
  const activeSyllabus = (catalogData.syllabuses || []).find((sy: any) => {
    if (sy.is_active === false) return false
    if (!sy.file_url?.trim()) return false
    if (catalogData.website_id && sy.website_id && Number(sy.website_id) !== Number(catalogData.website_id)) return false
    return true
  })

  if (activeSyllabus && activeSyllabus.file_url) {
    const sUrl = activeSyllabus.file_url
    const sTitle = activeSyllabus.title || 'Academic Syllabus'

    updated = updated.map((sec) => {
      if (sec.type === 'hero') {
        const edited: string[] = (sec.props as any)?._edited || []
        return {
          ...sec,
          props: {
            ...(sec.props as any),
            ...(edited.includes('ctaSecondary') ? {} : { ctaSecondary: `Download Syllabus (${sTitle})` }),
            ...(edited.includes('ctaSecondaryLink') ? {} : { ctaSecondaryLink: sUrl }),
          },
        } as BuilderSection
      }
      if (sec.type === 'features' && (sec.props as any).layout === 'courses') {
        return {
          ...sec,
          props: {
            ...(sec.props as any),
            syllabusUrl: sUrl,
            syllabusTitle: sTitle,
          },
        } as BuilderSection
      }
      return sec
    })
  }

  return updated
}

/** Convert legacy AI content (or an existing builder doc) into editable sections. */
export function contentToBuilder(
  content: Record<string, unknown> | null | undefined,
  templateSlug?: string | null,
  businessName?: string,
  catalogData?: CatalogContextData | null,
  isSubpage?: boolean
): BuilderDocument {
  const theme: ThemeId = (isThemeId(content?.theme) && content.theme !== 'navy')
    ? content.theme
    : themeFromTemplateSlug(templateSlug)
  const templateTypography = getTemplateTypography(templateSlug)
  const typography = (content?.typography as TypographySettings | undefined) ?? templateTypography
  const brand = resolveEffectiveBrandName(templateSlug, businessName)
  const category = resolveTemplateCategory(templateSlug)
  const isDedicatedSubpage = Boolean(isSubpage || content?.is_subpage)

  if (content && Array.isArray(content.sections) && Number(content.version) === 2 && content.sections.length > 0) {
    const defaultNav = getDefaultNav(templateSlug, brand, catalogData)
    const rawStoredNav = (content.nav as Record<string, unknown> | undefined) || {}
    const storedNavBrand = (rawStoredNav.brandText as string) || (rawStoredNav.brand as string)
    const rawLinks = Array.isArray(rawStoredNav.links) ? rawStoredNav.links : []
    const normalizedLinks = rawLinks.map((l: any) => ({
      label: String(l?.label || ''),
      url: String(l?.url || l?.href || '#'),
    })).filter((l: any) => Boolean(l.label))

    const nav: NavProps = rawStoredNav && Object.keys(rawStoredNav).length > 0
      ? {
          ...defaultNav,
          ...rawStoredNav,
          brandText: isDefaultTemplateBrand(storedNavBrand) ? brand : (storedNavBrand || brand),
          links: normalizedLinks.length >= 4 ? normalizedLinks : defaultNav.links,
          secondaryCtaText: (rawStoredNav.secondaryCtaText as string) || defaultNav.secondaryCtaText,
          secondaryCtaUrl: (rawStoredNav.secondaryCtaUrl as string) || defaultNav.secondaryCtaUrl,
          ctaText: (rawStoredNav.ctaText as string) || defaultNav.ctaText,
          ctaUrl: (rawStoredNav.ctaUrl as string) || (rawStoredNav.ctaLink as string) || defaultNav.ctaUrl,
        }
      : defaultNav

    const storedFooter = content.footer as FooterProps | undefined
    let footer: FooterProps = sanitizeFooterForCategory(storedFooter, templateSlug, brand)

    let finalSections = content.sections as BuilderSection[]
    if (!isDedicatedSubpage && category === 'ecommerce' && catalogData?.items && catalogData.items.length > 0) {
      finalSections = dynamicallySyncEcommerceSections(finalSections, brand, catalogData)
    }

    const isEdu = category === 'education' || templateSlug?.includes('education') || templateSlug?.includes('coaching') || templateSlug === 'education-academy'
    if (!isDedicatedSubpage && isEdu && catalogData) {
      finalSections = dynamicallySyncEducationSections(finalSections, brand, catalogData)

      const activeSyllabus = (catalogData.syllabuses || []).find((sy: any) => {
        if (sy.is_active === false) return false
        if (!sy.file_url?.trim()) return false
        if (catalogData.website_id && sy.website_id && Number(sy.website_id) !== Number(catalogData.website_id)) return false
        return true
      })

      if (activeSyllabus && activeSyllabus.file_url) {
        nav.secondaryCtaText = 'Download Syllabus'
        nav.secondaryCtaUrl = activeSyllabus.file_url
        ;(nav as any).syllabusUrl = activeSyllabus.file_url
        ;(nav as any).syllabusTitle = activeSyllabus.title
        footer = {
          ...footer,
          ctaText: `Download ${activeSyllabus.title || 'Curriculum Brochure'}`,
          ctaUrl: activeSyllabus.file_url,
          col3Links: Array.isArray(footer.col3Links)
            ? footer.col3Links.map((l: any) => {
                const lbl = String(l?.label || '').toLowerCase()
                if (lbl.includes('catalog') || lbl.includes('syllabus') || l.url === '#curriculum') {
                  return { ...l, label: `Download ${activeSyllabus.title || 'Academic Syllabus'}`, url: activeSyllabus.file_url }
                }
                return l
              })
            : footer.col3Links,
        }
      }
    }

    return {
      version: 2,
      theme,
      typography,
      sections: finalSections,
      nav,
      footer,
      announcement: (content.announcement as import('./types').AnnouncementProps | undefined) ?? getDefaultAnnouncement(templateSlug),
    }
  }

  // If this is a dedicated sub-page (e.g. /about, /contact) without custom sections yet,
  // import the active template's navbar and footer with an empty body ready for manual building.
  if (isDedicatedSubpage) {
    const defaultNav = getDefaultNav(templateSlug, brand, catalogData)
    const storedNav = (content?.nav as NavProps | undefined) || defaultNav
    const storedFooter = content?.footer as FooterProps | undefined
    const footer = sanitizeFooterForCategory(storedFooter, templateSlug, brand)

    return {
      version: 2,
      theme,
      typography,
      sections: [],
      nav: storedNav,
      footer,
      announcement: (content?.announcement as import('./types').AnnouncementProps | undefined) ?? getDefaultAnnouncement(templateSlug),
    }
  }

  // Generate specialized blueprint for this template category (Root/Home page)
  const blueprint = getTemplateBlueprint(templateSlug, businessName, content, catalogData)
  return {
    ...blueprint,
    typography: (content?.typography as TypographySettings | undefined) ?? blueprint.typography ?? templateTypography,
    nav: (content?.nav as NavProps | undefined) ?? blueprint.nav ?? getDefaultNav(templateSlug, businessName, catalogData),
    footer: sanitizeFooterForCategory(
      (content?.footer as FooterProps | undefined) ?? blueprint.footer,
      templateSlug,
      businessName || brand
    ),
    announcement: (content?.announcement as import('./types').AnnouncementProps | undefined) ?? blueprint.announcement ?? getDefaultAnnouncement(templateSlug),
  }
}

/** Persist builder sections plus legacy keys used by existing Blade templates. */
export function builderToContent(doc: BuilderDocument): Record<string, unknown> {
  const hero = doc.sections.find((section): section is BuilderSection<'hero'> => section.type === 'hero')
  const features = doc.sections.find((section): section is BuilderSection<'features'> => section.type === 'features')
  const faq = doc.sections.find((section): section is BuilderSection<'faq'> => section.type === 'faq')
  const cta = doc.sections.find((section): section is BuilderSection<'cta'> => section.type === 'cta')

  return {
    version: 2,
    theme: doc.theme,
    typography: doc.typography,
    sections: doc.sections,
    nav: doc.nav,
    footer: doc.footer,
    announcement: doc.announcement,
    headline: hero?.props.headline ?? 'Your compelling headline',
    subheadline: hero?.props.subheadline ?? '',
    hero_title: hero?.props.headline ?? 'Your compelling headline',
    hero_subtitle: hero?.props.subheadline ?? '',
    cta_text: doc.nav?.ctaText ?? hero?.props.ctaText ?? cta?.props.buttonText ?? 'Get Started',
    features: features?.props.items ?? [],
    faq: faq?.props.items ?? [],
  }
}

export function ensureBuilderSections(doc: BuilderDocument): BuilderDocument {
  if (doc.sections.length > 0) {
    return doc
  }

  return {
    version: 2,
    theme: doc.theme,
    typography: doc.typography,
    sections: [createSection('hero')],
    nav: doc.nav,
    footer: doc.footer,
  }
}
