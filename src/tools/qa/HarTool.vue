<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { computed, ref } from 'vue'
import ActionBar from '../../components/ui/ActionBar.vue'
import DataTable, { type DataTableColumn } from '../../components/ui/DataTable.vue'
import ToolBanner from '../../components/ui/ToolBanner.vue'
import UiButton from '../../components/ui/UiButton.vue'
import {
  filterHarRows,
  formatBytes,
  formatMs,
  parseHar,
  sanitizeHar,
  serializeHar,
  type HarAnalysis,
} from '../../lib/qa/har'
import { downloadText } from '../../lib/qa/download'

const source = ref('')
const fileName = ref('')
const dragActive = ref(false)
const query = ref('')
const status = ref('')
const type = ref('')
const error = ref('')

const analysis = computed(() => (source.value ? parseHar(source.value) : null))

const parsed = computed<HarAnalysis | null>(() => (analysis.value?.ok ? analysis.value : null))

const types = computed(() => {
  if (!parsed.value) return []
  return [...new Set(parsed.value.rows.map((row) => row.resourceType))].sort((left, right) => left.localeCompare(right))
})

const visibleRows = computed(() => {
  if (!parsed.value) return []
  return filterHarRows(parsed.value.rows, query.value, status.value, type.value)
})

const columns: DataTableColumn[] = [
  { key: 'method', label: 'Metoda', kind: 'id' },
  { key: 'url', label: 'URL' },
  { key: 'status', label: 'Status' },
  { key: 'type', label: 'Typ' },
  { key: 'size', label: 'Rozmiar', kind: 'numeric' },
  { key: 'time', label: 'Czas', kind: 'numeric' },
]

const tableRows = computed(() =>
  visibleRows.value.map((row) => ({
    method: row.method,
    url: row.url,
    status: `${row.status} ${row.statusText}`.trim(),
    type: row.resourceType,
    size: formatBytes(row.size),
    time: formatMs(row.time),
  })),
)

async function readFile(file: File) {
  error.value = ''
  fileName.value = file.name
  source.value = await file.text()
  const result = parseHar(source.value)
  if (!result.ok) error.value = result.error
}

function onFile(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (file) void readFile(file)
}

function onDrop(event: DragEvent) {
  dragActive.value = false
  const file = event.dataTransfer?.files[0]
  if (file) void readFile(file)
}

function downloadSanitized() {
  if (!parsed.value) return
  const cleaned = sanitizeHar(parsed.value.document)
  const stem = fileName.value.replace(/\.har$/i, '') || 'zapis'
  downloadText(`${stem}-oczyszczony.har`, serializeHar(cleaned), 'application/json;charset=utf-8')
}
</script>

<template>
  <ToolLayout>
    <ToolPanel
      title="Dane wejściowe"
      icon="sliders-horizontal"
    >
      <p class="muted">
        Plik HAR zostaje w przeglądarce. Nic nie jest wysyłane na serwer.
      </p>
      <div
        class="qa-drop"
        :class="{ 'is-active': dragActive }"
        @dragenter.prevent="dragActive = true"
        @dragover.prevent="dragActive = true"
        @dragleave.prevent="dragActive = false"
        @drop.prevent="onDrop"
      >
        <strong>Upuść plik .har</strong>
        <label class="file-picker">
          Wybierz plik HAR
          <input
            class="file-picker-input"
            type="file"
            accept=".har,application/json"
            @change="onFile"
          >
        </label>
        <span
          v-if="fileName"
          class="muted"
        >Wczytano: {{ fileName }}</span>
      </div>
      <ToolBanner
        v-if="error || (analysis && !analysis.ok)"
        tone="error"
      >
        {{ error || (analysis && !analysis.ok ? analysis.error : '') }}
      </ToolBanner>
    </ToolPanel>
    <ToolPanel
      title="Wynik"
      icon="table-2"
    >
      <template v-if="parsed">
        <ToolBanner
          v-if="parsed.findings.length > 0"
          tone="error"
        >
          Znaleziono {{ parsed.findings.length }} wrażliwych pól (Authorization, Cookie, Set-Cookie albo token Bearer).
          Przed udostępnieniem pliku usuń je lokalnie.
        </ToolBanner>
        <ActionBar>
          <UiButton
            variant="primary"
            @click="downloadSanitized"
          >
            Usuń wrażliwe nagłówki i pobierz oczyszczony HAR
          </UiButton>
        </ActionBar>
        <div class="qa-kpis">
          <div class="qa-kpi">
            <strong>{{ parsed.kpis.totalRequests }}</strong>
            <span>żądań</span>
          </div>
          <div class="qa-kpi">
            <strong>{{ formatBytes(parsed.kpis.totalSize) }}</strong>
            <span>łączny rozmiar</span>
          </div>
          <div class="qa-kpi">
            <strong>{{ parsed.kpis.errorCount }}</strong>
            <span>błędy 4xx/5xx</span>
          </div>
          <div class="qa-kpi">
            <strong>{{ parsed.kpis.slowest[0] ? formatMs(parsed.kpis.slowest[0].time) : '—' }}</strong>
            <span>najwolniejsze żądanie</span>
          </div>
        </div>
        <div class="grid-2">
          <div>
            <h2 class="h3">
              Statusy
            </h2>
            <ul>
              <li
                v-for="(count, bucket) in parsed.kpis.statusBreakdown"
                :key="bucket"
              >
                {{ bucket }}: {{ count }}
              </li>
            </ul>
          </div>
          <div>
            <h2 class="h3">
              Typy
            </h2>
            <ul>
              <li
                v-for="(count, bucket) in parsed.kpis.typeBreakdown"
                :key="bucket"
              >
                {{ bucket }}: {{ count }}
              </li>
            </ul>
          </div>
        </div>
        <div>
          <h2 class="h3">
            Najwolniejsze żądania
          </h2>
          <ol>
            <li
              v-for="row in parsed.kpis.slowest"
              :key="`slow-${row.index}`"
            >
              {{ formatMs(row.time) }} · {{ row.method }} {{ row.url }}
            </li>
          </ol>
        </div>
        <div class="row">
          <label>
            Filtr
            <input
              v-model="query"
              class="ui-input"
              type="search"
              placeholder="URL, metoda, status"
            >
          </label>
          <label>
            Status
            <select
              v-model="status"
              class="ui-select"
            >
              <option value="">
                Wszystkie
              </option>
              <option value="2xx">
                2xx
              </option>
              <option value="3xx">
                3xx
              </option>
              <option value="4xx">
                4xx
              </option>
              <option value="5xx">
                5xx
              </option>
            </select>
          </label>
          <label>
            Typ
            <select
              v-model="type"
              class="ui-select"
            >
              <option value="">
                Wszystkie
              </option>
              <option
                v-for="item in types"
                :key="item"
                :value="item"
              >
                {{ item }}
              </option>
            </select>
          </label>
        </div>
        <DataTable
          :columns="columns"
          :rows="tableRows"
          caption="Żądania z pliku HAR"
          :page-size="50"
        />
      </template>
    </ToolPanel>
  </ToolLayout>
</template>

<style scoped src="./qa.css"></style>
