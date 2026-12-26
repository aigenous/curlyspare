<script setup lang="ts">
withDefaults(
  defineProps<{
    align?: 'start' | 'end' | 'between'
    sticky?: boolean
    mobileStack?: boolean
  }>(),
  {
    align: 'start',
    sticky: false,
    mobileStack: false,
  },
)
</script>

<template>
  <div
    class="action-bar"
    :class="[
      `action-bar--${align}`,
      { 'action-bar--sticky': sticky, 'action-bar--stack-mobile': mobileStack },
    ]"
  >
    <slot />
  </div>
</template>
