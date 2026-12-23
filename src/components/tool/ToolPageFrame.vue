<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { t } from '../../i18n'
import { relatedInGroup } from '../../registry/catalogue'
import { publicTools } from '../../registry/published'
import { structureTableFor } from '../../registry/tool-structure'
import type { ToolDefinition } from '../../registry/types'
import ResponsiveTable from './ResponsiveTable.vue'
import ToolNotice from './ToolNotice.vue'

const props = defineProps<{
  tool: ToolDefinition
  draft: boolean
}>()

const customPesel = computed(() => props.tool.slug === 'generator-pesel' || props.tool.slug === 'walidator-pesel')
const structure = computed(() => (customPesel.value ? null : structureTableFor(props.tool.slug)))
const related = computed(() => (customPesel.value ? [] : relatedInGroup(props.tool.slug, publicTools())))
const testBadge = computed(() => props.tool.slug === 'generator-pesel' || Boolean(props.tool.disclaimer))
</script>

<template>
  <div class="tool-page">
    <header class="tool-hero tool-head">
      <p
        v-if="draft"
        class="kicker"
      >
        {{ t('draftBadge') }}
      </p>
      <div class="tool-title">
        <h1>
          {{ tool.title }}
        </h1>
        <span
          v-if="testBadge"
          class="badge-test"
        >Dane testowe</span>
      </div>
      <p class="lead landing-lead">
        {{ tool.description }}
      </p>
      <div
        v-if="$slots.actions"
        class="tool-head-actions"
      >
        <slot name="actions" />
      </div>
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
        aria-labelledby="powiazane-h"
      >
        <h2
          id="powiazane-h"
          class="h3"
        >
          Powiązane narzędzia
        </h2>
        <div class="related-grid">
          <RouterLink
            v-for="link in related"
            :key="link.slug"
            class="linia-card related-card"
            :to="`/${link.slug}`"
          >
            <strong>{{ link.label }}</strong>
          </RouterLink>
        </div>
      </nav>
    </div>
  </div>
</template>
