<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { computed, ref } from 'vue'
import ActionBar from '../../components/ui/ActionBar.vue'
import UiButton from '../../components/ui/UiButton.vue'
import UiField from '../../components/ui/UiField.vue'
import { parseUserAgent } from '../../lib/misc/useragent'

const input = ref(
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
)
const info = computed(() => parseUserAgent(input.value))

function useBrowser() {
  input.value = navigator.userAgent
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
        label="User-Agent"
      >
        <textarea
          :id="id"
          v-model="input"
          class="ui-textarea mono"
          rows="5"
          spellcheck="false"
        />
      </UiField>
      <ActionBar>
        <UiButton
          variant="primary"
          @click="useBrowser"
        >
          Wstaw nagłówek tej przeglądarki
        </UiButton>
      </ActionBar>
    </ToolPanel>
    <ToolPanel
      title="Wynik"
      icon="table-2"
    >
      <dl class="stats">
        <div>
          <dt>Przeglądarka</dt>
          <dd>{{ info.browser }} {{ info.browserVersion }}</dd>
        </div>
        <div>
          <dt>System</dt>
          <dd>{{ info.os }} {{ info.osVersion }}</dd>
        </div>
        <div>
          <dt>Urządzenie</dt>
          <dd>{{ info.device }}</dd>
        </div>
      </dl>
      <p class="hint">
        Odczyt jest przybliżony. Nagłówek zostaje w przeglądarce.
      </p>
    </ToolPanel>
  </ToolLayout>
</template>
