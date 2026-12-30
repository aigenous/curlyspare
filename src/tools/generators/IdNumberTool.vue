<script setup lang="ts">
import type { ValidationErrorCode } from '../../lib/generators'
import IdentifierValidator from './IdentifierValidator.vue'
import { stripTestPrefix, type IdDocumentSlug } from './id-document-copy'

type IdResult =
  | { valid: true; formatted: string; series: string }
  | { valid: false; error: ValidationErrorCode }

const props = defineProps<{
  slug: IdDocumentSlug
  probeLabel: string
  generateMany: (count: number) => string[]
  format: (value: string) => string
  validate: (input: string) => IdResult
}>()

const pairTo = props.slug === 'numer-dowodu-osobistego' ? '/generator-numeru-dowodu' : '/generator-numeru-paszportu'
const pairLabel =
  props.slug === 'numer-dowodu-osobistego'
    ? 'Testowe numery dowodu osobistego'
    : 'Testowe numery paszportu'

function checkNumber(input: string) {
  const result = props.validate(stripTestPrefix(input))
  if (!result.valid) return result
  return { valid: true as const, detail: `Zapis: ${result.formatted}. Seria ${result.series}.` }
}
</script>

<template>
  <IdentifierValidator
    :field-label="probeLabel"
    :pair-to="pairTo"
    :pair-label="pairLabel"
    :validate="checkNumber"
  />
</template>
