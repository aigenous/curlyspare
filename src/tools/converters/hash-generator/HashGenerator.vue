<script setup lang="ts">
import ToolLayout from '../../../components/tool/ToolLayout.vue'
import ToolPanel from '../../../components/tool/ToolPanel.vue'
import { computed, ref } from 'vue'
import { HASH_ALGORITHMS, hashBytes, hashUtf8, type HashAlgorithm } from '../../../lib/converters/hash'
import CopyButton from '../../../components/CopyButton.vue'
import ActionBar from '../../../components/ui/ActionBar.vue'
import ToolBanner from '../../../components/ui/ToolBanner.vue'
import UiButton from '../../../components/ui/UiButton.vue'
import UiField from '../../../components/ui/UiField.vue'
import { readInputFile } from '../browser'

const algorithm = ref<HashAlgorithm>('SHA-256')
const source = ref('')
const hex = ref('')
const encoded = ref('')
const upper = ref(false)
const error = ref('')
const status = ref('')
const shownHex = computed(() => (upper.value ? hex.value.toUpperCase() : hex.value))

async function fromText(): Promise<void> {
  const digest = await hashUtf8(source.value, algorithm.value)
  hex.value = digest.hex
  encoded.value = digest.base64
  error.value = ''
  status.value = 'Policzono skrót tekstu.'
}

async function fromFile(event: { target: unknown }): Promise<void> {
  const bytes = await readInputFile(event.target)
  if (!bytes.ok) {
    error.value = bytes.error
    status.value = ''
    return
  }
  const digest = await hashBytes(bytes.value, algorithm.value)
  hex.value = digest.hex
  encoded.value = digest.base64
  error.value = ''
  status.value = `Policzono skrót pliku (${bytes.value.byteLength} B).`
}
</script>

<template>
  <ToolLayout>
    <ToolPanel
      title="Dane wejściowe"
      icon="sliders-horizontal"
    >
      <UiField
        v-slot="{ id }"
        label="Algorytm"
      >
        <select
          :id="id"
          v-model="algorithm"
          class="ui-select cv-narrow"
        >
          <option
            v-for="item in HASH_ALGORITHMS"
            :key="item"
            :value="item"
          >
            {{ item }}
          </option>
        </select>
      </UiField>
      <UiField
        v-slot="{ id }"
        label="Tekst"
      >
        <textarea
          :id="id"
          v-model="source"
          class="ui-textarea cv-area"
          spellcheck="false"
          autocomplete="off"
          autocapitalize="off"
          @keydown.ctrl.enter.prevent="fromText"
          @keydown.meta.enter.prevent="fromText"
        />
      </UiField>
      <ActionBar>
        <UiButton
          variant="primary"
          @click="fromText"
        >
          Policz tekst
        </UiButton>
        <label class="ui-btn ui-btn--secondary ui-btn--md cv-file-label">
          Policz plik
          <input
            class="cv-file"
            type="file"
            @change="fromFile"
          >
        </label>
        <label class="ui-check">
          <input
            v-model="upper"
            type="checkbox"
          >
          Wielkie litery HEX
        </label>
      </ActionBar>
      <ToolBanner
        v-if="error"
        tone="error"
      >
        {{ error }}
      </ToolBanner>
      <ToolBanner
        v-if="status"
        tone="ok"
      >
        {{ status }}
      </ToolBanner>
    </ToolPanel>
    <ToolPanel
      title="Wynik"
      icon="table-2"
    >
      <UiField
        v-slot="{ id }"
        label="Szesnastkowo"
      >
        <textarea
          :id="id"
          class="ui-textarea cv-area cv-output"
          readonly
          spellcheck="false"
          :value="shownHex"
        />
      </UiField>
      <ActionBar>
        <CopyButton :text="shownHex" />
      </ActionBar>
      <UiField
        v-slot="{ id }"
        label="Base64"
      >
        <textarea
          :id="id"
          class="ui-textarea cv-area cv-output"
          readonly
          spellcheck="false"
          :value="encoded"
        />
      </UiField>
      <ActionBar>
        <CopyButton :text="encoded" />
      </ActionBar>
    </ToolPanel>
  </ToolLayout>
</template>

<style
  scoped
  src="../tool.css"
></style>
