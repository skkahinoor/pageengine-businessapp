// Same API and sections as the website's business dashboard
import { router } from 'expo-router';

import { api, SITE_URL } from '../api';

export type Website = {
  id: number;
  business_name: string | null;
  title: string | null;
  slug: string;
  status: 'published' | 'draft';
  views_count: number;
  is_locked?: boolean;
  lock_message?: string | null;
  business_category: { id: number; name: string; slug: string } | null;
  template?: { name: string; slug: string } | null;
  sub_pages?: Website[];
};

export type Dashboard = {
  pages: Website[];
  websites_count: number;
  can_create_website: boolean;
  subscription: { plan: string; website_limit: number; is_pro: boolean };
  stats: { total_views: number | string };
};

export type Analytics = {
  stats: {
    total_pages: number;
    published_pages: number;
    draft_pages: number;
    total_views: number;
    period_views?: number;
    period_visitors?: number;
  };
  countries?: { country: string; code: string; flag: string; visitors: number; share: string }[];
  locations?: { city: string; region: string | null; country: string; visitors: number; share: string }[];
  trends: { name: string; date: string; views: number }[];
  pages: { id: number; business_name: string | null; slug: string; status: string; views_count: number }[];
  channels: { source: string; share: string; visitors: number }[];
  devices: { name: string; value: number }[];
};

export type Credits = { credit_balance: number; locked_credits: number; plan_credits: number; total_credited: number; total_debited: number };
export type CreditEntry = { id: number; type: 'credit' | 'debit'; amount: number; description: string | null; created_at: string };

export type Inquiry = {
  id: number;
  name: string;
  phone: string | null;
  email: string | null;
  course: string | null;
  message: string | null;
  status: string;
  created_at: string;
};

export type Item = Record<string, unknown> & { id: number; is_active?: boolean; metadata?: Record<string, unknown> | null };

export type OrderSettings = { order_button_label: string | null; order_button_url: string | null };

export type Field = {
  key: string;
  label: string;
  max?: number;
  placeholder?: string;
  kind?: 'text' | 'number' | 'textarea' | 'image' | 'checkbox' | 'select';
  options?: { value: string; label: string }[];
  required?: boolean;
  /** Stored inside the item's metadata. */
  meta?: boolean;
};

export type Section = {
  key: string;
  label: string;
  singular: string;
  help: string;
  /** catalog-items keep the section in `type`; staff and syllabus have their own addresses. */
  path: 'catalog-items' | 'coaching-staff' | 'coaching-syllabuses';
  type?: string;
  /** The field shown as the item's name. */
  title: string;
  fields: Field[];
};

const description: Field = { key: 'description', label: 'Description', kind: 'textarea', max: 5000 };
const image: Field = { key: 'image_url', label: 'Image', kind: 'image' };
const price: Field = { key: 'price', label: 'Price (₹)', kind: 'number' };

const catalog = (section: Omit<Section, 'path' | 'title'>): Section => ({ path: 'catalog-items', title: 'name', ...section });

const simple = (key: string, singular: string, label: string): Section[] => [
  catalog({
    key,
    label,
    singular,
    type: key,
    help: `${label} shown on your website.`,
    fields: [
      { key: 'name', label: `${singular} name`, required: true, max: 255 },
      price,
      { key: 'price_label', label: 'Price note', placeholder: 'e.g. per piece', max: 100 },
      description,
      image,
    ],
  }),
];

