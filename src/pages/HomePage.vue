<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { brand } from '../brand'
import CommandPalette from '../components/CommandPalette.vue'
import LandingPreview from '../components/landing/LandingPreview.vue'
import LiniaIcon, { type LiniaIconName } from '../components/LiniaIcon.vue'
import UiButton from '../components/ui/UiButton.vue'
import { usePageMeta } from '../composables/usePageMeta'
import { usePalette } from '../composables/usePalette'
import { categoryLabel, categoryPath } from '../i18n'
import {
  categoryExamples,
  developerWorkflow,
  landingPopularTools,
  pillarExamples,
  resolveListedTools,
  testerWorkflow,
  toolsWord,
} from '../lib/landing/linia'
import { homeDescription, homeLead, homeTitle } from '../lib/landing/copy'
import { categories } from '../registry'
import { legacyAnchorRedirect } from '../registry/catalogue'
import { publicTools } from '../registry/published'
import type { ToolCategory } from '../registry/types'

const router = useRouter()
const palette = usePalette()
const publishedTools = publicTools()
const toolCount = publishedTools.length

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

const popular = computed(() => resolveListedTools(landingPopularTools, publishedTools))

function examplesFor(category: ToolCategory) {
  const slugs = pillarExamples[category]
  return slugs
    .map((slug) => publishedTools.find((tool) => tool.slug === slug))
    .filter((tool) => tool !== undefined)
}

usePageMeta({
  title: `${homeTitle} — ${brand.name}`,
  description: homeDescription,
  path: '/',
})

onMounted(() => {
  const next = legacyAnchorRedirect(window.location.hash)
  if (next) void router.replace({ hash: `#${next}` })
})
</script>

<template>
  <div class="landing landing--product">
    <section class="landing-hero landing-hero--product">
      <div>
        <p class="landing-kicker">
          100% lokalnie w przeglądarce
        </p>
        <h1>{{ homeTitle }}</h1>
        <p class="landing-lead">
          {{ homeLead }}
        </p>
        <ul class="landing-highlights">
          <li>100% darmowe</li>
          <li>Bez zakładania konta</li>
          <li>Działa w 100% lokalnie w przeglądarce</li>
        </ul>
        <div class="landing-actions">
          <UiButton
            as="RouterLink"
            variant="primary"
            to="/narzedzia"
          >
            Przeglądaj wszystkie narzędzia
          </UiButton>
          <UiButton
            aria-keyshortcuts="Control+K Meta+K"
            @click="palette.show()"
          >
            Szukaj narzędzi
            <kbd class="kbd-chip">Ctrl K</kbd>
          </UiButton>
        </div>
        <div class="landing-search">
          <CommandPalette
            inline
            initial-query=""
          />
        </div>
      </div>
      <LandingPreview />
    </section>

    <section id="kategorie">
      <div class="section-head">
        <h2>Generatory, walidatory i pozostałe filary</h2>
        <RouterLink to="/narzedzia">
          Katalog ({{ toolCount }})
        </RouterLink>
      </div>
      <div class="category-grid">
        <article
          v-for="category in categories"
          :key="category"
          class="linia-card category-card"
        >
          <div class="category-card__top">
            <LiniaIcon :name="categoryIcons[category]" />
            <span class="category-card__count">{{ toolsWord(counts.get(category) ?? 0) }}</span>
          </div>
          <h3>
            <RouterLink :to="categoryPath(category)">
              {{ categoryLabel(category) }}
            </RouterLink>
          </h3>
          <p>{{ categoryExamples[category] }}</p>
          <ul class="pillar-examples">
            <li
              v-for="tool in examplesFor(category)"
              :key="tool.slug"
            >
              <RouterLink :to="`/${tool.slug}`">
                {{ tool.title }}
              </RouterLink>
            </li>
          </ul>
        </article>
      </div>
    </section>

    <section
      id="lokalnie"
      class="trust-section"
    >
      <div class="section-head">
        <h2>Dlaczego 100% lokalnie?</h2>
      </div>
      <div class="trust-grid">
        <article class="linia-card trust-card">
          <span class="why-icon"><LiniaIcon name="shieldAccent" /></span>
          <h3>Zero wywołań serwera</h3>
          <p>Wpisane i wygenerowane wartości zostają w tej karcie. Narzędzia nie wysyłają ich do API ani na hosting.</p>
        </article>
        <article class="linia-card trust-card">
          <span class="why-icon"><LiniaIcon name="lock" /></span>
          <h3>Zero śledzenia</h3>
          <p>Brak analityki, reklam i kont. Nie zbieramy tego, co wpisujesz, i nie budujemy profilu użycia.</p>
        </article>
        <article class="linia-card trust-card">
          <span class="why-icon"><LiniaIcon name="gift" /></span>
          <h3>Bezpieczne do pracy wewnętrznej</h3>
          <p>QA i zespoły mogą sprawdzać PESEL, tokeny i pliki JSON bez wynoszenia danych poza stację roboczą.</p>
        </article>
        <article class="linia-card trust-card">
          <span class="why-icon"><LiniaIcon name="codeAccent" /></span>
          <h3>Działa offline po wczytaniu</h3>
          <p>Po otwarciu strony obliczenia idą w przeglądarce. Kolejne narzędzia działają bez ponownego wysyłania danych.</p>
        </article>
      </div>
    </section>

    <section id="zastosowania">
      <div class="section-head">
        <h2>Do codziennej pracy</h2>
      </div>
      <div class="workflow-grid">
        <article class="linia-card workflow-card">
          <h3>Dla programisty</h3>
          <p>JSON, JWT, regex, QR, kody kreskowe i konfiguracja — bez wklejania sekretów do obcych serwisów.</p>
          <ul>
            <li
              v-for="item in developerWorkflow"
              :key="item.slug"
            >
              <RouterLink :to="`/${item.slug}`">
                <strong>{{ item.title }}</strong>
                <span>{{ item.description }}</span>
              </RouterLink>
            </li>
          </ul>
        </article>
        <article class="linia-card workflow-card">
          <h3>Dla testera QA</h3>
          <p>Paczki danych testowych, przypadki negatywne i walidacja masowa polskich identyfikatorów.</p>
          <ul>
            <li
              v-for="item in testerWorkflow"
              :key="item.slug"
            >
              <RouterLink :to="`/${item.slug}`">
                <strong>{{ item.title }}</strong>
                <span>{{ item.description }}</span>
              </RouterLink>
            </li>
          </ul>
        </article>
      </div>
    </section>

    <section id="popularne">
      <div class="section-head">
        <h2>Popularne narzędzia</h2>
        <RouterLink to="/narzedzia">
          Zobacz katalog
        </RouterLink>
      </div>
      <div class="popular-strip">
        <RouterLink
          v-for="item in popular"
          :key="item.slug"
          class="linia-card popular-chip"
          :to="`/${item.slug}`"
        >
          <span class="tool-badge">{{ item.mark }}</span>
          <strong>{{ item.title }}</strong>
          <span>{{ item.description }}</span>
        </RouterLink>
      </div>
    </section>
  </div>
</template>
