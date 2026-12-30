<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { computed, ref } from 'vue'
import ActionBar from '../../components/ui/ActionBar.vue'
import ToolBanner from '../../components/ui/ToolBanner.vue'
import UiButton from '../../components/ui/UiButton.vue'
import { evaluateContrast, suggestPassingShades } from '../../lib/qa/wcag'

const foreground = ref('#64748B')
const background = ref('#FFFFFF')

const report = computed(() => evaluateContrast(foreground.value, background.value))
const suggestions = computed(() => suggestPassingShades(foreground.value, background.value))

function swap() {
  const current = foreground.value
  foreground.value = background.value
  background.value = current
}

function applySuggestion(target: 'foreground' | 'background', hex: string) {
  if (target === 'foreground') foreground.value = hex
  else background.value = hex
}
</script>

<template>
  <ToolLayout>
    <ToolPanel
      title="Dane wejściowe"
      icon="sliders-horizontal"
    >
      <p class="muted">
        Kontrast liczony według WCAG 2.2. Kolory zostają w przeglądarce.
      </p>
      <div class="qa-swatch-row">
        <label>
          Kolor tekstu
          <input
            v-model="foreground"
            class="ui-input mono"
            type="text"
          >
          <input
            v-model="foreground"
            type="color"
            aria-label="Próbnik koloru tekstu"
          >
        </label>
        <label>
          Kolor tła
          <input
            v-model="background"
            class="ui-input mono"
            type="text"
          >
          <input
            v-model="background"
            type="color"
            aria-label="Próbnik koloru tła"
          >
        </label>
        <UiButton @click="swap">
          Zamień kolory
        </UiButton>
      </div>
    </ToolPanel>
    <ToolPanel
      title="Wynik"
      icon="table-2"
    >
      <ToolBanner
        v-if="!report"
        tone="error"
      >
        Podaj dwa kolory HEX, na przykład #0F172A i #FFFFFF.
      </ToolBanner>
      <template v-else>
        <div class="qa-kpis">
          <div class="qa-kpi">
            <strong>{{ report.ratioLabel }}</strong>
            <span>współczynnik kontrastu</span>
          </div>
        </div>
        <div
          class="qa-preview-card"
          :style="{ color: report.foreground, background: report.background }"
        >
          <p class="qa-preview-text">
            Zwykły tekst — zażółć gęślą jaźń.
          </p>
          <p class="qa-preview-large">
            Duży tekst — CurlySpare
          </p>
          <button
            type="button"
            :style="{ color: report.foreground, borderColor: report.foreground, background: 'transparent' }"
          >
            Przycisk UI
          </button>
        </div>
        <div class="qa-checks">
          <div
            v-for="check in report.checks"
            :key="check.id"
            class="qa-check"
          >
            <span>{{ check.label }} ({{ check.required }}:1)</span>
            <span
              class="qa-badge"
              :class="check.pass ? 'qa-badge--ok' : 'qa-badge--fail'"
            >{{ check.pass ? 'zalicza' : 'nie zalicza' }}</span>
          </div>
        </div>
        <div v-if="suggestions.length > 0">
          <h2 class="h3">
            Najbliższe odcienie spełniające AA dla zwykłego tekstu
          </h2>
          <ActionBar>
            <UiButton
              v-for="suggestion in suggestions"
              :key="suggestion.hex + suggestion.target"
              @click="applySuggestion(suggestion.target, suggestion.hex)"
            >
              {{ suggestion.label }} · {{ suggestion.ratio.toFixed(2) }}:1
            </UiButton>
          </ActionBar>
        </div>
      </template>
    </ToolPanel>
  </ToolLayout>
</template>

<style scoped src="./qa.css"></style>
