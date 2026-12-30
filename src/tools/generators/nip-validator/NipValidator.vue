<script setup lang="ts">
import { validateNip } from '../../../lib/generators'
import IdentifierValidator from '../IdentifierValidator.vue'

function validate(input: string) {
  const result = validateNip(input)
  if (!result.valid) return result
  return { valid: true as const, detail: `Zapis: ${result.formatted}.` }
}
</script>

<template>
  <IdentifierValidator
    field-label="Numer NIP"
    bulk-kind="nip"
    pair-to="/generator-nip"
    pair-label="Generator NIP"
    :validate="validate"
  />
</template>
