<script setup lang="ts">
import { computed, ref } from 'vue'
import { bumpSemVer, compareSemVerStrings, parseSemVer, satisfiesSemVer, type BumpKind } from '../../lib/dev/semver'

const version = ref('1.2.3')
const other = ref('1.4.0')
const range = ref('^1.2.0')

const parsed = computed(() => parseSemVer(version.value))
const compared = computed(() => compareSemVerStrings(version.value, other.value))
const matched = computed(() => satisfiesSemVer(version.value, range.value))

function bump(kind: BumpKind): void {
  const result = bumpSemVer(version.value, kind, 'alpha')
  if (result.ok) version.value = result.value
}

function compareLabel(value: number): string {
  if (value < 0) return 'Pierwsza wersja jest starsza.'
  if (value > 0) return 'Pierwsza wersja jest nowsza.'
  return 'Wersje są równe.'
}
</script>

<template>
  <div class="dev">
    <label class="dev-field">
      Wersja
      <input
        v-model="version"
        class="input"
        type="text"
        autocomplete="off"
        spellcheck="false"
      >
    </label>
    <p
      v-if="!parsed.ok"
      class="dev-message dev-error"
      role="alert"
    >
      {{ parsed.error }}
    </p>
    <p
      v-else
      class="dev-message dev-ok"
    >
      Poprawny SemVer: {{ parsed.value.major }}.{{ parsed.value.minor }}.{{ parsed.value.patch }}
    </p>
    <div class="dev-actions">
      <button
        class="button"
        type="button"
        @click="bump('major')"
      >
        major
      </button>
      <button
        class="button-ghost"
        type="button"
        @click="bump('minor')"
      >
        minor
      </button>
      <button
        class="button-ghost"
        type="button"
        @click="bump('patch')"
      >
        patch
      </button>
      <button
        class="button-ghost"
        type="button"
        @click="bump('prerelease')"
      >
        prerelease
      </button>
    </div>
    <div class="dev-split">
      <label class="dev-field">
        Porównaj z
        <input
          v-model="other"
          class="input"
          type="text"
          autocomplete="off"
        >
      </label>
      <label class="dev-field">
        Zakres
        <input
          v-model="range"
          class="input"
          type="text"
          autocomplete="off"
        >
      </label>
    </div>
    <p v-if="compared.ok">
      {{ compareLabel(compared.value) }}
    </p>
    <p
      v-else
      class="dev-message dev-error"
    >
      {{ compared.error }}
    </p>
    <p v-if="matched.ok">
      {{ matched.value ? 'Wersja spełnia zakres.' : 'Wersja nie spełnia zakresu.' }}
    </p>
    <p
      v-else
      class="dev-message dev-error"
    >
      {{ matched.error }}
    </p>
  </div>
</template>

<style
  scoped
  src="./tool.css"
></style>
