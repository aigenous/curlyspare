<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { computed, ref } from 'vue'
import CopyButton from '../../components/CopyButton.vue'
import ActionBar from '../../components/ui/ActionBar.vue'
import DataTable, { type DataTableColumn } from '../../components/ui/DataTable.vue'
import ToolBanner from '../../components/ui/ToolBanner.vue'
import UiButton from '../../components/ui/UiButton.vue'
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

const columns = computed<DataTableColumn[]>(() => {
  if (!result.value.ok) return []
  return result.value.parameters.map((parameter) => ({
    key: parameter.name,
    label: parameter.name,
  }))
})

const tableRows = computed(() => (result.value.ok ? result.value.rows : []))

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
  <ToolLayout>
    <ToolPanel
      title="Dane wejściowe"
      icon="sliders-horizontal"
    >
      <p class="muted">
        Dodaj parametry i wartości. Macierz all-pairs powstaje lokalnie w TypeScript i pokrywa każdą parę wartości.
      </p>
      <ActionBar>
        <UiButton
          variant="primary"
          @click="loadPreset"
        >
          Preset: przeglądarka × system × rola × płatność
        </UiButton>
        <UiButton @click="addParameter">
          Dodaj parametr
        </UiButton>
      </ActionBar>
    </ToolPanel>
    <ToolPanel
      title="Wynik"
      icon="table-2"
    >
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
              class="ui-input"
              type="text"
            >
          </label>
          <label>
            Wartości (jedna w linii)
            <textarea
              v-model="draft.valuesText"
              class="ui-textarea mono"
              rows="4"
            />
          </label>
          <UiButton @click="removeParameter(index)">
            Usuń parametr
          </UiButton>
        </article>
      </div>
      <ToolBanner
        v-if="!result.ok"
        tone="error"
      >
        {{ result.error }}
      </ToolBanner>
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
        <DataTable
          :columns="columns"
          :rows="tableRows"
          caption="Macierz pairwise"
          :page-size="50"
        />
        <ActionBar>
          <UiButton
            variant="primary"
            @click="download('csv')"
          >
            Pobierz CSV
          </UiButton>
          <UiButton @click="download('markdown')">
            Pobierz Markdown
          </UiButton>
          <UiButton @click="download('json')">
            Pobierz JSON
          </UiButton>
          <CopyButton :text="exportPairwise(result, 'markdown')" />
        </ActionBar>
      </template>
    </ToolPanel>
  </ToolLayout>
</template>

<style scoped src="./qa.css"></style>
