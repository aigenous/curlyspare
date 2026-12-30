<script setup lang="ts">
import { formatIban, validateIbanPl, validateNrb } from '../../../lib/generators'
import IdentifierValidator from '../IdentifierValidator.vue'
import { stripTestPrefix } from '../id-document-copy'

function validate(input: string) {
  const value = stripTestPrefix(input)
  const compact = value.replace(/[\s-]/g, '').toUpperCase()
  if (/^[A-Z]{2}/.test(compact)) {
    const iban = validateIbanPl(value)
    if (!iban.valid) return iban
    const nrb = validateNrb(value)
    if (!nrb.valid) return nrb
    return {
      valid: true as const,
      detail: `Zapis: ${iban.formatted}. NRB: ${iban.nrb}. Numer rozliczeniowy: ${nrb.bank}.`,
    }
  }
  const nrb = validateNrb(value)
  if (!nrb.valid) return nrb
  return {
    valid: true as const,
    detail: `Zapis: ${nrb.formatted}. IBAN: ${formatIban(nrb.iban)}. Numer rozliczeniowy: ${nrb.bank}.`,
  }
}
</script>

<template>
  <IdentifierValidator
    field-label="IBAN lub NRB"
    bulk-kind="iban"
    pair-to="/generator-iban"
    pair-label="Generator IBAN i NRB"
    :validate="validate"
  >
    <template #intro>
      <p class="hint">
        Sprawdzenie liczy sumę kontrolną ISO 13616 (mod 97) i cyfrę numeru rozliczeniowego. Zostaje w tej przeglądarce i nie potwierdza, że rachunek istnieje.
      </p>
    </template>
  </IdentifierValidator>
</template>
