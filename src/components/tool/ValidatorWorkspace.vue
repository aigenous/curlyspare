<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  bulkResultsToRecords,
  exportRecords,
  validateBulk,
  type BulkValidatorKind,
} from '../../lib/generators'
import { downloadText } from '../../tools/generators/download'
import ActionRow from './ActionRow.vue'
import ModeSwitch, { type ToolMode } from './ModeSwitch.vue'
import ResultStatus from './ResultStatus.vue'
import ToolLayout from './ToolLayout.vue'
import ToolPanel from './ToolPanel.vue'

const props = withDefaults(
  defineProps<{
    kind?: BulkValidatorKind
    fieldLabel: string
    inputTitle?: string
    resultTitle?: string
    bulk?: boolean
  }>(),
  {
    kind: undefined,
    inputTitle: 'Dane wejściowe',
    resultTitle: 'Wynik weryfikacji',
    bulk: false,
  },
)

const emit = defineEmits<{
  reset: []
}>()

const mode = ref<ToolMode>('single')
const bulkText = ref('')
const fileError = ref('')
const fileName = ref('')

const result = computed(() =>
  props.kind && bulkText.value.trim() ? validateBulk(props.kind, bulkText.value) : null,
)

function resetAll() {
  mode.value = 'single'
  bulkText.value = ''
  fileError.value = ''
  fileName.value = ''
  emit('reset')
}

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
  if (!result.value || !props.kind) return
  const exported = exportRecords(bulkResultsToRecords(result.value), {
    format,
    filenameStem: `walidacja-${props.kind}`,
  })
  downloadText(exported.filename, exported.content, exported.mimeType)
}
</script>

<template>
  <ToolLayout>
    <div class="column">
      <ToolPanel
        :title="inputTitle"
        icon="text-cursor-input"
        resettable
        @reset="resetAll"
      >
        <ModeSwitch
          v-if="bulk && kind"
          v-model="mode"
        />
        <template v-if="mode === 'single'">
          <slot name="input" />
        </template>
        <template v-else>
          <label class="field">
            <span>Lista {{ fieldLabel }}</span>
            <textarea
              v-model="bulkText"
              :aria-label="`Lista ${fieldLabel}`"
              placeholder="Jeden numer w wierszu albo CSV"
              rows="8"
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
            class="hint"
            role="alert"
          >
            {{ fileError }}
          </p>
        </template>
        <slot name="input-footer" />
      </ToolPanel>
      <slot name="note" />
    </div>
    <ToolPanel
      :title="resultTitle"
      icon="list-checks"
      :count="mode === 'bulk' && result ? result.rows.length : undefined"
    >
      <template v-if="mode === 'single'">
        <slot name="result" />
      </template>
      <template v-else>
        <ResultStatus
          v-if="!result"
          tone="empty"
          title="Wklej listę albo wczytaj plik, żeby zobaczyć wynik."
        />
        <template v-else>
          <p class="hint">
            Poprawne: {{ result.validCount }} · Niepoprawne: {{ result.invalidCount }}
          </p>
          <ActionRow>
            <button
              class="btn"
              type="button"
              @click="download('csv')"
            >
              Eksport CSV wyników
            </button>
            <button
              class="btn"
              type="button"
              @click="download('json')"
            >
              Eksport JSON wyników
            </button>
          </ActionRow>
          <div class="output-table-wrap">
            <table class="output-table">
              <caption class="sr-only">
                Wyniki walidacji listy
              </caption>
              <thead>
                <tr>
                  <th scope="col">
                    #
                  </th>
                  <th scope="col">
                    Wartość
                  </th>
                  <th scope="col">
                    Wynik
                  </th>
                  <th scope="col">
                    Powód
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="row in result.rows"
                  :key="`${row.line}-${row.value}`"
                >
                  <td>{{ row.line }}</td>
                  <td class="pesel-selection">
                    {{ row.value }}
                  </td>
                  <td>{{ row.valid ? 'poprawne' : 'niepoprawne' }}</td>
                  <td>{{ row.reason }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </template>
      </template>
    </ToolPanel>
  </ToolLayout>
</template>
