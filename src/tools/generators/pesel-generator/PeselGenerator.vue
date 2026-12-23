<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref } from 'vue'
import { RouterLink } from 'vue-router'
import LiniaIcon from '../../../components/LiniaIcon.vue'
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
import { BULK_COUNT_RANGE_ERROR, BULK_PREVIEW_LIMIT, peselSexLabel, readBulkCount } from '../messages'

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

const previewRows = computed(() => rows.value.slice(0, BULK_PREVIEW_LIMIT))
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
      <section class="linia-card pesel-options">
        <h2>Opcje</h2>
        <p class="field-label">
          Data urodzenia
        </p>
        <div class="segmented">
          <button
            type="button"
            :aria-pressed="dateMode === 'range'"
            @click="dateMode = 'range'"
          >
            Zakres dat
          </button>
          <button
            type="button"
            :aria-pressed="dateMode === 'exact'"
            @click="dateMode = 'exact'"
          >
            Konkretna data
          </button>
        </div>
        <div
          v-if="dateMode === 'range'"
          class="date-grid"
          style="margin-top: 12px"
        >
          <label>
            Od
            <span class="date-field">
              <LiniaIcon name="calendar" />
              <input
                v-model="fromDate"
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
                aria-label="Do"
              >
            </span>
          </label>
        </div>
        <label
          v-else
          style="display: block; margin-top: 12px"
        >
          Data
          <span class="date-field">
            <LiniaIcon name="calendar" />
            <input
              v-model="exactDate"
              aria-label="Data urodzenia"
            >
          </span>
        </label>
        <p
          class="field-label"
          style="margin-top: 14px"
        >
          Płeć
        </p>
        <div class="segmented">
          <button
            type="button"
            :aria-pressed="sex === 'kobieta'"
            @click="sex = 'kobieta'"
          >
            Kobieta
          </button>
          <button
            type="button"
            :aria-pressed="sex === 'mezczyzna'"
            @click="sex = 'mezczyzna'"
          >
            Mężczyzna
          </button>
          <button
            type="button"
            :aria-pressed="sex === 'losowo'"
            @click="sex = 'losowo'"
          >
            Losowo
          </button>
        </div>
        <div style="margin-top: 14px">
          <BulkCount v-model="count" />
        </div>
        <label style="display: block; margin-top: 14px">
          <input
            v-model="invalidMode"
            type="checkbox"
          >
          Tryb niepoprawnych danych testowych (QA)
        </label>
        <label
          v-if="invalidMode"
          style="display: block; margin-top: 8px"
        >
          Rodzaj błędu
          <select
            v-model="invalidKind"
            class="input"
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
        </label>
        <p
          v-if="invalidMode"
          class="invalid-banner"
        >
          {{ INVALID_FIXTURE_LABEL }}
        </p>
        <button
          class="btn-linia-primary generate-btn"
          type="button"
          @click="generate"
        >
          <LiniaIcon name="refresh" />
          Generuj
        </button>
        <p class="hint">
          Skrót: Ctrl + Enter
        </p>
        <p
          v-if="error"
          class="message-error"
          role="alert"
        >
          {{ error }}
        </p>
      </section>

      <section class="linia-card pesel-results">
        <div class="results-head">
          <h2>Wyniki</h2>
          <span class="badge-test">{{ resultLabel }}</span>
          <div class="results-actions">
            <button
              class="btn-linia-primary"
              type="button"
              @click="copyAll"
            >
              <LiniaIcon name="copy" />
              Kopiuj wszystkie
            </button>
          </div>
        </div>
        <div class="table-scroll">
          <table class="pesel-table">
            <thead>
              <tr>
                <th class="col-index">
                  #
                </th>
                <th>
                  PESEL
                </th>
                <th>
                  <span class="wide-only">Data urodzenia</span>
                  <span class="narrow-only">Data</span>
                </th>
                <th>
                  Płeć
                </th>
                <th>
                  <span class="wide-only">Oznaczenie</span>
                  <span class="narrow-only">Test</span>
                </th>
                <th />
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(row, index) in previewRows"
                :key="`${row.pesel}-${index}`"
              >
                <td class="col-index">
                  {{ index + 1 }}
                </td>
                <td class="mono">
                  {{ row.pesel }}
                </td>
                <td>
                  {{ row.birthDate }}
                </td>
                <td>
                  {{ row.sex }}
                </td>
                <td>
                  <span class="badge-test">TEST</span>
                </td>
                <td>
                  <button
                    class="icon-btn"
                    type="button"
                    :aria-label="`Kopiuj ${row.pesel}`"
                    @click="copyOne(row.pesel)"
                  >
                    <LiniaIcon name="copyRow" />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p
          v-if="rows.length > previewRows.length"
          class="hint"
        >
          Podgląd pokazuje {{ previewRows.length }} z {{ rows.length }} rekordów. Eksport obejmuje całą paczkę.
        </p>
        <BulkExportBar
          :records="exportRecordsList"
          filename-stem="pesel"
        />
        <p class="hint">
          <LiniaIcon name="info" />
          Eksport CSV/JSON/NDJSON/SQL dodaje pole dane_testowe: true do każdego rekordu.
        </p>
      </section>
    </div>

    <section style="margin-top: 28px">
      <h2 class="h3">
        Powiązane narzędzia
      </h2>
      <div class="related-grid">
        <RouterLink
          class="linia-card related-card"
          to="/generator-nip"
        >
          <strong>Walidator NIP</strong>
          <span>Suma kontrolna NIP</span>
        </RouterLink>
        <RouterLink
          class="linia-card related-card"
          to="/generator-regon"
        >
          <strong>Generator REGON</strong>
          <span>9 i 14 cyfr, dane testowe</span>
        </RouterLink>
        <RouterLink
          class="linia-card related-card"
          to="/walidator-iban"
        >
          <strong>Walidator IBAN</strong>
          <span>Polskie i zagraniczne rachunki</span>
        </RouterLink>
        <RouterLink
          class="linia-card related-card"
          to="/generator-danych-testowych"
        >
          <strong>Generator danych osobowych</strong>
          <span>Imiona, adresy, telefony</span>
        </RouterLink>
      </div>
    </section>
  </div>
</template>
