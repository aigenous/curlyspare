<script setup lang="ts">
import ToolLayout from '../../../components/tool/ToolLayout.vue'
import ToolPanel from '../../../components/tool/ToolPanel.vue'
import { ref } from 'vue'
import CopyButton from '../../../components/CopyButton.vue'
import ActionBar from '../../../components/ui/ActionBar.vue'
import ToolBanner from '../../../components/ui/ToolBanner.vue'
import UiButton from '../../../components/ui/UiButton.vue'
import UiField from '../../../components/ui/UiField.vue'
import { decodeBase32, encodeBase32, encodeBase32Bytes } from '../../../lib/converters/base32'
import { readInputFile } from '../browser'

const source = ref('')
const output = ref('')
const error = ref('')

function show(result: { ok: true; value: string } | { ok: false; error: string }): void {
  if (!result.ok) {
    output.value = ''
    error.value = result.error
    return
  }
  error.value = ''
  output.value = result.value
}

async function encodeFile(event: Event): Promise<void> {
  const bytes = await readInputFile((event.target as HTMLInputElement))
  if (!bytes.ok) {
    show(bytes)
    return
  }
  error.value = ''
  output.value = encodeBase32Bytes(bytes.value)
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
        label="Tekst albo Base32"
      >
        <textarea
          :id="id"
          v-model="source"
          class="ui-textarea mono"
          rows="8"
          spellcheck="false"
          autocomplete="off"
        />
      </UiField>
      <ActionBar>
        <UiButton
          variant="primary"
          @click="show({ ok: true, value: encodeBase32(source) })"
        >
          Koduj tekst
        </UiButton>
        <UiButton @click="show(decodeBase32(source))">
          Dekoduj tekst
        </UiButton>
      </ActionBar>
      <UiField
        v-slot="{ id }"
        label="Koduj plik"
      >
        <input
          :id="id"
          class="ui-input"
          type="file"
          @change="encodeFile"
        >
      </UiField>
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
          rows="8"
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
