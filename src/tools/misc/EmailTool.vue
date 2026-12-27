<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import ToolBanner from '../../components/ui/ToolBanner.vue'
import UiField from '../../components/ui/UiField.vue'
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
    <UiField
      v-slot="{ id }"
      label="Adres e-mail"
    >
      <input
        :id="id"
        v-model="value"
        class="ui-input"
        type="email"
        autocomplete="off"
        spellcheck="false"
      >
    </UiField>
    <ToolBanner
      v-if="value"
      :class="result.valid ? undefined : 'message-error'"
      :tone="result.valid ? 'ok' : 'error'"
    >
      {{ result.reason }}
    </ToolBanner>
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
