// Copied from the website (frontend/src/lib/builder/coachingBlueprints.ts) so the app builds the same content. Keep them in step.
/** Sample content of the extra coaching templates. Colors and fonts live in themes.ts, layout in coachingSkins.css. */
import type { BuilderSection, FooterProps } from './types'

export const isExtraCoachingSlug = (slug?: string | null) => /coaching-(scholar|spark)/.test(slug ?? '')

const photo = (id: string) => `https://images.unsplash.com/${id}?w=600&auto=format&fit=crop&q=80`

type Section = { type: BuilderSection['type']; props: Record<string, unknown> }

function scholar(brand: string): Section[] {
  return [
    {
      type: 'hero',
      props: {
        badge: 'Admissions Open • Session 2027-28',
        headline: 'Score Higher in Boards, JEE & NEET with Focused Coaching',
        headlineHighlight: 'Boards, JEE & NEET',
        subheadline: `${brand} helps students of Classes 6 to 12 build clear concepts through small batches, weekly tests and daily doubt support.`,
        ctaText: 'Book a Free Demo Class',
        ctaLink: '#admissions',
        ctaSecondary: 'View Courses',
        ctaSecondaryLink: '#curriculum',
        backgroundImage: '',
        sideCard: {
          title: 'New Batches from April',
          subtitle: 'NEXT ADMISSION CYCLE',
          badge: 'Seats Open',
          items: [
            { label: 'Classes', value: '6 to 12 • Science & Maths' },
            { label: 'Batch Size', value: 'Maximum 25 students' },
            { label: 'Timings', value: 'Morning and evening batches' },
            { label: 'Tests', value: 'Every week with rank report' },
          ],
          footerText: 'Experienced Subject Faculty',
          footerSubtext: 'Daily doubt clearing hour',
          avatarInitials: ['AS', 'NK', 'RM'],
        },
        stats: [
          { value: '25', label: 'Students per Batch' },
          { value: '6', label: 'Days a Week' },
          { value: '40+', label: 'Mock Tests a Year' },
          { value: '1:1', label: 'Doubt Support' },
        ],
      },
    },
    {
      type: 'features',
      props: {
        eyebrow: 'OUR COURSES',
        heading: 'Courses for Every Stage of School',
        subheading: 'Pick the batch that matches your class and target exam.',
        layout: 'courses',
        items: [
          {
            badge: 'CLASSES 6 – 8',
            title: 'Foundation Batch',
            description: 'Strong basics in Maths and Science with activity based learning and chapter tests.',
            price: '₹1,800',
            price_label: 'per month',
            duration: 'Full Year',
            linkText: 'Enroll Now →',
            linkUrl: '#admissions',
            details: ['Concept classes 5 days a week', 'Monthly progress report', 'Homework and doubt support'],
          },
          {
            badge: 'CLASSES 9 – 10',
            title: 'Board Excellence Batch',
            description: 'Complete board syllabus with revision cycles, answer writing practice and sample papers.',
            price: '₹2,800',
            price_label: 'per month',
            duration: 'Board Year',
            linkText: 'Enroll Now →',
            linkUrl: '#admissions',
            details: ['Previous year papers', 'Weekly timed tests', 'Parent teacher meetings'],
          },
          {
            badge: 'CLASSES 11 – 12',
            title: 'JEE / NEET Target Batch',
            description: 'Board and entrance preparation together, with problem practice and full length mocks.',
            price: '₹4,500',
            price_label: 'per month',
            duration: '2 Year Program',
            linkText: 'Enroll Now →',
            linkUrl: '#admissions',
            details: ['Physics, Chemistry, Maths / Biology', 'All India pattern mock tests', 'Personal mentor'],
          },
        ],
      },
    },
    {
      type: 'team',
      props: {
        eyebrow: 'Our Faculty',
        heading: 'Teachers Who Know Every Student',
        subheading: 'Subject specialists who teach, test and guide throughout the year.',
        items: [
          { name: 'Anita Sharma', role: 'Mathematics', bio: 'M.Sc. Mathematics with 10 years of board and JEE teaching.', image: photo('photo-1573496359142-b8d87734a5a2'), badges: ['10 Yrs', 'Maths'] },
          { name: 'Nitin Kumar', role: 'Physics', bio: 'Explains difficult topics through everyday examples and numericals.', image: photo('photo-1560250097-0b93528c311a'), badges: ['8 Yrs', 'Physics'] },
          { name: 'Ritu Mishra', role: 'Biology & Chemistry', bio: 'NEET mentor focused on NCERT mastery and regular revision.', image: photo('photo-1580489944761-15a19d654956'), badges: ['7 Yrs', 'NEET'] },
        ],
      },
    },
    {
      type: 'testimonials',
      props: {
        eyebrow: 'Student & Parent Reviews',
        heading: 'What Families Say',
        items: [
          { quote: '"Weekly tests showed exactly where I was weak. My Maths improved a lot before boards."', author: 'Aman Verma', role: 'Class 10 Student', badge: 'BOARD BATCH' },
          { quote: '"We get a progress report every month and teachers are easy to talk to."', author: 'Mrs. Das', role: 'Parent', badge: 'FOUNDATION' },
          { quote: '"Mock tests and the doubt hour helped me stay confident for NEET."', author: 'Sneha Patra', role: 'Class 12 Student', badge: 'NEET BATCH' },
        ],
      },
    },
    {
      type: 'form',
      props: {
        eyebrow: 'Free Demo Class',
        heading: 'Book Your Seat Today',
        body: 'Share your details and our counsellor will call you with batch timings and fees.',
        nameLabel: 'Student Name',
        emailLabel: 'Email Address (Optional)',
        phoneLabel: 'Mobile / WhatsApp Number',
        messageLabel: 'Class and subjects you need help with',
        buttonText: 'Request Demo Class',
      },
    },
  ]
}

