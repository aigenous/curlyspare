<script setup lang="ts">
import ToolLayout from '../../../components/tool/ToolLayout.vue'
import ToolPanel from '../../../components/tool/ToolPanel.vue'
import { ref } from 'vue'
import CopyButton from '../../../components/CopyButton.vue'
import ActionBar from '../../../components/ui/ActionBar.vue'
import ToolBanner from '../../../components/ui/ToolBanner.vue'
import UiButton from '../../../components/ui/UiButton.vue'
import UiField from '../../../components/ui/UiField.vue'
import { curlToCode } from '../../../lib/converters/curl'

const source = ref('')
const fetchCode = ref('')
const axiosCode = ref('')
const error = ref('')

function run(): void {
  const result = curlToCode(source.value)
  if (!result.ok) {
    fetchCode.value = ''
    axiosCode.value = ''
    error.value = result.error
    return
  }
  error.value = ''
  fetchCode.value = result.value.fetch
  axiosCode.value = result.value.axios
}
</script>

<template>
  <ToolLayout>
    <ToolPanel
      title="Dane wejściowe"
      icon="sliders-horizontal"
    >
      <p class="hint">
        Parser czyta metodę, adres, nagłówki, treść, -G, --json i podstawowe uwierzytelnienie.
      </p>
      <UiField
        v-slot="{ id }"
        label="Polecenie curl"
      >
        <textarea
          :id="id"
          v-model="source"
          class="ui-textarea mono"
          rows="8"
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
          Zamień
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
        label="fetch"
      >
        <textarea
          :id="id"
          class="ui-textarea mono"
          rows="8"
          readonly
          spellcheck="false"
          :value="fetchCode"
        />
      </UiField>
      <ActionBar>
        <CopyButton :text="fetchCode" />
      </ActionBar>
      <UiField
        v-slot="{ id }"
        label="axios"
      >
        <textarea
          :id="id"
          class="ui-textarea mono"
          rows="8"
          readonly
          spellcheck="false"
          :value="axiosCode"
        />
      </UiField>
      <ActionBar>
        <CopyButton :text="axiosCode" />
      </ActionBar>
    </ToolPanel>
  </ToolLayout>
</template>
