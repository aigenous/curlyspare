import { ref } from 'vue'

export type ToastTone = 'info' | 'ok' | 'error'

const message = ref('')
const visible = ref(false)
const tone = ref<ToastTone>('info')
let timer = 0

export function useToast() {
  function hide() {
    visible.value = false
    window.clearTimeout(timer)
  }

  function show(text: string, nextTone: ToastTone = 'info') {
    message.value = text
    tone.value = nextTone
    visible.value = true
    window.clearTimeout(timer)
    timer = window.setTimeout(() => {
      visible.value = false
    }, 3200)
  }

  return { message, visible, tone, show, hide }
}
