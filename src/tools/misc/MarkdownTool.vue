<script setup lang="ts">
import { ref } from 'vue'
import ClientOnly from '../../components/ClientOnly.vue'
import UiField from '../../components/ui/UiField.vue'
import { renderMarkdown } from '../../lib/misc/markdown'

const source = ref('## Nagłówek\n\n**Pogrubienie** i [link](https://example.com).\n\n- punkt\n')
const allowRemoteImages = ref(false)
</script>

<template>
  <div class="stack">
    <UiField
      v-slot="{ id }"
      label="Markdown"
    >
      <textarea
        :id="id"
        v-model="source"
        class="ui-textarea mono"
        rows="10"
        spellcheck="false"
      />
    </UiField>
    <p class="hint">
      Podgląd jest czyszczony w przeglądarce. Skrypty i atrybuty zdarzeń są usuwane.
    </p>
    <label class="ui-check">
      <input
        v-model="allowRemoteImages"
        type="checkbox"
      >
      Wczytaj obrazy z zewnętrznych adresów
    </label>
    <ClientOnly>
      <!-- eslint-disable vue/no-v-html -- DOMPurify removes scripts and event handlers before insertion. -->
      <div
        class="preview md"
        role="region"
        aria-label="Podgląd HTML"
        v-html="renderMarkdown(source, { allowRemoteImages })"
      />
      <!-- eslint-enable vue/no-v-html -->
      <template #fallback>
        <pre class="preview">{{ source }}</pre>
      </template>
    </ClientOnly>
  </div>
</template>
