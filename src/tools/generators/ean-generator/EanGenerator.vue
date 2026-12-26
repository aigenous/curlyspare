<script setup lang="ts">
import { computed, ref } from 'vue'
import CopyButton from '../../../components/CopyButton.vue'
import ActionBar from '../../../components/ui/ActionBar.vue'
import ToolBanner from '../../../components/ui/ToolBanner.vue'
import UiButton from '../../../components/ui/UiButton.vue'
import UiField from '../../../components/ui/UiField.vue'
import {
  barcodeToSvg,
  drawBarcode,
  encodeBarcode,
  generateGtins,
  validateGtin,
  type BarcodeKind,
  type GtinGenerateLength,
} from '../../../lib/generators'
import CheckResult from '../CheckResult.vue'
import { COUNT_RANGE_ERROR, readCount, validationMessage } from '../messages'
import { GENERATED_NUMBER_LABEL, VALID_NUMBER_LABEL } from '../verdicts'

const length = ref<GtinGenerateLength>(13)
const count = ref(1)
const generated = ref('')
const error = ref('')
const probe = ref('')
const verdict = ref('')
const verdictDetail = ref('')
const verdictError = ref(false)
const barcodeKind = ref<BarcodeKind>('EAN-13')
const barcodeValue = ref('5901234123457')
const barcodeError = ref('')
const barcodeSvg = ref('')

const barcodePreview = computed(() =>
  barcodeSvg.value ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(barcodeSvg.value)}` : '',
)

function selectedLength(): GtinGenerateLength {
  if (length.value === 8 || length.value === 14) {
    return length.value
  }
  return 13
}

function generate() {
  error.value = ''
  generated.value = ''
  const parsedCount = readCount(count.value)
  if (parsedCount === null) {
    error.value = COUNT_RANGE_ERROR
    return
  }
  generated.value = generateGtins(parsedCount, selectedLength()).join('\n')
  const first = generated.value.split('\n')[0] ?? ''
  if (selectedLength() === 8) barcodeKind.value = 'EAN-8'
  else if (selectedLength() === 13) barcodeKind.value = 'EAN-13'
  if (first && selectedLength() !== 14) {
    barcodeValue.value = first
    renderBarcode()
  }
}

function check() {
  verdictDetail.value = ''
  const result = validateGtin(probe.value)
  verdictError.value = !result.valid
  if (!result.valid) {
    verdict.value = validationMessage(result.error)
    return
  }
  verdict.value = VALID_NUMBER_LABEL
  verdictDetail.value = `${result.kind}: ${result.gtin}.`
}

function renderBarcode() {
  barcodeError.value = ''
  barcodeSvg.value = ''
  try {
    const symbol = encodeBarcode(barcodeKind.value, barcodeValue.value)
    barcodeSvg.value = barcodeToSvg(symbol)
  } catch (caught) {
    barcodeError.value = caught instanceof Error ? caught.message : 'Nie udało się narysować kodu.'
  }
}

function downloadSvg() {
  if (!barcodeSvg.value) return
  downloadBlob(new Blob([barcodeSvg.value], { type: 'image/svg+xml;charset=utf-8' }), 'kod-kreskowy.svg')
}

function downloadPng() {
  if (!barcodeSvg.value) return
  try {
    const symbol = encodeBarcode(barcodeKind.value, barcodeValue.value)
    const canvas = document.createElement('canvas')
    canvas.width = 640
    canvas.height = 240
    drawBarcode(canvas, symbol)
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, 'kod-kreskowy.png')
    }, 'image/png')
  } catch {
    barcodeError.value = 'Nie udało się zapisać PNG.'
  }
}

function downloadBlob(blob: Blob, filename: string) {
  const href = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = href
  link.download = filename
  link.click()
  URL.revokeObjectURL(href)
}

renderBarcode()
</script>

<template>
  <div class="stack">
    <section class="stack">
      <h2>Generowanie</h2>
      <div class="form-grid">
        <UiField
          v-slot="{ id }"
          label="Rodzaj"
        >
          <select
            :id="id"
            v-model.number="length"
            class="ui-select"
          >
            <option :value="8">
              EAN-8
            </option>
            <option :value="13">
              EAN-13
            </option>
            <option :value="14">
              GTIN-14
            </option>
          </select>
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Ile numerów"
        >
          <input
            :id="id"
            v-model.number="count"
            class="ui-input"
            type="number"
            min="1"
            max="100"
          >
        </UiField>
      </div>
      <ActionBar>
        <UiButton
          variant="primary"
          @click="generate"
        >
          Generuj
        </UiButton>
      </ActionBar>
      <ToolBanner
        v-if="error"
        tone="error"
      >
        {{ error }}
      </ToolBanner>
      <p
        v-if="generated"
        class="muted"
      >
        {{ GENERATED_NUMBER_LABEL }}
      </p>
      <UiField
        v-if="generated"
        v-slot="{ id }"
        label="Wynik"
      >
        <textarea
          :id="id"
          class="ui-textarea mono"
          rows="6"
          readonly
          :value="generated"
        />
      </UiField>
      <ActionBar v-if="generated">
        <CopyButton :text="generated" />
      </ActionBar>
    </section>
    <section class="stack">
      <h2>Obraz kodu kreskowego</h2>
      <p class="muted">
        Rysunek powstaje lokalnie. GTIN-14 nie ma osobnego obrazu EAN — wybierz EAN-13, EAN-8, UPC-A albo Code 128.
      </p>
      <div class="form-grid">
        <UiField
          v-slot="{ id }"
          label="Symbol"
        >
          <select
            :id="id"
            v-model="barcodeKind"
            class="ui-select"
            @change="renderBarcode"
          >
            <option value="EAN-13">
              EAN-13
            </option>
            <option value="EAN-8">
              EAN-8
            </option>
            <option value="UPC-A">
              UPC-A
            </option>
            <option value="CODE-128">
              Code 128
            </option>
          </select>
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Wartość kodu"
        >
          <input
            :id="id"
            v-model="barcodeValue"
            class="ui-input mono"
            @change="renderBarcode"
          >
        </UiField>
      </div>
      <ActionBar>
        <UiButton
          variant="primary"
          @click="renderBarcode"
        >
          Rysuj kod
        </UiButton>
      </ActionBar>
      <ToolBanner
        v-if="barcodeError"
        tone="error"
      >
        {{ barcodeError }}
      </ToolBanner>
      <div
        v-if="barcodePreview"
        class="barcode-preview linia-card"
      >
        <img
          :src="barcodePreview"
          alt="Podgląd kodu kreskowego"
        >
      </div>
      <ActionBar v-if="barcodePreview">
        <UiButton @click="downloadSvg">
          Pobierz SVG
        </UiButton>
        <UiButton @click="downloadPng">
          Pobierz PNG
        </UiButton>
      </ActionBar>
    </section>
    <section class="stack">
      <h2>Sprawdzanie</h2>
      <p class="muted">
        Sprawdzane są EAN-8, UPC-A (12 cyfr), EAN-13 i GTIN-14.
      </p>
      <UiField
        v-slot="{ id }"
        label="Numer"
      >
        <input
          :id="id"
          v-model="probe"
          class="ui-input mono"
          type="text"
          inputmode="numeric"
          autocomplete="off"
          spellcheck="false"
        >
      </UiField>
      <ActionBar>
        <UiButton
          variant="primary"
          @click="check"
        >
          Sprawdź
        </UiButton>
      </ActionBar>
      <CheckResult
        :message="verdict"
        :error="verdictError"
        :detail="verdictDetail"
      />
    </section>
  </div>
</template>
