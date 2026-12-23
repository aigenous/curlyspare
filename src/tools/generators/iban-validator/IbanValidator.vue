<script setup lang="ts">
import { computed, ref } from 'vue'
import CopyButton from '../../../components/CopyButton.vue'
import {
  formatIban,
  formatNrb,
  generateInvalidIbans,
  generateNrbs,
  identifierRecords,
  INVALID_FIXTURE_LABEL,
  validateIbanPl,
  validateNrb,
  type InvalidFixtureKind,
} from '../../../lib/generators'
import CheckResult from '../CheckResult.vue'
import BulkCount from '../BulkCount.vue'
import BulkExportBar from '../BulkExportBar.vue'
import BulkValidatePanel from '../BulkValidatePanel.vue'
import { presentIdNumber, stripTestPrefix } from '../id-document-copy'
import { BULK_COUNT_RANGE_ERROR, BULK_PREVIEW_LIMIT, readBulkCount, validationMessage } from '../messages'
import { GENERATED_NUMBER_LABEL, VALID_NUMBER_LABEL } from '../verdicts'

const count = ref(1)
const bank = ref('')
const invalidMode = ref(false)
const invalidKind = ref<Exclude<InvalidFixtureKind, 'date'>>('checksum')
const generated = ref('')
const rows = ref<string[]>([])
const error = ref('')
const probe = ref('')
const verdict = ref('')
const verdictDetail = ref('')
const verdictError = ref(false)
const exportList = computed(() =>
  identifierRecords(
    'iban',
    rows.value.map((value) => value.replace(/^\[TEST\]\s*/, '')),
    invalidMode.value ? { niepoprawny: true, rodzaj_bledu: invalidKind.value } : {},
  ),
)

function generate() {
  error.value = ''
  generated.value = ''
  rows.value = []
  const parsedCount = readBulkCount(count.value)
  if (parsedCount === null) {
    error.value = BULK_COUNT_RANGE_ERROR
    return
  }
  try {
    if (invalidMode.value) {
      rows.value = generateInvalidIbans(parsedCount, invalidKind.value).map((value) => presentIdNumber(value))
    } else {
      const values = generateNrbs(parsedCount, { bank: bank.value.trim() === '' ? undefined : bank.value })
      rows.value = values.map((value) => presentIdNumber(formatNrb(value)))
    }
    generated.value = rows.value.slice(0, BULK_PREVIEW_LIMIT).join('\n')
  } catch {
    error.value = 'Numer rozliczeniowy musi mieć 8 cyfr i poprawną cyfrę kontrolną. Puste pole losuje fikcyjny numer.'
  }
}

function check() {
  verdictDetail.value = ''
  const value = stripTestPrefix(probe.value)
  const compact = value.replace(/[\s-]/g, '').toUpperCase()
  if (/^[A-Z]{2}/.test(compact)) {
    const iban = validateIbanPl(value)
    if (!iban.valid) {
      verdictError.value = true
      verdict.value = validationMessage(iban.error)
      return
    }
    const nrb = validateNrb(value)
    if (!nrb.valid) {
      verdictError.value = true
      verdict.value = validationMessage(nrb.error)
      return
    }
    verdictError.value = false
    verdict.value = VALID_NUMBER_LABEL
    verdictDetail.value = `Zapis: ${iban.formatted}. NRB: ${iban.nrb}. Numer rozliczeniowy: ${nrb.bank}.`
    return
  }

  const nrb = validateNrb(value)
  verdictError.value = !nrb.valid
  if (!nrb.valid) {
    verdict.value = validationMessage(nrb.error)
    return
  }
  verdict.value = VALID_NUMBER_LABEL
  verdictDetail.value = `Zapis: ${nrb.formatted}. IBAN: ${formatIban(nrb.iban)}. Numer rozliczeniowy: ${nrb.bank}.`
}
</script>

<template>
  <div class="stack">
    <p class="muted">
      Sprawdzenie liczy sumę kontrolną ISO 13616 (mod 97) i cyfrę numeru rozliczeniowego. Zostaje w tej przeglądarce i nie potwierdza, że rachunek istnieje.
    </p>
    <section class="stack">
      <h2>Generowanie</h2>
      <p class="muted">
        Numer rozliczeniowy jest fikcyjny i ma tylko cyfrę kontrolną. Nie pochodzi z ewidencji banków.
      </p>
      <div class="row">
        <label>
          Numer rozliczeniowy
          <input
            v-model="bank"
            class="input mono"
            type="text"
            inputmode="numeric"
            autocomplete="off"
            spellcheck="false"
            placeholder="8 cyfr, opcjonalnie"
          >
        </label>
        <BulkCount v-model="count" />
        <label>
          <input
            v-model="invalidMode"
            type="checkbox"
          >
          Tryb niepoprawnych danych testowych (QA)
        </label>
        <label v-if="invalidMode">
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
          </select>
        </label>
        <p
          v-if="invalidMode"
          class="invalid-banner"
        >
          {{ INVALID_FIXTURE_LABEL }}
        </p>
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
        v-if="generated"
        class="muted"
      >
        {{ invalidMode ? INVALID_FIXTURE_LABEL : GENERATED_NUMBER_LABEL }}
      </p>
      <label v-if="generated">
        Wynik
        <textarea
          class="input mono"
          rows="6"
          readonly
          :value="generated"
        />
      </label>
      <CopyButton
        v-if="generated"
        :text="rows.join('\n')"
      />
      <BulkExportBar
        :records="exportList"
        filename-stem="iban"
      />
    </section>
    <section class="stack">
      <h2>Sprawdzanie</h2>
      <BulkValidatePanel
        kind="iban"
        field-label="IBAN lub NRB"
      >
        <label>
          IBAN lub NRB
          <input
            v-model="probe"
            class="input mono"
            type="text"
            autocomplete="off"
            spellcheck="false"
          >
        </label>
        <button
          class="button"
          type="button"
          @click="check"
        >
          Sprawdź
        </button>
        <CheckResult
          :message="verdict"
          :error="verdictError"
          :detail="verdictDetail"
        />
      </BulkValidatePanel>
    </section>
  </div>
</template>
