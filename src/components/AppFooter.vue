<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { brand } from '../brand'
import { t } from '../i18n'

const operatorLine = `${brand.operator.name}, ${brand.operator.legalForm}, NIP ${brand.operator.nip}`
</script>

<template>
  <footer class="app-legal">
    <span>{{ t('footerLocal') }}</span>
    <span>{{ operatorLine }}</span>
    <RouterLink to="/regulamin">{{ t('footerTerms') }}</RouterLink>
    <RouterLink to="/polityka-prywatnosci">{{ t('footerPrivacy') }}</RouterLink>
    <RouterLink to="/licencje">Licencje</RouterLink>
    <RouterLink to="/operator">{{ t('footerOperator') }}</RouterLink>
  </footer>
</template>
