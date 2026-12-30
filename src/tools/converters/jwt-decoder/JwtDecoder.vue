<script setup lang="ts">
import ToolLayout from '../../../components/tool/ToolLayout.vue'
import ToolPanel from '../../../components/tool/ToolPanel.vue'
import { ref } from 'vue'
import { decodeJwt, JWT_NOTICE, type DecodedJwt, type JwtDate } from '../../../lib/converters/jwt'
import CopyButton from '../../../components/CopyButton.vue'
import ActionBar from '../../../components/ui/ActionBar.vue'
import ToolBanner from '../../../components/ui/ToolBanner.vue'
import UiButton from '../../../components/ui/UiButton.vue'
import UiField from '../../../components/ui/UiField.vue'

const token = ref('')
const error = ref('')
const decoded = ref<DecodedJwt | null>(null)

function claim(date: JwtDate | null): string {
  if (!date) return 'brak'
  return `${date.warsaw} (UTC ${date.isoUtc}, unix ${date.unix})`
}

function run(): void {
  const result = decodeJwt(token.value)
  if (!result.ok) {
    decoded.value = null
    error.value = result.error
    return
  }
  error.value = ''
  decoded.value = result.value
}
</script>

<template>
  <ToolLayout>
    <ToolPanel
      title="Dane wejściowe"
      icon="sliders-horizontal"
    >
      <p class="cv-note">
        {{ JWT_NOTICE }}
      </p>
      <UiField
        v-slot="{ id }"
        label="Token JWT"
      >
        <textarea
          :id="id"
          v-model="token"
          class="ui-textarea cv-area"
          spellcheck="false"
          autocomplete="off"
          autocapitalize="off"
          placeholder="wklej token"
          @keydown.ctrl.enter.prevent="run"
          @keydown.meta.enter.prevent="run"
        />
      </UiField>
      <ActionBar>
        <UiButton
          variant="primary"
          @click="run"
        >
          Dekoduj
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
      <template v-if="decoded">
        <dl class="cv-meta">
          <div>
            <dt>Algorytm</dt>
            <dd>{{ decoded.algorithm ?? 'brak' }}</dd>
          </div>
          <div>
            <dt>Typ</dt>
            <dd>{{ decoded.type ?? 'brak' }}</dd>
          </div>
          <div>
            <dt>Wygasa (exp)</dt>
            <dd>{{ claim(decoded.exp) }}</dd>
          </div>
          <div>
            <dt>Wystawiono (iat)</dt>
            <dd>{{ claim(decoded.iat) }}</dd>
          </div>
          <div>
            <dt>Nie wcześniej niż (nbf)</dt>
            <dd>{{ claim(decoded.nbf) }}</dd>
          </div>
          <div>
            <dt>Ważność</dt>
            <dd>
              {{
                decoded.expired === true
                  ? 'wygasł według zegara przeglądarki'
                  : decoded.notYetValid === true
                    ? 'jeszcze nieważny według zegara przeglądarki'
                    : 'brak przeszkody w datach exp i nbf'
              }}
            </dd>
          </div>
          <div>
            <dt
              id="jwt-podpis"
              v-text="'Podpis'"
            />
            <dd aria-labelledby="jwt-podpis">
              nie zweryfikowano{{ decoded.signature ? `: ${decoded.signature}` : '' }}
            </dd>
          </div>
        </dl>
        <h2 id="jwt-naglowek">
          Nagłówek
        </h2>
        <textarea
          class="ui-textarea cv-area cv-output"
          readonly
          spellcheck="false"
          aria-labelledby="jwt-naglowek"
          :value="decoded.headerText"
        />
        <ActionBar>
          <CopyButton :text="decoded.headerText" />
        </ActionBar>
        <h2 id="jwt-payload">
          Payload
        </h2>
        <textarea
          class="ui-textarea cv-area cv-output"
          readonly
          spellcheck="false"
          aria-labelledby="jwt-payload"
          :value="decoded.payloadText"
        />
        <ActionBar>
          <CopyButton :text="decoded.payloadText" />
        </ActionBar>
      </template>
    </ToolPanel>
  </ToolLayout>
</template>

<style
  scoped
  src="../tool.css"
></style>
