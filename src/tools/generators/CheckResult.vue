<script setup lang="ts">
import ResultStatus from '../../components/tool/ResultStatus.vue'
import { VALID_NUMBER_CAVEAT } from './verdicts'

withDefaults(
  defineProps<{
    message: string
    error: boolean
    detail?: string
  }>(),
  { detail: '' },
)
</script>

<template>
  <ResultStatus
    v-if="!message"
    tone="empty"
    title="Wpisz wartość, żeby zobaczyć wynik."
  />
  <div
    v-else
    class="stack"
  >
    <ResultStatus
      :tone="error ? 'invalid' : 'valid'"
      :title="message"
    />
    <p
      v-if="!error"
      class="hint"
    >
      {{ VALID_NUMBER_CAVEAT }}
    </p>
    <p
      v-if="!error && detail"
      class="hint"
    >
      {{ detail }}
    </p>
  </div>
</template>
