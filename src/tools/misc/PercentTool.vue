<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { computed, ref } from 'vue'
import ToolBanner from '../../components/ui/ToolBanner.vue'
import { adjustPercent, percentChange, percentOf, ratioPercent } from '../../lib/misc/percent'

const percent = ref('20')
const ofWhole = ref('150')
const part = ref('30')
const ratioWhole = ref('150')
const from = ref('80')
const to = ref('100')
const base = ref('200')
const delta = ref('10')

const share = computed(() => percentOf(percent.value, ofWhole.value))
const ratio = computed(() => ratioPercent(part.value, ratioWhole.value))
const change = computed(() => percentChange(from.value, to.value))
const added = computed(() => adjustPercent(base.value, delta.value, 'add'))
const removed = computed(() => adjustPercent(base.value, delta.value, 'subtract'))
</script>

<template>
  <ToolLayout>
    <ToolPanel
      title="Dane wejściowe"
      icon="sliders-horizontal"
    >
      <div class="row">
        <label>
          Procent
          <input
            v-model="percent"
            class="ui-input"
            inputmode="decimal"
          >
        </label>
        <label>
          Z liczby
          <input
            v-model="ofWhole"
            class="ui-input"
            inputmode="decimal"
          >
        </label>
      </div>
      <p v-if="share.ok">
        Wynik: <strong>{{ share.text }}</strong>
      </p>
      <ToolBanner
        v-else
        class="message-error"
        tone="error"
      >
        {{ share.error }}
      </ToolBanner>
      <div class="row">
        <label>
          Część
          <input
            v-model="part"
            class="ui-input"
            inputmode="decimal"
          >
        </label>
        <label>
          Całość
          <input
            v-model="ratioWhole"
            class="ui-input"
            inputmode="decimal"
          >
        </label>
      </div>
      <p v-if="ratio.ok">
        To jest <strong>{{ ratio.text }}%</strong> całości.
      </p>
      <ToolBanner
        v-else
        class="message-error"
        tone="error"
      >
        {{ ratio.error }}
      </ToolBanner>
      <div class="row">
        <label>
          Było
          <input
            v-model="from"
            class="ui-input"
            inputmode="decimal"
          >
        </label>
        <label>
          Jest
          <input
            v-model="to"
            class="ui-input"
            inputmode="decimal"
          >
        </label>
      </div>
      <p v-if="change.ok">
        Zmiana: <strong>{{ change.text }}%</strong>
      </p>
      <ToolBanner
        v-else
        class="message-error"
        tone="error"
      >
        {{ change.error }}
      </ToolBanner>
      <div class="row">
        <label>
          Podstawa
          <input
            v-model="base"
            class="ui-input"
            inputmode="decimal"
          >
        </label>
        <label>
          Procent zmiany
          <input
            v-model="delta"
            class="ui-input"
            inputmode="decimal"
          >
        </label>
      </div>
    </ToolPanel>
    <ToolPanel
      title="Wynik"
      icon="table-2"
    >
      <dl
        v-if="added.ok && removed.ok"
        class="stats"
      >
        <div>
          <dt>Po dodaniu</dt>
          <dd>{{ added.text }}</dd>
        </div>
        <div>
          <dt>Po odjęciu</dt>
          <dd>{{ removed.text }}</dd>
        </div>
      </dl>
    </ToolPanel>
  </ToolLayout>
</template>
