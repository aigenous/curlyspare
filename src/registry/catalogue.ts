import { findTool } from './index'
import type { ToolDefinition } from './types'
import { categoryLabel } from '../i18n'

export function relatedInGroup(
  slug: string,
  tools: readonly Pick<ToolDefinition, 'slug' | 'title' | 'category'>[],
  limit = 4,
): { slug: string; label: string }[] {
  const current = tools.find((tool) => tool.slug === slug) ?? findTool(slug)
  if (!current) return []
  return tools
    .filter((tool) => tool.category === current.category && tool.slug !== slug)
    .slice(0, limit)
    .map((tool) => ({ slug: tool.slug, label: tool.title }))
}

export function primaryGroupFor(slug: string): { label: string; anchor: string } {
  const tool = findTool(slug)
  if (!tool) throw new Error(`Tool has no catalogue group: ${slug}`)
  return { label: categoryLabel(tool.category), anchor: tool.category }
}

export function legacyAnchorRedirect(hash: string): string | null {
  const id = hash.replace(/^#/, '')
  if (id === 'narzedzia' || id === 'identyfikatory' || id === 'polskie-identyfikatory') return 'kategorie'
  return null
}
