<script setup lang="ts">
import ToolLayout from '../../../components/tool/ToolLayout.vue'
import ToolPanel from '../../../components/tool/ToolPanel.vue'
import { ref } from 'vue'
import { jsonToYaml, yamlToJson } from '../../../lib/converters/yaml'
import CopyButton from '../../../components/CopyButton.vue'
import ActionBar from '../../../components/ui/ActionBar.vue'
import ToolBanner from '../../../components/ui/ToolBanner.vue'
import UiButton from '../../../components/ui/UiButton.vue'
import UiField from '../../../components/ui/UiField.vue'

const source = ref('')
const output = ref('')
const error = ref('')

function apply(result: { ok: true; value: string } | { ok: false; error: string }): void {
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
      <p class="cv-note">
        YAML 1.2 jest czytany lokalnie. Wynik JSON na YAML ma wcięcie 2 spacje.
      </p>
      <UiField
        v-slot="{ id }"
        label="JSON albo YAML"
      >
        <textarea
          :id="id"
          v-model="source"
          class="ui-textarea cv-area"
          spellcheck="false"
          autocomplete="off"
          autocapitalize="off"
        />
      </UiField>
      <ActionBar>
        <UiButton
          variant="primary"
          @click="apply(jsonToYaml(source))"
        >
          JSON na YAML
        </UiButton>
        <UiButton @click="apply(yamlToJson(source))">
          YAML na JSON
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
          class="ui-textarea cv-area cv-output"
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

<style
  scoped
  src="../tool.css"
></style>
