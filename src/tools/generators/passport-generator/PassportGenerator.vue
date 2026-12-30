<script setup lang="ts">
import { formatPassport, generatePassports } from '../../../lib/generators'
import IdentifierGenerator from '../IdentifierGenerator.vue'
import { presentIdNumber } from '../id-document-copy'

function generateMany(count: number): string[] {
  return generatePassports(count)
}

function present(value: string): string {
  return presentIdNumber(formatPassport(value))
}
</script>

<template>
  <IdentifierGenerator
    filename-stem="numer-paszportu"
    export-kind="paszport"
    pair-to="/numer-paszportu"
    pair-label="Walidator numeru paszportu"
    :generate-many="generateMany"
    :present="present"
  />
</template>
