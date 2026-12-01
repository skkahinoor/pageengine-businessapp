// Copied from the website (frontend/src/lib/builder/cafeBlueprints.ts) so the app builds the same content. Keep them in step.
/** Sample content of the extra cafe templates. Colors and fonts live in themes.ts, layout in cafeSkins.css. */
import type { BuilderSection, FooterProps } from './types'

export const isExtraCafeSlug = (slug?: string | null) => /cafe-brew|restaurant-saffron/.test(slug ?? '')

const photo = (id: string, width = 600) => `https://images.unsplash.com/${id}?w=${width}&auto=format&fit=crop&q=80`

type Section = { type: BuilderSection['type']; props: Record<string, unknown> }

const dish = (category: string, title: string, price: string, description: string, tag: 'veg' | 'nonveg', image = '', badge = '') => ({
  category, title, price, description, tag, image, badge, linkText: 'Order Now', linkUrl: '#reservations',
})

const hours = (title: string, time: string, subtitle: string) => ({ title, time, subtitle, actionText: 'Reserve', actionUrl: '#reservations' })

function brew(brand: string): Section[] {
  return [
    {
      type: 'hero',
      props: {
        badge: 'Fresh Roasted Every Morning',
        headline: 'Good Coffee, Warm Bakes and a Seat for You',
        headlineHighlight: 'Warm Bakes',
        subheadline: `${brand} is your neighbourhood cafe for handcrafted coffee, all day breakfast and slow conversations.`,
        ctaText: 'Reserve a Table',
        ctaLink: '#reservations',
        ctaSecondary: 'See Our Menu',
        ctaSecondaryLink: '#menu',
        backgroundImage: photo('photo-1554118811-1e0d58224f24', 1600),
      },
    },
    {
      type: 'features',
      props: {
        layout: 'menu',
        eyebrow: 'OUR MENU',
        heading: 'Brewed and Baked Daily',
        subheading: 'Made to order, with fresh ingredients.',
        items: [
          dish('Coffee', 'Cappuccino', '₹180', 'Double shot espresso with silky milk foam.', 'veg', photo('photo-1572442388796-11668a67e53d'), 'Bestseller'),
          dish('Coffee', 'Cold Brew', '₹220', 'Steeped for 18 hours, smooth and bold.', 'veg', photo('photo-1461023058943-07fcbe16d735')),
          dish('Coffee', 'Hazelnut Latte', '₹240', 'Creamy latte with roasted hazelnut.', 'veg', photo('photo-1509042239860-f550ce710b93')),
          dish('Bakery & Bites', 'Butter Croissant', '₹150', 'Flaky layers, baked this morning.', 'veg', photo('photo-1555507036-ab1f4038808a')),
          dish('Bakery & Bites', 'Chicken Club Sandwich', '₹260', 'Grilled chicken, egg and fresh greens.', 'nonveg', photo('photo-1528735602780-2552fd46c7af')),
          dish('Bakery & Bites', 'Chocolate Brownie', '₹170', 'Warm, fudgy and served with cream.', 'veg', photo('photo-1606313564200-e75d5e30476c')),
        ],
      },
    },
    {
      type: 'pricing',
      props: {
        eyebrow: 'SPECIALS',
        heading: 'Combos Worth Coming For',
        subheading: 'A little more on the plate, a little less on the bill.',
        plans: [
          { name: 'Morning Combo', price: '₹299', period: 'per person', features: 'Any coffee\nButter croissant\nSeasonal fruit', cta: 'Order Now', ctaLink: '#reservations', highlighted: false },
          { name: 'Brunch for Two', price: '₹699', period: 'for two', features: 'Two coffees\nClub sandwich\nPancake stack', cta: 'Order Now', ctaLink: '#reservations', highlighted: true, badge: "Chef's Pick" },
          { name: 'Evening Treat', price: '₹349', period: 'per person', features: 'Cold brew\nChocolate brownie', cta: 'Order Now', ctaLink: '#reservations', highlighted: false },
        ],
      },
    },
    {
      type: 'testimonials',
      props: {
        eyebrow: 'GUEST NOTES',
        heading: 'Regulars Say It Best',
        items: [
          { quote: '"My favourite corner to work from. The cappuccino never disappoints."', author: 'Ananya Sen', role: 'Designer' },
          { quote: '"Fresh croissants and friendly people. We come every Sunday."', author: 'Rohit Mehta', role: 'Local Guest' },
          { quote: '"Cozy, clean and the brownie is a must try."', author: 'Pooja Nair', role: 'Food Blogger' },
        ],
      },
    },
    {
      type: 'schedule',
      props: {
        eyebrow: 'VISIT US',
        heading: 'Opening Hours',
        subheading: 'Walk in any day, or reserve ahead for weekends.',
        days: [],
        slots: [
          hours('Monday - Friday', '8:00 AM - 10:00 PM', 'Breakfast till 12 noon'),
          hours('Saturday - Sunday', '8:00 AM - 11:00 PM', 'Reservations advised'),
        ],
      },
    },
    {
      type: 'form',
      props: {
        eyebrow: 'RESERVATIONS',
        heading: 'Save Your Table',
        body: 'Tell us the date, time and number of guests. We will confirm on call or WhatsApp.',
        nameLabel: 'Your Name',
        emailLabel: 'Email Address (Optional)',
        phoneLabel: 'Mobile / WhatsApp Number *',
        messageLabel: 'Date, time and number of guests',
        buttonText: 'Request Reservation',
      },
    },
  ]
}

