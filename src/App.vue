<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import AppFooter from './components/AppFooter.vue'
import AppSidebar from './components/AppSidebar.vue'
import AppTopbar from './components/AppTopbar.vue'
import CommandPalette from './components/CommandPalette.vue'
import Toast from './components/Toast.vue'
import { useLibrary } from './composables/useLibrary'
import { usePalette } from './composables/usePalette'
import { t } from './i18n'

const palette = usePalette()
const library = useLibrary()
const route = useRoute()
const navOpen = ref(false)

function closeNav() {
  navOpen.value = false
}

function onKey(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    palette.show()
  }
  if (event.key === 'Escape' && navOpen.value) {
    event.preventDefault()
    closeNav()
  }
}

watch(
  () => route.fullPath,
  () => {
    closeNav()
    const slug = String(route.meta.slug ?? '')
    if (slug) library.remember(slug)
  },
)

watch(navOpen, (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
})

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  document.body.style.overflow = ''
})
</script>

<template>
  <div
    class="app-shell"
    :class="{ 'is-nav-open': navOpen }"
  >
    <a
      class="skip"
      href="#tresc"
    >{{ t('skip') }}</a>
    <div
      class="sidebar-backdrop"
      @click="closeNav"
    />
    <AppSidebar
      :open="navOpen"
      @navigate="closeNav"
      @close="closeNav"
    />
    <div class="app-main">
      <AppTopbar
        :nav-open="navOpen"
        @menu="navOpen = !navOpen"
      />
      <main
        id="tresc"
        class="app-content"
      >
        <RouterView />
      </main>
      <AppFooter />
    </div>
    <CommandPalette
      v-if="palette.open.value"
      @close="palette.hide()"
    />
    <Toast />
  </div>
</template>
