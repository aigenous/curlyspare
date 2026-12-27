<script setup lang="ts">
withDefaults(
  defineProps<{
    tone?: 'neutral' | 'info' | 'ok' | 'warn' | 'error'
  }>(),
  {
    tone: 'neutral',
  },
)
</script>

<template>
  <span
    class="ui-badge"
    :class="tone === 'neutral' ? undefined : `ui-badge--${tone}`"
  >
    <slot />
  </span>
</template>
