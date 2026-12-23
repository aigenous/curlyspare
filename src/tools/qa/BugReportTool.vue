<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import CopyButton from '../../components/CopyButton.vue'
import { BUG_PRIORITIES, formatBugReport, type BugPriority } from '../../lib/qa/bug-report'

const form = reactive({
  title: 'Przycisk Zapisz nie reaguje na Safari',
  environment: 'Safari 18 / macOS 15, konto testera',
  priority: 'wysoki' as BugPriority,
  preconditions: 'Użytkownik jest zalogowany\nFormularz profilu jest otwarty',
  steps: 'Otwórz profil\nZmień imię\nKliknij Zapisz',
  expected: 'Profil zapisuje się i pojawia się komunikat sukcesu.',
  actual: 'Przycisk nie wysyła formularza, brak komunikatu.',
})

const tab = ref<'markdown' | 'jira' | 'gherkin'>('markdown')
const output = computed(() => formatBugReport(form))
const current = computed(() => output.value[tab.value])
</script>

<template>
  <div class="stack qa-tool">
    <p class="muted">
      Uzupełnij zgłoszenie po polsku. Markdown, Jira i Gherkin powstają lokalnie.
    </p>
    <label>
      Tytuł
      <input
        v-model="form.title"
        class="input"
        type="text"
      >
    </label>
    <div class="row">
      <label>
        Środowisko
        <input
          v-model="form.environment"
          class="input"
          type="text"
        >
      </label>
      <label>
        Priorytet
        <select
          v-model="form.priority"
          class="input"
        >
          <option
            v-for="priority in BUG_PRIORITIES"
            :key="priority"
            :value="priority"
          >
            {{ priority }}
          </option>
        </select>
      </label>
    </div>
    <label>
      Warunki wstępne
      <textarea
        v-model="form.preconditions"
        class="input"
        rows="3"
      />
    </label>
    <label>
      Kroki reprodukcji
      <textarea
        v-model="form.steps"
        class="input"
        rows="5"
      />
    </label>
    <label>
      Wynik oczekiwany
      <textarea
        v-model="form.expected"
        class="input"
        rows="3"
      />
    </label>
    <label>
      Wynik aktualny
      <textarea
        v-model="form.actual"
        class="input"
        rows="3"
      />
    </label>
    <div class="row">
      <button
        class="button-ghost"
        type="button"
        :aria-pressed="tab === 'markdown'"
        @click="tab = 'markdown'"
      >
        Markdown
      </button>
      <button
        class="button-ghost"
        type="button"
        :aria-pressed="tab === 'jira'"
        @click="tab = 'jira'"
      >
        Jira
      </button>
      <button
        class="button-ghost"
        type="button"
        :aria-pressed="tab === 'gherkin'"
        @click="tab = 'gherkin'"
      >
        Gherkin
      </button>
    </div>
    <label>
      Wynik
      <textarea
        class="input mono"
        rows="14"
        readonly
        :value="current"
      />
    </label>
    <CopyButton :text="current" />
  </div>
</template>

<style scoped src="./qa.css"></style>
