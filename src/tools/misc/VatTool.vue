<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { computed, ref } from 'vue'
import ToolBanner from '../../components/ui/ToolBanner.vue'
import UiField from '../../components/ui/UiField.vue'
import {
  calculateVat,
  isVatBasis,
  isVatRate,
  vatBases,
  vatRates,
  type VatBasis,
  type VatRate,
} from '../../lib/misc/vat'

const input = ref('100,00')
const rate = ref<VatRate>(23)
const basis = ref<VatBasis>('net')
const result = computed(() => calculateVat(input.value, rate.value, basis.value))

const basisLabel: Record<VatBasis, string> = {
  net: 'Kwota netto',
  gross: 'Kwota brutto',
}

function onRate(event: Event) {
  const value = Number((event.target as HTMLSelectElement).value)
  if (isVatRate(value)) rate.value = value
}

function onBasis(event: Event) {
  const value = (event.target as HTMLSelectElement).value
  if (isVatBasis(value)) basis.value = value
}
</script>

<template>
  <ToolLayout>
    <ToolPanel
      title="Dane wejściowe"
      icon="sliders-horizontal"
    >
      <div class="row">
        <UiField
          v-slot="{ id }"
          label="Kwota"
        >
          <input
            :id="id"
            v-model="input"
            class="ui-input mono"
            inputmode="decimal"
            spellcheck="false"
          >
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Stawka"
        >
          <select
            :id="id"
            class="ui-select"
            :value="rate"
            @change="onRate"
          >
            <option
              v-for="item in vatRates"
              :key="item"
              :value="item"
            >
              {{ item }}%
            </option>
          </select>
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Podana kwota to"
        >
          <select
            :id="id"
            class="ui-select"
            :value="basis"
            @change="onBasis"
          >
            <option
              v-for="item in vatBases"
              :key="item"
              :value="item"
            >
              {{ basisLabel[item] }}
            </option>
          </select>
        </UiField>
      </div>
    </ToolPanel>
    <ToolPanel
      title="Wynik"
      icon="table-2"
    >
      <ToolBanner
        v-if="!result.ok"
        class="message-error"
        tone="error"
      >
        {{ result.error }}
      </ToolBanner>
      <dl
        v-else
        class="stats"
      >
        <div>
          <dt>Netto</dt>
          <dd>{{ result.breakdown.net }}</dd>
        </div>
        <div>
          <dt>VAT</dt>
          <dd>{{ result.breakdown.vat }}</dd>
        </div>
        <div>
          <dt>Brutto</dt>
          <dd>{{ result.breakdown.gross }}</dd>
        </div>
      </dl>
    </ToolPanel>
  </ToolLayout>
</template>
