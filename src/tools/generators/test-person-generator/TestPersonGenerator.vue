<script setup lang="ts">
import { computed, ref } from 'vue'
import CopyButton from '../../../components/CopyButton.vue'
import {
  formatTestPersonCopyLine,
  generateTestPeople,
  parseIsoDate,
  type CalendarDate,
  type PeselSex,
  type TestPerson,
} from '../../../lib/generators'
import BulkCount from '../BulkCount.vue'
import BulkExportBar from '../BulkExportBar.vue'
import { GENERATED_NUMBER_LABEL } from '../verdicts'
import { BULK_COUNT_RANGE_ERROR, BULK_PREVIEW_LIMIT, peselSexLabel, readBulkCount } from '../messages'

const birthDate = ref('')
const sex = ref<'losowa' | PeselSex>('losowa')
const count = ref(1)
const people = ref<TestPerson[]>([])
const error = ref('')

const preview = computed(() => people.value.slice(0, BULK_PREVIEW_LIMIT))
const exportList = computed(() =>
  people.value.map((person) => ({
    imie: person.firstName,
    nazwisko: person.lastName,
    plec: person.sex,
    data_urodzenia: person.birthDate,
    pesel: person.pesel,
    telefon: person.phone,
    email: person.email,
    nip: person.nip,
    iban: person.iban,
    kod_pocztowy: person.postalCode,
    miejscowosc: person.city,
    ulica: person.street,
    numer: person.houseNumber,
    dane_testowe: 'tak',
  })),
)

function generate() {
  error.value = ''
  people.value = []
  const parsedCount = readBulkCount(count.value)
  if (parsedCount === null) {
    error.value = BULK_COUNT_RANGE_ERROR
    return
  }

  let date: CalendarDate | undefined
  if (birthDate.value) {
    const parsed = parseIsoDate(birthDate.value)
    if (parsed === null || parsed.year < 1800 || parsed.year > 2299) {
      error.value = 'Data musi być prawdziwym dniem z lat 1800–2299.'
      return
    }
    date = parsed
  }

  try {
    people.value = generateTestPeople(parsedCount, {
      birthDate: date,
      sex: sex.value === 'losowa' ? undefined : sex.value,
    })
  } catch {
    error.value = 'Nie udało się wygenerować osób dla tych danych.'
  }
}

function line(person: TestPerson): string {
  return formatTestPersonCopyLine(person, peselSexLabel(person.sex))
}

</script>

<template>
  <div class="stack">
    <p class="muted">
      Imiona, nazwiska, telefony, e-maile, NIP i IBAN są syntetyczne. Kod pocztowy ma tylko poprawny format,
      a PESEL tylko sumę kontrolną. To nie są dane żadnej osoby. Nic nie jest zapisywane.
    </p>
    <section class="stack">
      <h2>Generowanie</h2>
      <div class="row">
        <label>
          Data urodzenia
          <input
            v-model="birthDate"
            class="input"
            type="date"
            min="1800-01-01"
            max="2299-12-31"
          >
        </label>
        <label>
          Płeć
          <select
            v-model="sex"
            class="input"
          >
            <option value="losowa">
              Losowa
            </option>
            <option value="kobieta">
              Kobieta
            </option>
            <option value="mezczyzna">
              Mężczyzna
            </option>
          </select>
        </label>
        <BulkCount v-model="count" />
      </div>
      <button
        class="button"
        type="button"
        @click="generate"
      >
        Generuj
      </button>
      <p
        v-if="error"
        class="message-error"
        role="alert"
      >
        {{ error }}
      </p>
      <p
        v-if="people.length > 0"
        class="muted"
      >
        {{ GENERATED_NUMBER_LABEL }}
      </p>
      <p
        v-if="people.length > preview.length"
        class="muted"
      >
        Podgląd pokazuje {{ preview.length }} z {{ people.length }} rekordów.
      </p>
      <label v-if="people.length > 0">
        Wynik
        <textarea
          class="input mono"
          rows="8"
          readonly
          :value="preview.map(line).join('\n')"
        />
      </label>
      <div
        v-if="people.length > 0"
        class="row"
      >
        <CopyButton :text="people.map(line).join('\n')" />
      </div>
      <BulkExportBar
        :records="exportList"
        filename-stem="osoby-testowe"
      />
    </section>
  </div>
</template>
