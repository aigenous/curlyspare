<script setup lang="ts">
import ToolLayout from '../../../components/tool/ToolLayout.vue'
import ToolPanel from '../../../components/tool/ToolPanel.vue'
import { ref } from 'vue'
import CopyButton from '../../../components/CopyButton.vue'
import ActionBar from '../../../components/ui/ActionBar.vue'
import ToolBanner from '../../../components/ui/ToolBanner.vue'
import UiButton from '../../../components/ui/UiButton.vue'
import UiField from '../../../components/ui/UiField.vue'
import { jsonToTypeScript } from '../../../lib/converters/typescript'

const source = ref('')
const rootName = ref('Root')
const output = ref('')
const error = ref('')

function run(): void {
  const result = jsonToTypeScript(source.value, rootName.value.trim() || 'Root')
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
      <UiField
        v-slot="{ id }"
        label="Nazwa głównego typu"
      >
        <input
          :id="id"
          v-model="rootName"
          class="ui-input mono"
          type="text"
          spellcheck="false"
          autocomplete="off"
        >
      </UiField>
      <UiField
        v-slot="{ id }"
        label="Przykładowy JSON"
      >
        <textarea
          :id="id"
          v-model="source"
          class="ui-textarea mono"
          rows="10"
          spellcheck="false"
          autocomplete="off"
          @keydown.ctrl.enter.prevent="run"
          @keydown.meta.enter.prevent="run"
        />
      </UiField>
      <ActionBar>
        <UiButton
          variant="primary"
          @click="run"
        >
          Zbuduj interfejsy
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
        label="TypeScript"
      >
        <textarea
          :id="id"
          class="ui-textarea mono"
          rows="12"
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
