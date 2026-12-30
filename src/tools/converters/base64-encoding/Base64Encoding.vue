<script setup lang="ts">
import ToolLayout from '../../../components/tool/ToolLayout.vue'
import ToolPanel from '../../../components/tool/ToolPanel.vue'
import { ref } from 'vue'
import {
  decodeBase64,
  decodeBase64ToBytes,
  encodeBase64,
  encodeBase64Bytes,
  type Base64Variant,
} from '../../../lib/converters/base64'
import CopyButton from '../../../components/CopyButton.vue'
import ActionBar from '../../../components/ui/ActionBar.vue'
import ToolBanner from '../../../components/ui/ToolBanner.vue'
import UiButton from '../../../components/ui/UiButton.vue'
import UiField from '../../../components/ui/UiField.vue'
import { downloadBytes, readInputFile } from '../browser'

const source = ref('')
const output = ref('')
const error = ref('')
const status = ref('')
const variant = ref<Base64Variant>('auto')
const wrap = ref(false)
const binary = ref<Uint8Array | null>(null)

function clear(message: string): void {
  output.value = ''
  status.value = ''
  binary.value = null
  error.value = message
}

function encodeText(): void {
  output.value = encodeBase64(source.value, { variant: variant.value, wrap: wrap.value })
  error.value = ''
  binary.value = null
  status.value = 'Zakodowano tekst.'
}

function decodeText(): void {
  const text = decodeBase64(source.value, { variant: variant.value })
  binary.value = null
  if (text.ok) {
    output.value = text.value
    error.value = ''
    status.value = 'Odkodowano tekst.'
    return
  }
  output.value = ''
  status.value = ''
  error.value = text.error
  const bytes = decodeBase64ToBytes(source.value, { variant: variant.value })
  if (bytes.ok && text.error.includes('UTF-8')) binary.value = bytes.value
}

async function encodeFile(event: { target: unknown }): Promise<void> {
  const bytes = await readInputFile(event.target)
  if (!bytes.ok) {
    clear(bytes.error)
    return
  }
  output.value = encodeBase64Bytes(bytes.value, { variant: variant.value, wrap: wrap.value })
  error.value = ''
  binary.value = null
  status.value = `Zakodowano plik (${bytes.value.byteLength} B).`
}

function saveBytes(): void {
  if (!binary.value) return
  downloadBytes(binary.value, 'odkodowane.bin')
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
        label="Tekst albo Base64"
      >
        <textarea
          :id="id"
          v-model="source"
          class="ui-textarea cv-area"
          spellcheck="false"
          autocomplete="off"
          autocapitalize="off"
        />
      </UiField>
      <div class="form-grid cv-options">
        <UiField
          v-slot="{ id }"
          label="Wariant"
        >
          <select
            :id="id"
            v-model="variant"
            class="ui-select cv-narrow"
          >
            <option value="auto">
              wykryj
            </option>
            <option value="standard">
              standardowy
            </option>
            <option value="url">
              URL-safe
            </option>
          </select>
        </UiField>
        <label class="ui-check">
          <input
            v-model="wrap"
            type="checkbox"
          >
          Zawijaj linie po 76 znakach
        </label>
      </div>
      <ActionBar>
        <UiButton
          variant="primary"
          @click="encodeText"
        >
          Koduj tekst
        </UiButton>
        <UiButton @click="decodeText">
          Dekoduj tekst
        </UiButton>
        <label class="ui-btn ui-btn--secondary ui-btn--md cv-file-label">
          Koduj plik
          <input
            class="cv-file"
            type="file"
            @change="encodeFile"
          >
        </label>
        <UiButton
          v-if="binary"
          @click="saveBytes"
        >
          Pobierz bajty
        </UiButton>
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
        label="Wynik"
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
    </ToolPanel>
  </ToolLayout>
</template>

<style
  scoped
  src="../tool.css"
></style>
