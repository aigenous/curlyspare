<script setup lang="ts">
import { computed, ref } from 'vue'
import CopyButton from '../../../components/CopyButton.vue'
import {
  generateInvalidNips,
  generateNips,
  identifierRecords,
  INVALID_FIXTURE_LABEL,
  validateNip,
  formatNip,
  type InvalidFixtureKind,
} from '../../../lib/generators'
import CheckResult from '../CheckResult.vue'
import BulkCount from '../BulkCount.vue'
import BulkExportBar from '../BulkExportBar.vue'
import BulkValidatePanel from '../BulkValidatePanel.vue'
import { BULK_COUNT_RANGE_ERROR, BULK_PREVIEW_LIMIT, readBulkCount, validationMessage } from '../messages'
import { GENERATED_NUMBER_LABEL, VALID_NUMBER_LABEL } from '../verdicts'

const count = ref(1)
const grouped = ref(false)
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
  identifierRecords('nip', rows.value, invalidMode.value ? { niepoprawny: true, rodzaj_bledu: invalidKind.value } : {}),
)

function present(nip: string): string {
  if (!grouped.value || nip.length !== 10) return nip
  return formatNip(nip)
}

function generate() {
  error.value = ''
  generated.value = ''
  rows.value = []
  const parsedCount = readBulkCount(count.value)
  if (parsedCount === null) {
    error.value = BULK_COUNT_RANGE_ERROR
    return
  }
  const values = invalidMode.value
    ? generateInvalidNips(parsedCount, invalidKind.value)
    : generateNips(parsedCount)
  rows.value = values.map(present)
  generated.value = rows.value.slice(0, BULK_PREVIEW_LIMIT).join('\n')
}

function check() {
  verdictDetail.value = ''
  const result = validateNip(probe.value)
  verdictError.value = !result.valid
  if (!result.valid) {
    verdict.value = validationMessage(result.error)
    return
  }
  verdict.value = VALID_NUMBER_LABEL
  verdictDetail.value = `Zapis: ${result.formatted}.`
}
</script>

<template>
  <div class="stack">
    <section class="stack">
      <h2>Generowanie</h2>
      <div class="row">
        <BulkCount v-model="count" />
        <label>
          <input
            v-model="grouped"
            type="checkbox"
          >
          Z myślnikami
        </label>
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
      <p
        v-if="rows.length > BULK_PREVIEW_LIMIT"
        class="muted"
      >
        Podgląd pokazuje {{ BULK_PREVIEW_LIMIT }} z {{ rows.length }} rekordów.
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
      <div
        v-if="generated"
        class="row"
      >
        <CopyButton :text="rows.join('\n')" />
      </div>
      <BulkExportBar
        :records="exportList"
        filename-stem="nip"
      />
    </section>
    <section class="stack">
      <h2>Sprawdzanie</h2>
      <BulkValidatePanel
        kind="nip"
        field-label="NIP"
      >
        <label>
          Numer NIP
          <input
            v-model="probe"
            class="input mono"
            type="text"
            inputmode="numeric"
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
