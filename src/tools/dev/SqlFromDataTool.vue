<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { computed, ref } from 'vue'
import CopyButton from '../../components/CopyButton.vue'
import ActionBar from '../../components/ui/ActionBar.vue'
import ToolBanner from '../../components/ui/ToolBanner.vue'
import UiButton from '../../components/ui/UiButton.vue'
import UiSegmented from '../../components/ui/UiSegmented.vue'
import type { CsvDelimiter } from '../../lib/converters/csv'
import { downloadText } from '../../lib/dev/download'
import { generateSql, type SqlDialect, type SqlSourceKind } from '../../lib/dev/sql-from-data'

const source = ref('[\n  {"id": 1, "name": "Ala", "active": true},\n  {"id": 2, "name": "Ola", "active": false}\n]\n')
const dialect = ref<SqlDialect>('postgresql')
const sourceKind = ref<SqlSourceKind>('json')
const tableName = ref('rekordy')
const delimiter = ref<CsvDelimiter>(',')

const sourceOptions = [
  { value: 'json', label: 'JSON' },
  { value: 'csv', label: 'CSV' },
] as const

const result = computed(() =>
  generateSql(source.value, {
    dialect: dialect.value,
    tableName: tableName.value,
    sourceKind: sourceKind.value,
    delimiter: delimiter.value,
  }),
)

function setSourceKind(value: string): void {
  sourceKind.value = value === 'csv' ? 'csv' : 'json'
}

function download(): void {
  if (!result.value.ok) return
  downloadText(`${tableName.value || 'tabela'}.sql`, result.value.value, 'application/sql;charset=utf-8')
}
</script>

<template>
  <ToolLayout>
    <ToolPanel
      title="Dane wejściowe"
      icon="sliders-horizontal"
    >
      <p class="dev-note">
        Typy kolumn są zgadywane z danych. Zapytanie powstaje lokalnie.
      </p>
      <div class="dev-options">
        <div class="dev-field">
          Źródło
          <UiSegmented
            :model-value="sourceKind"
            :options="sourceOptions"
            label="Źródło"
            @update:model-value="setSourceKind"
          />
        </div>
        <label class="dev-field">
          Dialekt
          <select
            v-model="dialect"
            class="ui-select dev-narrow"
          >
            <option value="postgresql">
              PostgreSQL
            </option>
            <option value="mysql">
              MySQL
            </option>
            <option value="sqlite">
              SQLite
            </option>
          </select>
        </label>
        <label class="dev-field">
          Nazwa tabeli
          <input
            v-model="tableName"
            class="ui-input"
            type="text"
            autocomplete="off"
          >
        </label>
        <label
          v-if="sourceKind === 'csv'"
          class="dev-field"
        >
          Separator CSV
          <select
            v-model="delimiter"
            class="ui-select dev-narrow"
          >
            <option value=",">
              przecinek
            </option>
            <option value=";">
              średnik
            </option>
            <option value="	">
              tabulator
            </option>
          </select>
        </label>
      </div>
      <label class="dev-field">
        Dane
        <textarea
          v-model="source"
          class="ui-textarea dev-area"
          spellcheck="false"
        />
      </label>
      <ToolBanner
        v-if="!result.ok"
        tone="error"
      >
        {{ result.error }}
      </ToolBanner>
    </ToolPanel>
    <ToolPanel
      title="Wynik"
      icon="table-2"
    >
      <label class="dev-field">
        SQL
        <textarea
          class="ui-textarea dev-area"
          readonly
          spellcheck="false"
          :value="result.ok ? result.value : ''"
        />
      </label>
      <ActionBar>
        <CopyButton :text="result.ok ? result.value : ''" />
        <UiButton
          :disabled="!result.ok"
          @click="download"
        >
          Pobierz .sql
        </UiButton>
      </ActionBar>
    </ToolPanel>
  </ToolLayout>
</template>

<style
  scoped
  src="./tool.css"
></style>
