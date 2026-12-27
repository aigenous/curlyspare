<script setup lang="ts">
import { computed, ref } from 'vue'
import CopyButton from '../../components/CopyButton.vue'
import ActionBar from '../../components/ui/ActionBar.vue'
import ToolBanner from '../../components/ui/ToolBanner.vue'
import UiField from '../../components/ui/UiField.vue'
import { amountToWords } from '../../lib/misc/amount'

const input = ref('1234,56')
const result = computed(() => amountToWords(input.value))
const words = computed(() => (result.value.ok ? result.value.words : ''))
</script>

<template>
  <div class="stack">
    <UiField
      v-slot="{ id }"
      label="Kwota PLN"
    >
      <input
        :id="id"
        v-model="input"
        class="ui-input mono"
        inputmode="decimal"
        spellcheck="false"
        placeholder="1234,56"
      >
    </UiField>
    <p class="hint">
      Przecinek albo kropka z jedną albo dwiema cyframi rozdziela grosze. Kropki w grupach tysięcy są pomijane.
    </p>
    <ToolBanner
      v-if="!result.ok"
      class="message-error"
      tone="error"
    >
      {{ result.error }}
    </ToolBanner>
    <UiField
      v-slot="{ id }"
      label="Słownie"
    >
      <textarea
        :id="id"
        class="ui-textarea"
        rows="4"
        readonly
        :value="words"
      />
    </UiField>
    <ActionBar>
      <CopyButton :text="words" />
    </ActionBar>
  </div>
</template>
