<script setup lang="ts">
import { computed, ref } from 'vue'
import ActionBar from '../../components/ui/ActionBar.vue'
import DataTable, { type DataTableColumn } from '../../components/ui/DataTable.vue'
import ToolBanner from '../../components/ui/ToolBanner.vue'
import UiButton from '../../components/ui/UiButton.vue'
import UiField from '../../components/ui/UiField.vue'
import UiSegmented from '../../components/ui/UiSegmented.vue'
import {
  bulkResultsToRecords,
  exportRecords,
  validateBulk,
  type BulkValidatorKind,
} from '../../lib/generators'
import { downloadText } from './download'

const props = defineProps<{
  kind: BulkValidatorKind
  fieldLabel: string
}>()

const mode = defineModel<'single' | 'bulk'>('mode', { default: 'single' })
const bulkText = ref('')
const fileError = ref('')
const fileName = ref('')

const result = computed(() => (bulkText.value.trim() ? validateBulk(props.kind, bulkText.value) : null))

const columns: DataTableColumn[] = [
  { key: 'line', label: '#', kind: 'numeric' },
  { key: 'value', label: 'Wartość', kind: 'id' },
  { key: 'result', label: 'Wynik' },
  { key: 'reason', label: 'Powód' },
]

const tableRows = computed(() =>
  (result.value?.rows ?? []).map((row) => ({
    line: row.line,
    value: row.value,
    result: row.valid ? 'poprawne' : 'niepoprawne',
    reason: row.reason,
  })),
)

const modeOptions = [
  { value: 'single', label: 'Pojedynczy' },
  { value: 'bulk', label: 'Lista / plik' },
] as const

function onFile(event: Event) {
  fileError.value = ''
  const input = event.target
  if (!(input instanceof HTMLInputElement) || !input.files?.[0]) return
  readFile(input.files[0])
}

function onDrop(event: DragEvent) {
  event.preventDefault()
  fileError.value = ''
  const file = event.dataTransfer?.files[0]
  if (!file) return
  readFile(file)
}

function readFile(file: File) {
  const name = file.name.toLowerCase()
  if (!name.endsWith('.txt') && !name.endsWith('.csv')) {
    fileError.value = 'Wybierz plik .txt albo .csv.'
    return
  }
  const reader = new FileReader()
  reader.onload = () => {
    bulkText.value = typeof reader.result === 'string' ? reader.result : ''
    fileName.value = file.name
    mode.value = 'bulk'
  }
  reader.onerror = () => {
    fileError.value = 'Nie udało się odczytać pliku.'
  }
  reader.readAsText(file)
}

function download(format: 'csv' | 'json') {
  if (!result.value) return
  const exported = exportRecords(bulkResultsToRecords(result.value), {
    format,
    filenameStem: `walidacja-${props.kind}`,
  })
  downloadText(exported.filename, exported.content, exported.mimeType)
}

defineExpose({ mode })
</script>

<template>
  <section class="stack bulk-validate">
    <UiSegmented
      :model-value="mode"
      :options="modeOptions"
      label="Tryb sprawdzania"
      @update:model-value="mode = $event === 'bulk' ? 'bulk' : 'single'"
    />

    <div v-if="mode === 'single'">
      <slot />
    </div>

    <div
      v-else
      class="stack"
    >
      <UiField
        v-slot="{ id }"
        :label="`Lista ${fieldLabel}`"
      >
        <textarea
          :id="id"
          v-model="bulkText"
          class="ui-textarea mono"
          rows="8"
          :aria-label="`Lista ${fieldLabel}`"
          placeholder="Jeden numer w wierszu albo CSV"
        />
      </UiField>
      <label
        class="drop-zone"
        @dragover.prevent
        @drop="onDrop"
      >
        Upuść plik .txt albo .csv albo wybierz z dysku
        <span class="file-picker">
          Wybierz plik
          <input
            class="file-picker-input"
            type="file"
            accept=".txt,.csv,text/plain,text/csv"
            aria-label="Plik z listą numerów"
            @change="onFile"
          >
        </span>
        <span class="hint">{{ fileName || 'Nie wybrano pliku' }}</span>
      </label>
      <ToolBanner
        v-if="fileError"
        tone="error"
      >
        {{ fileError }}
      </ToolBanner>
      <p
        v-if="result"
        class="muted"
      >
        Poprawne: {{ result.validCount }} · Niepoprawne: {{ result.invalidCount }}
      </p>
      <ActionBar v-if="result">
        <UiButton @click="download('csv')">
          Eksport CSV wyników
        </UiButton>
        <UiButton @click="download('json')">
          Eksport JSON wyników
        </UiButton>
      </ActionBar>
      <DataTable
        v-if="result"
        :columns="columns"
        :rows="tableRows"
        caption="Wyniki walidacji listy"
        :page-size="50"
      />
    </div>
  </section>
</template>
