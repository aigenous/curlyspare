<script setup lang="ts">
export type ToolMode = 'single' | 'bulk'

const mode = defineModel<ToolMode>({ required: true })
</script>

<template>
  <fieldset class="field mode-switch">
    <legend>Tryb</legend>
    <div class="segmented">
      <label>
        <input
          v-model="mode"
          class="sr-only"
          type="radio"
          value="single"
        >
        Pojedynczy
      </label>
      <label>
        <input
          v-model="mode"
          class="sr-only"
          type="radio"
          value="bulk"
        >
        Lista / plik
      </label>
    </div>
  </fieldset>
</template>
