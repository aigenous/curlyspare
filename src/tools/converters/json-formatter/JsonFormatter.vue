<script setup lang="ts">
import { ref } from 'vue'
import {
  describeJsonValue,
  formatJson,
  formatJsonIssue,
  minifyJson,
  validateJson,
  type JsonFormatOptions,
  type JsonIssue,
} from '../../../lib/converters/json'
import CopyButton from '../../../components/CopyButton.vue'
import ActionBar from '../../../components/ui/ActionBar.vue'
import ToolBanner from '../../../components/ui/ToolBanner.vue'
import UiButton from '../../../components/ui/UiButton.vue'
import UiField from '../../../components/ui/UiField.vue'
import { selectTextPosition } from '../browser'

const source = ref('')
const output = ref('')
const error = ref('')
const status = ref('')
const indent = ref<'2' | '4' | 'tab'>('2')
const sortKeys = ref(false)
const sourceEl = ref<unknown>(null)

function options(): JsonFormatOptions {
  return {
    indent: indent.value === 'tab' ? 'tab' : Number(indent.value),
    sortKeys: sortKeys.value,
  }
}

function showIssue(issue: JsonIssue): void {
  output.value = ''
  status.value = ''
  error.value = formatJsonIssue(issue)
  selectTextPosition(sourceEl.value, issue.position)
}

function runFormat(): void {
  const result = formatJson(source.value, options())
  if (!result.ok) {
    showIssue(result)
    return
  }
  error.value = ''
  status.value = ''
  output.value = result.value
}

function runMinify(): void {
  const result = minifyJson(source.value)
  if (!result.ok) {
    showIssue(result)
    return
  }
  error.value = ''
  status.value = ''
  output.value = result.value
}

function runValidate(): void {
  const result = validateJson(source.value)
  if (!result.ok) {
    showIssue(result)
    return
  }
  error.value = ''
  output.value = ''
  status.value = describeJsonValue(result.value)
}
</script>

<template>
  <div class="cv tool-layout">
    <section class="panel">
      <div class="panel-top">
        <h2>Dokument JSON</h2>
      </div>
      <div class="panel-body stack">
        <UiField
          v-slot="{ id }"
          hide-label
          label="Dokument JSON"
        >
          <textarea
            :id="id"
            ref="sourceEl"
            v-model="source"
            class="ui-textarea cv-area"
            spellcheck="false"
            autocomplete="off"
            autocapitalize="off"
            @keydown.ctrl.enter.prevent="runFormat"
            @keydown.meta.enter.prevent="runFormat"
          />
        </UiField>
        <div class="form-grid cv-options">
          <UiField
            v-slot="{ id }"
            label="Wcięcie"
          >
            <select
              :id="id"
              v-model="indent"
              class="ui-select cv-narrow"
            >
              <option value="2">
                2 spacje
              </option>
              <option value="4">
                4 spacje
              </option>
              <option value="tab">
                tabulator
              </option>
            </select>
          </UiField>
          <label class="toggle">
            <span>Sortuj klucze</span>
            <input
              v-model="sortKeys"
              type="checkbox"
            >
          </label>
        </div>
        <ActionBar>
          <UiButton
            variant="primary"
            @click="runFormat"
          >
            Formatuj
          </UiButton>
          <UiButton @click="runMinify">
            Minimalizuj
          </UiButton>
          <UiButton @click="runValidate">
            Sprawdź
          </UiButton>
        </ActionBar>
        <ToolBanner
          v-if="error"
          tone="error"
        >
          {{ error }}
        </ToolBanner>
        <ToolBanner
          v-if="status"
          tone="ok"
        >
          {{ status }}
        </ToolBanner>
      </div>
    </section>
    <section class="panel">
      <div class="panel-top">
        <h2>Wynik</h2>
      </div>
      <div class="panel-body stack">
        <UiField
          v-slot="{ id }"
          hide-label
          label="Wynik"
        >
          <textarea
            :id="id"
            class="ui-textarea cv-area cv-output"
            readonly
            spellcheck="false"
            :value="output"
          />
        </UiField>
        <ActionBar>
          <CopyButton :text="output" />
        </ActionBar>
      </div>
    </section>
  </div>
</template>

<style
  scoped
  src="../tool.css"
></style>
