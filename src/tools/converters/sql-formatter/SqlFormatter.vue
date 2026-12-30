<script setup lang="ts">
import ToolLayout from '../../../components/tool/ToolLayout.vue'
import ToolPanel from '../../../components/tool/ToolPanel.vue'
import { ref } from 'vue'
import CopyButton from '../../../components/CopyButton.vue'
import ActionBar from '../../../components/ui/ActionBar.vue'
import ToolBanner from '../../../components/ui/ToolBanner.vue'
import UiButton from '../../../components/ui/UiButton.vue'
import UiField from '../../../components/ui/UiField.vue'
import { formatSql, isSqlDialect, type SqlDialect } from '../../../lib/converters/sql'

const dialect = ref<SqlDialect>('postgresql')
const source = ref('')
const output = ref('')
const error = ref('')

const dialects: { id: SqlDialect; label: string }[] = [
  { id: 'postgresql', label: 'PostgreSQL' },
  { id: 'mysql', label: 'MySQL' },
  { id: 'mariadb', label: 'MariaDB' },
  { id: 'sqlite', label: 'SQLite' },
  { id: 'transactsql', label: 'Transact-SQL' },
  { id: 'plsql', label: 'PL/SQL' },
  { id: 'sql', label: 'SQL (ogólny)' },
]

function onDialect(event: Event): void {
  const value = (event.target as HTMLSelectElement).value
  if (isSqlDialect(value)) dialect.value = value
}

function run(): void {
  const result = formatSql(source.value, dialect.value)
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
        label="Dialekt"
      >
        <select
          :id="id"
          class="ui-select"
          :value="dialect"
          @change="onDialect"
        >
          <option
            v-for="item in dialects"
            :key="item.id"
            :value="item.id"
          >
            {{ item.label }}
          </option>
        </select>
      </UiField>
      <UiField
        v-slot="{ id }"
        label="Zapytanie SQL"
      >
        <textarea
          :id="id"
          v-model="source"
          class="ui-textarea mono"
          rows="10"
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
          Formatuj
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
          rows="12"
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
