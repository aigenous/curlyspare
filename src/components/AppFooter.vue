<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { brand } from '../brand'
import { t } from '../i18n'

const operatorLine = `${brand.operator.name}, ${brand.operator.legalForm}, NIP ${brand.operator.nip}`
const issuesUrl = 'https://github.com/aigenous/CurlySpare/issues'
</script>

<template>
  <footer class="app-legal">
    <span>{{ t('footerLocal') }}</span>
    <span>{{ operatorLine }}</span>
    <span>Aigenous</span>
    <RouterLink to="/">Start</RouterLink>
    <RouterLink to="/narzedzia">Narzędzia</RouterLink>
    <RouterLink to="/regulamin">{{ t('footerTerms') }}</RouterLink>
    <RouterLink to="/polityka-prywatnosci">{{ t('footerPrivacy') }}</RouterLink>
    <RouterLink to="/licencje">Licencje</RouterLink>
    <RouterLink to="/operator">{{ t('footerOperator') }}</RouterLink>
    <a
      :href="issuesUrl"
      target="_blank"
      rel="noreferrer"
    >Zgłoś pomysł</a>
  </footer>
</template>
