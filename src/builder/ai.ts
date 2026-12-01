// Copied from the website (frontend/src/lib/gemini.ts) so the app builds the same content. Keep them in step.
// No AI key lives in the app: the server (which holds it) does the writing.
import { api } from '../api';
import type { BuilderDocument } from './types';

export interface BusinessInputData {
  business_name: string
  business_description: string
  tone?: string
}

/**
 * Extracts only user-facing copy from a BuilderDocument into a lightweight JSON structure
 * to minimize token consumption and speed up AI inference.
 */
export function extractCopyFromBlueprint(blueprint: BuilderDocument) {
  return {
    announcement: blueprint.announcement?.text || '',
    nav: {
      brandText: blueprint.nav?.brandText || '',
      ctaText: blueprint.nav?.ctaText || '',
      secondaryCtaText: blueprint.nav?.secondaryCtaText || '',
    },
    footer: {
      tagline: blueprint.footer?.tagline || '',
      col2Heading: blueprint.footer?.col2Heading || '',
      col3Heading: blueprint.footer?.col3Heading || '',
      col3Text: blueprint.footer?.col3Text || '',
      ctaText: blueprint.footer?.ctaText || '',
    },
    sections: (blueprint.sections || []).map((sec, idx) => {
      const p = (sec.props as Record<string, any>) || {}
      const node: Record<string, any> = { index: idx, type: sec.type }

      if (p.badge) node.badge = p.badge
      if (p.eyebrow) node.eyebrow = p.eyebrow
      if (p.headline) node.headline = p.headline
      if (p.headlineHighlight) node.headlineHighlight = p.headlineHighlight
      if (p.subheadline) node.subheadline = p.subheadline
      if (p.heading) node.heading = p.heading
      if (p.subheading) node.subheading = p.subheading
      if (p.ctaText) node.ctaText = p.ctaText
      if (p.ctaSecondary) node.ctaSecondary = p.ctaSecondary
      if (p.buttonText) node.buttonText = p.buttonText
      if (p.disclaimer) node.disclaimer = p.disclaimer

      if (p.sideCard) {
        node.sideCard = {
          title: p.sideCard.title || '',
          subtitle: p.sideCard.subtitle || '',
          badge: p.sideCard.badge || '',
          footerText: p.sideCard.footerText || '',
          footerSubtext: p.sideCard.footerSubtext || '',
          items: Array.isArray(p.sideCard.items)
            ? p.sideCard.items.map((i: any) => ({ label: i.label || '', value: i.value || '' }))
            : [],
        }
      }

      if (Array.isArray(p.items)) {
        node.items = p.items.map((item: any) => {
          const itemCopy: Record<string, any> = {}
          if (item.badge) itemCopy.badge = item.badge
          if (item.title) itemCopy.title = item.title
          if (item.description) itemCopy.description = item.description
          if (item.heading) itemCopy.heading = item.heading
          if (item.quote) itemCopy.quote = item.quote
          if (item.author) itemCopy.author = item.author
          if (item.role) itemCopy.role = item.role
          if (item.name) itemCopy.name = item.name
          if (item.price) itemCopy.price = item.price
          if (item.period) itemCopy.period = item.period
          if (item.question) itemCopy.question = item.question
          if (item.answer) itemCopy.answer = item.answer
          if (Array.isArray(item.features)) itemCopy.features = item.features
          if (Array.isArray(item.details)) itemCopy.details = item.details
          return itemCopy
        })
      }

      if (Array.isArray(p.stats)) {
        node.stats = p.stats.map((s: any) => ({
          value: s.value || '',
          label: s.label || '',
          description: s.description || '',
        }))
      }

      return node
    }),
  }
}

/**
 * Merges AI-generated copy back into the original BuilderDocument blueprint,
 * keeping all layouts, IDs, image assets, styling tokens, and theme settings intact.
 */
