<script setup lang="ts">
import { validateRegon } from '../../../lib/generators'
import IdentifierValidator from '../IdentifierValidator.vue'

function validate(input: string) {
  const result = validateRegon(input)
  if (!result.valid) return result
  const detail =
    result.length === 14
      ? `REGON (14 cyfr). REGON podmiotu: ${result.entityRegon}.`
      : 'REGON (9 cyfr).'
  return { valid: true as const, detail }
}
</script>

<template>
  <IdentifierValidator
    field-label="Numer REGON"
    bulk-kind="regon"
    pair-to="/generator-regon"
    pair-label="Generator REGON"
    :validate="validate"
  />
</template>
