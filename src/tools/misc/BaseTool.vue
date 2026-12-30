<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { computed, ref } from 'vue'
import CopyButton from '../../components/CopyButton.vue'
import ActionBar from '../../components/ui/ActionBar.vue'
import ToolBanner from '../../components/ui/ToolBanner.vue'
import UiField from '../../components/ui/UiField.vue'
import { convertBase, isNumberBase, numberBases, type NumberBase } from '../../lib/misc/base'

const input = ref('255')
const from = ref<NumberBase>(10)
const to = ref<NumberBase>(16)

const result = computed(() => convertBase(input.value, from.value, to.value))
const output = computed(() => (result.value.ok ? result.value.value : ''))
const error = computed(() => (result.value.ok ? '' : result.value.error))

function onBase(event: Event, target: 'from' | 'to') {
  const value = Number((event.target as HTMLSelectElement).value)
  if (!isNumberBase(value)) return
  if (target === 'from') from.value = value
  else to.value = value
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
        label="Liczba"
      >
        <input
          :id="id"
          v-model="input"
          class="ui-input mono"
          inputmode="text"
          spellcheck="false"
        >
      </UiField>
      <div class="row">
        <UiField
          v-slot="{ id }"
          label="Z systemu"
        >
          <select
            :id="id"
            class="ui-select"
            :value="from"
            @change="onBase($event, 'from')"
          >
            <option
              v-for="base in numberBases"
              :key="base"
              :value="base"
            >
              {{ base }}
            </option>
          </select>
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Na system"
        >
          <select
            :id="id"
            class="ui-select"
            :value="to"
            @change="onBase($event, 'to')"
          >
            <option
              v-for="base in numberBases"
              :key="base"
              :value="base"
            >
              {{ base }}
            </option>
          </select>
        </UiField>
      </div>
      <ToolBanner
        v-if="error"
        class="message-error"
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
        <input
          :id="id"
          class="ui-input mono"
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
