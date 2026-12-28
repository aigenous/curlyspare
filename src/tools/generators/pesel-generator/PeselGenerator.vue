<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref } from 'vue'
import ToolBanner from '../../../components/ui/ToolBanner.vue'
import {
  formatPolishDate,
  generateInvalidPesels,
  generatePesels,
  exportRecords,
  identifierRecords,
  INVALID_FIXTURE_LABEL,
  parseIsoDate,
  validatePesel,
  type CalendarDate,
  type InvalidFixtureKind,
  type PeselSex,
} from '../../../lib/generators'
import V2Icon from '../../../components/V2Icon.vue'
import BulkCount from '../BulkCount.vue'
import { downloadText } from '../download'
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
const format = ref<'0' | '1' | '2' | '3'>('0')
const showDetails = ref(true)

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

const previewJson = computed(() =>
  exportRecords(exportRecordsList.value, { format: 'json', filenameStem: 'pesel' }).content,
)
const previewCsv = computed(() =>
  exportRecords(exportRecordsList.value, { format: 'csv', filenameStem: 'pesel' }).content,
)
const previewTxt = computed(() => rows.value.map((row) => row.pesel).join('\n'))

function downloadCurrent() {
  if (rows.value.length === 0) return
  if (format.value === '3') {
    downloadText('pesel.txt', previewTxt.value, 'text/plain;charset=utf-8')
    return
  }
  const exported = exportRecords(exportRecordsList.value, {
    format: format.value === '1' ? 'json' : 'csv',
    filenameStem: 'pesel',
  })
  downloadText(exported.filename, exported.content, exported.mimeType)
}

function downloadExtra(kind: 'ndjson' | 'sql') {
  if (rows.value.length === 0) return
  const exported = exportRecords(exportRecordsList.value, {
    format: kind,
    filenameStem: 'pesel',
  })
  downloadText(exported.filename, exported.content, exported.mimeType)
}

