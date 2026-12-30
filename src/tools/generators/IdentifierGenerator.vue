<script setup lang="ts">
import { computed, ref } from 'vue'
import ActionRow from '../../components/tool/ActionRow.vue'
import PairLink from '../../components/tool/PairLink.vue'
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import ToolBanner from '../../components/ui/ToolBanner.vue'
import CopyButton from '../../components/CopyButton.vue'
import {
  identifierRecords,
  INVALID_FIXTURE_LABEL,
  type InvalidFixtureKind,
} from '../../lib/generators'
import BulkCount from './BulkCount.vue'
import BulkExportBar from './BulkExportBar.vue'
import { BULK_COUNT_RANGE_ERROR, readBulkCount } from './messages'
import { GENERATED_NUMBER_LABEL } from './verdicts'

const props = withDefaults(
  defineProps<{
    resultLabel?: string
    filenameStem: string
    pairTo: string
    pairLabel: string
    generateMany: (count: number) => string[]
    generateInvalid?: (count: number, kind: Exclude<InvalidFixtureKind, 'date'>) => string[]
    present?: (value: string) => string
    exportKind?: string
    allowInvalid?: boolean
  }>(),
  {
    resultLabel: 'Wynik',
    present: (value: string) => value,
    exportKind: '',
    allowInvalid: false,
    generateInvalid: undefined,
  },
)

const count = ref(1)
const invalidMode = ref(false)
const invalidKind = ref<Exclude<InvalidFixtureKind, 'date'>>('checksum')
const generated = ref('')
const rows = ref<string[]>([])
const error = ref('')

const exportList = computed(() =>
  identifierRecords(
    props.exportKind || props.filenameStem,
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
    const values =
      invalidMode.value && props.generateInvalid
        ? props.generateInvalid(parsedCount, invalidKind.value)
        : props.generateMany(parsedCount)
    rows.value = values.map((value) => props.present(value))
    generated.value = rows.value.join('\n')
  } catch {
    error.value = 'Nie udało się wygenerować numerów dla tych danych.'
  }
}

function resetOptions() {
  count.value = 1
  invalidMode.value = false
  invalidKind.value = 'checksum'
  generated.value = ''
  rows.value = []
  error.value = ''
}
</script>

<template>
  <ToolLayout>
    <ToolPanel
      title="Parametry"
      icon="sliders-horizontal"
      resettable
      @reset="resetOptions"
    >
      <slot name="options" />
      <BulkCount v-model="count" />
      <label
        v-if="allowInvalid"
        class="toggle"
      >
        <span>Tryb niepoprawnych danych testowych (QA)</span>
        <input
          v-model="invalidMode"
          type="checkbox"
          role="switch"
        >
      </label>
      <label
        v-if="allowInvalid && invalidMode"
        class="field"
      >
        <span>Rodzaj błędu</span>
        <span class="select-wrap">
          <select
            v-model="invalidKind"
            aria-label="Rodzaj błędu"
          >
            <option value="checksum">Zła suma kontrolna</option>
            <option value="length">Zła długość</option>
          </select>
        </span>
      </label>
      <ToolBanner
        v-if="invalidMode"
        tone="warn"
      >
        {{ INVALID_FIXTURE_LABEL }}
      </ToolBanner>
      <button
        class="btn btn-primary full"
        type="button"
        @click="generate"
      >
        Generuj
      </button>
      <ToolBanner
        v-if="error"
        tone="error"
      >
        {{ error }}
      </ToolBanner>
      <PairLink
        :to="pairTo"
        :label="pairLabel"
        icon="shield-check"
      />
    </ToolPanel>
    <ToolPanel
      title="Wyniki"
      icon="table-2"
      :count="rows.length || undefined"
    >
      <p
        v-if="generated"
        class="hint"
      >
        {{ invalidMode ? INVALID_FIXTURE_LABEL : GENERATED_NUMBER_LABEL }}
      </p>
      <label class="field">
        <span>{{ resultLabel }}</span>
        <textarea
          :aria-label="resultLabel"
          rows="8"
          readonly
          :value="generated"
        />
      </label>
      <ActionRow v-if="generated">
        <CopyButton :text="rows.join('\n')" />
      </ActionRow>
      <BulkExportBar
        :records="exportList"
        :filename-stem="filenameStem"
      />
    </ToolPanel>
  </ToolLayout>
</template>