function saffron(brand: string): Section[] {
  return [
    {
      type: 'hero',
      props: {
        badge: 'North Indian • Tandoor • Family Dining',
        headline: 'A Table Set With Spice and Tradition',
        headlineHighlight: 'Spice and Tradition',
        subheadline: `Slow cooked curries, clay oven breads and heartfelt service at ${brand}.`,
        ctaText: 'Book a Table',
        ctaLink: '#reservations',
        ctaSecondary: 'Explore the Menu',
        ctaSecondaryLink: '#menu',
        backgroundImage: photo('photo-1517248135467-4c7edcad34c4', 1600),
      },
    },
    {
      type: 'pricing',
      props: {
        eyebrow: 'FEASTS',
        heading: 'Set Menus for Every Gathering',
        subheading: 'Chosen by our chef, served to share.',
        plans: [
          { name: 'Lunch Thali', price: '₹249', period: 'per person', features: 'Two curries and dal\nRice and two rotis\nSweet of the day', cta: 'Order Now', ctaLink: '#reservations', highlighted: false },
          { name: 'Family Feast', price: '₹1,499', period: 'serves four', features: 'Tandoori platter\nThree main courses\nBreads and biryani\nDessert for all', cta: 'Order Now', ctaLink: '#reservations', highlighted: true, badge: "Chef's Pick" },
          { name: 'Couple Dinner', price: '₹899', period: 'for two', features: 'One starter\nTwo mains with breads\nTwo desserts', cta: 'Order Now', ctaLink: '#reservations', highlighted: false },
        ],
      },
    },
    {
      type: 'features',
      props: {
        layout: 'menu',
        eyebrow: 'À LA CARTE',
        heading: 'From Our Kitchen',
        subheading: 'Spice level adjusted to your taste.',
        items: [
          dish('Starters', 'Paneer Tikka', '₹280', 'Cottage cheese charred in the clay oven.', 'veg', '', 'Bestseller'),
          dish('Starters', 'Chicken Malai Kebab', '₹340', 'Creamy, mildly spiced and tender.', 'nonveg'),
          dish('Main Course', 'Dal Makhani', '₹260', 'Black lentils simmered overnight with butter.', 'veg'),
          dish('Main Course', 'Butter Chicken', '₹380', 'Tandoori chicken in a rich tomato gravy.', 'nonveg', '', 'Bestseller'),
          dish('Breads & Rice', 'Garlic Naan', '₹80', 'Fresh from the tandoor.', 'veg'),
          dish('Breads & Rice', 'Veg Dum Biryani', '₹290', 'Fragrant basmati with seasonal vegetables.', 'veg'),
        ],
      },
    },
    {
      type: 'schedule',
      props: {
        eyebrow: 'TIMINGS',
        heading: 'When We Serve',
        subheading: '',
        days: [],
        slots: [
          hours('Lunch', '12:00 PM - 3:30 PM', 'All days'),
          hours('Dinner', '7:00 PM - 11:00 PM', 'All days'),
          hours('Sunday Buffet', '12:30 PM - 4:00 PM', 'Reservation advised'),
        ],
      },
    },
    {
      type: 'testimonials',
      props: {
        eyebrow: 'GUEST REVIEWS',
        heading: 'Remembered After the Last Bite',
        items: [
          { quote: '"The dal makhani tastes like home, only richer."', author: 'Vikram Singh', role: 'Dinner Guest' },
          { quote: '"We celebrated my parents anniversary here. Warm service throughout."', author: 'Neha Gupta', role: 'Family Host' },
          { quote: '"Best kebabs in the area, served hot and quickly."', author: 'Arjun Rao', role: 'Regular' },
        ],
      },
    },
    {
      type: 'form',
      props: {
        eyebrow: 'RESERVATIONS',
        heading: 'Reserve Your Table',
        body: 'Share the date, time and number of guests, including any celebration you are planning.',
        nameLabel: 'Guest Name',
        emailLabel: 'Email Address (Optional)',
        phoneLabel: 'Mobile / WhatsApp Number *',
        messageLabel: 'Date, time and number of guests',
        buttonText: 'Confirm Booking Request',
      },
    },
  ]
}

export function getExtraCafeSections(slug: string, brand: string): Section[] {
  return slug.includes('saffron') ? saffron(brand) : brew(brand)
}

export function getExtraCafeFooter(slug: string, brand: string): FooterProps {
  return {
    brandText: brand,
    tagline: slug.includes('saffron') ? 'North Indian family dining with tandoor classics.' : 'Handcrafted coffee and fresh bakes in your neighbourhood.',
    badge: '',
    copyrightText: `© ${new Date().getFullYear()} ${brand}. All rights reserved.`,
    infoItems: ['Reservations: +91 98765 43210', 'Open All Days'],
    links: [
      { label: 'Menu', url: '#menu' },
      { label: 'Reservations', url: '#reservations' },
    ],
    bottomTags: [],
  }
}
