<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { computed, reactive } from 'vue'
import CopyButton from '../../components/CopyButton.vue'
import { buildRobotsTxt, buildSeoHtml, previewHost, type RobotsDirective } from '../../lib/dev/seo'

const seo = reactive({
  title: 'CurlySpare — narzędzia w przeglądarce',
  description: 'Lokalne narzędzia dla programistów. Dane nie wychodzą z przeglądarki.',
  canonical: 'https://example.com/',
  siteName: 'CurlySpare',
  locale: 'pl_PL',
  image: 'https://example.com/og.png',
  twitterCard: 'summary_large_image' as const,
  twitterSite: '',
  robots: 'index,follow' as RobotsDirective,
  robotsTxt: '',
})

const robots = reactive({
  userAgent: '*',
  allow: '/',
  disallow: '/admin',
  sitemap: 'https://example.com/sitemap.xml',
  crawlDelay: '',
})

const html = computed(() => buildSeoHtml(seo))
const robotsTxt = computed(() => buildRobotsTxt(robots))
const host = computed(() => previewHost(seo.canonical))
</script>

<template>
  <ToolLayout>
    <ToolPanel
      title="Dane wejściowe"
      icon="sliders-horizontal"
    >
      <div class="dev-grid">
        <label class="dev-field">Tytuł <input
          v-model="seo.title"
          class="ui-input"
          type="text"
        ></label>
        <label class="dev-field">Opis <input
          v-model="seo.description"
          class="ui-input"
          type="text"
        ></label>
        <label class="dev-field">Canonical <input
          v-model="seo.canonical"
          class="ui-input"
          type="url"
        ></label>
        <label class="dev-field">Nazwa serwisu <input
          v-model="seo.siteName"
          class="ui-input"
          type="text"
        ></label>
        <label class="dev-field">Obraz OG <input
          v-model="seo.image"
          class="ui-input"
          type="url"
        ></label>
        <label class="dev-field">
          robots
          <select
            v-model="seo.robots"
            class="ui-select"
          >
            <option value="index,follow">index,follow</option>
            <option value="noindex,follow">noindex,follow</option>
            <option value="index,nofollow">index,nofollow</option>
            <option value="noindex,nofollow">noindex,nofollow</option>
          </select>
        </label>
      </div>
      <div class="dev-split">
        <article class="dev-preview">
          <h2>Podgląd wyszukiwarki</h2>
          <p class="dev-serp-url">
            {{ host }}
          </p>
          <p class="dev-serp-title">
            {{ seo.title }}
          </p>
          <p>{{ seo.description }}</p>
        </article>
        <article class="dev-preview">
          <h2>Karta społecznościowa</h2>
          <div class="dev-card-image">
            <span>{{ seo.image || 'Brak obrazu' }}</span>
          </div>
          <strong>{{ seo.title }}</strong>
          <p>{{ seo.description }}</p>
          <p class="dev-note">
            {{ host }}
          </p>
        </article>
      </div>
      <label class="dev-field">
        HTML meta
        <textarea
          class="ui-textarea dev-area"
          readonly
          :value="html"
        />
      </label>
      <CopyButton :text="html" />
      <h2>robots.txt</h2>
      <div class="dev-grid">
        <label class="dev-field">User-agent <input
          v-model="robots.userAgent"
          class="ui-input"
          type="text"
        ></label>
        <label class="dev-field">Sitemap <input
          v-model="robots.sitemap"
          class="ui-input"
          type="url"
        ></label>
        <label class="dev-field">Allow <textarea
          v-model="robots.allow"
          class="ui-textarea"
          rows="3"
        /></label>
        <label class="dev-field">Disallow <textarea
          v-model="robots.disallow"
          class="ui-textarea"
          rows="3"
        /></label>
      </div>
    </ToolPanel>
    <ToolPanel
      title="Wynik"
      icon="table-2"
    >
      <textarea
        class="ui-textarea dev-area dev-output"
        readonly
        :value="robotsTxt"
      />
      <CopyButton :text="robotsTxt" />
    </ToolPanel>
  </ToolLayout>
</template>

<style
  scoped
  src="./tool.css"
></style>
