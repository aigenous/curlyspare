<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { computed, ref } from 'vue'
import CopyButton from '../../components/CopyButton.vue'
import ActionBar from '../../components/ui/ActionBar.vue'
import UiField from '../../components/ui/UiField.vue'
import UiSegmented from '../../components/ui/UiSegmented.vue'
import { convertCase, isCaseMode, type CaseMode } from '../../lib/misc/case'

const input = ref('Zażółć gęślą jaźń')
const mode = ref<CaseMode>('title')
const output = computed(() => convertCase(input.value, mode.value))

const options: { id: CaseMode; label: string }[] = [
  { id: 'upper', label: 'Wielkie litery' },
  { id: 'lower', label: 'Małe litery' },
  { id: 'sentence', label: 'Zdanie' },
  { id: 'title', label: 'Tytuł' },
  { id: 'camel', label: 'camelCase' },
  { id: 'snake', label: 'snake_case' },
  { id: 'kebab', label: 'kebab-case' },
]

const modeOptions = options.map((option) => ({
  value: option.id,
  label: option.label,
}))

function onMode(value: string) {
  if (isCaseMode(value)) mode.value = value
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
        label="Tekst"
      >
        <textarea
          :id="id"
          v-model="input"
          class="ui-textarea"
          rows="6"
        />
      </UiField>
      <p class="hint">
        Wielkość
      </p>
      <UiSegmented
        :model-value="mode"
        :options="modeOptions"
        label="Wielkość"
        @update:model-value="onMode"
      />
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
          class="ui-textarea"
          rows="6"
          readonly
          :value="output"
        />
      </UiField>
      <ActionBar>
        <CopyButton :text="output" />
      </ActionBar>
    </ToolPanel>
  </ToolLayout>
</template>
