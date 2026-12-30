<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { computed, ref } from 'vue'
import CopyButton from '../../components/CopyButton.vue'
import ActionBar from '../../components/ui/ActionBar.vue'
import UiField from '../../components/ui/UiField.vue'
import UiSegmented from '../../components/ui/UiSegmented.vue'
import { convertEntities, entityModes, isEntityMode, type EntityMode } from '../../lib/misc/entities'

const input = ref('<p>Zażółć & jaźń</p>')
const mode = ref<EntityMode>('encode')
const output = computed(() => convertEntities(input.value, mode.value))

const modeLabel: Record<EntityMode, string> = {
  encode: 'Koduj',
  decode: 'Dekoduj',
}

const modeOptions = entityModes.map((item) => ({
  value: item,
  label: modeLabel[item],
}))

function onMode(value: string) {
  if (isEntityMode(value)) mode.value = value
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
          class="ui-textarea mono"
          rows="6"
          spellcheck="false"
        />
      </UiField>
      <p class="hint">
        Kierunek
      </p>
      <UiSegmented
        :model-value="mode"
        :options="modeOptions"
        label="Kierunek"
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
          class="ui-textarea mono"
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
