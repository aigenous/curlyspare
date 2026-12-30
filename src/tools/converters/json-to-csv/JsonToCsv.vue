<script setup lang="ts">
import ToolLayout from '../../../components/tool/ToolLayout.vue'
import ToolPanel from '../../../components/tool/ToolPanel.vue'
import { ref } from 'vue'
import { csvToJson, jsonToCsv, type CsvDelimiter } from '../../../lib/converters/csv'
import CopyButton from '../../../components/CopyButton.vue'
import ActionBar from '../../../components/ui/ActionBar.vue'
import ToolBanner from '../../../components/ui/ToolBanner.vue'
import UiButton from '../../../components/ui/UiButton.vue'
import UiField from '../../../components/ui/UiField.vue'

const source = ref('')
const output = ref('')
const error = ref('')
const delimiter = ref<CsvDelimiter>(',')
const header = ref(true)

function apply(result: { ok: true; value: string } | { ok: false; error: string }): void {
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
      <p class="cv-note">
        Tablica obiektów dostaje wiersz nagłówka. Przy odczycie CSV komórki wracają jako tekst.
      </p>
      <div class="form-grid cv-options">
        <UiField
          v-slot="{ id }"
          label="Separator"
        >
          <select
            :id="id"
            v-model="delimiter"
            class="ui-select cv-narrow"
          >
            <option value=",">
              przecinek
            </option>
            <option value=";">
              średnik
            </option>
            <option :value="'\t'">
              tabulator
            </option>
          </select>
        </UiField>
        <label class="ui-check">
          <input
            v-model="header"
            type="checkbox"
          >
          Pierwszy wiersz CSV to nagłówek
        </label>
      </div>
      <UiField
        v-slot="{ id }"
        label="JSON albo CSV"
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
      <ActionBar>
        <UiButton
          variant="primary"
          @click="apply(jsonToCsv(source, { delimiter }))"
        >
          JSON na CSV
        </UiButton>
        <UiButton @click="apply(csvToJson(source, { delimiter, header }))">
          CSV na JSON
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
