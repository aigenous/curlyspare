<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { computed, ref } from 'vue'
import CopyButton from '../../components/CopyButton.vue'
import ToolBanner from '../../components/ui/ToolBanner.vue'
import UiSegmented from '../../components/ui/UiSegmented.vue'
import { generateSchemas, type JsonSchemaDraft } from '../../lib/dev/schema-from-json'

const source = ref('{\n  "id": 1,\n  "name": "Ala",\n  "tags": ["dev"]\n}\n')
const rootName = ref('Root')
const strict = ref(true)
const optional = ref(false)
const draft = ref<JsonSchemaDraft>('2020-12')
const tab = ref<'typescript' | 'zod' | 'jsonSchema'>('zod')

const tabOptions = [
  { value: 'typescript', label: 'TypeScript' },
  { value: 'zod', label: 'Zod' },
  { value: 'jsonSchema', label: 'JSON Schema' },
] as const

const result = computed(() =>
  generateSchemas(source.value, {
    rootName: rootName.value,
    strict: strict.value,
    optional: optional.value,
    draft: draft.value,
  }),
)

const output = computed(() => {
  if (!result.value.ok) return ''
  const generated = result.value.value
  switch (tab.value) {
    case 'typescript':
      return generated.typescript
    case 'zod':
      return generated.zod
    case 'jsonSchema':
      return generated.jsonSchema
    default: {
      const unreachable: never = tab.value
      return unreachable
    }
  }
})

function setTab(value: string): void {
  switch (value) {
    case 'typescript':
    case 'zod':
    case 'jsonSchema':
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
      <p class="dev-note">
        Istniejące narzędzie JSON na TypeScript zostaje osobno. Tutaj powstają też Zod i JSON Schema.
      </p>
      <div class="dev-options">
        <label class="dev-field">
          Nazwa głównego typu
          <input
            v-model="rootName"
            class="ui-input"
            type="text"
          >
        </label>
        <label class="dev-field">
          JSON Schema
          <select
            v-model="draft"
            class="ui-select dev-narrow"
          >
            <option value="draft-07">
              draft-07
            </option>
            <option value="2020-12">
              2020-12
            </option>
          </select>
        </label>
        <label class="ui-check"><input
          v-model="strict"
          type="checkbox"
        > strict</label>
        <label class="ui-check"><input
          v-model="optional"
          type="checkbox"
        > pola opcjonalne</label>
      </div>
      <label class="dev-field">
        Przykładowy JSON
        <textarea
          v-model="source"
          class="ui-textarea dev-area"
          spellcheck="false"
        />
      </label>
      <ToolBanner
        v-if="!result.ok"
        tone="error"
      >
        {{ result.error }}
      </ToolBanner>
    </ToolPanel>
    <ToolPanel
      title="Wynik"
      icon="table-2"
    >
      <UiSegmented
        :model-value="tab"
        :options="tabOptions"
        label="Format wyniku"
        @update:model-value="setTab"
      />
      <pre class="dev-code">{{ output }}</pre>
      <CopyButton :text="output" />
    </ToolPanel>
  </ToolLayout>
</template>

<style
  scoped
  src="./tool.css"
></style>
