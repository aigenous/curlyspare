<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useToast } from '../composables/useToast'
import LiniaIcon from './LiniaIcon.vue'
import UiButton from './ui/UiButton.vue'

const props = defineProps<{ text: string }>()

type CopyState = 'idle' | 'copied' | 'failed'

const state = ref<CopyState>('idle')
const toast = useToast()
let timer = 0

const canCopy = computed(() => props.text.length > 0)

const label = computed(() => {
  switch (state.value) {
    case 'idle':
      return 'Kopiuj'
    case 'copied':
      return 'Skopiowano'
    case 'failed':
      return 'Nie udało się skopiować'
    default: {
      const unreachable: never = state.value
      return unreachable
    }
  }
})

async function copy() {
  if (!canCopy.value) return
  window.clearTimeout(timer)
  try {
    await navigator.clipboard.writeText(props.text)
    state.value = 'copied'
    toast.show('Skopiowano do schowka', 'ok')
  } catch {
    state.value = 'failed'
    toast.show('Nie udało się skopiować. Zaznacz tekst i użyj Ctrl+C.', 'error')
  }
  timer = window.setTimeout(() => {
    state.value = 'idle'
  }, 1800)
}

onBeforeUnmount(() => window.clearTimeout(timer))
</script>

<template>
  <UiButton
    class="copy-button"
    variant="secondary"
    aria-live="polite"
    :disabled="!canCopy"
    @click="copy"
  >
    <LiniaIcon
      v-if="state === 'copied'"
      name="check"
    />
    {{ label }}
  </UiButton>
</template>
