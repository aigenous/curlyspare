import { converterTools } from '../tools/converters'
import { devTools } from '../tools/dev'
import { generatorTools } from '../tools/generators'
import { miscTools } from '../tools/misc'
import { qaTools } from '../tools/qa'
import type { ToolCategory, ToolDefinition } from './types'

export const categories: readonly ToolCategory[] = [
  'walidatory',
  'generatory',
  'konwertery',
  'kalkulatory',
  'formatery',
  'kodowanie',
]

export const tools: ToolDefinition[] = [...generatorTools, ...converterTools, ...miscTools, ...devTools, ...qaTools]

const reservedSlugs = new Set([
  'regulamin',
  'polityka-prywatnosci',
  'operator',
  'licencje',
  '404',
  'ulubione',
  'ostatnio-uzywane',
  'narzedzia',
  'kategoria',
])

export function findTool(slug: string): ToolDefinition | undefined {
  return tools.find((tool) => tool.slug === slug)
}

export function toolsInCategory(category: ToolCategory, list: readonly ToolDefinition[] = tools): ToolDefinition[] {
  return list.filter((tool) => tool.category === category)
}

export function assertRegistry(): void {
  const seen = new Set<string>()
  for (const tool of tools) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(tool.slug) || reservedSlugs.has(tool.slug)) {
      throw new Error(`Invalid tool slug: ${tool.slug}`)
    }
    if (seen.has(tool.slug)) {
      throw new Error(`Duplicate tool slug: ${tool.slug}`)
    }
    seen.add(tool.slug)
  }
}
