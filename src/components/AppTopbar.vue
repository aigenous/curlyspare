<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { categoryLabel, categoryPath, t } from '../i18n'
import { categories, findTool } from '../registry'
import type { ToolCategory } from '../registry/types'
import { useLibrary } from '../composables/useLibrary'
import { useTheme } from '../composables/useTheme'
import { useToast } from '../composables/useToast'
import LiniaIcon from './LiniaIcon.vue'

const props = defineProps<{ navOpen?: boolean }>()
const emit = defineEmits<{ menu: [] }>()
const route = useRoute()
const { theme, toggle } = useTheme()
const library = useLibrary()
const toast = useToast()

const repoUrl = 'https://github.com/aigenous/CurlySpare'
const issuesUrl = `${repoUrl}/issues`

const tool = computed(() => {
  const slug = String(route.meta.slug ?? '')
  return slug ? findTool(slug) : undefined
})

const crumbs = computed(() => {
  if (route.path === '/') return [{ label: 'Start', to: '' }]
  const start = { label: 'Start', to: '/' }
  if (tool.value) {
    return [
      start,
      { label: 'Narzędzia', to: '/narzedzia' },
      { label: categoryLabel(tool.value.category), to: categoryPath(tool.value.category) },
      { label: tool.value.title, to: '' },
    ]
  }
  if (route.path === '/ulubione') return [start, { label: 'Ulubione', to: '' }]
  if (route.path === '/ostatnio-uzywane') return [start, { label: 'Ostatnio używane', to: '' }]
  if (route.path === '/narzedzia') return [start, { label: 'Narzędzia', to: '' }]
  if (route.path.startsWith('/kategoria/')) {
    const category = route.path.slice('/kategoria/'.length)
    const known = categories.includes(category as ToolCategory)
    return [
      start,
      { label: 'Narzędzia', to: '/narzedzia' },
      { label: known ? categoryLabel(category as ToolCategory) : 'Kategoria', to: '' },
    ]
  }
  if (route.path === '/regulamin') return [start, { label: 'Regulamin', to: '' }]
  if (route.path === '/polityka-prywatnosci') return [start, { label: 'Polityka prywatności', to: '' }]
  if (route.path === '/operator') return [start, { label: 'Operator', to: '' }]
  if (route.path === '/licencje') return [start, { label: 'Licencje', to: '' }]
  return [start, { label: 'Nie znaleziono', to: '' }]
})

async function copyLink() {
  try {
    await navigator.clipboard.writeText(window.location.href)
    toast.show('Skopiowano link', 'ok')
  } catch {
    toast.show('Nie udało się skopiować linku', 'error')
  }
}
</script>

<template>
  <header class="app-topbar">
    <button
      class="icon-btn menu-toggle"
      type="button"
      aria-label="Menu"
      :aria-expanded="props.navOpen ? 'true' : 'false'"
      aria-controls="nawigacja-boczna"
      @click="emit('menu')"
    >
      ☰
    </button>
    <nav
      class="crumbs"
      aria-label="Okruszki"
    >
      <template
        v-for="(crumb, index) in crumbs"
        :key="`${crumb.label}-${index}`"
      >
        <span v-if="index > 0">›</span>
        <RouterLink
          v-if="crumb.to"
          :to="crumb.to"
        >
          {{ crumb.label }}
        </RouterLink>
        <strong v-else>{{ crumb.label }}</strong>
      </template>
    </nav>
    <div class="topbar-actions">
      <template v-if="tool">
        <button
          class="btn-linia"
          type="button"
          @click="library.toggleFavourite(tool.slug)"
        >
          <span class="topbar-label">{{ library.isFavourite(tool.slug) ? 'W ulubionych' : 'Dodaj do ulubionych' }}</span>
          <LiniaIcon :name="library.isFavourite(tool.slug) ? 'starFilled' : 'star'" />
        </button>
        <button
          class="btn-linia"
          type="button"
          @click="copyLink"
        >
          <span class="topbar-label">Kopiuj link</span>
          <LiniaIcon name="ext" />
        </button>
      </template>
      <template v-else>
        <a
          class="btn-linia"
          :href="issuesUrl"
          target="_blank"
          rel="noreferrer"
        >
          <span class="topbar-label">Zgłoś pomysł</span>
        </a>
        <a
          class="btn-linia"
          :href="repoUrl"
          target="_blank"
          rel="noreferrer"
        >
          <span class="topbar-label">GitHub</span>
          <LiniaIcon name="ext" />
        </a>
      </template>
      <button
        class="icon-btn"
        type="button"
        :aria-label="t('theme')"
        :aria-pressed="theme === 'dark'"
        @click="toggle"
      >
        <LiniaIcon :name="theme === 'dark' ? 'sun' : 'moon'" />
      </button>
    </div>
  </header>
</template>
