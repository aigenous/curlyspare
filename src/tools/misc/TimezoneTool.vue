<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { computed, ref } from 'vue'
import ToolBanner from '../../components/ui/ToolBanner.vue'
import UiField from '../../components/ui/UiField.vue'
import { commonTimeZones, convertTimeZone, isTimeZone } from '../../lib/misc/timezone'

const date = ref('2026-01-15')
const time = ref('12:00')
const fromZone = ref('Europe/Warsaw')
const toZone = ref('America/New_York')
const customFrom = ref('')
const customTo = ref('')
const result = computed(() =>
  convertTimeZone(date.value, time.value, customFrom.value.trim() || fromZone.value, customTo.value.trim() || toZone.value),
)

function onZone(event: Event, target: 'from' | 'to') {
  const value = (event.target as HTMLSelectElement).value
  if (!isTimeZone(value)) return
  if (target === 'from') fromZone.value = value
  else toZone.value = value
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
          label="Data"
        >
          <input
            :id="id"
            v-model="date"
            class="ui-input"
            type="date"
          >
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Godzina"
        >
          <input
            :id="id"
            v-model="time"
            class="ui-input"
            type="time"
          >
        </UiField>
      </div>
      <div class="row">
        <UiField
          v-slot="{ id }"
          label="Strefa źródłowa"
        >
          <select
            :id="id"
            class="ui-select"
            :value="fromZone"
            @change="onZone($event, 'from')"
          >
            <option
              v-for="zone in commonTimeZones"
              :key="zone"
              :value="zone"
            >
              {{ zone }}
            </option>
          </select>
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Inna strefa źródłowa"
        >
          <input
            :id="id"
            v-model="customFrom"
            class="ui-input mono"
            spellcheck="false"
            placeholder="np. Pacific/Auckland"
          >
        </UiField>
      </div>
      <div class="row">
        <UiField
          v-slot="{ id }"
          label="Strefa docelowa"
        >
          <select
            :id="id"
            class="ui-select"
            :value="toZone"
            @change="onZone($event, 'to')"
          >
            <option
              v-for="zone in commonTimeZones"
              :key="zone"
              :value="zone"
            >
              {{ zone }}
            </option>
          </select>
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Inna strefa docelowa"
        >
          <input
            :id="id"
            v-model="customTo"
            class="ui-input mono"
            spellcheck="false"
            placeholder="np. Asia/Singapore"
          >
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
          <dt>{{ result.source.zone }}</dt>
          <dd>{{ result.source.date }} {{ result.source.time }}</dd>
        </div>
        <div>
          <dt>{{ result.target.zone }}</dt>
          <dd>{{ result.target.date }} {{ result.target.time }}</dd>
        </div>
        <div>
          <dt>Przesunięcie</dt>
          <dd>{{ result.source.offset }} → {{ result.target.offset }}</dd>
        </div>
      </dl>
      <ToolBanner
        v-if="result.ok && result.note"
        tone="info"
      >
        {{ result.note }}
      </ToolBanner>
    </ToolPanel>
  </ToolLayout>
</template>
