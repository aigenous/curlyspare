<script setup lang="ts">
import ToolLayout from '../../../components/tool/ToolLayout.vue'
import ToolPanel from '../../../components/tool/ToolPanel.vue'
import { ref } from 'vue'
import CopyButton from '../../../components/CopyButton.vue'
import ActionBar from '../../../components/ui/ActionBar.vue'
import ToolBanner from '../../../components/ui/ToolBanner.vue'
import UiButton from '../../../components/ui/UiButton.vue'
import UiField from '../../../components/ui/UiField.vue'
import { buildUrl, encodeParams, parseAddress, type ParsedUrl, type QueryParam } from '../../../lib/converters/url-parts'

const source = ref('')
const error = ref('')
const kind = ref<'url' | 'query' | ''>('')
const parts = ref<ParsedUrl | null>(null)
const params = ref<QueryParam[]>([])
const rebuilt = ref('')

function parse(): void {
  const result = parseAddress(source.value)
  rebuilt.value = ''
  if (!result.ok) {
    kind.value = ''
    parts.value = null
    params.value = []
    error.value = result.error
    return
  }
  error.value = ''
  kind.value = result.value.kind
  parts.value = result.value.url
  params.value = result.value.params.map((param) => ({ ...param }))
}

function addParam(): void {
  params.value.push({ key: '', value: '' })
}

function removeParam(index: number): void {
  params.value.splice(index, 1)
}

function rebuild(): void {
  if (kind.value === 'query' || !parts.value) {
    error.value = ''
    rebuilt.value = encodeParams(params.value)
    return
  }
  const result = buildUrl({ ...parts.value, params: params.value })
  if (!result.ok) {
    rebuilt.value = ''
    error.value = result.error
    return
  }
  error.value = ''
  rebuilt.value = result.value
}
</script>

<template>
  <ToolLayout>
    <ToolPanel
      title="Dane wejściowe"
      icon="sliders-horizontal"
    >
      <UiField
        v-slot="{ id }"
        label="Adres URL albo parametry"
      >
        <textarea
          :id="id"
          v-model="source"
          class="ui-textarea mono"
          rows="4"
          spellcheck="false"
          autocomplete="off"
          placeholder="https://example.com/szukaj?q=ala"
          @keydown.ctrl.enter.prevent="parse"
          @keydown.meta.enter.prevent="parse"
        />
      </UiField>
      <ActionBar>
        <UiButton
          variant="primary"
          @click="parse"
        >
          Rozłóż
        </UiButton>
      </ActionBar>
      <ToolBanner
        v-if="error"
        tone="error"
      >
        {{ error }}
      </ToolBanner>
    </ToolPanel>
    <ToolPanel
      title="Wynik"
      icon="table-2"
    >
      <dl
        v-if="parts"
        class="stats"
      >
        <div>
          <dt>Protokół</dt>
          <dd>{{ parts.protocol }}</dd>
        </div>
        <div>
          <dt>Host</dt>
          <dd>{{ parts.hostname }}</dd>
        </div>
        <div>
          <dt>Port</dt>
          <dd>{{ parts.port || '—' }}</dd>
        </div>
        <div>
          <dt>Ścieżka</dt>
          <dd>{{ parts.pathname }}</dd>
        </div>
        <div>
          <dt>Fragment</dt>
          <dd>{{ parts.hash || '—' }}</dd>
        </div>
      </dl>
      <div
        v-for="(param, index) in params"
        :key="index"
        class="form-grid cv-param-row"
      >
        <UiField
          v-slot="{ id }"
          label="Nazwa"
        >
          <input
            :id="id"
            v-model="param.key"
            class="ui-input mono"
            type="text"
            spellcheck="false"
          >
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Wartość"
        >
          <input
            :id="id"
            v-model="param.value"
            class="ui-input mono"
            type="text"
            spellcheck="false"
          >
        </UiField>
        <UiButton @click="removeParam(index)">
          Usuń
        </UiButton>
      </div>
      <ActionBar v-if="kind">
        <UiButton @click="addParam">
          Dodaj parametr
        </UiButton>
        <UiButton
          variant="primary"
          @click="rebuild"
        >
          Złóż adres
        </UiButton>
      </ActionBar>
      <UiField
        v-if="rebuilt"
        v-slot="{ id }"
        label="Wynik"
      >
        <input
          :id="id"
          class="ui-input mono"
          readonly
          spellcheck="false"
          :value="rebuilt"
        >
      </UiField>
      <ActionBar v-if="rebuilt">
        <CopyButton :text="rebuilt" />
      </ActionBar>
    </ToolPanel>
  </ToolLayout>
</template>

<style scoped>
.cv-param-row {
  align-items: end;
}

.cv-param-row .ui-btn {
  min-height: 40px;
}
</style>
