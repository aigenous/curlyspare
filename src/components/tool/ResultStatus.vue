<script setup lang="ts">
import V2Icon from '../V2Icon.vue'

defineProps<{
  tone: 'valid' | 'invalid' | 'empty'
  title: string
  detail?: string
}>()
</script>

<template>
  <div
    v-if="tone === 'empty'"
    class="result-empty"
  >
    <p class="hint">
      {{ title }}
    </p>
    <p
      v-if="detail"
      class="hint"
    >
      {{ detail }}
    </p>
  </div>
  <div
    v-else
    class="status"
    :class="tone"
    :role="tone === 'invalid' ? 'alert' : 'status'"
  >
    <V2Icon :name="tone === 'valid' ? 'circle-check' : 'circle-x'" />
    <div>
      <h3>{{ title }}</h3>
      <p v-if="detail">
        {{ detail }}
      </p>
    </div>
  </div>
</template>
