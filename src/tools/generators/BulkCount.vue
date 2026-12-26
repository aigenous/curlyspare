<script setup lang="ts">
import UiButton from '../../components/ui/UiButton.vue'
import UiField from '../../components/ui/UiField.vue'
import { BULK_COUNT_PRESETS, formatBulkCount } from './messages'

const count = defineModel<number>({ required: true })

function pick(value: number) {
  count.value = value
}
</script>

<template>
  <div class="bulk-count">
    <UiField
      v-slot="{ id }"
      label="Liczba rekordów (1–10 000)"
    >
      <input
        :id="id"
        v-model.number="count"
        class="ui-input"
        type="number"
        min="1"
        max="10000"
        aria-label="Liczba rekordów (1–10 000)"
      >
    </UiField>
    <div
      class="bulk-presets"
      role="group"
      aria-label="Szybki wybór liczby"
    >
      <UiButton
        v-for="preset in BULK_COUNT_PRESETS"
        :key="preset"
        size="sm"
        :aria-pressed="count === preset"
        @click="pick(preset)"
      >
        {{ formatBulkCount(preset) }}
      </UiButton>
    </div>
  </div>
</template>
