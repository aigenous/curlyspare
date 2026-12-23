<script setup lang="ts">
import { computed } from 'vue'
import { liniaIcons, type LiniaIconName } from './linia-icons'

export type { LiniaIconName }

const props = defineProps<{
  name: LiniaIconName
}>()

const icon = computed(() => liniaIcons[props.name])
</script>

<template>
  <svg
    class="linia-icon"
    :viewBox="icon.viewBox"
    fill="none"
    stroke="currentColor"
    :stroke-width="icon.strokeWidth"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path
      v-for="(d, index) in icon.paths"
      :key="`${props.name}-${index}`"
      :d="d"
    />
  </svg>
</template>
