<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { computed, ref } from 'vue'
import ToolBanner from '../../components/ui/ToolBanner.vue'
import UiField from '../../components/ui/UiField.vue'
import { dateSpan } from '../../lib/misc/dates'

const from = ref('1990-05-15')
const to = ref('2026-11-11')
const result = computed(() => dateSpan(from.value, to.value))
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
          label="Data początkowa albo urodzenia"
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
        v-if="!result.ok"
        class="message-error"
        tone="error"
      >
        {{ result.error }}
      </ToolBanner>
      <template v-else>
        <p>{{ result.span.words }}</p>
        <dl class="stats">
          <div>
            <dt>Lata</dt>
            <dd>{{ result.span.years }}</dd>
          </div>
          <div>
            <dt>Miesiące</dt>
            <dd>{{ result.span.months }}</dd>
          </div>
          <div>
            <dt>Dni</dt>
            <dd>{{ result.span.days }}</dd>
          </div>
          <div>
            <dt>Dni łącznie</dt>
            <dd>{{ result.span.totalDays }}</dd>
          </div>
        </dl>
      </template>
    </ToolPanel>
  </ToolLayout>
</template>
