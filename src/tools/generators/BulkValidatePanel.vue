<script setup lang="ts">
import { computed, ref } from 'vue'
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
    <div
      class="segmented"
      role="group"
      aria-label="Tryb sprawdzania"
    >
      <button
        type="button"
        :aria-pressed="mode === 'single'"
        @click="mode = 'single'"
      >
        Pojedynczy
      </button>
      <button
        type="button"
        :aria-pressed="mode === 'bulk'"
        @click="mode = 'bulk'"
      >
        Lista / plik
      </button>
    </div>

    <div v-if="mode === 'single'">
      <slot />
    </div>

    <div
      v-else
      class="stack"
    >
      <label>
        Lista {{ fieldLabel }}
        <textarea
          v-model="bulkText"
          class="input mono"
          rows="8"
          :aria-label="`Lista ${fieldLabel}`"
          placeholder="Jeden numer w wierszu albo CSV"
        />
      </label>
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
      <p
        v-if="fileError"
        class="message-error"
        role="alert"
      >
        {{ fileError }}
      </p>
      <p
        v-if="result"
        class="muted"
      >
        Poprawne: {{ result.validCount }} · Niepoprawne: {{ result.invalidCount }}
      </p>
      <div
        v-if="result"
        class="row"
      >
        <button
          class="button button-ghost"
          type="button"
          @click="download('csv')"
        >
          Eksport CSV wyników
        </button>
        <button
          class="button button-ghost"
          type="button"
          @click="download('json')"
        >
          Eksport JSON wyników
        </button>
      </div>
      <div
        v-if="result"
        class="table-scroll"
      >
        <table class="pesel-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Wartość</th>
              <th>Wynik</th>
              <th>Powód</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in result.rows.slice(0, 200)"
              :key="`${row.line}-${row.value}`"
            >
              <td>{{ row.line }}</td>
              <td class="mono">
                {{ row.value }}
              </td>
              <td>{{ row.valid ? 'poprawne' : 'niepoprawne' }}</td>
              <td>{{ row.reason }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>
