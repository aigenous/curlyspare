<script setup lang="ts">
import ToolBanner from '../../components/ui/ToolBanner.vue'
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
  <div
    v-if="message"
    class="stack"
  >
    <ToolBanner :tone="error ? 'error' : 'ok'">
      {{ message }}
    </ToolBanner>
    <p
      v-if="!error"
      class="muted"
    >
      {{ VALID_NUMBER_CAVEAT }}
    </p>
    <p
      v-if="!error && detail"
      class="muted"
    >
      {{ detail }}
    </p>
  </div>
</template>
