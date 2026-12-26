<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { brand } from '../brand'
import ToolRow from '../components/ToolRow.vue'
import UiSegmented from '../components/ui/UiSegmented.vue'
import { useLibrary } from '../composables/useLibrary'
import { usePageMeta } from '../composables/usePageMeta'
import { categoryLabel, categoryPath } from '../i18n'
import { directoryDescription } from '../lib/landing/copy'
import { markFromTitle, popularTools, recentTools, resolveListedTools, toolsWord } from '../lib/landing/linia'
import { filterTools } from '../lib/search'
import { categories, findTool } from '../registry'
import { publicTools } from '../registry/published'
import type { ToolCategory, ToolDefinition } from '../registry/types'

const library = useLibrary()
const tools = publicTools()
const query = ref('')
const category = ref<ToolCategory | 'all'>('all')

const popular = computed(() => resolveListedTools(popularTools, tools))
const recent = computed(() => resolveListedTools(recentTools, tools))
const favourites = computed(() =>
  library.favourites.value
    .map((slug) => findTool(slug))
    .filter((tool): tool is ToolDefinition => tool !== undefined),
)

const filtered = computed(() => {
  const scoped = category.value === 'all' ? tools : tools.filter((tool) => tool.category === category.value)
  return filterTools(scoped, query.value)
})

const searching = computed(() => query.value.trim().length > 0 || category.value !== 'all')

const categoryOptions = computed(() => [
  { value: 'all', label: 'Wszystkie' },
  ...categories.map((item) => ({ value: item, label: categoryLabel(item) })),
])

usePageMeta({
  title: `Wszystkie narzędzia — ${brand.name}`,
  description: directoryDescription,
  path: '/narzedzia',
})

function setCategory(next: string) {
  if (next === 'all' || categories.includes(next as ToolCategory)) {
    category.value = next as ToolCategory | 'all'
  }
}
</script>

<template>
  <div class="directory">
    <div class="section-head">
      <div>
        <h1>Wszystkie narzędzia</h1>
        <p class="landing-lead">
          {{ toolsWord(tools.length) }} w katalogu. Szukaj, filtruj kategorię i otwieraj narzędzie bez wysyłania danych.
        </p>
      </div>
    </div>

    <div class="directory-toolbar linia-card">
      <label
        class="directory-search"
        for="directory-query"
      >
        <span>Szukaj w katalogu</span>
        <input
          id="directory-query"
          v-model="query"
          class="ui-input"
          type="search"
          autocomplete="off"
          placeholder="Nazwa, opis albo słowo kluczowe"
        >
      </label>
      <UiSegmented
        :model-value="category"
        :options="categoryOptions"
        label="Filtr kategorii"
        @update:model-value="setCategory"
      />
    </div>

    <section v-if="!searching">
      <div class="section-head">
        <h2>Popularne</h2>
      </div>
      <div class="linia-card">
        <ToolRow
          v-for="item in popular"
          :key="item.slug"
          :to="`/${item.slug}`"
          :mark="item.mark"
          :title="item.title"
          :description="item.description"
          :meta="categoryLabel(item.category)"
          :category="item.category"
        />
      </div>
    </section>

    <section
      v-if="!searching"
      class="split-lists"
    >
      <div>
        <div class="section-head">
          <h2>Ostatnio dodane</h2>
        </div>
        <div class="linia-card">
          <ToolRow
            v-for="item in recent"
            :key="item.slug"
            :to="`/${item.slug}`"
            :mark="item.mark"
            :title="item.title"
            :description="item.description"
            :meta="categoryLabel(item.category)"
            :category="item.category"
          />
        </div>
      </div>
      <div>
        <div class="section-head">
          <h2>Ulubione</h2>
          <RouterLink to="/ulubione">
            Pełna lista
          </RouterLink>
        </div>
        <p
          v-if="favourites.length === 0"
          class="landing-lead"
        >
          Nie masz jeszcze ulubionych. Oznacz narzędzie gwiazdką na jego stronie.
        </p>
        <div
          v-else
          class="linia-card"
        >
          <ToolRow
            v-for="tool in favourites"
            :key="tool.slug"
            :to="`/${tool.slug}`"
            :mark="markFromTitle(tool.title)"
            :title="tool.title"
            :description="tool.description"
            :meta="categoryLabel(tool.category)"
            :category="tool.category"
          />
        </div>
      </div>
    </section>

    <section>
      <div class="section-head">
        <h2>{{ searching ? 'Wyniki' : 'Pełna lista' }}</h2>
        <span class="category-card__count">{{ toolsWord(filtered.length) }}</span>
      </div>
      <p
        v-if="filtered.length === 0"
        class="landing-lead"
      >
        Nie znaleziono pasujących narzędzi.
      </p>
      <div
        v-else
        class="linia-card"
      >
        <ToolRow
          v-for="tool in filtered"
          :key="tool.slug"
          :to="`/${tool.slug}`"
          :mark="markFromTitle(tool.title)"
          :title="tool.title"
          :description="tool.description"
          :meta="categoryLabel(tool.category)"
          :category="tool.category"
        />
      </div>
      <p class="directory-categories">
        Kategorie:
        <RouterLink
          v-for="item in categories"
          :key="item"
          :to="categoryPath(item)"
        >
          {{ categoryLabel(item) }}
        </RouterLink>
      </p>
    </section>
  </div>
</template>
