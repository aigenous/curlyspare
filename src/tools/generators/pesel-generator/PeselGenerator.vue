<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref } from 'vue'
import LiniaIcon from '../../../components/LiniaIcon.vue'
import ActionBar from '../../../components/ui/ActionBar.vue'
import DataTable, { type DataTableColumn } from '../../../components/ui/DataTable.vue'
import ToolBanner from '../../../components/ui/ToolBanner.vue'
import UiBadge from '../../../components/ui/UiBadge.vue'
import UiButton from '../../../components/ui/UiButton.vue'
import UiField from '../../../components/ui/UiField.vue'
import UiSegmented from '../../../components/ui/UiSegmented.vue'
import {
  formatPolishDate,
  generateInvalidPesels,
  generatePesels,
  identifierRecords,
  INVALID_FIXTURE_LABEL,
  parseIsoDate,
  validatePesel,
  type CalendarDate,
  type InvalidFixtureKind,
  type PeselSex,
} from '../../../lib/generators'
import BulkCount from '../BulkCount.vue'
import BulkExportBar from '../BulkExportBar.vue'
import { BULK_COUNT_RANGE_ERROR, peselSexLabel, readBulkCount } from '../messages'

interface GeneratedRow {
  pesel: string
  birthDate: string
  sex: string
}

const dateMode = ref<'range' | 'exact'>('range')
const fromDate = ref('01.01.1975')
const toDate = ref('31.12.2005')
const exactDate = ref('01.01.1975')
const sex = ref<'losowo' | PeselSex>('losowo')
const count = ref(8)
const invalidMode = ref(false)
const invalidKind = ref<InvalidFixtureKind>('checksum')
const rows = ref<GeneratedRow[]>([])
const error = ref('')

const dateModeOptions = [
  { value: 'range', label: 'Zakres dat' },
  { value: 'exact', label: 'Konkretna data' },
] as const

const sexOptions = [
  { value: 'kobieta', label: 'Kobieta' },
  { value: 'mezczyzna', label: 'Mężczyzna' },
  { value: 'losowo', label: 'Losowo' },
] as const

const columns: DataTableColumn[] = [
  { key: 'index', label: '#', kind: 'numeric' },
  { key: 'pesel', label: 'PESEL', kind: 'id' },
  { key: 'birthDate', label: 'Data urodzenia' },
  { key: 'sex', label: 'Płeć' },
  { key: 'mark', label: 'Oznaczenie' },
  { key: 'copy', label: 'Akcje', kind: 'action' },
]

const tableRows = computed(() =>
  rows.value.map((row, index) => ({
    index: index + 1,
    pesel: row.pesel,
    birthDate: row.birthDate,
    sex: row.sex,
    mark: 'TEST',
    copy: row.pesel,
  })),
)

const exportRecordsList = computed(() =>
  identifierRecords(
    'pesel',
    rows.value.map((row) => row.pesel),
    invalidMode.value ? { niepoprawny: true, rodzaj_bledu: invalidKind.value } : {},
  ).map((record, index) => ({
    ...record,
    data_urodzenia: rows.value[index]?.birthDate ?? '',
    plec: rows.value[index]?.sex ?? '',
  })),
)
const resultLabel = computed(() =>
  invalidMode.value
    ? `${rows.value.length} numerów · QA niepoprawne`
    : `${rows.value.length} numerów · test`,
)

function parsePlDate(value: string): CalendarDate | null {
  const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(value.trim())
  if (!match) return parseIsoDate(value)
  return parseIsoDate(`${match[3]}-${match[2]}-${match[1]}`)
}

function generate() {
  error.value = ''
  const parsedCount = readBulkCount(count.value)
  if (parsedCount === null) {
    error.value = BULK_COUNT_RANGE_ERROR
    return
  }

  try {
    if (invalidMode.value) {
      const values = generateInvalidPesels(parsedCount, invalidKind.value)
      rows.value = values.map((pesel) => ({ pesel, birthDate: '—', sex: '—' }))
      return
    }
    let values: string[]
    if (dateMode.value === 'exact') {
      const date = parsePlDate(exactDate.value)
      if (!date) {
        error.value = 'Data musi być prawdziwym dniem w formacie DD.MM.RRRR.'
        return
      }
      values = generatePesels(parsedCount, {
        birthDate: date,
        sex: sex.value === 'losowo' ? undefined : sex.value,
      })
    } else {
      const from = parsePlDate(fromDate.value)
      const to = parsePlDate(toDate.value)
      if (!from || !to) {
        error.value = 'Zakres dat musi być w formacie DD.MM.RRRR.'
        return
      }
      values = generatePesels(parsedCount, {
        from,
        to,
        sex: sex.value === 'losowo' ? undefined : sex.value,
      })
    }
    rows.value = values.map((pesel) => {
      const result = validatePesel(pesel)
      return {
        pesel,
        birthDate: result.valid ? formatPolishDate(result.birthDate) : '',
        sex: result.valid ? peselSexLabel(result.sex) : '',
      }
    })
  } catch {
    error.value = 'Nie udało się wygenerować numerów dla tych danych.'
  }
}

