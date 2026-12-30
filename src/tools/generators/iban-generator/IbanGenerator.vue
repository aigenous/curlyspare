<script setup lang="ts">
import { ref } from 'vue'
import { formatNrb, generateInvalidIbans, generateNrbs } from '../../../lib/generators'
import IdentifierGenerator from '../IdentifierGenerator.vue'
import { presentIdNumber } from '../id-document-copy'

const bank = ref('')

function generateMany(count: number): string[] {
  return generateNrbs(count, { bank: bank.value.trim() === '' ? undefined : bank.value }).map((value) =>
    presentIdNumber(formatNrb(value)),
  )
}

function generateInvalid(count: number, kind: 'checksum' | 'length'): string[] {
  return generateInvalidIbans(count, kind).map((value) => presentIdNumber(value))
}
</script>

<template>
  <IdentifierGenerator
    filename-stem="iban"
    export-kind="iban"
    pair-to="/walidator-iban"
    pair-label="Walidator IBAN i NRB"
    :generate-many="generateMany"
    :generate-invalid="generateInvalid"
    allow-invalid
  >
    <template #options>
      <p class="hint">
        Numer rozliczeniowy jest fikcyjny i ma tylko cyfrę kontrolną. Nie pochodzi z ewidencji banków.
      </p>
      <label class="field">
        <span>Numer rozliczeniowy</span>
        <span class="control">
          <input
            v-model="bank"
            aria-label="Numer rozliczeniowy"
            type="text"
            inputmode="numeric"
            autocomplete="off"
            spellcheck="false"
            placeholder="8 cyfr, opcjonalnie"
          >
        </span>
      </label>
    </template>
  </IdentifierGenerator>
</template>
