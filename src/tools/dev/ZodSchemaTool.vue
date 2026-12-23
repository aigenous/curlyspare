<script setup lang="ts">
import { computed, ref } from 'vue'
import CopyButton from '../../components/CopyButton.vue'
import { generateSchemas, type JsonSchemaDraft } from '../../lib/dev/schema-from-json'

const source = ref('{\n  "id": 1,\n  "name": "Ala",\n  "tags": ["dev"]\n}\n')
const rootName = ref('Root')
const strict = ref(true)
const optional = ref(false)
const draft = ref<JsonSchemaDraft>('2020-12')
const tab = ref<'typescript' | 'zod' | 'jsonSchema'>('zod')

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
</script>

<template>
  <div class="dev">
    <p class="dev-note">
      Istniejące narzędzie JSON na TypeScript zostaje osobno. Tutaj powstają też Zod i JSON Schema.
    </p>
    <div class="dev-options">
      <label class="dev-field">
        Nazwa głównego typu
        <input
          v-model="rootName"
          class="input"
          type="text"
        >
      </label>
      <label class="dev-field">
        JSON Schema
        <select
          v-model="draft"
          class="input dev-narrow"
        >
          <option value="draft-07">
            draft-07
          </option>
          <option value="2020-12">
            2020-12
          </option>
        </select>
      </label>
      <label class="dev-check"><input
        v-model="strict"
        type="checkbox"
      > strict</label>
      <label class="dev-check"><input
        v-model="optional"
        type="checkbox"
      > pola opcjonalne</label>
    </div>
    <label class="dev-field">
      Przykładowy JSON
      <textarea
        v-model="source"
        class="input dev-area"
        spellcheck="false"
      />
    </label>
    <p
      v-if="!result.ok"
      class="dev-message dev-error"
      role="alert"
    >
      {{ result.error }}
    </p>
    <div class="dev-actions">
      <button
        class="button-ghost"
        type="button"
        :aria-pressed="tab === 'typescript'"
        @click="tab = 'typescript'"
      >
        TypeScript
      </button>
      <button
        class="button-ghost"
        type="button"
        :aria-pressed="tab === 'zod'"
        @click="tab = 'zod'"
      >
        Zod
      </button>
      <button
        class="button-ghost"
        type="button"
        :aria-pressed="tab === 'jsonSchema'"
        @click="tab = 'jsonSchema'"
      >
        JSON Schema
      </button>
    </div>
    <pre class="dev-code">{{ output }}</pre>
    <CopyButton :text="output" />
  </div>
</template>

<style
  scoped
  src="./tool.css"
></style>
