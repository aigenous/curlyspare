<script setup lang="ts">
import ToolLayout from '../../../components/tool/ToolLayout.vue'
import ToolPanel from '../../../components/tool/ToolPanel.vue'
import { computed, ref } from 'vue'
import CopyButton from '../../../components/CopyButton.vue'
import ActionBar from '../../../components/ui/ActionBar.vue'
import ToolBanner from '../../../components/ui/ToolBanner.vue'
import UiButton from '../../../components/ui/UiButton.vue'
import UiField from '../../../components/ui/UiField.vue'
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
import { BULK_COUNT_RANGE_ERROR, peselSexLabel, readBulkCount } from '../messages'

const birthDate = ref('')
const sex = ref<'losowa' | PeselSex>('losowa')
const count = ref(1)
const people = ref<TestPerson[]>([])
const error = ref('')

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
  <ToolLayout>
    <ToolPanel
      title="Dane wejściowe"
      icon="sliders-horizontal"
    >
      <p class="muted">
        Imiona, nazwiska, telefony, e-maile, NIP i IBAN są syntetyczne. Kod pocztowy ma tylko poprawny format,
        a PESEL tylko sumę kontrolną. To nie są dane żadnej osoby. Nic nie jest zapisywane.
      </p>
      <h2>Generowanie</h2>
      <div class="form-grid">
        <UiField
          v-slot="{ id }"
          label="Data urodzenia"
        >
          <input
            :id="id"
            v-model="birthDate"
            class="ui-input"
            type="date"
            min="1800-01-01"
            max="2299-12-31"
          >
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Płeć"
        >
          <select
            :id="id"
            v-model="sex"
            class="ui-select"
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
        </UiField>
        <BulkCount v-model="count" />
      </div>
      <ActionBar>
        <UiButton
          variant="primary"
          @click="generate"
        >
          Generuj
        </UiButton>
      </ActionBar>
      <ToolBanner
        v-if="error"
        tone="error"
      >
        {{ error }}
      </ToolBanner>
      <p
        v-if="people.length > 0"
        class="muted"
      >
        {{ GENERATED_NUMBER_LABEL }}
      </p>
    </ToolPanel>
    <ToolPanel
      title="Wynik"
      icon="table-2"
    >
      <UiField
        v-if="people.length > 0"
        v-slot="{ id }"
        label="Wynik"
      >
        <textarea
          :id="id"
          class="ui-textarea mono"
          rows="8"
          readonly
          :value="people.map(line).join('\n')"
        />
      </UiField>
      <ActionBar v-if="people.length > 0">
        <CopyButton :text="people.map(line).join('\n')" />
      </ActionBar>
      <BulkExportBar
        :records="exportList"
        filename-stem="osoby-testowe"
      />
    </ToolPanel>
  </ToolLayout>
</template>
