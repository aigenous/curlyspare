<script setup lang="ts">
import { computed, ref } from 'vue'
import CopyButton from '../../components/CopyButton.vue'
import { downloadText } from '../../lib/qa/download'
import {
  PAIRWISE_PRESET,
  exportPairwise,
  generatePairwise,
  type PairwiseParameter,
} from '../../lib/qa/pairwise'

interface DraftParameter {
  name: string
  valuesText: string
}

function fromPreset(): DraftParameter[] {
  return PAIRWISE_PRESET.map((parameter) => ({
    name: parameter.name,
    valuesText: parameter.values.join('\n'),
  }))
}

const drafts = ref<DraftParameter[]>(fromPreset())

const parameters = computed<PairwiseParameter[]>(() =>
  drafts.value.map((draft) => ({
    name: draft.name,
    values: draft.valuesText.split(/\r?\n/),
  })),
)

const result = computed(() => generatePairwise(parameters.value))

function addParameter() {
  drafts.value = [...drafts.value, { name: '', valuesText: '' }]
}

function removeParameter(index: number) {
  drafts.value = drafts.value.filter((_, itemIndex) => itemIndex !== index)
}

function loadPreset() {
  drafts.value = fromPreset()
}

function download(format: 'csv' | 'markdown' | 'json') {
  if (!result.value.ok) return
  const extension = format === 'markdown' ? 'md' : format
  const mime = format === 'json' ? 'application/json' : format === 'csv' ? 'text/csv' : 'text/markdown'
  downloadText(`pairwise.${extension}`, exportPairwise(result.value, format), `${mime};charset=utf-8`)
}
</script>

<template>
  <div class="stack qa-tool">
    <p class="muted">
      Dodaj parametry i wartości. Macierz all-pairs powstaje lokalnie w TypeScript i pokrywa każdą parę wartości.
    </p>
    <div class="row">
      <button
        class="button"
        type="button"
        @click="loadPreset"
      >
        Preset: przeglądarka × system × rola × płatność
      </button>
      <button
        class="button-ghost"
        type="button"
        @click="addParameter"
      >
        Dodaj parametr
      </button>
    </div>
    <div class="qa-params">
      <article
        v-for="(draft, index) in drafts"
        :key="index"
        class="qa-param"
      >
        <label>
          Nazwa parametru
          <input
            v-model="draft.name"
            class="input"
            type="text"
          >
        </label>
        <label>
          Wartości (jedna w linii)
          <textarea
            v-model="draft.valuesText"
            class="input mono"
            rows="4"
          />
        </label>
        <button
          class="button-ghost"
          type="button"
          @click="removeParameter(index)"
        >
          Usuń parametr
        </button>
      </article>
    </div>
    <p
      v-if="!result.ok"
      class="message-error"
      role="alert"
    >
      {{ result.error }}
    </p>
    <template v-else>
      <div class="qa-kpis">
        <div class="qa-kpi">
          <strong>{{ result.pairwise }}</strong>
          <span>wierszy pairwise</span>
        </div>
        <div class="qa-kpi">
          <strong>{{ result.cartesian }}</strong>
          <span>pełny iloczyn</span>
        </div>
        <div class="qa-kpi">
          <strong>{{ result.reductionLabel }}</strong>
          <span>redukcja</span>
        </div>
      </div>
      <div class="qa-table-wrap">
        <table class="qa-table">
          <thead>
            <tr>
              <th
                v-for="parameter in result.parameters"
                :key="parameter.name"
              >
                {{ parameter.name }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(row, rowIndex) in result.rows"
              :key="rowIndex"
            >
              <td
                v-for="parameter in result.parameters"
                :key="parameter.name"
              >
                {{ row[parameter.name] }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="row">
        <button
          class="button"
          type="button"
          @click="download('csv')"
        >
          Pobierz CSV
        </button>
        <button
          class="button-ghost"
          type="button"
          @click="download('markdown')"
        >
          Pobierz Markdown
        </button>
        <button
          class="button-ghost"
          type="button"
          @click="download('json')"
        >
          Pobierz JSON
        </button>
        <CopyButton :text="exportPairwise(result, 'markdown')" />
      </div>
    </template>
  </div>
</template>

<style scoped src="./qa.css"></style>
