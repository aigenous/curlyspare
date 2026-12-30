<script setup lang="ts">
import ToolLayout from '../../../components/tool/ToolLayout.vue'
import ToolPanel from '../../../components/tool/ToolPanel.vue'
import { computed, ref } from 'vue'
import CopyButton from '../../../components/CopyButton.vue'
import ActionBar from '../../../components/ui/ActionBar.vue'
import ToolBanner from '../../../components/ui/ToolBanner.vue'
import UiButton from '../../../components/ui/UiButton.vue'
import UiField from '../../../components/ui/UiField.vue'
import {
  escapeUnicode,
  formatCodePoints,
  isUnicodeEscapeStyle,
  unescapeUnicode,
  type UnicodeEscapeStyle,
} from '../../../lib/converters/unicode'
import { encodeHex } from '../../../lib/converters/hex'

const source = ref('')
const style = ref<UnicodeEscapeStyle>('uXXXX')
const output = ref('')
const error = ref('')
const points = computed(() => formatCodePoints(source.value))
const utf8 = computed(() => encodeHex(source.value))

function onStyle(event: Event): void {
  const value = (event.target as HTMLSelectElement).value
  if (isUnicodeEscapeStyle(value)) style.value = value
}

function escape(): void {
  error.value = ''
  output.value = escapeUnicode(source.value, style.value)
}

function unescape(): void {
  const result = unescapeUnicode(source.value)
  if (!result.ok) {
    output.value = ''
    error.value = result.error
    return
  }
  error.value = ''
  output.value = result.value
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
        label="Tekst"
      >
        <textarea
          :id="id"
          v-model="source"
          class="ui-textarea mono"
          rows="6"
          spellcheck="false"
          autocomplete="off"
        />
      </UiField>
      <UiField
        v-slot="{ id }"
        label="Zapis ucieczki"
      >
        <select
          :id="id"
          class="ui-select"
          :value="style"
          @change="onStyle"
        >
          <option value="uXXXX">
            \uXXXX (pary zastępcze)
          </option>
          <option value="codepoint">
            \u{punkt kodowy}
          </option>
        </select>
      </UiField>
      <ActionBar>
        <UiButton
          variant="primary"
          @click="escape"
        >
          Ucieknij
        </UiButton>
        <UiButton @click="unescape">
          Odczytaj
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
        label="Wynik"
      >
        <textarea
          :id="id"
          class="ui-textarea mono"
          rows="5"
          readonly
          spellcheck="false"
          :value="output"
        />
      </UiField>
      <ActionBar>
        <CopyButton :text="output" />
      </ActionBar>
      <UiField
        v-slot="{ id }"
        label="Punkty kodowe (U+, liczba, bajty UTF-8, znak)"
      >
        <textarea
          :id="id"
          class="ui-textarea mono"
          rows="6"
          readonly
          spellcheck="false"
          :value="points"
        />
      </UiField>
      <UiField
        v-slot="{ id }"
        label="Cały tekst jako bajty UTF-8"
      >
        <input
          :id="id"
          class="ui-input mono"
          readonly
          spellcheck="false"
          :value="utf8"
        >
      </UiField>
      <ActionBar>
        <CopyButton :text="utf8" />
      </ActionBar>
    </ToolPanel>
  </ToolLayout>
</template>
