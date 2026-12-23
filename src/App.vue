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

function onKey(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    palette.show()
  }
}

watch(
  () => route.fullPath,
  () => {
    navOpen.value = false
    const slug = String(route.meta.slug ?? '')
    if (slug) library.remember(slug)
  },
)

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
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
      @click="navOpen = false"
    />
    <AppSidebar @navigate="navOpen = false" />
    <div class="app-main">
      <AppTopbar @menu="navOpen = !navOpen" />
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
