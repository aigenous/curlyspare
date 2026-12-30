<script setup lang="ts">
import ToolLayout from '../../../components/tool/ToolLayout.vue'
import ToolPanel from '../../../components/tool/ToolPanel.vue'
import { ref } from 'vue'
import CopyButton from '../../../components/CopyButton.vue'
import ActionBar from '../../../components/ui/ActionBar.vue'
import ToolBanner from '../../../components/ui/ToolBanner.vue'
import UiButton from '../../../components/ui/UiButton.vue'
import UiField from '../../../components/ui/UiField.vue'
import { hmacText, isHmacAlgorithm, type HmacAlgorithm } from '../../../lib/converters/hmac'

const algorithm = ref<HmacAlgorithm>('SHA-256')
const key = ref('')
const message = ref('')
const hex = ref('')
const encoded = ref('')
const error = ref('')

function onAlgorithm(event: Event): void {
  const value = (event.target as HTMLSelectElement).value
  if (isHmacAlgorithm(value)) algorithm.value = value
}

async function run(): Promise<void> {
  const result = await hmacText(key.value, message.value, algorithm.value)
  if (!result.ok) {
    hex.value = ''
    encoded.value = ''
    error.value = result.error
    return
  }
  error.value = ''
  hex.value = result.value.hex
  encoded.value = result.value.base64
}
</script>

<template>
  <ToolLayout>
    <ToolPanel
      title="Dane wejściowe"
      icon="sliders-horizontal"
    >
      <p class="hint">
        HMAC liczy się lokalnie w przeglądarce. Klucz i wiadomość nie są wysyłane ani zapisywane.
      </p>
      <UiField
        v-slot="{ id }"
        label="Algorytm"
      >
        <select
          :id="id"
          class="ui-select"
          :value="algorithm"
          @change="onAlgorithm"
        >
          <option value="SHA-256">
            SHA-256
          </option>
          <option value="SHA-512">
            SHA-512
          </option>
        </select>
      </UiField>
      <UiField
        v-slot="{ id }"
        label="Klucz"
      >
        <textarea
          :id="id"
          v-model="key"
          class="ui-textarea mono"
          rows="3"
          spellcheck="false"
          autocomplete="off"
        />
      </UiField>
      <UiField
        v-slot="{ id }"
        label="Wiadomość"
      >
        <textarea
          :id="id"
          v-model="message"
          class="ui-textarea mono"
          rows="6"
          spellcheck="false"
          autocomplete="off"
          @keydown.ctrl.enter.prevent="run"
          @keydown.meta.enter.prevent="run"
        />
      </UiField>
      <ActionBar>
        <UiButton
          variant="primary"
          @click="run"
        >
          Policz HMAC
        </UiButton>
      </ActionBar>
      <ToolBanner
        v-if="error"
        tone="error"
      >
        {{ error }}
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
          class="ui-textarea mono"
          rows="4"
          readonly
          spellcheck="false"
          :value="hex"
        />
      </UiField>
      <ActionBar>
        <CopyButton :text="hex" />
      </ActionBar>
      <UiField
        v-slot="{ id }"
        label="Base64"
      >
        <textarea
          :id="id"
          class="ui-textarea mono"
          rows="3"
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
