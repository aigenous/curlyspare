<script setup lang="ts">
import ToolLayout from '../../../components/tool/ToolLayout.vue'
import ToolPanel from '../../../components/tool/ToolPanel.vue'
import { ref } from 'vue'
import CopyButton from '../../../components/CopyButton.vue'
import ActionBar from '../../../components/ui/ActionBar.vue'
import ToolBanner from '../../../components/ui/ToolBanner.vue'
import UiButton from '../../../components/ui/UiButton.vue'
import UiField from '../../../components/ui/UiField.vue'
import { jsonToXml, xmlToJson } from '../../../lib/converters/xml-json'

const source = ref('')
const output = ref('')
const error = ref('')

function show(result: { ok: true; value: string } | { ok: false; error: string }): void {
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
        Atrybuty dostają przedrostek @, tekst mieszany ląduje w #text, a powtórzone elementy stają się tablicą.
      </p>
      <UiField
        v-slot="{ id }"
        label="XML albo JSON"
      >
        <textarea
          :id="id"
          v-model="source"
          class="ui-textarea mono"
          rows="10"
          spellcheck="false"
          autocomplete="off"
        />
      </UiField>
      <ActionBar>
        <UiButton
          variant="primary"
          @click="show(xmlToJson(source))"
        >
          XML na JSON
        </UiButton>
        <UiButton @click="show(jsonToXml(source))">
          JSON na XML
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
        label="Wynik"
      >
        <textarea
          :id="id"
          class="ui-textarea mono"
          rows="10"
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
