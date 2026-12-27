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
    name: 'Inter',
    copyright: 'Copyright (c) 2016 The Inter Project Authors (https://github.com/rsms/inter)',
    upstream: 'https://github.com/rsms/inter',
    files: [
      'inter-400-latin.woff2',
      'inter-400-latin-ext.woff2',
      'inter-500-latin.woff2',
      'inter-500-latin-ext.woff2',
      'inter-600-latin.woff2',
      'inter-600-latin-ext.woff2',
    ],
  },
  {
    name: 'JetBrains Mono',
    copyright: 'Copyright 2020 The JetBrains Mono Project Authors (https://github.com/JetBrains/JetBrainsMono)',
    upstream: 'https://github.com/JetBrains/JetBrainsMono',
    files: [
      'jetbrains-mono-400-latin.woff2',
      'jetbrains-mono-400-latin-ext.woff2',
      'jetbrains-mono-500-latin.woff2',
      'jetbrains-mono-500-latin-ext.woff2',
      'jetbrains-mono-700-latin.woff2',
      'jetbrains-mono-700-latin-ext.woff2',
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
      Pliki WOFF2 pochodzą z pakietów Fontsource 5.2.8 i są zapisane w repozytorium.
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
