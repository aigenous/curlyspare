<script setup lang="ts">
import { RouterLink } from 'vue-router'
import LiniaIcon from './LiniaIcon.vue'

defineProps<{
  to: string
  mark: string
  title: string
  description: string
  meta: string
}>()
</script>

<template>
  <RouterLink
    class="tool-row"
    :to="to"
  >
    <span class="tool-badge">{{ mark }}</span>
    <span class="tool-row__body">
      <span class="tool-row__name">{{ title }}</span>
      <span class="tool-row__desc">{{ description }}</span>
    </span>
    <span class="tool-row__meta">{{ meta }}</span>
    <LiniaIcon name="chevRMuted" />
  </RouterLink>
</template>
