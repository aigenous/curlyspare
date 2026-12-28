<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { brand } from '../brand'
import { t } from '../i18n'
import V2Icon from './V2Icon.vue'

const operatorLine = `${brand.operator.name}, ${brand.operator.legalForm}, NIP ${brand.operator.nip}`
const issuesUrl = 'https://github.com/aigenous/CurlySpare/issues'
</script>

<template>
  <footer class="footer">
    <div class="wrap foot-content">
      <RouterLink
        class="brand"
        to="/"
        aria-label="CurlySpare – strona główna"
      >
        <img
          src="/favicon.svg"
          alt=""
          width="42"
          height="36"
        >
        CurlySpare
      </RouterLink>
      <nav aria-label="Stopka">
        <RouterLink to="/narzedzia">
          Katalog narzędzi
        </RouterLink>
        <a href="/#jak">Jak to działa?</a>
        <a href="/#faq">FAQ</a>
      </nav>
      <a
        href="#start"
        class="back-up"
      >
        Na górę
        <V2Icon name="arrow-up" />
      </a>
    </div>
    <div class="wrap app-legal">
      <span>{{ t('footerLocal') }}</span>
      <span>{{ operatorLine }}</span>
      <span>Aigenous</span>
      <RouterLink to="/">
        Start
      </RouterLink>
      <RouterLink to="/narzedzia">
        Narzędzia
      </RouterLink>
      <RouterLink to="/regulamin">
        {{ t('footerTerms') }}
      </RouterLink>
      <RouterLink to="/polityka-prywatnosci">
        {{ t('footerPrivacy') }}
      </RouterLink>
      <RouterLink to="/licencje">
        Licencje
      </RouterLink>
      <RouterLink to="/operator">
        {{ t('footerOperator') }}
      </RouterLink>
      <a
        :href="issuesUrl"
        target="_blank"
        rel="noreferrer"
      >Zgłoś pomysł</a>
    </div>
  </footer>
</template>
