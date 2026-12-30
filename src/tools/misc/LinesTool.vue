<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { computed, ref } from 'vue'
import CopyButton from '../../components/CopyButton.vue'
import ActionBar from '../../components/ui/ActionBar.vue'
import UiField from '../../components/ui/UiField.vue'
import UiSegmented from '../../components/ui/UiSegmented.vue'
import { arrangeLines, isLineOrder, lineOrders, type LineOrder } from '../../lib/misc/lines'

const input = ref('żółć\nAla\nżółć\n\nala')
const order = ref<LineOrder>('asc')
const unique = ref(true)
const trim = ref(true)
const dropEmpty = ref(true)
const result = computed(() =>
  arrangeLines(input.value, { order: order.value, unique: unique.value, trim: trim.value, dropEmpty: dropEmpty.value }),
)

const orderLabel: Record<LineOrder, string> = {
  none: 'Bez sortowania',
  asc: 'A → Z',
  desc: 'Z → A',
}

const orderOptions = lineOrders.map((item) => ({
  value: item,
  label: orderLabel[item],
}))

function onOrder(value: string) {
  if (isLineOrder(value)) order.value = value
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
        label="Linie"
      >
        <textarea
          :id="id"
          v-model="input"
          class="ui-textarea"
          rows="8"
          spellcheck="false"
        />
      </UiField>
      <p class="hint">
        Kolejność
      </p>
      <UiSegmented
        :model-value="order"
        :options="orderOptions"
        label="Kolejność"
        @update:model-value="onOrder"
      />
      <fieldset class="checks">
        <legend>Opcje</legend>
        <label class="ui-check"><input
          v-model="unique"
          type="checkbox"
        > Usuń duplikaty</label>
        <label class="ui-check"><input
          v-model="trim"
          type="checkbox"
        > Przytnij końce</label>
        <label class="ui-check"><input
          v-model="dropEmpty"
          type="checkbox"
        > Pomiń puste</label>
      </fieldset>
      <p class="hint">
        {{ result.inputCount }} linii na wejściu, {{ result.outputCount }} na wyjściu.
      </p>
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
          rows="8"
          readonly
          :value="result.text"
        />
      </UiField>
      <ActionBar>
        <CopyButton :text="result.text" />
      </ActionBar>
    </ToolPanel>
  </ToolLayout>
</template>
