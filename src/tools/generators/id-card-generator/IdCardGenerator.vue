<script setup lang="ts">
import { formatIdCardNumber, generateIdCardNumbers } from '../../../lib/generators'
import IdentifierGenerator from '../IdentifierGenerator.vue'
import { presentIdNumber } from '../id-document-copy'

function generateMany(count: number): string[] {
  return generateIdCardNumbers(count)
}

function present(value: string): string {
  return presentIdNumber(formatIdCardNumber(value))
}
</script>

<template>
  <IdentifierGenerator
    filename-stem="numer-dowodu-osobistego"
    export-kind="dowod"
    pair-to="/numer-dowodu-osobistego"
    pair-label="Walidator numeru dowodu osobistego"
    :generate-many="generateMany"
    :present="present"
  />
</template>
