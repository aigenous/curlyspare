<script setup lang="ts">
import { RouterLink } from 'vue-router'
import V2Icon from '../V2Icon.vue'

defineProps<{
  to: string
  label: string
  icon?: string
}>()
</script>

<template>
  <p class="pair-link">
    <RouterLink
      class="tool-link"
      :to="to"
    >
      <V2Icon :name="icon ?? 'arrow-left-right'" />
      {{ label }}
    </RouterLink>
  </p>
</template>
