<script setup lang="ts">
import { ref } from 'vue'
import CopyButton from '../../components/CopyButton.vue'
import ActionBar from '../../components/ui/ActionBar.vue'
import ToolBanner from '../../components/ui/ToolBanner.vue'
import UiButton from '../../components/ui/UiButton.vue'
import UiField from '../../components/ui/UiField.vue'
import type { ValidationErrorCode } from '../../lib/generators'
import CheckResult from './CheckResult.vue'
import { downloadText } from './download'
import {
  idDocumentExportFilename,
  idNumbersToCsv,
  idNumbersToJson,
  presentIdNumber,
  stripTestPrefix,
  type IdDocumentSlug,
} from './id-document-copy'
import { COUNT_RANGE_ERROR, readCount, validationMessage } from './messages'
import { GENERATED_NUMBER_LABEL, VALID_NUMBER_LABEL } from './verdicts'

type IdResult =
  | { valid: true; formatted: string; series: string }
  | { valid: false; error: ValidationErrorCode }

const props = defineProps<{
  slug: IdDocumentSlug
  probeLabel: string
  generateMany: (count: number) => string[]
  format: (value: string) => string
  validate: (input: string) => IdResult
}>()

const count = ref(1)
const generated = ref('')
const rows = ref<string[]>([])
const error = ref('')
const probe = ref('')
const verdict = ref('')
const verdictDetail = ref('')
const verdictError = ref(false)

function generate() {
  error.value = ''
  generated.value = ''
  rows.value = []
  const parsedCount = readCount(count.value)
  if (parsedCount === null) {
    error.value = COUNT_RANGE_ERROR
    return
  }
  const lines = props.generateMany(parsedCount).map((value) => presentIdNumber(props.format(value)))
  rows.value = lines
  generated.value = lines.join('\n')
}

function check() {
  verdictDetail.value = ''
  const result = props.validate(stripTestPrefix(probe.value))
  verdictError.value = !result.valid
  if (!result.valid) {
    verdict.value = validationMessage(result.error)
    return
  }
  verdict.value = VALID_NUMBER_LABEL
  verdictDetail.value = `Zapis: ${result.formatted}. Seria ${result.series}.`
}

function downloadCsv() {
  downloadText(
    idDocumentExportFilename(props.slug, 'csv'),
    `\uFEFF${idNumbersToCsv(rows.value)}`,
    'text/csv;charset=utf-8',
  )
}

function downloadJson() {
  downloadText(
    idDocumentExportFilename(props.slug, 'json'),
    idNumbersToJson(rows.value),
    'application/json;charset=utf-8',
  )
}
</script>

<template>
  <div class="stack">
    <section class="stack">
      <h2>Sprawdzanie</h2>
      <UiField
        v-slot="{ id }"
        :label="probeLabel"
      >
        <input
          :id="id"
          v-model="probe"
          class="ui-input mono"
          type="text"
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
    </section>
    <section class="stack">
      <h2>Generowanie</h2>
      <UiField
        v-slot="{ id }"
        label="Ile numerów"
      >
        <input
          :id="id"
          v-model.number="count"
          class="ui-input"
          type="number"
          min="1"
          max="100"
        >
      </UiField>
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
        {{ GENERATED_NUMBER_LABEL }}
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
        <CopyButton :text="generated" />
        <UiButton @click="downloadCsv">
          Pobierz CSV
        </UiButton>
        <UiButton @click="downloadJson">
          Pobierz JSON
        </UiButton>
      </ActionBar>
    </section>
  </div>
</template>
