<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useLibrary } from '../composables/useLibrary'
import type { ToolCategory, ToolDefinition } from '../registry/types'
import V2Icon from './V2Icon.vue'

const props = defineProps<{ tool: ToolDefinition }>()
const library = useLibrary()

const categoryClass: Record<ToolCategory, string> = {
  generatory: 'cat-2',
  walidatory: 'cat-3',
  konwertery: 'cat-4',
  formatery: 'cat-5',
  kodowanie: 'cat-6',
  kalkulatory: 'cat-7',
}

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
  'formatowanie-json': 'braces',
  'generator-uuid': 'fingerprint',
  'kodowanie-base64': 'binary',
  'generator-nip': 'building-2',
  'generator-regon': 'factory',
  'generator-ean': 'barcode',
  'generator-danych-testowych': 'contact-round',
  'lorem-ipsum': 'text',
  'generator-hasel': 'dices',
  'walidator-iban': 'credit-card',
  'unix-timestamp': 'clock',
  'json-na-csv': 'table',
  'json-na-yaml': 'file-output',
  'xml-na-json': 'file-code',
  'formatowanie-sql': 'database',
  'formatowanie-html': 'code',
  'formatowanie-xml': 'file-text',
  'kodowanie-url': 'link-2',
  'kodowanie-base32': 'binary',
  'hex-na-tekst': 'hash',
  'licznik-znakow': 'whole-word',
  'tester-regex': 'regex',
  'kalkulator-kontrastu-wcag': 'contrast',
}

const favourite = computed(() => library.isFavourite(props.tool.slug))
</script>

<template>
  <article
    class="catalog-card linked"
    :class="categoryClass[tool.category]"
  >
    <span
      class="tool-art"
      :class="colorClass[tool.category]"
    >
      <V2Icon :name="specialIcon[tool.slug] ?? iconName[tool.category]" />
    </span>
    <div class="catalog-info">
      <h2>
        <RouterLink
          class="tool-row"
          :to="`/${tool.slug}`"
        >
          {{ tool.title }}
          <V2Icon name="arrow-up-right" />
        </RouterLink>
      </h2>
      <p>{{ tool.description }}</p>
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
  </article>
</template>
