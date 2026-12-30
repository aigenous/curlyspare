<script setup lang="ts">
import { generateKrsNumbers } from '../../../lib/generators'
import IdentifierGenerator from '../IdentifierGenerator.vue'
</script>

<template>
  <IdentifierGenerator
    filename-stem="krs"
    export-kind="krs"
    pair-to="/walidator-krs"
    pair-label="Walidator KRS"
    :generate-many="generateKrsNumbers"
  >
    <template #options>
      <p class="hint">
        Numer KRS ma 10 cyfr, także z zerami na początku. Nie ma sumy kontrolnej i nie jest sprawdzany w rejestrze.
      </p>
    </template>
  </IdentifierGenerator>
</template>
