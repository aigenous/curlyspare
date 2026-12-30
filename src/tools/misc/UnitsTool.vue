<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { computed, ref } from 'vue'
import ToolBanner from '../../components/ui/ToolBanner.vue'
import UiField from '../../components/ui/UiField.vue'
import { convertData, dataUnits, isDataUnit, type DataUnit } from '../../lib/misc/units'

const amount = ref('1,5')
const unit = ref<DataUnit>('KiB')
const result = computed(() => convertData(amount.value, unit.value))

function onUnit(event: Event) {
  const value = (event.target as HTMLSelectElement).value
  if (isDataUnit(value)) unit.value = value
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
          label="Wartość"
        >
          <input
            :id="id"
            v-model="amount"
            class="ui-input mono"
            inputmode="decimal"
            spellcheck="false"
          >
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Jednostka"
        >
          <select
            :id="id"
            class="ui-select"
            :value="unit"
            @change="onUnit"
          >
            <option
              v-for="item in dataUnits"
              :key="item.id"
              :value="item.id"
            >
              {{ item.id }}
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
        <div
          v-for="item in result.values"
          :key="item.id"
        >
          <dt>{{ item.id }}</dt>
          <dd>{{ item.text }}</dd>
        </div>
      </dl>
      <p class="hint">
        KB to 1000 bajtów, KiB to 1024 bajty. Ułamek jest zaokrąglany do pełnego bajta.
      </p>
    </ToolPanel>
  </ToolLayout>
</template>
