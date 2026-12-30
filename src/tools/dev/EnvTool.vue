<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { computed, ref } from 'vue'
import CopyButton from '../../components/CopyButton.vue'
import ToolBanner from '../../components/ui/ToolBanner.vue'
import { diffEnv, envToExample, parseEnv } from '../../lib/dev/env'

const source = ref('API_URL=https://example.com\nTOKEN=tajne\nTOKEN=duplikat\n')
const other = ref('API_URL=\nMISSING=\n')
const example = computed(() => envToExample(source.value))
const parsed = computed(() => parseEnv(source.value))
const diff = computed(() => diffEnv(source.value, other.value))
</script>

<template>
  <ToolLayout>
    <ToolPanel
      title="Dane wejściowe"
      icon="sliders-horizontal"
    >
      <p class="dev-note">
        Wartości zostają w przeglądarce. Przykład `.env.example` usuwa sekrety i zostawia same klucze.
      </p>
      <div class="dev-split">
        <label class="dev-field">
          Plik .env
          <textarea
            v-model="source"
            class="ui-textarea dev-area"
            spellcheck="false"
          />
        </label>
        <label class="dev-field">
          Drugi plik do porównania
          <textarea
            v-model="other"
            class="ui-textarea dev-area"
            spellcheck="false"
          />
        </label>
      </div>
    </ToolPanel>
    <ToolPanel
      title="Wynik"
      icon="table-2"
    >
      <label class="dev-field">
        .env.example
        <textarea
          class="ui-textarea dev-area dev-output"
          readonly
          spellcheck="false"
          :value="example.ok ? example.value : ''"
        />
      </label>
      <CopyButton :text="example.ok ? example.value : ''" />
      <ToolBanner
        v-if="!example.ok"
        tone="error"
      >
        {{ example.error }}
      </ToolBanner>
      <h2>Problemy w pierwszym pliku</h2>
      <ul v-if="parsed.issues.length > 0">
        <li
          v-for="issue in parsed.issues"
          :key="`${issue.line}-${issue.message}`"
        >
          {{ issue.message }}
        </li>
      </ul>
      <ToolBanner
        v-else
        tone="ok"
      >
        Brak zduplikowanych kluczy i błędów formatu.
      </ToolBanner>
      <h2>Porównanie kluczy</h2>
      <p>Wspólne: {{ diff.shared.join(', ') || 'brak' }}</p>
      <p>Brakuje w drugim pliku: {{ diff.missingInRight.join(', ') || 'brak' }}</p>
      <p>Brakuje w pierwszym pliku: {{ diff.missingInLeft.join(', ') || 'brak' }}</p>
    </ToolPanel>
  </ToolLayout>
</template>

<style
  scoped
  src="./tool.css"
></style>
