<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import ToolRow from '../components/ToolRow.vue'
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
  return 'Wszystkie narzędzia'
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
  <section>
    <div class="section-head">
      <h1>{{ heading }}</h1>
    </div>
    <p
      v-if="rows.length === 0"
      class="landing-lead"
    >
      Brak narzędzi na tej liście.
    </p>
    <div
      v-else
      class="linia-card"
    >
      <ToolRow
        v-for="tool in rows"
        :key="tool.slug"
        :to="`/${tool.slug}`"
        :mark="tool.title.slice(0, 2).toUpperCase()"
        :title="tool.title"
        :description="tool.description"
        :meta="categoryLabel(tool.category)"
        :category="tool.category"
      />
    </div>
  </section>
</template>
