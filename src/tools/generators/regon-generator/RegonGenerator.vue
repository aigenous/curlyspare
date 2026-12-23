<script setup lang="ts">
import { computed, ref } from 'vue'
import CopyButton from '../../../components/CopyButton.vue'
import {
  generateInvalidRegons,
  generateRegons,
  identifierRecords,
  INVALID_FIXTURE_LABEL,
  validateRegon,
  type InvalidFixtureKind,
  type RegonLength,
} from '../../../lib/generators'
import CheckResult from '../CheckResult.vue'
import BulkCount from '../BulkCount.vue'
import BulkExportBar from '../BulkExportBar.vue'
import BulkValidatePanel from '../BulkValidatePanel.vue'
import { BULK_COUNT_RANGE_ERROR, BULK_PREVIEW_LIMIT, readBulkCount, validationMessage } from '../messages'
import { GENERATED_NUMBER_LABEL, VALID_NUMBER_LABEL } from '../verdicts'

const length = ref<RegonLength>(9)
const count = ref(1)
const invalidMode = ref(false)
const invalidKind = ref<Exclude<InvalidFixtureKind, 'date'>>('checksum')
const generated = ref('')
const rows = ref<string[]>([])
const note = ref('')
const error = ref('')
const probe = ref('')
const verdict = ref('')
const verdictDetail = ref('')
const verdictError = ref(false)
const exportList = computed(() =>
  identifierRecords('regon', rows.value, invalidMode.value ? { niepoprawny: true, rodzaj_bledu: invalidKind.value } : {}),
)

function selectedLength(): RegonLength {
  return length.value === 14 ? 14 : 9
}

function generate() {
  error.value = ''
  note.value = ''
  generated.value = ''
  rows.value = []
  const parsedCount = readBulkCount(count.value)
  if (parsedCount === null) {
    error.value = BULK_COUNT_RANGE_ERROR
    return
  }
  const values = invalidMode.value
    ? generateInvalidRegons(parsedCount, invalidKind.value, selectedLength())
    : generateRegons(parsedCount, selectedLength())
  rows.value = values
  generated.value = values.slice(0, BULK_PREVIEW_LIMIT).join('\n')
  const only = values[0]
  if (!invalidMode.value && values.length === 1 && only !== undefined && selectedLength() === 14) {
    const result = validateRegon(only)
    if (result.valid) {
      note.value = `REGON podmiotu: ${result.entityRegon}.`
    }
  }
}

function check() {
  verdictDetail.value = ''
  const result = validateRegon(probe.value)
  verdictError.value = !result.valid
  if (!result.valid) {
    verdict.value = validationMessage(result.error)
    return
  }
  verdict.value = VALID_NUMBER_LABEL
  verdictDetail.value =
    result.length === 14
      ? `REGON (14 cyfr). REGON podmiotu: ${result.entityRegon}.`
      : 'REGON (9 cyfr).'
}
</script>

<template>
  <div class="stack">
    <section class="stack">
      <h2>Generowanie</h2>
      <div class="row">
        <label>
          Długość
          <select
            v-model.number="length"
            class="input"
          >
            <option :value="9">
              9 cyfr (podmiot)
            </option>
            <option :value="14">
              14 cyfr (jednostka lokalna)
            </option>
          </select>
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
      <p
        v-if="note"
        class="muted"
      >
        {{ note }}
      </p>
      <div
        v-if="generated"
        class="row"
      >
        <CopyButton :text="rows.join('\n')" />
      </div>
      <BulkExportBar
        :records="exportList"
        filename-stem="regon"
      />
    </section>
    <section class="stack">
      <h2>Sprawdzanie</h2>
      <BulkValidatePanel
        kind="regon"
        field-label="REGON"
      >
        <label>
          Numer REGON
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
