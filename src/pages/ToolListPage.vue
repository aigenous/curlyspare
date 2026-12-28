<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import CatalogCard from '../components/CatalogCard.vue'
import { useLibrary } from '../composables/useLibrary'
import { usePageMeta } from '../composables/usePageMeta'
import { categoryLabel } from '../i18n'
import { brand } from '../brand'
import { categories, findTool } from '../registry'
import { publicTools } from '../registry/published'
import type { ToolCategory } from '../registry/types'

const route = useRoute()
const library = useLibrary()
const tools = publicTools()

const mode = computed(() => String(route.meta.list ?? 'all'))
const category = computed(() => {
  const value = String(route.meta.category ?? route.params.category ?? '')
  return categories.includes(value as ToolCategory) ? (value as ToolCategory) : null
})

const heading = computed(() => {
  if (mode.value === 'favourites') return 'Ulubione'
  if (mode.value === 'recents') return 'Ostatnio używane'
  if (category.value) return categoryLabel(category.value)
  return 'Katalog narzędzi'
})

const rows = computed(() => {
  if (mode.value === 'favourites') {
    return library.favourites.value.map((slug) => findTool(slug)).filter((tool) => tool !== undefined)
  }
  if (mode.value === 'recents') {
    return library.recents.value.map((slug) => findTool(slug)).filter((tool) => tool !== undefined)
  }
  if (category.value) return tools.filter((tool) => tool.category === category.value)
  return [...tools]
})

usePageMeta({
  title: `${heading.value} — ${brand.name}`,
  description: heading.value,
  path: route.path,
})
</script>

<template>
  <div class="wrap catalog">
    <div class="catalog-top">
      <h1>
        {{ heading }}
        <span class="total">{{ rows.length }}</span>
      </h1>
    </div>
    <p
      v-if="rows.length === 0"
      class="empty"
    >
      Brak narzędzi na tej liście.
    </p>
    <div
      v-else
      class="catalog-grid"
    >
      <CatalogCard
        v-for="tool in rows"
        :key="tool.slug"
        :tool="tool"
      />
    </div>
  </div>
</template>
