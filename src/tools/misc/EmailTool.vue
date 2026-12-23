<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { validateEmail } from '../../lib/misc/email'
import { takePaste } from '../../lib/paste-handoff'

const value = ref('')
const result = computed(() => validateEmail(value.value))

onMounted(() => {
  const pasted = takePaste()
  if (pasted) value.value = pasted
})
</script>

<template>
  <div class="stack">
    <label>
      Adres e-mail
      <input
        v-model="value"
        class="input"
        type="email"
        autocomplete="off"
        spellcheck="false"
      >
    </label>
    <p
      v-if="value"
      :class="result.valid ? 'muted' : 'message-error'"
      role="status"
    >
      {{ result.reason }}
    </p>
    <dl
      v-if="result.valid"
      class="stats"
    >
      <div>
        <dt>Część lokalna</dt>
        <dd>{{ result.local }}</dd>
      </div>
      <div>
        <dt>Domena</dt>
        <dd>{{ result.domain }}</dd>
      </div>
    </dl>
  </div>
</template>
