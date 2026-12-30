<script setup lang="ts">
import { validateKrs } from '../../../lib/generators'
import IdentifierValidator from '../IdentifierValidator.vue'

function validate(input: string) {
  const result = validateKrs(input)
  if (!result.valid) return result
  return { valid: true as const, detail: `Numer ${result.krs}. Ten numer nie ma cyfry kontrolnej.` }
}
</script>

<template>
  <IdentifierValidator
    field-label="Numer KRS"
    pair-to="/generator-krs"
    pair-label="Generator KRS"
    :validate="validate"
  >
    <template #intro>
      <p class="hint">
        Nie ma sumy kontrolnej. Sprawdzany jest wyłącznie format 10 cyfr.
      </p>
    </template>
  </IdentifierValidator>
</template>
