<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { computed, ref } from 'vue'
import ToolBanner from '../../components/ui/ToolBanner.vue'
import UiField from '../../components/ui/UiField.vue'
import { addWorkingDays, polishHolidays, workingDaysBetween } from '../../lib/misc/workdays'

const from = ref('2026-11-09')
const to = ref('2026-11-13')
const extra = ref(5)
const between = computed(() => workingDaysBetween(from.value, to.value))
const added = computed(() => addWorkingDays(from.value, extra.value))
const year = computed(() => Number(from.value.slice(0, 4)) || 2026)
const holidays = computed(() => polishHolidays(year.value))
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
          label="Data początkowa"
        >
          <input
            :id="id"
            v-model="from"
            class="ui-input"
            type="date"
          >
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Data końcowa"
        >
          <input
            :id="id"
            v-model="to"
            class="ui-input"
            type="date"
          >
        </UiField>
      </div>
    </ToolPanel>
    <ToolPanel
      title="Wynik"
      icon="table-2"
    >
      <ToolBanner
        v-if="!between.ok"
        class="message-error"
        tone="error"
      >
        {{ between.error }}
      </ToolBanner>
      <dl
        v-else
        class="stats"
      >
        <div>
          <dt>Dni robocze między datami</dt>
          <dd>{{ between.days }}</dd>
        </div>
      </dl>
      <p
        v-if="between.ok && between.holidays.length"
        class="hint"
      >
        Święta w tym zakresie: {{ between.holidays.map((holiday) => `${holiday.date} ${holiday.name}`).join('; ') }}.
      </p>
      <p class="hint">
        Liczone są dni robocze po dacie początkowej, do końcowej włącznie. Weekendy i święta ustawowe nie wchodzą.
      </p>
      <UiField
        v-slot="{ id }"
        label="Dodaj dni robocze do daty początkowej"
      >
        <input
          :id="id"
          v-model.number="extra"
          class="ui-input"
          type="number"
          step="1"
        >
      </UiField>
      <ToolBanner
        v-if="!added.ok"
        class="message-error"
        tone="error"
      >
        {{ added.error }}
      </ToolBanner>
      <p v-else>
        Wypada: <strong>{{ added.date }}</strong>
      </p>
      <h2>Święta w {{ year }}</h2>
      <ul class="match-list">
        <li
          v-for="holiday in holidays"
          :key="holiday.date + holiday.name"
        >
          {{ holiday.date }} — {{ holiday.name }}
        </li>
      </ul>
    </ToolPanel>
  </ToolLayout>
</template>
