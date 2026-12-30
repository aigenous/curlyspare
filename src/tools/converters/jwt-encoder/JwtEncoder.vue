<script setup lang="ts">
import ToolLayout from '../../../components/tool/ToolLayout.vue'
import ToolPanel from '../../../components/tool/ToolPanel.vue'
import { ref } from 'vue'
import CopyButton from '../../../components/CopyButton.vue'
import ActionBar from '../../../components/ui/ActionBar.vue'
import ToolBanner from '../../../components/ui/ToolBanner.vue'
import UiButton from '../../../components/ui/UiButton.vue'
import UiField from '../../../components/ui/UiField.vue'
import { isJwtSignAlg, signJwt, type JwtSignAlg } from '../../../lib/converters/jwt-sign'

const alg = ref<JwtSignAlg>('HS256')
const secret = ref('')
const header = ref('')
const payload = ref('{\n  "sub": "użytkownik"\n}')
const output = ref('')
const error = ref('')

function onAlg(event: Event): void {
  const value = (event.target as HTMLSelectElement).value
  if (isJwtSignAlg(value)) alg.value = value
}

async function run(): Promise<void> {
  const result = await signJwt(payload.value, secret.value, alg.value, header.value)
  if (!result.ok) {
    output.value = ''
    error.value = result.error
    return
  }
  error.value = ''
  output.value = result.value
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
        label="Algorytm"
      >
        <select
          :id="id"
          class="ui-select"
          :value="alg"
          @change="onAlg"
        >
          <option value="HS256">
            HS256
          </option>
          <option value="HS384">
            HS384
          </option>
          <option value="HS512">
            HS512
          </option>
        </select>
      </UiField>
      <UiField
        v-slot="{ id }"
        label="Sekret"
      >
        <input
          :id="id"
          v-model="secret"
          class="ui-input mono"
          type="password"
          autocomplete="off"
          spellcheck="false"
        >
      </UiField>
      <UiField
        v-slot="{ id }"
        label="Nagłówek JSON (opcjonalnie)"
      >
        <textarea
          :id="id"
          v-model="header"
          class="ui-textarea mono"
          rows="3"
          spellcheck="false"
          autocomplete="off"
          placeholder="opcjonalnie, na przykład kid"
        />
      </UiField>
      <UiField
        v-slot="{ id }"
        label="Payload JSON"
      >
        <textarea
          :id="id"
          v-model="payload"
          class="ui-textarea mono"
          rows="8"
          spellcheck="false"
          autocomplete="off"
          @keydown.ctrl.enter.prevent="run"
          @keydown.meta.enter.prevent="run"
        />
      </UiField>
      <ActionBar>
        <UiButton
          variant="primary"
          @click="run"
        >
          Podpisz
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
      <UiField
        v-slot="{ id }"
        label="Token"
      >
        <textarea
          :id="id"
          class="ui-textarea mono"
          rows="5"
          readonly
          spellcheck="false"
          :value="output"
        />
      </UiField>
      <ActionBar>
        <CopyButton :text="output" />
      </ActionBar>
    </ToolPanel>
  </ToolLayout>
</template>
