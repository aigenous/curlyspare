<script setup lang="ts">
import ToolLayout from '../../../components/tool/ToolLayout.vue'
import ToolPanel from '../../../components/tool/ToolPanel.vue'
import { ref } from 'vue'
import CopyButton from '../../../components/CopyButton.vue'
import ActionBar from '../../../components/ui/ActionBar.vue'
import ToolBanner from '../../../components/ui/ToolBanner.vue'
import UiButton from '../../../components/ui/UiButton.vue'
import UiField from '../../../components/ui/UiField.vue'
import { CSV_DELIMITERS, type CsvDelimiter } from '../../../lib/converters/csv'
import { csvToMarkdown } from '../../../lib/converters/csv-markdown'

const delimiter = ref<CsvDelimiter>(',')
const source = ref('')
const output = ref('')
const error = ref('')

function onDelimiter(event: Event): void {
  const value = (event.target as HTMLSelectElement).value
  if (value === ',' || value === ';' || value === '\t') delimiter.value = value
}

function run(): void {
  const result = csvToMarkdown(source.value, delimiter.value)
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
        label="Separator"
      >
        <select
          :id="id"
          class="ui-select"
          :value="delimiter"
          @change="onDelimiter"
        >
          <option
            v-for="item in CSV_DELIMITERS"
            :key="item"
            :value="item"
          >
            {{ item === '\t' ? 'tabulator' : item }}
          </option>
        </select>
      </UiField>
      <UiField
        v-slot="{ id }"
        label="CSV"
      >
        <textarea
          :id="id"
          v-model="source"
          class="ui-textarea mono"
          rows="8"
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
          Zamień na tabelę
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
        label="Markdown"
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
