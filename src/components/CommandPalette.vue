<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { categoryLabel, t } from '../i18n'
import { detectFormat } from '../lib/detect-format'
import { stashPaste } from '../lib/paste-handoff'
import { filterTools } from '../lib/search'
import { publicTools } from '../registry/published'
import { useLibrary } from '../composables/useLibrary'
import LiniaIcon, { type LiniaIconName } from './LiniaIcon.vue'
import type { ToolCategory } from '../registry/types'

const props = withDefaults(defineProps<{ inline?: boolean; initialQuery?: string }>(), {
  inline: false,
  initialQuery: '',
})
const emit = defineEmits<{ close: [] }>()
const router = useRouter()
const library = useLibrary()
const query = ref(props.initialQuery)
const active = ref(0)
const input = ref<HTMLInputElement | null>(null)
const dialog = ref<HTMLElement | null>(null)
const tools = computed(() => filterTools(publicTools(), query.value).slice(0, 8))
const actionIndex = computed(() => tools.value.length)
const itemCount = computed(() => tools.value.length + 1)
const listId = 'palette-listbox'
const activeId = computed(() => {
  if (active.value === actionIndex.value) return 'palette-option-paste'
  const tool = tools.value[active.value]
  return tool ? `palette-option-${tool.slug}` : undefined
})

const categoryIcons: Record<ToolCategory, LiniaIconName> = {
  walidatory: 'ccheckActive',
  generatory: 'shuffle',
  konwertery: 'swap',
  kalkulatory: 'calc',
  formatery: 'braces',
  kodowanie: 'hash',
}

let restoreFocus: HTMLElement | null = null

watch(tools, () => {
  active.value = 0
})

function close() {
  emit('close')
}

async function openTool(index = active.value) {
  const tool = tools.value[index]
  if (!tool) return
  await router.push(`/${tool.slug}`)
  close()
}

async function pasteAndDetect() {
  try {
    const text = await navigator.clipboard.readText()
    const detected = detectFormat(text)
    if (!detected) return
    stashPaste(text)
    await router.push(`/${detected.slug}`)
    close()
  } catch {
    /* Clipboard permission can be denied; the palette stays open. */
  }
}

async function activate() {
  if (active.value === actionIndex.value) {
    await pasteAndDetect()
    return
  }
  await openTool()
}

function move(delta: number) {
  const count = itemCount.value
  if (count === 0) return
  active.value = (active.value + delta + count) % count
}

function trapFocus(event: KeyboardEvent) {
  const root = dialog.value
  if (!root) return
  const focusable = [...root.querySelectorAll<HTMLElement>(
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])',
  )].filter((element) => element.tabIndex >= 0)
  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  event.preventDefault()
  if (!first || !last) return
  const current = document.activeElement
  const index = current instanceof HTMLElement ? focusable.indexOf(current) : -1
  if (event.shiftKey) {
    const previous = index <= 0 ? last : focusable[index - 1]
    previous?.focus()
    return
  }
  const next = index === -1 || index >= focusable.length - 1 ? first : focusable[index + 1]
  next?.focus()
}

function onDialogKey(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault()
    if (props.inline) {
      query.value = ''
      return
    }
    close()
    return
  }
  if (!props.inline && event.key === 'Tab') {
    trapFocus(event)
    return
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'd') {
    event.preventDefault()
    const tool = tools.value[active.value]
    if (tool) library.toggleFavourite(tool.slug)
    return
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'v' && event.target === input.value) {
    event.preventDefault()
    void pasteAndDetect()
    return
  }
  if (event.target !== input.value) return
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    move(1)
    return
  }
  if (event.key === 'ArrowUp') {
    event.preventDefault()
    move(-1)
    return
  }
  if (event.key === 'Enter') {
    event.preventDefault()
    void activate()
  }
}

onMounted(() => {
  const current = document.activeElement
  restoreFocus = current instanceof HTMLElement && current !== document.body ? current : null
  if (!props.inline) void nextTick(() => input.value?.focus())
})

onBeforeUnmount(() => {
  if (!props.inline && restoreFocus?.isConnected) restoreFocus.focus()
})
</script>

<template>
  <div
    :class="inline ? 'palette-inline' : 'cmdk-layer'"
    @click.self="inline ? undefined : close()"
  >
    <div
      ref="dialog"
      :class="inline ? undefined : 'cmdk'"
      :role="inline ? 'search' : 'dialog'"
      :aria-modal="inline ? undefined : 'true'"
      :aria-label="t('paletteLabel')"
      @keydown="onDialogKey"
    >
      <div class="palette-input-row">
        <LiniaIcon name="searchLg" />
        <input
          ref="input"
          v-model="query"
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded="true"
          :aria-controls="listId"
          :aria-activedescendant="activeId"
          :aria-label="t('paletteLabel')"
          :placeholder="t('palettePlaceholder')"
        >
        <kbd class="kbd-chip">Esc</kbd>
      </div>
      <div
        :id="listId"
        class="palette-group"
        role="listbox"
      >
        <p class="palette-label">
          Narzędzia
        </p>
        <button
          v-for="(tool, index) in tools"
          :id="`palette-option-${tool.slug}`"
          :key="tool.slug"
          class="palette-option"
          type="button"
          role="option"
          :aria-selected="index === active"
          @click="openTool(index)"
        >
          <LiniaIcon :name="categoryIcons[tool.category]" />
          <span class="palette-option__name">{{ tool.title }}</span>
          <span class="palette-option__kind">{{ categoryLabel(tool.category) }}</span>
          <kbd
            v-if="index === active"
            class="kbd-chip"
          >↵</kbd>
        </button>
        <p
          v-if="tools.length === 0"
          class="palette-label"
        >
          {{ t('paletteEmpty') }}
        </p>
        <p class="palette-label">
          Akcje
        </p>
        <button
          id="palette-option-paste"
          class="palette-option"
          type="button"
          role="option"
          :aria-selected="active === actionIndex"
          @click="pasteAndDetect"
        >
          <LiniaIcon name="sparkle" />
          <span class="palette-option__name">Wklej ze schowka i rozpoznaj format</span>
          <kbd class="kbd-chip">Ctrl V</kbd>
        </button>
      </div>
      <div class="palette-foot">
        <span><kbd class="kbd-chip">↑↓</kbd> nawigacja</span>
        <span><kbd class="kbd-chip">↵</kbd> otwórz</span>
        <span><kbd class="kbd-chip">Ctrl D</kbd> dodaj do ulubionych</span>
      </div>
    </div>
  </div>
</template>
