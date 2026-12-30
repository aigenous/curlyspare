<script setup lang="ts">
import { validateGtin } from '../../../lib/generators'
import IdentifierValidator from '../IdentifierValidator.vue'

function validate(input: string) {
  const result = validateGtin(input)
  if (!result.valid) return result
  return { valid: true as const, detail: `${result.kind}: ${result.gtin}.` }
}
</script>

<template>
  <IdentifierValidator
    field-label="Numer"
    pair-to="/generator-ean"
    pair-label="Generator EAN i GTIN"
    :validate="validate"
  >
    <template #intro>
      <p class="hint">
        Sprawdzane są EAN-8, UPC-A (12 cyfr), EAN-13 i GTIN-14.
      </p>
    </template>
  </IdentifierValidator>
</template>
