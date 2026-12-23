<script setup lang="ts">
import { BULK_COUNT_PRESETS, formatBulkCount } from './messages'

const count = defineModel<number>({ required: true })

function pick(value: number) {
  count.value = value
}
</script>

<template>
  <div class="bulk-count">
    <label>
      Liczba rekordów (1–10 000)
      <input
        v-model.number="count"
        class="input"
        type="number"
        min="1"
        max="10000"
        aria-label="Liczba rekordów (1–10 000)"
      >
    </label>
    <div
      class="bulk-presets"
      role="group"
      aria-label="Szybki wybór liczby"
    >
      <button
        v-for="preset in BULK_COUNT_PRESETS"
        :key="preset"
        class="btn-linia"
        type="button"
        :aria-pressed="count === preset"
        @click="pick(preset)"
      >
        {{ formatBulkCount(preset) }}
      </button>
    </div>
  </div>
</template>
