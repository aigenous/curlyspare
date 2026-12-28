<script setup lang="ts">
import { usePageMeta } from '../composables/usePageMeta'
import { brand } from '../brand'

usePageMeta({
  title: `Licencje — ${brand.name}`,
  description: 'Licencje krojów pisma i bibliotek użytych w serwisie CurlySpare.',
  path: '/licencje',
})

const families = [
  {
    name: 'Geist',
    copyright: 'Copyright 2024 The Geist Project Authors (https://github.com/vercel/geist-font)',
    upstream: 'https://github.com/vercel/geist-font',
    files: [
      'geist-latin-wght-normal.woff2',
      'geist-latin-ext-wght-normal.woff2',
    ],
  },
  {
    name: 'Geist Mono',
    copyright: 'Copyright 2024 The Geist Project Authors (https://github.com/vercel/geist-font)',
    upstream: 'https://github.com/vercel/geist-font',
    files: [
      'geist-mono-latin-wght-normal.woff2',
      'geist-mono-latin-ext-wght-normal.woff2',
    ],
  },
] as const
</script>

<template>
  <article class="wrap prose licences">
    <h1 class="h1">
      Licencje
    </h1>
    <p>
      Kroje pisma są osadzone w serwisie (pliki WOFF2, SIL Open Font License 1.1). Pełne teksty
      licencji i wykaz bibliotek npm są w
      <a href="/THIRD-PARTY-LICENSES.txt">THIRD-PARTY-LICENSES.txt</a>.
    </p>
    <p>
      Pliki WOFF2 krojów Geist i Geist Mono są zapisane w repozytorium i serwowane lokalnie.
    </p>
    <section
      v-for="family in families"
      :key="family.name"
    >
      <h2 class="h2">
        {{ family.name }}
      </h2>
      <p>{{ family.copyright }}</p>
      <p>
        Upstream:
        <a :href="family.upstream">{{ family.upstream }}</a>
      </p>
      <ul>
        <li
          v-for="file in family.files"
          :key="file"
        >
          {{ file }}
        </li>
      </ul>
    </section>
  </article>
</template>
