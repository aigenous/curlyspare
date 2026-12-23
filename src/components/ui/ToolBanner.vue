<script setup lang="ts">
withDefaults(
  defineProps<{
    tone?: 'info' | 'ok' | 'warn' | 'error'
    title?: string
  }>(),
  {
    tone: 'info',
    title: '',
  },
)
</script>

<template>
  <div
    class="tool-banner"
    :class="[`tool-banner--${tone}`, { 'message-error': tone === 'error' }]"
    :role="tone === 'error' ? 'alert' : 'status'"
  >
    <div>
      <p
        v-if="title"
        class="tool-banner__title"
      >
        {{ title }}
      </p>
      <div class="tool-banner__body">
        <slot />
      </div>
    </div>
  </div>
</template>
