<script setup lang="ts">
import { computed, ref } from 'vue'
import UiButton from '../ui/UiButton.vue'
import UiSegmented from '../ui/UiSegmented.vue'
import { generateUuids } from '../../lib/converters/uuid'
import { generatePesel } from '../../lib/generators/pesel'
import { PESEL_EXAMPLE, previewPesel } from '../../lib/landing/pesel-preview'
import { renderQrSvg } from '../../lib/misc/qr-render'

type PreviewTab = 'pesel' | 'qr' | 'uuid'

const tab = ref<PreviewTab>('pesel')
const pesel = ref(PESEL_EXAMPLE)
const qrPayload = ref('https://curlyspare.vercel.app/narzedzia')
const uuid = ref('3f1c0a6e-8b24-4d91-9c3a-7e5b2d1840af')

const tabOptions = [
  { value: 'pesel', label: 'PESEL' },
  { value: 'qr', label: 'QR' },
  { value: 'uuid', label: 'UUID' },
] as const

const peselPreview = computed(() => previewPesel(pesel.value))
const qrSvg = computed(() => {
  const payload = qrPayload.value.trim() || 'CurlySpare'
  return renderQrSvg({
    payload,
    errorCorrectionLevel: 'M',
    foreground: '#0F172A',
    background: '#FFFFFF',
    marginModules: 2,
    size: 168,
    moduleStyle: 'square',
  })
})
const qrSrc = computed(() => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(qrSvg.value)}`)

const toolLink = computed(() => {
  switch (tab.value) {
    case 'pesel':
      return { to: '/generator-pesel', label: 'Otwórz generator PESEL' }
    case 'qr':
      return { to: '/generator-qr', label: 'Otwórz generator QR' }
    case 'uuid':
      return { to: '/generator-uuid', label: 'Otwórz generator UUID' }
    default: {
      const unexpected: never = tab.value
      return unexpected
    }
  }
})

function selectTab(value: string) {
  switch (value) {
    case 'pesel':
    case 'qr':
    case 'uuid':
      tab.value = value
      return
    default:
      return
  }
}

function refreshPesel() {
  pesel.value = generatePesel()
}

function refreshUuid() {
  const result = generateUuids({ version: 4, count: 1 })
  if (result.ok) uuid.value = result.value[0] ?? uuid.value
}

function onPeselInput(event: Event) {
  const target = event.target
  if (!(target instanceof HTMLInputElement)) return
  pesel.value = target.value.replace(/\D/g, '').slice(0, 11)
}
</script>

<template>
  <aside
    class="linia-card landing-preview"
    aria-labelledby="preview-h"
  >
    <div class="landing-preview__head">
      <h2 id="preview-h">
        Podgląd na żywo
      </h2>
      <p>Liczone w tej karcie. Nic nie wychodzi na serwer.</p>
    </div>

    <UiSegmented
      :model-value="tab"
      :options="tabOptions"
      label="Rodzaj podglądu"
      @update:model-value="selectTab"
    />

    <div
      v-if="tab === 'pesel'"
      class="landing-preview__body"
      role="tabpanel"
    >
      <label
        class="landing-preview__label"
        for="landing-pesel"
      >Numer PESEL</label>
      <input
        id="landing-pesel"
        class="ui-input"
        :value="pesel"
        inputmode="numeric"
        autocomplete="off"
        spellcheck="false"
        @input="onPeselInput"
      >
      <p
        class="landing-preview__status"
        :data-tone="peselPreview.tone"
        role="status"
      >
        {{ peselPreview.headline }}
      </p>
      <UiButton @click="refreshPesel">
        Losuj PESEL testowy
      </UiButton>
    </div>

    <div
      v-else-if="tab === 'qr'"
      class="landing-preview__body"
      role="tabpanel"
    >
      <label
        class="landing-preview__label"
        for="landing-qr"
      >Treść kodu QR</label>
      <input
        id="landing-qr"
        v-model="qrPayload"
        class="ui-input"
        autocomplete="off"
        spellcheck="false"
      >
      <img
        class="landing-preview__qr"
        :src="qrSrc"
        width="168"
        height="168"
        alt="Wygenerowany kod QR"
      >
    </div>

    <div
      v-else
      class="landing-preview__body"
      role="tabpanel"
    >
      <p class="landing-preview__label">
        UUID v4
      </p>
      <p class="landing-preview__uuid">
        {{ uuid }}
      </p>
      <UiButton @click="refreshUuid">
        Losuj UUID
      </UiButton>
    </div>

    <UiButton
      class="landing-preview__jump"
      as="RouterLink"
      variant="primary"
      :to="toolLink.to"
    >
      {{ toolLink.label }}
    </UiButton>
  </aside>
</template>
