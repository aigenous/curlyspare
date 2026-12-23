<script setup lang="ts">
import { computed, ref } from 'vue'
import CopyButton from '../../../components/CopyButton.vue'
import ActionBar from '../../../components/ui/ActionBar.vue'
import ToolBanner from '../../../components/ui/ToolBanner.vue'
import UiButton from '../../../components/ui/UiButton.vue'
import UiField from '../../../components/ui/UiField.vue'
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
import { BULK_COUNT_RANGE_ERROR, readBulkCount, validationMessage } from '../messages'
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
  generated.value = values.join('\n')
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
      <div class="form-grid">
        <UiField
          v-slot="{ id }"
          label="Długość"
        >
          <select
            :id="id"
            v-model.number="length"
            class="ui-select"
          >
            <option :value="9">
              9 cyfr (podmiot)
            </option>
            <option :value="14">
              14 cyfr (jednostka lokalna)
            </option>
          </select>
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
      <p
        v-if="note"
        class="muted"
      >
        {{ note }}
      </p>
      <ActionBar v-if="generated">
        <CopyButton :text="rows.join('\n')" />
      </ActionBar>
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
        <UiField
          v-slot="{ id }"
          label="Numer REGON"
        >
          <input
            :id="id"
            v-model="probe"
            class="ui-input mono"
            type="text"
            inputmode="numeric"
            autocomplete="off"
            spellcheck="false"
          >
        </UiField>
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
