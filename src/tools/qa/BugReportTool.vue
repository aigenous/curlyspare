<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { computed, reactive, ref } from 'vue'
import CopyButton from '../../components/CopyButton.vue'
import UiSegmented from '../../components/ui/UiSegmented.vue'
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

const tabOptions = [
  { value: 'markdown', label: 'Markdown' },
  { value: 'jira', label: 'Jira' },
  { value: 'gherkin', label: 'Gherkin' },
] as const

function setTab(value: string): void {
  switch (value) {
    case 'markdown':
    case 'jira':
    case 'gherkin':
      tab.value = value
      return
    default:
      return
  }
}
</script>

<template>
  <ToolLayout>
    <ToolPanel
      title="Dane wejściowe"
      icon="sliders-horizontal"
    >
      <p class="muted">
        Uzupełnij zgłoszenie po polsku. Markdown, Jira i Gherkin powstają lokalnie.
      </p>
      <label>
        Tytuł
        <input
          v-model="form.title"
          class="ui-input"
          type="text"
        >
      </label>
      <div class="row">
        <label>
          Środowisko
          <input
            v-model="form.environment"
            class="ui-input"
            type="text"
          >
        </label>
        <label>
          Priorytet
          <select
            v-model="form.priority"
            class="ui-select"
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
          class="ui-textarea"
          rows="3"
        />
      </label>
      <label>
        Kroki reprodukcji
        <textarea
          v-model="form.steps"
          class="ui-textarea"
          rows="5"
        />
      </label>
      <label>
        Wynik oczekiwany
        <textarea
          v-model="form.expected"
          class="ui-textarea"
          rows="3"
        />
      </label>
      <label>
        Wynik aktualny
        <textarea
          v-model="form.actual"
          class="ui-textarea"
          rows="3"
        />
      </label>
      <UiSegmented
        :model-value="tab"
        :options="tabOptions"
        label="Format zgłoszenia"
        @update:model-value="setTab"
      />
    </ToolPanel>
    <ToolPanel
      title="Wynik"
      icon="table-2"
    >
      <label>
        Wynik
        <textarea
          class="ui-textarea mono"
          rows="14"
          readonly
          :value="current"
        />
      </label>
      <CopyButton :text="current" />
    </ToolPanel>
  </ToolLayout>
</template>

<style scoped src="./qa.css"></style>
