<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { findTool } from '../registry'
import { useLibrary } from '../composables/useLibrary'
import { usePalette } from '../composables/usePalette'
import { useTheme } from '../composables/useTheme'
import { t } from '../i18n'
import V2Icon from './V2Icon.vue'

const route = useRoute()
const library = useLibrary()
const palette = usePalette()
const { theme, toggle } = useTheme()
const menuOpen = ref(false)
const toolsOpen = ref(false)
const recentOpen = ref(false)

const landing = computed(() => route.path === '/')
const recentTools = computed(() =>
  library.recents.value
    .map((slug) => findTool(slug))
    .filter((tool) => tool !== undefined)
    .slice(0, 5),
)

function closeMenus() {
  menuOpen.value = false
  toolsOpen.value = false
  recentOpen.value = false
}
</script>

<template>
  <header class="site-header">
    <div class="wrap topbar">
      <RouterLink
        class="brand"
        to="/"
        aria-label="CurlySpare – strona główna"
        @click="closeMenus"
      >
        <img
          src="/favicon.svg"
          alt=""
          width="42"
          height="36"
        >
        CurlySpare
      </RouterLink>

      <nav
        v-if="landing"
        class="main-links"
        aria-label="Nawigacja główna"
      >
        <details
          class="nav-dropdown"
          :open="toolsOpen"
        >
          <summary @click.prevent="toolsOpen = !toolsOpen">
            Narzędzia
            <V2Icon name="chevron-down" />
          </summary>
          <div class="flyout">
            <RouterLink
              class="tool-link"
              to="/generator-pesel"
              @click="closeMenus"
            >
              <V2Icon name="id-card" />
              Generator PESEL
            </RouterLink>
            <RouterLink
              class="tool-link"
              to="/walidator-pesel"
              @click="closeMenus"
            >
              <V2Icon name="shield-check" />
              Walidator PESEL
            </RouterLink>
            <RouterLink
              class="tool-link"
              to="/generator-qr"
              @click="closeMenus"
            >
              <V2Icon name="qr-code" />
              Generator kodu QR
            </RouterLink>
            <RouterLink
              class="all-link"
              to="/narzedzia"
              @click="closeMenus"
            >
              Wszystkie narzędzia
              <V2Icon name="arrow-right" />
            </RouterLink>
          </div>
        </details>
        <a href="/#jak">Jak to działa?</a>
        <a href="/#faq">FAQ</a>
      </nav>

      <RouterLink
        v-else
        class="catalog-shortcut"
        to="/narzedzia"
      >
        <V2Icon name="layout-grid" />
        Katalog narzędzi
      </RouterLink>

      <div class="actions">
        <details
          v-if="!landing"
          class="nav-dropdown recent"
          :open="recentOpen"
        >
          <summary @click.prevent="recentOpen = !recentOpen">
            <V2Icon name="history" />
            Ostatnio używane
            <V2Icon name="chevron-down" />
          </summary>
          <div class="flyout">
            <RouterLink
              v-for="tool in recentTools"
              :key="tool.slug"
              class="tool-link"
              :to="`/${tool.slug}`"
              @click="closeMenus"
            >
              {{ tool.title }}
            </RouterLink>
            <p
              v-if="recentTools.length === 0"
              class="flyout-empty"
            >
              Brak ostatnio używanych narzędzi.
            </p>
            <RouterLink
              class="all-link"
              to="/narzedzia"
              @click="closeMenus"
            >
              Wszystkie narzędzia
              <V2Icon name="arrow-right" />
            </RouterLink>
          </div>
        </details>

        <button
          class="icon-btn sidebar-search"
          type="button"
          :aria-label="t('searchLabel')"
          aria-keyshortcuts="Control+K Meta+K"
          @click="palette.show()"
        >
          <V2Icon name="search" />
        </button>

        <button
          class="theme icon-btn"
          type="button"
          :aria-label="t('theme')"
          :aria-pressed="theme === 'dark'"
          :title="t('theme')"
          @click="toggle"
        >
          <V2Icon
            class="moon"
            name="moon"
          />
          <V2Icon
            class="sun"
            name="sun"
          />
        </button>

        <RouterLink
          v-if="landing"
          class="btn btn-ink enter"
          to="/narzedzia"
        >
          Otwórz aplikację
          <V2Icon name="arrow-up-right" />
        </RouterLink>

        <details
          class="mobile-menu"
          :open="menuOpen"
        >
          <summary
            class="icon-btn"
            role="button"
            aria-label="Menu"
            @click.prevent="menuOpen = !menuOpen"
          >
            <V2Icon
              class="bars"
              name="menu"
            />
            <V2Icon
              class="close"
              name="x"
            />
          </summary>
          <nav
            class="flyout"
            aria-label="Nawigacja mobilna"
          >
            <RouterLink
              to="/narzedzia"
              @click="closeMenus"
            >
              <V2Icon name="layout-grid" />
              Katalog narzędzi
            </RouterLink>
            <RouterLink
              class="tool-link"
              to="/generator-pesel"
              @click="closeMenus"
            >
              <V2Icon name="id-card" />
              Generator PESEL
            </RouterLink>
            <RouterLink
              class="tool-link"
              to="/walidator-pesel"
              @click="closeMenus"
            >
              <V2Icon name="shield-check" />
              Walidator PESEL
            </RouterLink>
            <RouterLink
              class="tool-link"
              to="/generator-qr"
              @click="closeMenus"
            >
              <V2Icon name="qr-code" />
              Generator kodu QR
            </RouterLink>
            <RouterLink
              class="all-link"
              to="/"
              @click="closeMenus"
            >
              Strona główna
            </RouterLink>
            <a
              href="/#jak"
              @click="closeMenus"
            >Jak to działa?</a>
            <a
              href="/#faq"
              @click="closeMenus"
            >FAQ</a>
          </nav>
        </details>
      </div>
    </div>
  </header>
</template>
