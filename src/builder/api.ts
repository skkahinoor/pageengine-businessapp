// The same endpoints the website's create page and builder use
import { api, SITE_URL } from '../api';
import type { CatalogContextData } from './migrate';
import { resolveTemplateCategory } from './migrate';

export type Template = {
  id: number;
  business_category_id: number | null;
  name: string;
  slug: string;
  description: string | null;
  thumbnail: string | null;
  business_category?: { id: number; name: string; slug: string } | null;
};

export type SitePage = {
  id: number;
  parent_id: number | null;
  title: string;
  slug: string;
  username: string | null;
  status: 'published' | 'draft';
  business_name: string | null;
  business_description: string | null;
  business_phone: string | null;
  own_contact?: { phone: string | null; address: string | null; city: string | null };
  business_category?: { id: number; name: string; slug: string } | null;
  is_locked?: boolean;
  lock_message?: string | null;
  generated_content: Record<string, unknown> | null;
  template?: { id: number; slug: string; name: string } | null;
};

export type SitePages = { pages: SitePage[]; page_allow: number; total_pages: number; can_create_page: boolean };

const unwrap = (res: unknown): SitePage => {
  const body = res as { data?: SitePage; page?: SitePage };
  return body.data ?? body.page ?? (res as SitePage);
};

export const builderApi = {
  templates: () => api<{ data: Template[] }>('/templates'),
  create: async (body: object) => unwrap(await api('/pages', { body })),
  page: async (id: number) => unwrap(await api(`/pages/${id}`)),
  saveContent: (id: number, generated_content: object) => api(`/pages/${id}/content`, { method: 'PUT', body: { generated_content } }),
  setStatus: (id: number, status: 'draft' | 'published') => api(`/pages/${id}/status`, { method: 'PUT', body: { status } }),
  setUsername: (id: number, username: string) => api(`/pages/${id}/username`, { method: 'PUT', body: { username } }),
  setSlug: (id: number, slug: string) => api(`/pages/${id}/slug`, { method: 'PUT', body: { slug } }),
  setContact: (id: number, body: object) => api(`/pages/${id}/contact`, { method: 'PUT', body }),
  switchTemplate: (id: number, template_id: number) => api(`/pages/${id}/switch-template`, { body: { template_id } }),
  sitePages: (id: number) => api<SitePages>(`/pages/${id}/website-pages`),
  addPage: (id: number, name: string, slug: string) => api(`/pages/${id}/website-pages`, { body: { name, slug } }),
  deletePage: (id: number, subId: number) => api(`/pages/${id}/website-pages/${subId}`, { method: 'DELETE' }),
  // AI runs on the server, which keeps the key
  buildPageWithAi: (id: number) => api<{ success: boolean; message: string; page: SitePage }>(`/pages/${id}/build-with-ai`, { method: 'POST' }),
  regenerateSection: (body: { page_id: number; section_id: string; section_type: string; prompt: string; current_props: object }) =>
    api<{ success: boolean; message: string; updated_props: Record<string, unknown>; credit_balance: number; dashboard_content_kept?: boolean }>(
      '/ai/regenerate-section',
      { body },
    ),
};

export const imageUrl = (value: unknown) => {
  const url = typeof value === 'string' ? value.trim() : '';
  if (!url) return '';
  return url.startsWith('/') ? `${SITE_URL}${url}` : url;
};

/** The dashboard's products, courses, staff and so on, which fill their sections of the website. */
export async function catalogFor(templateSlug: string | null | undefined, websiteId: number | null): Promise<CatalogContextData | null> {
  const category = resolveTemplateCategory(templateSlug);
  const education = category === 'education';
  const query = [websiteId ? `website_id=${websiteId}` : '', category === 'ecommerce' ? 'type=product' : education ? 'type=course' : '']
    .filter(Boolean)
    .join('&');
  try {
    const [catalog, staff, syllabuses] = await Promise.all([
      api<{ data: CatalogContextData['items']; settings: CatalogContextData['settings'] }>(`/catalog-items?${query}`),
      education && websiteId ? api<{ data: CatalogContextData['staff'] }>(`/coaching-staff?website_id=${websiteId}`) : null,
      education && websiteId ? api<{ data: CatalogContextData['syllabuses'] }>(`/coaching-syllabuses?website_id=${websiteId}`) : null,
    ]);
    return { website_id: websiteId, items: catalog.data, settings: catalog.settings, staff: staff?.data ?? null, syllabuses: syllabuses?.data ?? null };
  } catch {
    // the template's own sample content is used
    return null;
  }
}
