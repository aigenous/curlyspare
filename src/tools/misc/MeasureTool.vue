<script setup lang="ts">
import { computed, ref } from 'vue'
import ToolBanner from '../../components/ui/ToolBanner.vue'
import UiField from '../../components/ui/UiField.vue'
import { convertMeasure, measureUnits } from '../../lib/misc/measure'

const amount = ref('1')
const from = ref('m')
const to = ref('cm')
const result = computed(() => convertMeasure(amount.value, from.value, to.value))
</script>

<template>
  <div class="stack">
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
        >
      </UiField>
      <UiField
        v-slot="{ id }"
        label="Z"
      >
        <select
          :id="id"
          v-model="from"
          class="ui-select"
        >
          <option
            v-for="unit in measureUnits"
            :key="unit.id"
            :value="unit.id"
          >
            {{ unit.label }} ({{ unit.id }})
          </option>
        </select>
      </UiField>
      <UiField
        v-slot="{ id }"
        label="Na"
      >
        <select
          :id="id"
          v-model="to"
          class="ui-select"
        >
          <option
            v-for="unit in measureUnits"
            :key="`to-${unit.id}`"
            :value="unit.id"
          >
            {{ unit.label }} ({{ unit.id }})
          </option>
        </select>
      </UiField>
    </div>
    <ToolBanner
      v-if="!result.ok"
      class="message-error"
      tone="error"
    >
      {{ result.error }}
    </ToolBanner>
    <p
      v-else
      class="mono"
    >
      {{ result.text }} {{ to }}
    </p>
  </div>
</template>