function resetOptions() {
  dateMode.value = 'range'
  fromDate.value = '01.01.1975'
  toDate.value = '31.12.2005'
  exactDate.value = '01.01.1975'
  sex.value = 'losowo'
  count.value = 8
  invalidMode.value = false
  invalidKind.value = 'checksum'
  format.value = '0'
  showDetails.value = true
  generate()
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
  <div class="tool-layout">
    <section class="panel settings pesel-options">
      <div class="panel-top">
        <h2>
          <V2Icon name="sliders-horizontal" />
          Parametry
        </h2>
        <button
          class="reset"
          type="button"
          title="Przywróć ustawienia początkowe"
          @click="resetOptions"
        >
          <V2Icon name="rotate-ccw" />
          Resetuj
        </button>
      </div>
      <div class="panel-body stack">
        <BulkCount v-model="count" />
        <fieldset class="field">
          <legend>Płeć</legend>
          <div class="segmented">
            <label>
              <input
                v-model="sex"
                class="sr-only"
                type="radio"
                value="losowo"
              >
              Dowolna
            </label>
            <label>
              <input
                v-model="sex"
                class="sr-only"
                type="radio"
                value="kobieta"
              >
              Kobieta
            </label>
            <label>
              <input
                v-model="sex"
                class="sr-only"
                type="radio"
                value="mezczyzna"
              >
              Mężczyzna
            </label>
          </div>
        </fieldset>
        <div class="birth">
          <label class="field">
            <span>Data urodzenia</span>
            <span class="select-wrap">
              <select
                aria-label="Data urodzenia"
                :value="dateMode === 'exact' ? '1' : '0'"
                @change="dateMode = ($event.target as HTMLSelectElement).value === '1' ? 'exact' : 'range'"
              >
                <option value="0">Zakres dat</option>
                <option value="1">Konkretna data</option>
              </select>
              <V2Icon name="chevron-down" />
            </span>
          </label>
          <div
            v-if="dateMode === 'range'"
            class="field-pair date-range"
          >
            <label class="field">
              <span>Od</span>
              <span class="control">
                <input
                  v-model="fromDate"
                  aria-label="Od"
                >
              </span>
            </label>
            <label class="field">
              <span>Do</span>
              <span class="control">
                <input
                  v-model="toDate"
                  aria-label="Do"
                >
              </span>
            </label>
          </div>
          <label
            v-else
            class="field date-exact"
          >
            <span>Data</span>
            <span class="control">
              <input
                v-model="exactDate"
                aria-label="Data urodzenia"
              >
            </span>
          </label>
        </div>
        <div class="extra-options stack">
          <label class="toggle">
            <span>Tylko unikalne numery</span>
            <input
              type="checkbox"
              role="switch"
              checked
              disabled
            >
          </label>
          <label class="toggle details-switch">
            <span>Pokaż datę i płeć w tabeli</span>
            <input
              v-model="showDetails"
              type="checkbox"
              role="switch"
            >
          </label>
          <label class="toggle">
            <span>Tryb niepoprawnych danych testowych (QA)</span>
            <input
              v-model="invalidMode"
              type="checkbox"
              role="switch"
            >
          </label>
        </div>
        <label
          v-if="invalidMode"
          class="field"
        >
          <span>Rodzaj błędu</span>
          <span class="select-wrap">
            <select
              v-model="invalidKind"
              aria-label="Rodzaj błędu"
            >
              <option value="checksum">Zła suma kontrolna</option>
              <option value="length">Zła długość</option>
              <option value="date">Nieistniejąca data</option>
            </select>
            <V2Icon name="chevron-down" />
          </span>
        </label>
        <ToolBanner
          v-if="invalidMode"
          tone="warn"
        >
          {{ INVALID_FIXTURE_LABEL }}
        </ToolBanner>
        <button
          class="btn btn-primary full generate-btn"
          type="button"
          @click="generate"
        >
          <V2Icon name="refresh-cw" />
          Generuj
        </button>
        <p class="hint">
          Skrót: Ctrl + Enter
        </p>
        <ToolBanner
          v-if="error"
          tone="error"
        >
          {{ error }}
        </ToolBanner>
      </div>
    </section>

    <section class="panel results pesel-results">
      <div class="panel-top">
        <h2>
          <V2Icon name="table-2" />
          Wyniki
          <span class="total">{{ rows.length }}</span>
        </h2>
        <div class="downloads">
          <button
            class="btn save save-csv"
            type="button"
            @click="format = '0'; downloadCurrent()"
          >
            <V2Icon name="download" />
            Pobierz CSV
          </button>
          <button
            class="btn save save-json"
            type="button"
            @click="format = '1'; downloadCurrent()"
          >
            <V2Icon name="download" />
            Pobierz JSON
          </button>
          <button
            class="btn save save-txt"
            type="button"
            @click="format = '3'; downloadCurrent()"
          >
            <V2Icon name="download" />
            Pobierz TXT
          </button>
        </div>
      </div>
      <div class="output-format">
        <fieldset class="segmented">
          <legend class="sr-only">
            Format wyników
          </legend>
          <label>
            <input
              v-model="format"
              class="sr-only"
              type="radio"
              name="format"
              value="0"
            >
            Tabela
          </label>
          <label>
            <input
              v-model="format"
              class="sr-only"
              type="radio"
              name="format"
              value="1"
            >
            JSON
          </label>
          <label>
            <input
              v-model="format"
              class="sr-only"
              type="radio"
              name="format"
              value="2"
            >
            CSV
          </label>
          <label>
            <input
              v-model="format"
              class="sr-only"
              type="radio"
              name="format"
              value="3"
            >
            TXT
          </label>
        </fieldset>
      </div>
      <div class="data">
        <table class="data-table output-table">
          <caption class="sr-only">
            Wygenerowane numery PESEL
          </caption>
          <thead>
            <tr>
              <th scope="col">
                Lp.
              </th>
              <th scope="col">
                Numer PESEL
              </th>
              <th
                v-if="showDetails"
                scope="col"
                class="dob"
              >
                Data urodzenia
              </th>
              <th
                v-if="showDetails"
                scope="col"
                class="sex"
              >
                Płeć
              </th>
              <th scope="col">
                Oznaczenie
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(row, index) in rows"
              :key="row.pesel + String(index)"
            >
              <td>{{ index + 1 }}</td>
              <td class="is-id pesel-selection">
                <button
                  class="copy-pesel"
                  type="button"
                  :aria-label="`Kopiuj ${row.pesel}`"
                  @click="copyOne(row.pesel)"
                >
                  {{ row.pesel }}
                </button>
              </td>
              <td
                v-if="showDetails"
                class="dob"
              >
                {{ row.birthDate }}
              </td>
              <td
                v-if="showDetails"
                class="sex"
              >
                {{ row.sex }}
              </td>
              <td>
                <span class="badge-test">TEST</span>
              </td>
            </tr>
          </tbody>
        </table>
        <pre
          v-if="format === '1'"
          class="file-preview show-1"
          tabindex="0"
          aria-label="Podgląd JSON"
        ><code>{{ previewJson }}</code></pre>
        <pre
          v-if="format === '2'"
          class="file-preview show-2"
          tabindex="0"
          aria-label="Podgląd CSV"
        ><code>{{ previewCsv }}</code></pre>
        <pre
          v-if="format === '3'"
          class="file-preview show-3"
          tabindex="0"
          aria-label="Podgląd TXT"
        ><code>{{ previewTxt }}</code></pre>
      </div>
      <div class="action-bar">
        <button
          class="btn"
          type="button"
          @click="copyAll"
        >
          Kopiuj wszystkie
        </button>
        <button
          class="btn"
          type="button"
          @click="downloadExtra('ndjson')"
        >
          Pobierz NDJSON
        </button>
        <button
          class="btn"
          type="button"
          @click="downloadExtra('sql')"
        >
          Pobierz SQL
        </button>
      </div>
      <p class="note">
        <V2Icon name="info" />
        Numery są przeznaczone do testów. Mogą pokrywać się z rzeczywistymi numerami PESEL. Eksport CSV/JSON/NDJSON/SQL dodaje pole dane_testowe: true do każdego rekordu.
      </p>
    </section>
  </div>
</template>