export function mergeAiCopyIntoBlueprint(
  blueprint: BuilderDocument,
  aiCopy: any,
  businessName: string
): BuilderDocument {
  const doc: BuilderDocument = JSON.parse(JSON.stringify(blueprint))

  if (aiCopy?.announcement && doc.announcement) {
    doc.announcement.text = aiCopy.announcement
  }

  if (doc.nav) {
    doc.nav.brandText = businessName || aiCopy?.nav?.brandText || doc.nav.brandText
    if (aiCopy?.nav?.ctaText) doc.nav.ctaText = aiCopy.nav.ctaText
    if (aiCopy?.nav?.secondaryCtaText) doc.nav.secondaryCtaText = aiCopy.nav.secondaryCtaText
  }

  if (doc.footer && aiCopy?.footer) {
    if (aiCopy.footer.tagline) doc.footer.tagline = aiCopy.footer.tagline
    if (aiCopy.footer.col2Heading) doc.footer.col2Heading = aiCopy.footer.col2Heading
    if (aiCopy.footer.col3Heading) doc.footer.col3Heading = aiCopy.footer.col3Heading
    if (aiCopy.footer.col3Text) doc.footer.col3Text = aiCopy.footer.col3Text
    if (aiCopy.footer.ctaText) doc.footer.ctaText = aiCopy.footer.ctaText
  }

  if (Array.isArray(aiCopy?.sections)) {
    for (const aiSec of aiCopy.sections) {
      const targetSec =
        doc.sections[aiSec.index] ??
        doc.sections.find((s) => s.type === aiSec.type)

      if (!targetSec) continue

      const p = (targetSec.props as Record<string, any>) || {}

      for (const key of [
        'badge',
        'eyebrow',
        'headline',
        'headlineHighlight',
        'subheadline',
        'heading',
        'subheading',
        'ctaText',
        'ctaSecondary',
        'buttonText',
        'disclaimer',
      ]) {
        if (typeof aiSec[key] === 'string' && aiSec[key].trim()) {
          p[key] = aiSec[key]
        }
      }

      if (aiSec.sideCard && p.sideCard) {
        if (aiSec.sideCard.title) p.sideCard.title = aiSec.sideCard.title
        if (aiSec.sideCard.subtitle) p.sideCard.subtitle = aiSec.sideCard.subtitle
        if (aiSec.sideCard.badge) p.sideCard.badge = aiSec.sideCard.badge
        if (aiSec.sideCard.footerText) p.sideCard.footerText = aiSec.sideCard.footerText
        if (aiSec.sideCard.footerSubtext) p.sideCard.footerSubtext = aiSec.sideCard.footerSubtext
        if (Array.isArray(aiSec.sideCard.items) && Array.isArray(p.sideCard.items)) {
          p.sideCard.items = p.sideCard.items.map((orig: any, i: number) => ({
            ...orig,
            ...(aiSec.sideCard.items[i] || {}),
          }))
        }
      }

      if (Array.isArray(aiSec.items) && Array.isArray(p.items)) {
        p.items = p.items.map((origItem: any, i: number) => {
          const aiItem = aiSec.items[i]
          if (!aiItem) return origItem
          return {
            ...origItem,
            ...aiItem,
            image: origItem.image,
            iconName: origItem.iconName,
            popular: origItem.popular,
            linkUrl: origItem.linkUrl || aiItem.linkUrl,
            actionUrl: origItem.actionUrl || aiItem.actionUrl,
            price: origItem.price || aiItem.price,
          }
        })
      }

      if (Array.isArray(aiSec.stats) && Array.isArray(p.stats)) {
        p.stats = p.stats.map((origStat: any, i: number) => {
          const aiStat = aiSec.stats[i]
          if (!aiStat) return origStat
          return {
            ...origStat,
            ...aiStat,
          }
        })
      }
    }
  }

  return doc
}

/** Fills a template's text from the business details, using the server's AI. */
export async function generatePageContentFromBlueprint(blueprint: BuilderDocument, businessData: BusinessInputData): Promise<BuilderDocument> {
  const res = await api<{ data?: unknown }>('/ai/generate-copy', {
    body: {
      business_name: businessData.business_name,
      business_description: businessData.business_description,
      tone: businessData.tone || 'Professional',
      template_copy: extractCopyFromBlueprint(blueprint),
    },
  });
  if (!res.data) throw new Error('AI is not available right now. Please try again.');
  return mergeAiCopyIntoBlueprint(blueprint, res.data, businessData.business_name);
}
