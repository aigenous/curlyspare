<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  formatNip,
  generateInvalidNips,
  generateNips,
} from '../../../lib/generators'
import IdentifierGenerator from '../IdentifierGenerator.vue'

const grouped = ref(false)

function present(nip: string): string {
  if (!grouped.value || nip.length !== 10) return nip
  return formatNip(nip)
}

const generateMany = computed(() => (count: number) => generateNips(count))
</script>

<template>
  <IdentifierGenerator
    filename-stem="nip"
    export-kind="nip"
    pair-to="/walidator-nip"
    pair-label="Walidator NIP"
    :generate-many="generateMany"
    :generate-invalid="generateInvalidNips"
    :present="present"
    allow-invalid
  >
    <template #options>
      <label class="toggle">
        <span>Z myślnikami</span>
        <input
          v-model="grouped"
          type="checkbox"
          role="switch"
        >
      </label>
    </template>
  </IdentifierGenerator>
</template>