const SECTIONS: Record<string, Section[]> = {
  ecommerce: simple('product', 'Product', 'Products'),
  hotel: simple('room', 'Room', 'Rooms'),
  saas: simple('plan', 'Plan', 'Plans'),
  personal: simple('service', 'Service', 'Services'),
  other: simple('item', 'Item', 'Items'),
  education: [
    ...simple('course', 'Course', 'Courses'),
    {
      key: 'staff',
      label: 'Staff',
      singular: 'Staff member',
      help: 'Teachers and staff shown on your website.',
      path: 'coaching-staff',
      title: 'name',
      fields: [
        { key: 'name', label: 'Name', required: true, max: 255 },
        { key: 'role', label: 'Role', required: true, max: 255 },
        { key: 'qualification', label: 'Qualification', max: 255 },
        { key: 'subjects', label: 'Subjects', max: 255 },
        { key: 'bio', label: 'About', kind: 'textarea', max: 3000 },
        { key: 'phone', label: 'Phone (not shown on the website)', max: 50 },
        { key: 'email', label: 'Email (not shown on the website)', max: 100 },
        { key: 'avatar_url', label: 'Photo', kind: 'image' },
      ],
    },
    {
      key: 'syllabus',
      label: 'Syllabus',
      singular: 'Syllabus',
      help: 'Curriculum modules shown on your website.',
      path: 'coaching-syllabuses',
      title: 'title',
      fields: [
        { key: 'title', label: 'Title', required: true, max: 255 },
        { key: 'course_name', label: 'Course', max: 255 },
        { key: 'duration', label: 'Duration', max: 100 },
        { key: 'topics', label: 'Topics', kind: 'textarea', max: 5000 },
        { key: 'file_url', label: 'File link (optional)', max: 500 },
      ],
    },
  ],
  gym: [
    catalog({ key: 'programs', label: 'Programs', singular: 'Program', type: 'program', help: 'Shown in the "Programs" section of your website.', fields: [
      { key: 'name', label: 'Program name', required: true }, { key: 'price_label', label: 'Tag', placeholder: 'e.g. STRENGTH' }, description, image,
    ] }),
    catalog({ key: 'coaches', label: 'Coaches', singular: 'Coach', type: 'coach', help: 'Your trainers, shown in the "Coaches" section.', fields: [
      { key: 'name', label: 'Coach name', required: true }, { key: 'price_label', label: 'Role', placeholder: 'e.g. Head Coach' }, description,
      { key: 'certifications', label: 'Certifications (comma separated)', meta: true }, image,
    ] }),
    catalog({ key: 'classes', label: 'Classes', singular: 'Class', type: 'class', help: 'Your timetable, shown in the "Class Schedule" section.', fields: [
      { key: 'name', label: 'Class name', required: true }, { key: 'price_label', label: 'Time', required: true, placeholder: 'e.g. 06:00 AM - 07:00 AM' },
      { key: 'days', label: 'Days', meta: true, placeholder: 'e.g. Mon, Wed, Fri' }, { key: 'description', label: 'Coach or location', kind: 'textarea' },
    ] }),
    catalog({ key: 'plans', label: 'Membership plans', singular: 'Plan', type: 'package', help: 'Shown in the "Pricing" section.', fields: [
      { key: 'name', label: 'Plan name', required: true }, price, { key: 'price_label', label: 'Period', placeholder: 'e.g. /3 months' },
      { key: 'description', label: 'Features (one per line)', kind: 'textarea' }, { key: 'highlighted', label: 'Mark as "Most Popular"', kind: 'checkbox', meta: true },
    ] }),
  ],
  restaurant: [
    catalog({ key: 'menu', label: 'Menu items', singular: 'Menu item', type: 'menu_item', help: 'Dishes and drinks shown in the "Menu" section.', fields: [
      { key: 'name', label: 'Item name', required: true }, { key: 'category', label: 'Menu category', meta: true, placeholder: 'e.g. Coffee, Starters' }, price, description,
      { key: 'diet', label: 'Food type', kind: 'select', meta: true, options: [{ value: '', label: 'Not specified' }, { value: 'veg', label: 'Veg' }, { value: 'nonveg', label: 'Non-veg' }] },
      image, { key: 'highlighted', label: 'Mark as "Bestseller"', kind: 'checkbox', meta: true },
    ] }),
    catalog({ key: 'specials', label: 'Specials', singular: 'Special', type: 'special', help: 'Combos and offers shown in the "Specials" section.', fields: [
      { key: 'name', label: 'Offer name', required: true }, price, { key: 'price_label', label: 'Unit or validity', placeholder: 'e.g. per person' },
      { key: 'description', label: 'What is included (one per line)', kind: 'textarea' }, { key: 'highlighted', label: 'Mark as "Chef\'s Pick"', kind: 'checkbox', meta: true },
    ] }),
    catalog({ key: 'hours', label: 'Opening hours', singular: 'Timing', type: 'hours', help: 'Shown in the "Opening Hours" section.', fields: [
      { key: 'name', label: 'Days', required: true, placeholder: 'e.g. Monday - Friday' }, { key: 'price_label', label: 'Timing', required: true, placeholder: 'e.g. 8 AM - 10 PM' },
      { key: 'description', label: 'Note' },
    ] }),
  ],
};

export const sectionsFor = (category?: string | null) => SECTIONS[category ?? ''] ?? SECTIONS.other;

export const websiteUrl = (slug: string) => `${SITE_URL}/${slug}`;

export const openCreate = () => router.push('/business/create');
export const openTemplates = () => router.push('/business/templates');
export const openEditor = (id: number) => router.push({ pathname: '/business/edit/[id]', params: { id: String(id) } });

export const businessApi = {
  dashboard: () => api<Dashboard>('/dashboard'),
  setStatus: (id: number, status: 'draft' | 'published') => api(`/pages/${id}/status`, { method: 'PUT', body: { status } }),
  remove: (id: number) => api(`/pages/${id}`, { method: 'DELETE' }),
  analytics: (range: string, website: number) => api<Analytics>(`/analytics?timeRange=${range}&page_id=${website}`),
  credits: () => api<Credits>('/credits/balance'),
  creditHistory: () => api<{ data: CreditEntry[] }>('/credits/transactions?per_page=30'),
  inquiries: (website: number) => api<{ data: Inquiry[] }>(`/coaching-inquiries?website_id=${website}`),
  setInquiry: (id: number, status: string) => api(`/coaching-inquiries/${id}`, { method: 'PUT', body: { status } }),
  removeInquiry: (id: number) => api(`/coaching-inquiries/${id}`, { method: 'DELETE' }),
  items: (section: Section, website: Website) => {
    const query = [`website_id=${website.id}`];
    if (section.type) {
      query.push(`type=${section.type}`);
      if (website.business_category) query.push(`category_id=${website.business_category.id}`);
    }
    return api<{ data: Item[]; settings?: OrderSettings }>(`/${section.path}?${query.join('&')}`);
  },
  saveItem: (section: Section, body: object, id?: number) =>
    api(`/${section.path}${id ? `/${id}` : ''}`, { method: id ? 'PUT' : 'POST', body }),
  removeItem: (section: Section, id: number) => api(`/${section.path}/${id}`, { method: 'DELETE' }),
  orderSettings: () => api<{ settings: OrderSettings }>('/catalog-items/settings'),
  saveOrderSettings: (body: OrderSettings) => api('/catalog-items/settings', { method: 'PUT', body }),
};
