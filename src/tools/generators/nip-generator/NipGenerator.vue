<script setup lang="ts">
import { computed, ref } from 'vue'
import CopyButton from '../../../components/CopyButton.vue'
import ActionBar from '../../../components/ui/ActionBar.vue'
import ToolBanner from '../../../components/ui/ToolBanner.vue'
import UiButton from '../../../components/ui/UiButton.vue'
import UiField from '../../../components/ui/UiField.vue'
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
import { BULK_COUNT_RANGE_ERROR, readBulkCount, validationMessage } from '../messages'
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
  generated.value = rows.value.join('\n')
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
      <div class="form-grid">
        <BulkCount v-model="count" />
        <label class="ui-check">
          <input
            v-model="grouped"
            type="checkbox"
          >
          Z myślnikami
        </label>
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
        filename-stem="nip"
      />
    </section>
    <section class="stack">
      <h2>Sprawdzanie</h2>
      <BulkValidatePanel
        kind="nip"
        field-label="NIP"
      >
        <UiField
          v-slot="{ id }"
          label="Numer NIP"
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
