<script setup lang="ts">
import { ref } from 'vue'
import { generateUuids, inspectUuid, type UuidVersion } from '../../../lib/converters/uuid'
import CopyButton from '../../../components/CopyButton.vue'
import ActionBar from '../../../components/ui/ActionBar.vue'
import ToolBanner from '../../../components/ui/ToolBanner.vue'
import UiButton from '../../../components/ui/UiButton.vue'
import UiField from '../../../components/ui/UiField.vue'

const version = ref<UuidVersion>(4)
const count = ref(5)
const uppercase = ref(false)
const output = ref('')
const error = ref('')
const probe = ref('')
const info = ref('')

function generate(): void {
  const result = generateUuids({
    version: version.value,
    count: count.value,
    uppercase: uppercase.value,
  })
  if (!result.ok) {
    output.value = ''
    error.value = result.error
    return
  }
  error.value = ''
  output.value = result.value.join('\n')
}

function check(): void {
  const result = inspectUuid(probe.value)
  if (!result.valid) {
    info.value = result.error
    return
  }
  const stamp = result.timestampMs === null ? '' : ` Znacznik czasu v7: ${result.timestampMs}.`
  info.value = `Poprawny UUID, wersja ${result.versionLabel}, wariant ${result.variantLabel}.${stamp}`
}
</script>

<template>
  <div class="cv">
    <div class="form-grid cv-options">
      <label class="cv-check">
        <input
          v-model="version"
          type="radio"
          name="wersja-uuid"
          :value="4"
        >
        v4 — losowy
      </label>
      <label class="cv-check">
        <input
          v-model="version"
          type="radio"
          name="wersja-uuid"
          :value="7"
        >
        v7 — czas uniksowy
      </label>
      <UiField
        v-slot="{ id }"
        label="Liczba"
      >
        <input
          :id="id"
          v-model.number="count"
          class="ui-input cv-narrow"
          type="number"
          min="1"
          max="1000"
          step="1"
        >
      </UiField>
      <label class="ui-check">
        <input
          v-model="uppercase"
          type="checkbox"
        >
        Wielkie litery
      </label>
    </div>
    <ActionBar>
      <UiButton
        variant="primary"
        @click="generate"
      >
        Generuj
      </UiButton>
    </ActionBar>
    <ToolBanner
      v-if="error"
      tone="error"
    >
      {{ error }}
    </ToolBanner>
    <UiField
      v-slot="{ id }"
      label="Identyfikatory"
    >
      <textarea
        :id="id"
        class="ui-textarea cv-area cv-output"
        readonly
        spellcheck="false"
        :value="output"
      />
    </UiField>
    <ActionBar>
      <CopyButton :text="output" />
    </ActionBar>
    <h2>Sprawdzenie</h2>
    <UiField
      v-slot="{ id }"
      label="UUID"
    >
      <input
        :id="id"
        v-model="probe"
        class="ui-input"
        type="text"
        spellcheck="false"
        autocomplete="off"
        @keydown.enter.prevent="check"
      >
    </UiField>
    <ActionBar>
      <UiButton @click="check">
        Sprawdź
      </UiButton>
    </ActionBar>
    <ToolBanner
      v-if="info"
      tone="ok"
    >
      {{ info }}
    </ToolBanner>
  </div>
</template>

<style
  scoped
  src="../tool.css"
></style>
