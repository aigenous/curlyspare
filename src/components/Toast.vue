<script setup lang="ts">
import { useToast } from '../composables/useToast'
import UiButton from './ui/UiButton.vue'

const { message, visible, tone, hide } = useToast()
</script>

<template>
  <div
    v-if="visible"
    class="toast"
    :class="`toast--${tone}`"
    role="status"
  >
    <span>{{ message }}</span>
    <UiButton
      class="toast__dismiss"
      variant="ghost"
      size="sm"
      icon-only
      aria-label="Zamknij"
      @click="hide"
    >
      ×
    </UiButton>
  </div>
</template>
