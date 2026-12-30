<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { computed, ref } from 'vue'
import ClientOnly from '../../components/ClientOnly.vue'
import ToolBanner from '../../components/ui/ToolBanner.vue'
import UiField from '../../components/ui/UiField.vue'
import { explainCron } from '../../lib/misc/cron'

const expression = ref('*/15 9-17 * * 1-5')
const result = computed(() => explainCron(expression.value))
</script>

<template>
  <ToolLayout>
    <ToolPanel
      title="Dane wejściowe"
      icon="sliders-horizontal"
    >
      <UiField
        v-slot="{ id }"
        label="Wyrażenie cron"
      >
        <input
          :id="id"
          v-model="expression"
          class="ui-input mono"
          spellcheck="false"
          placeholder="*/15 9-17 * * 1-5"
        >
      </UiField>
      <p class="hint">
        Pięć pól, czas Europe/Warsaw. Gdy podane są i dzień miesiąca, i dzień tygodnia, wystarczy jedno z nich.
      </p>
    </ToolPanel>
    <ToolPanel
      title="Wynik"
      icon="table-2"
    >
      <ClientOnly>
        <ToolBanner
          v-if="!result.ok"
          class="message-error"
          tone="error"
        >
          {{ result.error }}
        </ToolBanner>
        <template v-else>
          <p>{{ result.summary }}</p>
          <ol class="match-list">
            <li
              v-for="run in result.runs"
              :key="run"
            >
              {{ run }}
            </li>
          </ol>
        </template>
        <template #fallback>
          <p class="hint">
            Kolejne uruchomienia liczone są w przeglądarce, według Europe/Warsaw.
          </p>
        </template>
      </ClientOnly>
    </ToolPanel>
  </ToolLayout>
</template>
