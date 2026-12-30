<script setup lang="ts">
import { validateEuVat } from '../../../lib/generators'
import IdentifierValidator from '../IdentifierValidator.vue'
import { VAT_VALID_LABEL } from '../verdicts'

function validate(input: string) {
  const result = validateEuVat(input)
  if (!result.valid) return result
  return { valid: true as const }
}
</script>

<template>
  <IdentifierValidator
    field-label="Numer VAT"
    pair-to="/generator-nip"
    pair-label="Generator NIP"
    :validate="validate"
    :pass-label="VAT_VALID_LABEL"
  >
    <template #intro>
      <p class="hint">
        Sprawdza wyłącznie format i – tam, gdzie algorytm jest publiczny – sumę kontrolną numeru VAT państw UE.
        Nie sprawdza statusu w VIES (aktywności podatnika VAT UE) ani w żadnym innym rejestrze.
        Prefiks Grecji to EL.
      </p>
    </template>
  </IdentifierValidator>
</template>
