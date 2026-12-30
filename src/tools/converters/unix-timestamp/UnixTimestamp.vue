<script setup lang="ts">
import ToolLayout from '../../../components/tool/ToolLayout.vue'
import ToolPanel from '../../../components/tool/ToolPanel.vue'
import { ref } from 'vue'
import {
  COMMON_TIME_ZONES,
  DEFAULT_TIME_ZONE,
  currentUnixView,
  unixToZoned,
  zonedToUnix,
  type UnixUnit,
  type UnixView,
} from '../../../lib/converters/timestamp'
import type { Result } from '../../../lib/converters/result'
import ActionBar from '../../../components/ui/ActionBar.vue'
import ToolBanner from '../../../components/ui/ToolBanner.vue'
import UiButton from '../../../components/ui/UiButton.vue'
import UiField from '../../../components/ui/UiField.vue'

const zone = ref(DEFAULT_TIME_ZONE)
const unixInput = ref('')
const unit = ref<UnixUnit>('auto')
const dateInput = ref('')
const view = ref<UnixView | null>(null)
const error = ref('')

function show(result: Result<UnixView>): void {
  if (!result.ok) {
    view.value = null
    error.value = result.error
    return
  }
  error.value = ''
  view.value = result.value
}

function fromUnix(): void {
  show(unixToZoned(unixInput.value, { unit: unit.value, timeZone: zone.value }))
}

function fromDate(): void {
  show(zonedToUnix(dateInput.value, { timeZone: zone.value }))
}

function useNow(): void {
  const result = currentUnixView(zone.value)
  if (!result.ok) {
    error.value = result.error
    view.value = null
    return
  }
  unixInput.value = String(Math.trunc(result.value.seconds))
  show(result)
}
</script>

<template>
  <ToolLayout>
    <ToolPanel
      title="Dane wejściowe"
      icon="sliders-horizontal"
    >
      <UiField
        v-slot="{ id }"
        label="Strefa czasowa"
      >
        <input
          :id="id"
          v-model="zone"
          class="ui-input"
          type="text"
          list="strefy-czasu"
          spellcheck="false"
          autocomplete="off"
        >
      </UiField>
      <datalist id="strefy-czasu">
        <option
          v-for="item in COMMON_TIME_ZONES"
          :key="item"
          :value="item"
        >
          {{ item }}
        </option>
      </datalist>
      <div class="cv-split">
        <section class="cv">
          <h2>Znacznik na datę</h2>
          <UiField
            v-slot="{ id }"
            label="Znacznik Unix"
          >
            <input
              :id="id"
              v-model="unixInput"
              class="ui-input"
              type="text"
              inputmode="decimal"
              spellcheck="false"
              autocomplete="off"
              @keydown.enter.prevent="fromUnix"
            >
          </UiField>
          <UiField
            v-slot="{ id }"
            label="Jednostka"
          >
            <select
              :id="id"
              v-model="unit"
              class="ui-select cv-narrow"
            >
              <option value="auto">
                automatycznie
              </option>
              <option value="seconds">
                sekundy
              </option>
              <option value="milliseconds">
                milisekundy
              </option>
            </select>
          </UiField>
          <ActionBar>
            <UiButton
              variant="primary"
              @click="fromUnix"
            >
              Przelicz na datę
            </UiButton>
            <UiButton @click="useNow">
              Bieżący czas
            </UiButton>
          </ActionBar>
        </section>
        <section class="cv">
          <h2>Data na znacznik</h2>
          <UiField
            v-slot="{ id }"
            label="Data lokalna"
          >
            <input
              :id="id"
              v-model="dateInput"
              class="ui-input"
              type="text"
              spellcheck="false"
              autocomplete="off"
              placeholder="2024-01-15 12:00:00"
              @keydown.enter.prevent="fromDate"
            >
          </UiField>
          <p class="cv-note">
            Bez strefy w tekście data jest liczona w wybranej strefie. Można podać też znacznik z Z albo przesunięciem, na przykład 2024-01-15T11:00:00Z.
          </p>
          <ActionBar>
            <UiButton
              variant="primary"
              @click="fromDate"
            >
              Przelicz na Unix
            </UiButton>
          </ActionBar>
        </section>
      </div>
      <ToolBanner
        v-if="error"
        tone="error"
      >
        {{ error }}
      </ToolBanner>
    </ToolPanel>
    <ToolPanel
      title="Wynik"
      icon="table-2"
    >
      <dl
        v-if="view"
        class="cv-meta"
      >
        <div>
          <dt>UTC</dt>
          <dd>{{ view.isoUtc }}</dd>
        </div>
        <div>
          <dt>Czas lokalny</dt>
          <dd>{{ view.local }}</dd>
        </div>
        <div>
          <dt>Sekundy</dt>
          <dd>{{ view.seconds }}</dd>
        </div>
        <div>
          <dt>Milisekundy</dt>
          <dd>{{ view.milliseconds }}</dd>
        </div>
      </dl>
      <p
        v-if="view?.ambiguous"
        class="cv-note"
      >
        Ta godzina wypada dwa razy. Wybrano wcześniejszą chwilę.
      </p>
    </ToolPanel>
  </ToolLayout>
</template>

<style
  scoped
  src="../tool.css"
></style>
