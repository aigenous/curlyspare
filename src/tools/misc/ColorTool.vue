<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { ref } from 'vue'
import CopyButton from '../../components/CopyButton.vue'
import ActionBar from '../../components/ui/ActionBar.vue'
import ToolBanner from '../../components/ui/ToolBanner.vue'
import UiField from '../../components/ui/UiField.vue'
import { formatHex, hslToRgb, parseHex, rgbToHsl, type Hsl, type Rgb } from '../../lib/misc/color'

const rgb = ref<Rgb>({ r: 49, g: 92, b: 180 })
const hsl = ref<Hsl>(rgbToHsl(rgb.value))
const hex = ref(formatHex(rgb.value))
const error = ref('')

function applyRgb(next: Rgb) {
  rgb.value = next
  hsl.value = rgbToHsl(next)
  hex.value = formatHex(next)
  error.value = ''
}

function onHex(event: Event) {
  const value = (event.target as HTMLInputElement).value
  hex.value = value
  const parsed = parseHex(value)
  if (!parsed) {
    error.value = 'Podaj kolor HEX, na przykład #315CB4.'
    return
  }
  applyRgb(parsed)
  hex.value = value
}

function onRgb() {
  applyRgb({ ...rgb.value })
}

function onHsl() {
  applyRgb(hslToRgb(hsl.value))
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
        label="HEX"
      >
        <input
          :id="id"
          class="ui-input mono"
          type="text"
          :value="hex"
          @change="onHex"
        >
      </UiField>
      <ToolBanner
        v-if="error"
        class="message-error"
        tone="error"
      >
        {{ error }}
      </ToolBanner>
      <div class="row">
        <UiField
          v-slot="{ id }"
          label="Czerwony"
        >
          <input
            :id="id"
            v-model.number="rgb.r"
            class="ui-input"
            type="number"
            min="0"
            max="255"
            @change="onRgb"
          >
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Zielony"
        >
          <input
            :id="id"
            v-model.number="rgb.g"
            class="ui-input"
            type="number"
            min="0"
            max="255"
            @change="onRgb"
          >
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Niebieski"
        >
          <input
            :id="id"
            v-model.number="rgb.b"
            class="ui-input"
            type="number"
            min="0"
            max="255"
            @change="onRgb"
          >
        </UiField>
      </div>
      <div class="row">
        <UiField
          v-slot="{ id }"
          label="Odcień"
        >
          <input
            :id="id"
            v-model.number="hsl.h"
            class="ui-input"
            type="number"
            min="0"
            max="360"
            step="0.1"
            @change="onHsl"
          >
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Nasycenie"
        >
          <input
            :id="id"
            v-model.number="hsl.s"
            class="ui-input"
            type="number"
            min="0"
            max="100"
            step="0.1"
            @change="onHsl"
          >
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Jasność"
        >
          <input
            :id="id"
            v-model.number="hsl.l"
            class="ui-input"
            type="number"
            min="0"
            max="100"
            step="0.1"
            @change="onHsl"
          >
        </UiField>
      </div>
    </ToolPanel>
    <ToolPanel
      title="Wynik"
      icon="table-2"
    >
      <div
        class="swatch"
        role="img"
        :aria-label="`Podgląd koloru ${formatHex(rgb)}`"
        :style="{ background: formatHex(rgb) }"
      />
      <p class="mono">
        {{ formatHex(rgb) }}
      </p>
      <ActionBar>
        <CopyButton :text="formatHex(rgb)" />
      </ActionBar>
    </ToolPanel>
  </ToolLayout>
</template>
