export interface ToolPair {
  generator: string
  validator: string
}

export const toolPairs: readonly ToolPair[] = [
  { generator: 'generator-pesel', validator: 'walidator-pesel' },
  { generator: 'generator-nip', validator: 'walidator-nip' },
  { generator: 'generator-regon', validator: 'walidator-regon' },
  { generator: 'generator-krs', validator: 'walidator-krs' },
  { generator: 'generator-ean', validator: 'walidator-ean' },
  { generator: 'generator-iban', validator: 'walidator-iban' },
  { generator: 'generator-uuid', validator: 'walidator-uuid' },
  { generator: 'generator-numeru-dowodu', validator: 'numer-dowodu-osobistego' },
  { generator: 'generator-numeru-paszportu', validator: 'numer-paszportu' },
]

export function pairFor(slug: string): ToolPair | undefined {
  return toolPairs.find((pair) => pair.generator === slug || pair.validator === slug)
}

export function counterpartSlug(slug: string): string | undefined {
  const pair = pairFor(slug)
  if (!pair) return undefined
  return pair.generator === slug ? pair.validator : pair.generator
}
