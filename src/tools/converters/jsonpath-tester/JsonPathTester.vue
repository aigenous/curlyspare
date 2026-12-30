<script setup lang="ts">
import ToolLayout from '../../../components/tool/ToolLayout.vue'
import ToolPanel from '../../../components/tool/ToolPanel.vue'
import { ref } from 'vue'
import CopyButton from '../../../components/CopyButton.vue'
import ActionBar from '../../../components/ui/ActionBar.vue'
import ToolBanner from '../../../components/ui/ToolBanner.vue'
import UiButton from '../../../components/ui/UiButton.vue'
import UiField from '../../../components/ui/UiField.vue'
import { queryJsonPath } from '../../../lib/converters/jsonpath'

const data = ref('')
const path = ref('$.store.book[*].title')
const output = ref('')
const error = ref('')

function run(): void {
  const result = queryJsonPath(data.value, path.value)
  if (!result.ok) {
    output.value = ''
    error.value = result.error
    return
  }
  error.value = ''
  output.value = result.value
}
</script>

<template>
  <ToolLayout>
    <ToolPanel
      title="Dane wejściowe"
      icon="sliders-horizontal"
    >
      <p class="hint">
        Zapytanie zostaje w przeglądarce. Obsługiwane są ścieżki, filtry, wycinki i zejście rekurencyjne.
      </p>
      <UiField
        v-slot="{ id }"
        label="JSON"
      >
        <textarea
          :id="id"
          v-model="data"
          class="ui-textarea mono"
          rows="8"
          spellcheck="false"
          autocomplete="off"
        />
      </UiField>
      <UiField
        v-slot="{ id }"
        label="JSONPath"
      >
        <input
          :id="id"
          v-model="path"
          class="ui-input mono"
          type="text"
          spellcheck="false"
          autocomplete="off"
          @keydown.enter.prevent="run"
        >
      </UiField>
      <ActionBar>
        <UiButton
          variant="primary"
          @click="run"
        >
          Szukaj
        </UiButton>
      </ActionBar>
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
      <UiField
        v-slot="{ id }"
        label="Trafienia"
      >
        <textarea
          :id="id"
          class="ui-textarea mono"
          rows="8"
          readonly
          spellcheck="false"
          :value="output"
        />
      </UiField>
      <ActionBar>
        <CopyButton :text="output" />
      </ActionBar>
    </ToolPanel>
  </ToolLayout>
</template>
