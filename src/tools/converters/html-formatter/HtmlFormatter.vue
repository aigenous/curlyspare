<script setup lang="ts">
import ToolLayout from '../../../components/tool/ToolLayout.vue'
import ToolPanel from '../../../components/tool/ToolPanel.vue'
import { computed, onMounted, ref } from 'vue'
import ToolBanner from '../../../components/ui/ToolBanner.vue'
import UiField from '../../../components/ui/UiField.vue'
import { formatHtml } from '../../../lib/misc/html-format'
import { takePaste } from '../../../lib/paste-handoff'

const source = ref('<div><p>CurlySpare</p></div>')
const result = computed(() => formatHtml(source.value))

onMounted(() => {
  const pasted = takePaste()
  if (pasted) source.value = pasted
})
</script>

<template>
  <ToolLayout>
    <ToolPanel
      title="Dane wejściowe"
      icon="sliders-horizontal"
    >
      <UiField
        v-slot="{ id }"
        label="HTML"
      >
        <textarea
          :id="id"
          v-model="source"
          class="ui-textarea mono"
          rows="8"
          spellcheck="false"
        />
      </UiField>
    </ToolPanel>
    <ToolPanel
      title="Wynik"
      icon="table-2"
    >
      <ToolBanner
        v-if="!result.ok"
        tone="error"
      >
        {{ result.error }}
      </ToolBanner>
      <UiField
        v-else
        v-slot="{ id }"
        label="Wynik"
      >
        <textarea
          :id="id"
          class="ui-textarea mono"
          rows="10"
          readonly
          :value="result.html"
        />
      </UiField>
    </ToolPanel>
  </ToolLayout>
</template>
