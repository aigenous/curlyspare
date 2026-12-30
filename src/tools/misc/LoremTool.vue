<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { ref } from 'vue'
import CopyButton from '../../components/CopyButton.vue'
import ActionBar from '../../components/ui/ActionBar.vue'
import UiButton from '../../components/ui/UiButton.vue'
import UiField from '../../components/ui/UiField.vue'
import { polishLorem } from '../../lib/misc/lorem'

const paragraphs = ref(2)
const sentences = ref(3)
const output = ref(polishLorem(2, 3))

function generate() {
  output.value = polishLorem(paragraphs.value, sentences.value)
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
          label="Akapity"
        >
          <input
            :id="id"
            v-model.number="paragraphs"
            class="ui-input"
            type="number"
            min="1"
            max="12"
          >
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Zdania w akapicie"
        >
          <input
            :id="id"
            v-model.number="sentences"
            class="ui-input"
            type="number"
            min="1"
            max="8"
          >
        </UiField>
      </div>
      <ActionBar>
        <UiButton
          variant="primary"
          @click="generate"
        >
          Generuj
        </UiButton>
      </ActionBar>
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
          rows="10"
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
