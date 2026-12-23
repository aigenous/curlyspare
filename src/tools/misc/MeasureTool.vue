<script setup lang="ts">
import { computed, ref } from 'vue'
import { convertMeasure, measureUnits } from '../../lib/misc/measure'

const amount = ref('1')
const from = ref('m')
const to = ref('cm')
const result = computed(() => convertMeasure(amount.value, from.value, to.value))
</script>

<template>
  <div class="stack">
    <div class="row">
      <label>
        Wartość
        <input
          v-model="amount"
          class="input mono"
          inputmode="decimal"
        >
      </label>
      <label>
        Z
        <select
          v-model="from"
          class="input"
        >
          <option
            v-for="unit in measureUnits"
            :key="unit.id"
            :value="unit.id"
          >
            {{ unit.label }} ({{ unit.id }})
          </option>
        </select>
      </label>
      <label>
        Na
        <select
          v-model="to"
          class="input"
        >
          <option
            v-for="unit in measureUnits"
            :key="`to-${unit.id}`"
            :value="unit.id"
          >
            {{ unit.label }} ({{ unit.id }})
          </option>
        </select>
      </label>
    </div>
    <p
      v-if="!result.ok"
      class="message-error"
      role="alert"
    >
      {{ result.error }}
    </p>
    <p
      v-else
      class="mono"
    >
      {{ result.text }} {{ to }}
    </p>
  </div>
</template>
