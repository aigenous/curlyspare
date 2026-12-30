<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, watch } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import AppFooter from './components/AppFooter.vue'
import AppHeader from './components/AppHeader.vue'
import CommandPalette from './components/CommandPalette.vue'
import Toast from './components/Toast.vue'
import V2Sprite from './components/V2Sprite.vue'
import { useLibrary } from './composables/useLibrary'
import { usePalette } from './composables/usePalette'
import { t } from './i18n'

const palette = usePalette()
const library = useLibrary()
const route = useRoute()

const landing = computed(() => route.path === '/')
const catalog = computed(() => route.path === '/narzedzia' || route.path.startsWith('/kategoria/') || route.path === '/ulubione' || route.path === '/ostatnio-uzywane')
const toolPage = computed(() => Boolean(route.meta.slug))

function onKey(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    palette.show()
  }
}

watch(
  () => route.fullPath,
  () => {
    const slug = String(route.meta.slug ?? '')
    if (slug) library.remember(slug)
  },
)

watch(
  [landing, catalog, toolPage],
  () => {
    if (typeof document === 'undefined') return
    const slug = String(route.meta.slug ?? '')
    document.body.classList.toggle('landing', landing.value)
    document.body.classList.toggle('app', !landing.value)
    document.body.classList.toggle('catalog-page', catalog.value)
    document.body.classList.toggle('tool-page', toolPage.value)
    document.body.classList.toggle('pesel-generator', slug === 'generator-pesel')
    document.body.classList.toggle('validator', slug.startsWith('walidator-') || slug === 'numer-dowodu-osobistego' || slug === 'numer-paszportu')
    document.body.id = 'start'
  },
  { immediate: true },
)

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <a
    class="skip"
    href="#tresc"
  >{{ t('skip') }}</a>
  <AppHeader />
  <main id="tresc">
    <RouterView />
  </main>
  <AppFooter />
  <V2Sprite />
  <CommandPalette
    v-if="palette.open.value"
    @close="palette.hide()"
  />
  <Toast />
</template>
