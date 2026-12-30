<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { t } from '../../i18n'
import { relatedInGroup } from '../../registry/catalogue'
import { counterpartSlug } from '../../registry/pairs'
import { publicTools } from '../../registry/published'
import { structureTableFor } from '../../registry/tool-structure'
import type { ToolCategory, ToolDefinition } from '../../registry/types'
import { useLibrary } from '../../composables/useLibrary'
import ResponsiveTable from './ResponsiveTable.vue'
import ToolNotice from './ToolNotice.vue'
import V2Icon from '../V2Icon.vue'

const props = defineProps<{
  tool: ToolDefinition
  draft: boolean
}>()

const library = useLibrary()
const customShell = computed(() => true)
const structure = computed(() => (customShell.value ? null : structureTableFor(props.tool.slug)))
const related = computed(() => {
  const listed = relatedInGroup(props.tool.slug, publicTools())
  const pair = counterpartSlug(props.tool.slug)
  if (!pair) return listed
  const pairTool = publicTools().find((tool) => tool.slug === pair)
  if (!pairTool) return listed
  const withoutPair = listed.filter((item) => item.slug !== pair)
  return [{ slug: pairTool.slug, label: pairTool.title }, ...withoutPair].slice(0, 4)
})
const favourite = computed(() => library.isFavourite(props.tool.slug))

const colorClass: Record<ToolCategory, string> = {
  generatory: 'color-0',
  walidatory: 'color-1',
  konwertery: 'color-2',
  formatery: 'color-3',
  kodowanie: 'color-4',
  kalkulatory: 'color-5',
}

const iconName: Record<ToolCategory, string> = {
  generatory: 'wand-sparkles',
  walidatory: 'shield-check',
  konwertery: 'arrow-left-right',
  formatery: 'align-left',
  kodowanie: 'code-xml',
  kalkulatory: 'shapes',
}

const specialIcon: Record<string, string> = {
  'generator-pesel': 'id-card',
  'walidator-pesel': 'shield-check',
  'generator-qr': 'qr-code',
}
</script>

<template>
  <div class="wrap workspace">
    <RouterLink
      class="back"
      to="/narzedzia"
    >
      <V2Icon name="arrow-left" />
      Wszystkie narzędzia
    </RouterLink>
    <header class="tool-header tool-head">
      <span
        class="tool-art"
        :class="colorClass[tool.category]"
      >
        <V2Icon :name="specialIcon[tool.slug] ?? iconName[tool.category]" />
      </span>
      <div class="tool-title">
        <p
          v-if="draft"
          class="kicker"
        >
          {{ t('draftBadge') }}
        </p>
        <h1>
          {{ tool.title }}
        </h1>
        <p class="lead landing-lead">
          {{ tool.description }}
        </p>
      </div>
      <label
        class="icon-btn favorite"
        title="Dodaj do ulubionych lub usuń z ulubionych"
      >
        <input
          class="sr-only"
          type="checkbox"
          :checked="favourite"
          :aria-label="favourite ? 'Usuń z ulubionych' : 'Dodaj do ulubionych'"
          @change="library.toggleFavourite(tool.slug)"
        >
        <V2Icon name="star" />
      </label>
    </header>

    <div class="tool-body stack stack--lg">
      <section class="tool tool-workspace">
        <slot />
      </section>
      <ToolNotice
        v-if="tool.disclaimer"
        :text="tool.disclaimer"
      />
      <article
        v-if="structure"
        class="prose"
      >
        <h2 class="h2">
          {{ structure.caption }}
        </h2>
        <ResponsiveTable :table="structure" />
        <p v-if="structure.note">
          {{ structure.note }}
        </p>
      </article>
      <slot name="after" />
      <nav
        v-if="related.length > 0"
        class="related"
        aria-labelledby="powiazane-h"
      >
        <h2 id="powiazane-h">
          Powiązane narzędzia
        </h2>
        <RouterLink
          v-for="link in related"
          :key="link.slug"
          class="tool-link"
          :to="`/${link.slug}`"
        >
          {{ link.label }}
        </RouterLink>
      </nav>
    </div>
  </div>
</template>
