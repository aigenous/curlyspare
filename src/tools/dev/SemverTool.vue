<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { computed, ref } from 'vue'
import ActionBar from '../../components/ui/ActionBar.vue'
import ToolBanner from '../../components/ui/ToolBanner.vue'
import UiButton from '../../components/ui/UiButton.vue'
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
  <ToolLayout>
    <ToolPanel
      title="Dane wejściowe"
      icon="sliders-horizontal"
    >
      <label class="dev-field">
        Wersja
        <input
          v-model="version"
          class="ui-input"
          type="text"
          autocomplete="off"
          spellcheck="false"
        >
      </label>
      <ToolBanner
        v-if="!parsed.ok"
        tone="error"
      >
        {{ parsed.error }}
      </ToolBanner>
      <ToolBanner
        v-else
        tone="ok"
      >
        Poprawny SemVer: {{ parsed.value.major }}.{{ parsed.value.minor }}.{{ parsed.value.patch }}
      </ToolBanner>
      <ActionBar>
        <UiButton
          variant="primary"
          @click="bump('major')"
        >
          major
        </UiButton>
        <UiButton @click="bump('minor')">
          minor
        </UiButton>
        <UiButton @click="bump('patch')">
          patch
        </UiButton>
        <UiButton @click="bump('prerelease')">
          prerelease
        </UiButton>
      </ActionBar>
      <div class="dev-split">
        <label class="dev-field">
          Porównaj z
          <input
            v-model="other"
            class="ui-input"
            type="text"
            autocomplete="off"
          >
        </label>
        <label class="dev-field">
          Zakres
          <input
            v-model="range"
            class="ui-input"
            type="text"
            autocomplete="off"
          >
        </label>
      </div>
    </ToolPanel>
    <ToolPanel
      title="Wynik"
      icon="table-2"
    >
      <p v-if="compared.ok">
        {{ compareLabel(compared.value) }}
      </p>
      <ToolBanner
        v-else
        tone="error"
      >
        {{ compared.error }}
      </ToolBanner>
      <p v-if="matched.ok">
        {{ matched.value ? 'Wersja spełnia zakres.' : 'Wersja nie spełnia zakresu.' }}
      </p>
      <ToolBanner
        v-else
        tone="error"
      >
        {{ matched.error }}
      </ToolBanner>
    </ToolPanel>
  </ToolLayout>
</template>

<style
  scoped
  src="./tool.css"
></style>
