<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { brand } from '../brand'
import { categoryLabel, categoryPath, t } from '../i18n'
import { categories } from '../registry'
import { publicTools } from '../registry/published'
import type { ToolCategory } from '../registry/types'
import LiniaIcon, { type LiniaIconName } from './LiniaIcon.vue'
import LogoMark from './LogoMark.vue'
import { usePalette } from '../composables/usePalette'

defineProps<{ open?: boolean }>()
const emit = defineEmits<{ navigate: []; close: [] }>()
const route = useRoute()
const palette = usePalette()
const tools = publicTools()

const categoryIcons: Record<ToolCategory, LiniaIconName> = {
  walidatory: 'ccheck',
  generatory: 'shuffle',
  konwertery: 'swap',
  kalkulatory: 'calc',
  formatery: 'braces',
  kodowanie: 'hash',
}

const counts = computed(() => {
  const map = new Map<ToolCategory, number>()
  for (const category of categories) map.set(category, 0)
  for (const tool of tools) {
    map.set(tool.category, (map.get(tool.category) ?? 0) + 1)
  }
  return map
})

function categoryActive(category: ToolCategory): boolean {
  if (route.path === categoryPath(category)) return true
  const slug = String(route.meta.slug ?? '')
  const tool = tools.find((item) => item.slug === slug)
  return tool?.category === category
}
</script>

<template>
  <aside
    id="nawigacja-boczna"
    class="app-sidebar"
    aria-label="Nawigacja"
  >
    <div class="sidebar-head">
      <RouterLink
        class="brand-lockup"
        to="/"
        :aria-label="`${brand.name}, strona główna`"
        @click="emit('navigate')"
      >
        <span class="brand-tile">
          <LogoMark />
        </span>
        <span>{{ brand.name }}</span>
      </RouterLink>
      <button
        class="icon-btn sidebar-close"
        type="button"
        aria-label="Zamknij nawigację"
        @click="emit('close')"
      >
        <LiniaIcon name="close" />
      </button>
    </div>

    <button
      class="sidebar-search"
      type="button"
      aria-keyshortcuts="Control+K Meta+K"
      @click="palette.show()"
    >
      <LiniaIcon name="search" />
      <span>{{ t('searchPlaceholder') }}</span>
      <kbd class="kbd-chip">Ctrl K</kbd>
    </button>

    <nav class="nav-stack">
      <RouterLink
        class="nav-item"
        to="/"
        :aria-current="route.path === '/' ? 'page' : undefined"
        @click="emit('navigate')"
      >
        <LiniaIcon name="home" />
        Start
      </RouterLink>
      <RouterLink
        class="nav-item"
        to="/narzedzia"
        :aria-current="route.path === '/narzedzia' ? 'page' : undefined"
        @click="emit('navigate')"
      >
        <LiniaIcon name="search" />
        Narzędzia
      </RouterLink>
      <RouterLink
        class="nav-item"
        to="/ulubione"
        :aria-current="route.path === '/ulubione' ? 'page' : undefined"
        @click="emit('navigate')"
      >
        <LiniaIcon name="star" />
        Ulubione
      </RouterLink>
      <RouterLink
        class="nav-item"
        to="/ostatnio-uzywane"
        :aria-current="route.path === '/ostatnio-uzywane' ? 'page' : undefined"
        @click="emit('navigate')"
      >
        <LiniaIcon name="clock" />
        Ostatnio używane
      </RouterLink>
    </nav>

    <nav class="nav-stack">
      <p class="nav-heading">
        KATEGORIE
      </p>
      <RouterLink
        v-for="category in categories"
        :key="category"
        class="nav-item"
        :to="categoryPath(category)"
        :aria-current="categoryActive(category) ? 'page' : undefined"
        @click="emit('navigate')"
      >
        <LiniaIcon :name="categoryIcons[category]" />
        <span>{{ categoryLabel(category) }}</span>
        <span class="nav-item__count">{{ counts.get(category) ?? 0 }}</span>
      </RouterLink>
    </nav>

    <div class="sidebar-local">
      <strong>
        <LiniaIcon name="shield" />
        Działa lokalnie
      </strong>
      <p>Dane nie opuszczają przeglądarki. Kod: MIT, GitHub.</p>
    </div>
  </aside>
</template>
