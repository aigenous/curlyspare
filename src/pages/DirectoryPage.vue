<script setup lang="ts">
import { computed, ref } from 'vue'
import { brand } from '../brand'
import CatalogCard from '../components/CatalogCard.vue'
import V2Icon from '../components/V2Icon.vue'
import { useLibrary } from '../composables/useLibrary'
import { usePageMeta } from '../composables/usePageMeta'
import { categoryLabel } from '../i18n'
import { directoryDescription } from '../lib/landing/copy'
import { filterTools } from '../lib/search'
import { publicTools } from '../registry/published'
import type { ToolCategory } from '../registry/types'

const catalogCategories: readonly ToolCategory[] = [
  'generatory',
  'walidatory',
  'konwertery',
  'formatery',
  'kodowanie',
  'kalkulatory',
]

const featured = [
  'generator-pesel',
  'walidator-pesel',
  'generator-qr',
  'formatowanie-json',
  'generator-uuid',
  'kodowanie-base64',
  'generator-nip',
  'generator-regon',
  'generator-danych-testowych',
]

const library = useLibrary()
const tools = [...publicTools()].sort((left, right) => {
  const leftRank = featured.indexOf(left.slug)
  const rightRank = featured.indexOf(right.slug)
  if (leftRank === -1 && rightRank === -1) return 0
  if (leftRank === -1) return 1
  if (rightRank === -1) return -1
  return leftRank - rightRank
})
const query = ref('')
const filter = ref<'all' | 'favourites' | ToolCategory>('all')
const view = ref<'grid' | 'list'>('grid')

const counts = computed(() => {
  const map = new Map<ToolCategory, number>()
  for (const category of catalogCategories) {
    map.set(category, tools.filter((tool) => tool.category === category).length)
  }
  return map
})

const filtered = computed(() => {
  let scoped = tools
  if (filter.value === 'favourites') {
    const set = new Set(library.favourites.value)
    scoped = tools.filter((tool) => set.has(tool.slug))
  } else if (filter.value !== 'all') {
    scoped = tools.filter((tool) => tool.category === filter.value)
  }
  return filterTools(scoped, query.value)
})

usePageMeta({
  title: `Katalog narzędzi — ${brand.name}`,
  description: directoryDescription,
  path: '/narzedzia',
})

function setFilter(next: string) {
  if (next === 'all' || next === 'favourites' || catalogCategories.includes(next as ToolCategory)) {
    filter.value = next as 'all' | 'favourites' | ToolCategory
  }
}
</script>

<template>
  <div class="wrap catalog">
    <div class="catalog-top">
      <h1>
        Katalog narzędzi
        <span class="total">{{ tools.length }}</span>
      </h1>
      <div class="catalog-controls">
        <label class="searchbox">
          <V2Icon name="search" />
          <input
            id="directory-query"
            v-model="query"
            type="search"
            aria-label="Szukaj w katalogu"
            placeholder="Szukaj narzędzia…"
            autocomplete="off"
          >
        </label>
        <div class="mobile-filters select-wrap">
          <V2Icon name="list-filter" />
          <select
            aria-label="Kategoria narzędzi"
            :value="filter"
            @change="setFilter(($event.target as HTMLSelectElement).value)"
          >
            <option value="all">
              Wszystkie ({{ tools.length }})
            </option>
            <option value="favourites">
              Ulubione
            </option>
            <option
              v-for="category in catalogCategories"
              :key="category"
              :value="category"
            >
              {{ categoryLabel(category) }} ({{ counts.get(category) ?? 0 }})
            </option>
          </select>
          <V2Icon name="chevron-down" />
        </div>
        <fieldset class="segmented views">
          <legend class="sr-only">
            Widok katalogu
          </legend>
          <label>
            <input
              v-model="view"
              class="sr-only"
              type="radio"
              value="grid"
              aria-label="Siatka"
            >
            <V2Icon name="grid-2x2" />
          </label>
          <label>
            <input
              v-model="view"
              class="sr-only"
              type="radio"
              value="list"
              aria-label="Lista"
            >
            <V2Icon name="list" />
          </label>
        </fieldset>
      </div>
    </div>
    <div class="catalog-layout">
      <fieldset class="filters">
        <legend class="sr-only">
          Filtruj narzędzia
        </legend>
        <label>
          <input
            class="sr-only"
            type="radio"
            name="filter"
            value="all"
            :checked="filter === 'all'"
            @change="filter = 'all'"
          >
          <V2Icon name="layout-grid" />
          Wszystkie
          <span class="count">{{ tools.length }}</span>
        </label>
        <label>
          <input
            class="sr-only"
            type="radio"
            name="filter"
            value="favourites"
            :checked="filter === 'favourites'"
            @change="filter = 'favourites'"
          >
          <V2Icon name="star" />
          Ulubione
        </label>
        <span class="filter-title">Kategorie</span>
        <label
          v-for="category in catalogCategories"
          :key="category"
        >
          <input
            class="sr-only"
            type="radio"
            name="filter"
            :value="category"
            :checked="filter === category"
            @change="filter = category"
          >
          <V2Icon :name="category === 'generatory' ? 'wand-sparkles' : category === 'walidatory' ? 'shield-check' : category === 'konwertery' ? 'arrow-left-right' : category === 'formatery' ? 'align-left' : category === 'kodowanie' ? 'code-xml' : 'shapes'" />
          {{ categoryLabel(category) }}
          <span class="count">{{ counts.get(category) ?? 0 }}</span>
        </label>
      </fieldset>
      <div
        class="catalog-grid"
        :class="{ 'is-list': view === 'list' }"
      >
        <CatalogCard
          v-for="tool in filtered"
          :key="tool.slug"
          :tool="tool"
        />
        <p
          v-if="filtered.length === 0"
          class="empty"
        >
          <V2Icon
            v-if="filter === 'favourites' && !query"
            name="star"
          />
          {{ filter === 'favourites' && !query
            ? 'Oznacz narzędzie gwiazdką, aby dodać je do ulubionych.'
            : 'Nie znaleziono pasujących narzędzi.' }}
        </p>
      </div>
    </div>
  </div>
</template>
