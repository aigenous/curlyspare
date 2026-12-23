<script setup lang="ts">
import { computed, ref } from 'vue'
import CopyButton from '../../../components/CopyButton.vue'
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
      <div class="row">
        <label>
          Rodzaj
          <select
            v-model.number="length"
            class="input"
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
        </label>
        <label>
          Ile numerów
          <input
            v-model.number="count"
            class="input"
            type="number"
            min="1"
            max="100"
          >
        </label>
      </div>
      <button
        class="button"
        type="button"
        @click="generate"
      >
        Generuj
      </button>
      <p
        v-if="error"
        class="message-error"
        role="alert"
      >
        {{ error }}
      </p>
      <p
        v-if="generated"
        class="muted"
      >
        {{ GENERATED_NUMBER_LABEL }}
      </p>
      <label v-if="generated">
        Wynik
        <textarea
          class="input mono"
          rows="6"
          readonly
          :value="generated"
        />
      </label>
      <CopyButton
        v-if="generated"
        :text="generated"
      />
    </section>
    <section class="stack">
      <h2>Obraz kodu kreskowego</h2>
      <p class="muted">
        Rysunek powstaje lokalnie. GTIN-14 nie ma osobnego obrazu EAN — wybierz EAN-13, EAN-8, UPC-A albo Code 128.
      </p>
      <div class="row">
        <label>
          Symbol
          <select
            v-model="barcodeKind"
            class="input"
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
        </label>
        <label>
          Wartość kodu
          <input
            v-model="barcodeValue"
            class="input mono"
            @change="renderBarcode"
          >
        </label>
      </div>
      <button
        class="button"
        type="button"
        @click="renderBarcode"
      >
        Rysuj kod
      </button>
      <p
        v-if="barcodeError"
        class="message-error"
        role="alert"
      >
        {{ barcodeError }}
      </p>
      <div
        v-if="barcodePreview"
        class="barcode-preview linia-card"
      >
        <img
          :src="barcodePreview"
          alt="Podgląd kodu kreskowego"
        >
      </div>
      <div
        v-if="barcodePreview"
        class="row"
      >
        <button
          class="button button-ghost"
          type="button"
          @click="downloadSvg"
        >
          Pobierz SVG
        </button>
        <button
          class="button button-ghost"
          type="button"
          @click="downloadPng"
        >
          Pobierz PNG
        </button>
      </div>
    </section>
    <section class="stack">
      <h2>Sprawdzanie</h2>
      <p class="muted">
        Sprawdzane są EAN-8, UPC-A (12 cyfr), EAN-13 i GTIN-14.
      </p>
      <label>
        Numer
        <input
          v-model="probe"
          class="input mono"
          type="text"
          inputmode="numeric"
          autocomplete="off"
          spellcheck="false"
        >
      </label>
      <button
        class="button"
        type="button"
        @click="check"
      >
        Sprawdź
      </button>
      <CheckResult
        :message="verdict"
        :error="verdictError"
        :detail="verdictDetail"
      />
    </section>
  </div>
</template>
