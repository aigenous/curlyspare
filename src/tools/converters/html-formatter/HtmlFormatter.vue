<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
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
  <div class="stack">
    <label>
      HTML
      <textarea
        v-model="source"
        class="input mono"
        rows="8"
        spellcheck="false"
      />
    </label>
    <p
      v-if="!result.ok"
      class="message-error"
      role="alert"
    >
      {{ result.error }}
    </p>
    <label v-else>
      Wynik
      <textarea
        class="input mono"
        rows="10"
        readonly
        :value="result.html"
      />
    </label>
  </div>
</template>
