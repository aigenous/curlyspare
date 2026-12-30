<script setup lang="ts">
import ToolLayout from '../../../components/tool/ToolLayout.vue'
import ToolPanel from '../../../components/tool/ToolPanel.vue'
import { ref } from 'vue'
import CopyButton from '../../../components/CopyButton.vue'
import ActionBar from '../../../components/ui/ActionBar.vue'
import ToolBanner from '../../../components/ui/ToolBanner.vue'
import UiButton from '../../../components/ui/UiButton.vue'
import UiField from '../../../components/ui/UiField.vue'
import { validateJsonSchema } from '../../../lib/converters/schema'

const data = ref('')
const schema = ref('')
const status = ref('')
const error = ref('')

function run(): void {
  const result = validateJsonSchema(data.value, schema.value)
  if (!result.ok) {
    status.value = ''
    error.value = result.error
    return
  }
  error.value = ''
  status.value = result.value
}
</script>

<template>
  <ToolLayout>
    <ToolPanel
      title="Dane wejściowe"
      icon="sliders-horizontal"
    >
      <p class="hint">
        Sprawdzenie zostaje w przeglądarce. Schemat i dane nie są wysyłane.
      </p>
      <UiField
        v-slot="{ id }"
        label="Dane JSON"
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
        label="JSON Schema"
      >
        <textarea
          :id="id"
          v-model="schema"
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
          Sprawdź
        </UiButton>
      </ActionBar>
    </ToolPanel>
    <ToolPanel
      title="Wynik"
      icon="table-2"
    >
      <ToolBanner
        v-if="error"
        tone="error"
      >
        {{ error }}
      </ToolBanner>
      <ToolBanner
        v-if="status"
        tone="ok"
      >
        {{ status }}
      </ToolBanner>
      <p
        v-if="!error && !status"
        class="hint"
      >
        Wynik pojawi się tutaj po sprawdzeniu.
      </p>
      <ActionBar>
        <CopyButton :text="status || error" />
      </ActionBar>
    </ToolPanel>
  </ToolLayout>
</template>