function spark(brand: string): Section[] {
  return [
    {
      type: 'hero',
      props: {
        badge: 'New Weekend Batches Starting Soon',
        headline: 'Learn Skills That Open New Doors',
        headlineHighlight: 'New Doors',
        subheadline: `Spoken English, computers, abacus and coding classes at ${brand}, for children, students and working adults.`,
        ctaText: 'Join a Free Trial',
        ctaLink: '#admissions',
        ctaSecondary: 'Explore Classes',
        ctaSecondaryLink: '#curriculum',
        backgroundImage: '',
        stats: [
          { value: '4', label: 'Skill Programs' },
          { value: '15', label: 'Learners per Batch' },
          { value: '7+', label: 'Age Groups Welcome' },
          { value: '100%', label: 'Practical Classes' },
        ],
      },
    },
    {
      type: 'features',
      props: {
        eyebrow: 'WHAT YOU CAN LEARN',
        heading: 'Choose Your Skill Program',
        subheading: 'Short, practical courses with a certificate on completion.',
        layout: 'courses',
        items: [
          {
            badge: 'ALL AGES',
            title: 'Spoken English & Confidence',
            description: 'Daily speaking practice, group discussions and interview preparation.',
            price: '₹1,500',
            price_label: 'per month',
            duration: '3 Months',
            linkText: 'Enroll Now →',
            linkUrl: '#admissions',
            details: ['Grammar through conversation', 'Stage speaking practice'],
          },
          {
            badge: 'AGE 15+',
            title: 'Computer Basics & Tally',
            description: 'MS Office, internet, typing and accounting with Tally for job readiness.',
            price: '₹2,000',
            price_label: 'per month',
            duration: '6 Months',
            linkText: 'Enroll Now →',
            linkUrl: '#admissions',
            details: ['One computer per learner', 'Practice files and projects'],
          },
          {
            badge: 'AGE 7 – 12',
            title: 'Abacus & Vedic Maths',
            description: 'Faster mental calculation, better focus and a friendly start with numbers.',
            price: '₹900',
            price_label: 'per month',
            duration: 'Level based',
            linkText: 'Enroll Now →',
            linkUrl: '#admissions',
            details: ['Weekend batches', 'Level certificates'],
          },
          {
            badge: 'AGE 10+',
            title: 'Coding for Young Minds',
            description: 'Games and websites built step by step with Scratch, Python and HTML.',
            price: '₹1,800',
            price_label: 'per month',
            duration: '4 Months',
            linkText: 'Enroll Now →',
            linkUrl: '#admissions',
            details: ['Project every month', 'No prior experience needed'],
          },
        ],
      },
    },
    {
      type: 'testimonials',
      props: {
        eyebrow: 'Happy Learners',
        heading: 'Small Steps, Real Progress',
        items: [
          { quote: '"I can now speak in interviews without getting nervous."', author: 'Priya Nayak', role: 'College Student', badge: 'SPOKEN ENGLISH' },
          { quote: '"My daughter looks forward to every abacus class."', author: 'Rakesh Sahu', role: 'Parent', badge: 'ABACUS' },
          { quote: '"The Tally course helped me start working at a local firm."', author: 'Imran Ali', role: 'Learner', badge: 'COMPUTER' },
        ],
      },
    },
    {
      type: 'team',
      props: {
        eyebrow: 'Meet the Mentors',
        heading: 'Friendly Trainers, Patient Teaching',
        subheading: 'Every learner gets time, practice and honest feedback.',
        items: [
          { name: 'Meera Joshi', role: 'Spoken English Trainer', bio: 'Helps shy learners speak with ease through games and role play.', image: photo('photo-1580489944761-15a19d654956'), badges: ['English'] },
          { name: 'Suresh Rao', role: 'Computer Instructor', bio: 'Teaches office tools and accounting with real life tasks.', image: photo('photo-1560250097-0b93528c311a'), badges: ['Computer'] },
          { name: 'Farah Khan', role: 'Abacus & Coding Mentor', bio: 'Makes numbers and logic fun for young children.', image: photo('photo-1573496359142-b8d87734a5a2'), badges: ['Kids'] },
        ],
      },
    },
    {
      type: 'form',
      props: {
        eyebrow: 'Free Trial Class',
        heading: 'Try a Class Before You Join',
        body: 'Tell us what you want to learn and we will share the next trial slot.',
        nameLabel: 'Learner Name',
        emailLabel: 'Email Address (Optional)',
        phoneLabel: 'Mobile / WhatsApp Number',
        messageLabel: 'Which program are you interested in?',
        buttonText: 'Book Free Trial',
      },
    },
  ]
}

export function getExtraCoachingSections(slug: string, brand: string): Section[] {
  return slug.includes('spark') ? spark(brand) : scholar(brand)
}

export function getExtraCoachingFooter(slug: string, brand: string): FooterProps {
  return {
    brandText: brand,
    tagline: slug.includes('spark')
      ? 'A friendly learning centre for spoken English, computers, abacus and coding.'
      : 'School and entrance exam coaching for students of Classes 6 to 12.',
    badge: '',
    copyrightText: `© ${new Date().getFullYear()} ${brand}. All rights reserved.`,
    infoItems: ['Admissions Helpline: +91 98765 43210', 'Open Monday to Saturday'],
    col2Heading: 'Visit Our Centre',
    links: [],
    col3Heading: 'Quick Links',
    col3Links: [
      { label: 'Home', url: '/' },
      { label: 'About', url: '/about' },
    ],
    ctaText: 'Download Course Brochure',
    ctaUrl: '#curriculum',
    bottomTags: [],
  }
}
