<script setup lang="ts">
import { computed, ref } from 'vue'
import CopyButton from '../../../components/CopyButton.vue'
import ActionBar from '../../../components/ui/ActionBar.vue'
import ToolBanner from '../../../components/ui/ToolBanner.vue'
import UiButton from '../../../components/ui/UiButton.vue'
import UiField from '../../../components/ui/UiField.vue'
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
import { BULK_COUNT_RANGE_ERROR, readBulkCount, validationMessage } from '../messages'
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
    generated.value = rows.value.join('\n')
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
      <div class="form-grid">
        <UiField
          v-slot="{ id }"
          label="Numer rozliczeniowy"
        >
          <input
            :id="id"
            v-model="bank"
            class="ui-input mono"
            type="text"
            inputmode="numeric"
            autocomplete="off"
            spellcheck="false"
            placeholder="8 cyfr, opcjonalnie"
          >
        </UiField>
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
          </select>
        </UiField>
      </div>
      <ToolBanner
        v-if="invalidMode"
        tone="warn"
      >
        {{ INVALID_FIXTURE_LABEL }}
      </ToolBanner>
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
        v-if="generated"
        class="muted"
      >
        {{ invalidMode ? INVALID_FIXTURE_LABEL : GENERATED_NUMBER_LABEL }}
      </p>
      <UiField
        v-if="generated"
        v-slot="{ id }"
        label="Wynik"
      >
        <textarea
          :id="id"
          class="ui-textarea mono"
          rows="6"
          readonly
          :value="generated"
        />
      </UiField>
      <ActionBar v-if="generated">
        <CopyButton :text="rows.join('\n')" />
      </ActionBar>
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
            class="ui-input mono"
            type="text"
            autocomplete="off"
            spellcheck="false"
          >
        </label>
        <ActionBar>
          <UiButton
            variant="primary"
            @click="check"
          >
            Sprawdź
          </UiButton>
        </ActionBar>
        <CheckResult
          :message="verdict"
          :error="verdictError"
          :detail="verdictDetail"
        />
      </BulkValidatePanel>
    </section>
  </div>
</template>
