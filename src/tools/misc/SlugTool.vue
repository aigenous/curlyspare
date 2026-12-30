<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { computed, ref } from 'vue'
import CopyButton from '../../components/CopyButton.vue'
import ActionBar from '../../components/ui/ActionBar.vue'
import UiField from '../../components/ui/UiField.vue'
import { slugifyPolish } from '../../lib/misc/slug'

const input = ref('Zażółć gęślą jaźń — przykładowy tytuł')
const output = computed(() => slugifyPolish(input.value))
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
        <input
          :id="id"
          v-model="input"
          class="ui-input"
          type="text"
        >
      </UiField>
    </ToolPanel>
    <ToolPanel
      title="Wynik"
      icon="table-2"
    >
      <UiField
        v-slot="{ id }"
        label="Slug"
      >
        <input
          :id="id"
          class="ui-input mono"
          type="text"
          readonly
          :value="output"
        >
      </UiField>
      <ActionBar>
        <CopyButton :text="output" />
      </ActionBar>
    </ToolPanel>
  </ToolLayout>
</template>