function copyAll() {
  void navigator.clipboard.writeText(rows.value.map((row) => row.pesel).join('\n'))
}

function copyOne(pesel: string) {
  void navigator.clipboard.writeText(pesel)
}

function onShortcut(event: KeyboardEvent) {
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
    event.preventDefault()
    generate()
  }
}

onMounted(() => {
  window.addEventListener('keydown', onShortcut)
  generate()
})
onBeforeUnmount(() => window.removeEventListener('keydown', onShortcut))
</script>

<template>
  <div>
    <div class="pesel-layout">
      <section class="linia-card pesel-options stack">
        <h2>Opcje</h2>
        <p class="field-label">
          Data urodzenia
        </p>
        <UiSegmented
          :model-value="dateMode"
          :options="dateModeOptions"
          label="Tryb daty urodzenia"
          @update:model-value="dateMode = $event === 'exact' ? 'exact' : 'range'"
        />
        <div
          v-if="dateMode === 'range'"
          class="date-grid"
        >
          <label>
            Od
            <span class="date-field">
              <LiniaIcon name="calendar" />
              <input
                v-model="fromDate"
                class="ui-input"
                aria-label="Od"
              >
            </span>
          </label>
          <label>
            Do
            <span class="date-field">
              <LiniaIcon name="calendar" />
              <input
                v-model="toDate"
                class="ui-input"
                aria-label="Do"
              >
            </span>
          </label>
        </div>
        <label v-else>
          Data
          <span class="date-field">
            <LiniaIcon name="calendar" />
            <input
              v-model="exactDate"
              class="ui-input"
              aria-label="Data urodzenia"
            >
          </span>
        </label>
        <p class="field-label">
          Płeć
        </p>
        <UiSegmented
          :model-value="sex"
          :options="sexOptions"
          label="Płeć"
          @update:model-value="sex = $event === 'kobieta' || $event === 'mezczyzna' ? $event : 'losowo'"
        />
        <BulkCount v-model="count" />
        <label class="ui-check">
          <input
            v-model="invalidMode"
            type="checkbox"
          >
          Tryb niepoprawnych danych testowych (QA)
        </label>
        <UiField
          v-if="invalidMode"
          v-slot="{ id }"
          label="Rodzaj błędu"
        >
          <select
            :id="id"
            v-model="invalidKind"
            class="ui-select"
          >
            <option value="checksum">
              Zła suma kontrolna
            </option>
            <option value="length">
              Zła długość
            </option>
            <option value="date">
              Nieistniejąca data
            </option>
          </select>
        </UiField>
        <ToolBanner
          v-if="invalidMode"
          tone="warn"
        >
          {{ INVALID_FIXTURE_LABEL }}
        </ToolBanner>
        <UiButton
          class="generate-btn"
          variant="primary"
          block
          @click="generate"
        >
          <LiniaIcon name="refresh" />
          Generuj
        </UiButton>
        <p class="hint hint--icon">
          Skrót: Ctrl + Enter
        </p>
        <ToolBanner
          v-if="error"
          tone="error"
        >
          {{ error }}
        </ToolBanner>
      </section>

      <section class="linia-card pesel-results">
        <div class="results-head">
          <h2>Wyniki</h2>
          <UiBadge tone="info">
            {{ resultLabel }}
          </UiBadge>
          <ActionBar
            class="results-actions"
            align="end"
          >
            <UiButton
              variant="primary"
              @click="copyAll"
            >
              <LiniaIcon name="copy" />
              Kopiuj wszystkie
            </UiButton>
          </ActionBar>
        </div>
        <DataTable
          :columns="columns"
          :rows="tableRows"
          caption="Wygenerowane numery PESEL"
          :page-size="50"
        >
          <template #cell-mark>
            <UiBadge>TEST</UiBadge>
          </template>
          <template #cell-copy="{ row }">
            <UiButton
              size="sm"
              icon-only
              :aria-label="`Kopiuj ${String(row.pesel)}`"
              @click="copyOne(String(row.pesel))"
            >
              <LiniaIcon name="copyRow" />
            </UiButton>
          </template>
        </DataTable>
        <BulkExportBar
          :records="exportRecordsList"
          filename-stem="pesel"
        />
        <p class="hint hint--icon">
          <LiniaIcon name="info" />
          Eksport CSV/JSON/NDJSON/SQL dodaje pole dane_testowe: true do każdego rekordu.
        </p>
      </section>
    </div>
  </div>
</template>
