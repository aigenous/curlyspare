<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { computed, ref } from 'vue'
import UiField from '../../components/ui/UiField.vue'
import UiSegmented from '../../components/ui/UiSegmented.vue'
import { diffModes, diffText, isDiffMode, type DiffMode } from '../../lib/misc/diff'

const before = ref('ala\nma\nkota')
const after = ref('ala\nnie ma\nkota')
const mode = ref<DiffMode>('line')
const chunks = computed(() => diffText(before.value, after.value, mode.value))

const modeLabel: Record<DiffMode, string> = {
  line: 'Linie',
  word: 'Słowa',
}

const modeOptions = diffModes.map((item) => ({
  value: item,
  label: modeLabel[item],
}))

function onMode(value: string) {
  if (isDiffMode(value)) mode.value = value
}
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
          label="Było"
        >
          <textarea
            :id="id"
            v-model="before"
            class="ui-textarea"
            rows="8"
            spellcheck="false"
          />
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Jest"
        >
          <textarea
            :id="id"
            v-model="after"
            class="ui-textarea"
            rows="8"
            spellcheck="false"
          />
        </UiField>
      </div>
      <p class="hint">
        Tryb
      </p>
      <UiSegmented
        :model-value="mode"
        :options="modeOptions"
        label="Tryb"
        @update:model-value="onMode"
      />
    </ToolPanel>
    <ToolPanel
      title="Wynik"
      icon="table-2"
    >
      <div
        class="preview"
        aria-live="polite"
      >
        <span
          v-for="(chunk, index) in chunks"
          :key="index"
          :class="chunk.kind === 'equal' ? undefined : `diff-${chunk.kind}`"
        >{{ chunk.value }}</span>
      </div>
    </ToolPanel>
  </ToolLayout>
</template>
