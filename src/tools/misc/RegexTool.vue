<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { computed, reactive, ref } from 'vue'
import ToolBanner from '../../components/ui/ToolBanner.vue'
import UiField from '../../components/ui/UiField.vue'
import { highlightSpans, matchRegex, regexFlags, type RegexFlag } from '../../lib/misc/regex'

const pattern = ref('(?<słowo>\\p{L}+)')
const text = ref('Zażółć gęślą jaźń')
const flags = reactive<Record<RegexFlag, boolean>>({
  d: false,
  g: true,
  i: false,
  m: false,
  s: false,
  u: true,
  v: false,
  y: false,
})

const selected = computed(() => regexFlags.filter((flag) => flags[flag]))
const result = computed(() => matchRegex(pattern.value, selected.value, text.value))
const matches = computed(() => (result.value.ok ? result.value.matches : []))
const spans = computed(() => highlightSpans(text.value, matches.value))
const error = computed(() => (result.value.ok ? '' : result.value.error))
</script>

<template>
  <ToolLayout>
    <ToolPanel
      title="Dane wejściowe"
      icon="sliders-horizontal"
    >
      <UiField
        v-slot="{ id }"
        label="Wyrażenie"
      >
        <input
          :id="id"
          v-model="pattern"
          class="ui-input mono"
          spellcheck="false"
        >
      </UiField>
      <fieldset class="checks">
        <legend>Flagi</legend>
        <label
          v-for="flag in regexFlags"
          :key="flag"
          class="ui-check"
        >
          <input
            v-model="flags[flag]"
            type="checkbox"
          >
          {{ flag }}
        </label>
      </fieldset>
      <UiField
        v-slot="{ id }"
        label="Tekst"
      >
        <textarea
          :id="id"
          v-model="text"
          class="ui-textarea"
          rows="6"
          spellcheck="false"
        />
      </UiField>
      <ToolBanner
        v-if="error"
        class="message-error"
        tone="error"
      >
        {{ error }}
      </ToolBanner>
      <div
        v-else
        class="preview"
      >
        <span
          v-for="(span, index) in spans"
          :key="index"
          :class="{ mark: span.match }"
        >{{ span.text }}</span>
      </div>
      <p
        v-if="!error && matches.length === 0"
        class="hint"
      >
        Brak dopasowań.
      </p>
    </ToolPanel>
    <ToolPanel
      title="Wynik"
      icon="table-2"
    >
      <ol
        v-if="matches.length > 0"
        class="match-list"
      >
        <li
          v-for="(match, index) in matches"
          :key="`${match.index}-${index}`"
        >
          <code>{{ match.text }}</code>
          <span class="hint">od pozycji {{ match.index }}</span>
          <ul v-if="match.groups.length > 0">
            <li
              v-for="group in match.groups"
              :key="group.key"
            >
              {{ group.key }}: {{ group.value ?? 'brak' }}
            </li>
          </ul>
        </li>
      </ol>
    </ToolPanel>
  </ToolLayout>
</template>
