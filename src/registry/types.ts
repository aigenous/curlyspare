export type ToolCategory =
  | 'walidatory'
  | 'generatory'
  | 'konwertery'
  | 'kalkulatory'
  | 'formatery'
  | 'kodowanie'

export interface ToolDefinition {
  slug: string
  title: string
  description: string
  category: ToolCategory
  keywords: string[]
  disclaimer?: string
  component: () => Promise<unknown>
}
