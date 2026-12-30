<script setup lang="ts">
import { ref } from 'vue'
import {
  generateInvalidRegons,
  generateRegons,
  validateRegon,
  type RegonLength,
} from '../../../lib/generators'
import IdentifierGenerator from '../IdentifierGenerator.vue'

const length = ref<RegonLength>(9)

function selectedLength(): RegonLength {
  return length.value === 14 ? 14 : 9
}

function generateMany(count: number): string[] {
  return generateRegons(count, selectedLength())
}

function generateInvalid(count: number, kind: 'checksum' | 'length'): string[] {
  return generateInvalidRegons(count, kind, selectedLength())
}

function present(value: string): string {
  if (selectedLength() !== 14) return value
  const result = validateRegon(value)
  return result.valid ? value : value
}
</script>

<template>
  <IdentifierGenerator
    filename-stem="regon"
    export-kind="regon"
    pair-to="/walidator-regon"
    pair-label="Walidator REGON"
    :generate-many="generateMany"
    :generate-invalid="generateInvalid"
    :present="present"
    allow-invalid
  >
    <template #options>
      <label class="field">
        <span>Długość</span>
        <span class="select-wrap">
          <select
            v-model.number="length"
            aria-label="Długość"
          >
            <option :value="9">9 cyfr (podmiot)</option>
            <option :value="14">14 cyfr (jednostka lokalna)</option>
          </select>
        </span>
      </label>
    </template>
  </IdentifierGenerator>
</template>
