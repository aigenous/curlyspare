<script setup lang="ts">
import ToolLayout from '../../../components/tool/ToolLayout.vue'
import ToolPanel from '../../../components/tool/ToolPanel.vue'
import { ref } from 'vue'
import CopyButton from '../../../components/CopyButton.vue'
import ActionBar from '../../../components/ui/ActionBar.vue'
import ToolBanner from '../../../components/ui/ToolBanner.vue'
import UiButton from '../../../components/ui/UiButton.vue'
import UiField from '../../../components/ui/UiField.vue'
import { compressToBase64, decompressFromBase64, isCompressionFormat, type CompressionFormat } from '../../../lib/converters/compress'

const format = ref<CompressionFormat>('gzip')
const source = ref('')
const output = ref('')
const error = ref('')

function onFormat(event: Event): void {
  const value = (event.target as HTMLSelectElement).value
  if (isCompressionFormat(value)) format.value = value
}

async function show(compress: boolean): Promise<void> {
  const result = compress
    ? await compressToBase64(source.value, format.value)
    : await decompressFromBase64(source.value, format.value)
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
      <p class="hint">
        Kompresja korzysta z CompressionStream w przeglądarce. Wynik to Base64.
      </p>
      <UiField
        v-slot="{ id }"
        label="Format"
      >
        <select
          :id="id"
          class="ui-select"
          :value="format"
          @change="onFormat"
        >
          <option value="gzip">
            gzip
          </option>
          <option value="deflate">
            deflate
          </option>
        </select>
      </UiField>
      <UiField
        v-slot="{ id }"
        label="Tekst albo Base64"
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
          @click="show(true)"
        >
          Kompresuj
        </UiButton>
        <UiButton @click="show(false)">
          Rozpakuj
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
