<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { brand } from '../brand'
import CommandPalette from '../components/CommandPalette.vue'
import LiniaIcon, { type LiniaIconName } from '../components/LiniaIcon.vue'
import ToolRow from '../components/ToolRow.vue'
import { usePageMeta } from '../composables/usePageMeta'
import { categoryLabel, categoryPath } from '../i18n'
import { categoryExamples, popularTools, recentTools, toolCountLabel, toolsWord } from '../lib/landing/linia'
import { homeDescription } from '../lib/landing/copy'
import { categories } from '../registry'
import { legacyAnchorRedirect } from '../registry/catalogue'
import { publicTools } from '../registry/published'
import type { ToolCategory } from '../registry/types'

const router = useRouter()
const publishedTools = publicTools()
const toolCount = publishedTools.length
const changelogUrl = 'https://github.com/aigenous/CurlySpare/commits/main'

const categoryIcons: Record<ToolCategory, LiniaIconName> = {
  walidatory: 'ccheckCard',
  generatory: 'shuffleCard',
  konwertery: 'swapCard',
  kalkulatory: 'calcCard',
  formatery: 'bracesCard',
  kodowanie: 'hashCard',
}

const counts = computed(() => {
  const map = new Map<ToolCategory, number>()
  for (const category of categories) {
    map.set(category, publishedTools.filter((tool) => tool.category === category).length)
  }
  return map
})

usePageMeta({
  title: `Narzędzia dla programistów — ${brand.name}`,
  description: homeDescription,
  path: '/',
})

onMounted(() => {
  const next = legacyAnchorRedirect(window.location.hash)
  if (next) void router.replace({ hash: `#${next}` })
})
</script>

<template>
  <div class="landing">
    <section class="landing-hero">
      <div>
        <h1>Narzędzia dla programistów</h1>
        <p class="landing-lead">
          {{ toolCountLabel(toolCount) }}
        </p>
        <div style="margin-top: 20px">
          <CommandPalette
            inline
            initial-query="pesel"
          />
        </div>
      </div>
      <aside class="why-card">
        <h2>Dlaczego CurlySpare</h2>
        <div class="why-row">
          <span class="why-icon"><LiniaIcon name="gift" /></span>
          <div>
            <strong>Darmowe</strong>
            <p>Wszystkie narzędzia, bez planów i limitów.</p>
          </div>
        </div>
        <div class="why-row">
          <span class="why-icon"><LiniaIcon name="lock" /></span>
          <div>
            <strong>Bez logowania</strong>
            <p>Żadnych kont ani maili.</p>
          </div>
        </div>
        <div class="why-row">
          <span class="why-icon"><LiniaIcon name="shieldAccent" /></span>
          <div>
            <strong>Lokalnie w przeglądarce</strong>
            <p>Dane nie trafiają na żaden serwer.</p>
          </div>
        </div>
        <div class="why-row">
          <span class="why-icon"><LiniaIcon name="codeAccent" /></span>
          <div>
            <strong>Otwarte i przejrzyste</strong>
            <p>Kod na licencji MIT, publiczny changelog.</p>
          </div>
        </div>
      </aside>
    </section>

    <section id="kategorie">
      <div class="section-head">
        <h2>Kategorie</h2>
        <RouterLink to="/narzedzia">
          Wszystkie narzędzia ({{ toolCount }})
        </RouterLink>
      </div>
      <div class="category-grid">
        <RouterLink
          v-for="category in categories"
          :key="category"
          class="linia-card category-card"
          :to="categoryPath(category)"
        >
          <div class="category-card__top">
            <LiniaIcon :name="categoryIcons[category]" />
            <span class="category-card__count">{{ toolsWord(counts.get(category) ?? 0) }}</span>
          </div>
          <h3>{{ categoryLabel(category) }}</h3>
          <p>{{ categoryExamples[category] }}</p>
        </RouterLink>
      </div>
    </section>

    <section class="split-lists">
      <div>
        <div class="section-head">
          <h2>Popularne</h2>
          <a href="#popularne">Zobacz ranking</a>
        </div>
        <div
          id="popularne"
          class="linia-card"
        >
          <ToolRow
            v-for="item in popularTools"
            :key="item.slug"
            :to="`/${item.slug}`"
            :mark="item.mark"
            :title="item.title"
            :description="item.description"
            :meta="categoryLabel(publishedTools.find((tool) => tool.slug === item.slug)?.category ?? 'walidatory')"
          />
        </div>
      </div>
      <div>
        <div class="section-head">
          <h2>Ostatnio dodane</h2>
          <a
            :href="changelogUrl"
            target="_blank"
            rel="noreferrer"
          >Changelog</a>
        </div>
        <div class="linia-card">
          <ToolRow
            v-for="item in recentTools"
            :key="item.slug"
            :to="`/${item.slug}`"
            :mark="item.mark"
            :title="item.title"
            :description="item.description"
            :meta="categoryLabel(publishedTools.find((tool) => tool.slug === item.slug)?.category ?? 'generatory')"
          />
        </div>
      </div>
    </section>
  </div>
</template>
