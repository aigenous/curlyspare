<script setup lang="ts">
import { computed, ref } from 'vue'
import CopyButton from '../../components/CopyButton.vue'
import type { CsvDelimiter } from '../../lib/converters/csv'
import { downloadText } from '../../lib/dev/download'
import { generateSql, type SqlDialect, type SqlSourceKind } from '../../lib/dev/sql-from-data'

const source = ref('[\n  {"id": 1, "name": "Ala", "active": true},\n  {"id": 2, "name": "Ola", "active": false}\n]\n')
const dialect = ref<SqlDialect>('postgresql')
const sourceKind = ref<SqlSourceKind>('json')
const tableName = ref('rekordy')
const delimiter = ref<CsvDelimiter>(',')

const result = computed(() =>
  generateSql(source.value, {
    dialect: dialect.value,
    tableName: tableName.value,
    sourceKind: sourceKind.value,
    delimiter: delimiter.value,
  }),
)

function download(): void {
  if (!result.value.ok) return
  downloadText(`${tableName.value || 'tabela'}.sql`, result.value.value, 'application/sql;charset=utf-8')
}
</script>

<template>
  <div class="dev">
    <p class="dev-note">
      Typy kolumn są zgadywane z danych. Zapytanie powstaje lokalnie.
    </p>
    <div class="dev-options">
      <label class="dev-field">
        Źródło
        <select
          v-model="sourceKind"
          class="input dev-narrow"
        >
          <option value="json">
            JSON
          </option>
          <option value="csv">
            CSV
          </option>
        </select>
      </label>
      <label class="dev-field">
        Dialekt
        <select
          v-model="dialect"
          class="input dev-narrow"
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
          class="input"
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
          class="input dev-narrow"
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
        class="input dev-area"
        spellcheck="false"
      />
    </label>
    <p
      v-if="!result.ok"
      class="dev-message dev-error"
      role="alert"
    >
      {{ result.error }}
    </p>
    <label class="dev-field">
      SQL
      <textarea
        class="input dev-area"
        readonly
        spellcheck="false"
        :value="result.ok ? result.value : ''"
      />
    </label>
    <div class="dev-actions">
      <CopyButton :text="result.ok ? result.value : ''" />
      <button
        class="button-ghost"
        type="button"
        :disabled="!result.ok"
        @click="download"
      >
        Pobierz .sql
      </button>
    </div>
  </div>
</template>

<style
  scoped
  src="./tool.css"
></style>
