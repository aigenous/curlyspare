<script setup lang="ts">
import { computed, ref } from 'vue'
import ActionRow from '../../../components/tool/ActionRow.vue'
import PairLink from '../../../components/tool/PairLink.vue'
import ToolLayout from '../../../components/tool/ToolLayout.vue'
import ToolPanel from '../../../components/tool/ToolPanel.vue'
import ToolBanner from '../../../components/ui/ToolBanner.vue'
import CopyButton from '../../../components/CopyButton.vue'
import {
  barcodeToSvg,
  drawBarcode,
  encodeBarcode,
  generateGtins,
  type BarcodeKind,
  type GtinGenerateLength,
} from '../../../lib/generators'
import { COUNT_RANGE_ERROR, readCount } from '../messages'
import { GENERATED_NUMBER_LABEL } from '../verdicts'

const length = ref<GtinGenerateLength>(13)
const count = ref(1)
const generated = ref('')
const error = ref('')
const barcodeKind = ref<BarcodeKind>('EAN-13')
const barcodeValue = ref('5901234123457')
const barcodeError = ref('')
const barcodeSvg = ref('')

const barcodePreview = computed(() =>
  barcodeSvg.value ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(barcodeSvg.value)}` : '',
)

function selectedLength(): GtinGenerateLength {
  if (length.value === 8 || length.value === 14) return length.value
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

function resetOptions() {
  length.value = 13
  count.value = 1
  generated.value = ''
  error.value = ''
}

renderBarcode()
</script>

<template>
  <ToolLayout>
    <ToolPanel
      title="Parametry"
      icon="sliders-horizontal"
      resettable
      @reset="resetOptions"
    >
      <label class="field">
        <span>Rodzaj</span>
        <span class="select-wrap">
          <select
            v-model.number="length"
            aria-label="Rodzaj"
          >
            <option :value="8">EAN-8</option>
            <option :value="13">EAN-13</option>
            <option :value="14">GTIN-14</option>
          </select>
        </span>
      </label>
      <label class="field">
        <span>Ile numerów</span>
        <span class="control">
          <input
            v-model.number="count"
            aria-label="Ile numerów"
            type="number"
            min="1"
            max="100"
          >
        </span>
      </label>
      <button
        class="btn btn-primary full"
        type="button"
        @click="generate"
      >
        Generuj
      </button>
      <ToolBanner
        v-if="error"
        tone="error"
      >
        {{ error }}
      </ToolBanner>
      <PairLink
        to="/walidator-ean"
        label="Walidator EAN i GTIN"
        icon="shield-check"
      />
    </ToolPanel>
    <ToolPanel
      title="Wyniki"
      icon="table-2"
    >
      <p
        v-if="generated"
        class="hint"
      >
        {{ GENERATED_NUMBER_LABEL }}
      </p>
      <label class="field">
        <span>Wynik</span>
        <textarea
          aria-label="Wynik"
          rows="6"
          readonly
          :value="generated"
        />
      </label>
      <ActionRow v-if="generated">
        <CopyButton :text="generated" />
      </ActionRow>
      <p class="hint">
        Rysunek powstaje lokalnie. GTIN-14 nie ma osobnego obrazu EAN — wybierz EAN-13, EAN-8, UPC-A albo Code 128.
      </p>
      <label class="field">
        <span>Symbol</span>
        <span class="select-wrap">
          <select
            v-model="barcodeKind"
            aria-label="Symbol"
            @change="renderBarcode"
          >
            <option value="EAN-13">EAN-13</option>
            <option value="EAN-8">EAN-8</option>
            <option value="UPC-A">UPC-A</option>
            <option value="CODE-128">Code 128</option>
          </select>
        </span>
      </label>
      <label class="field">
        <span>Wartość kodu</span>
        <span class="control">
          <input
            v-model="barcodeValue"
            aria-label="Wartość kodu"
            @change="renderBarcode"
          >
        </span>
      </label>
      <button
        class="btn btn-primary"
        type="button"
        @click="renderBarcode"
      >
        Rysuj kod
      </button>
      <ToolBanner
        v-if="barcodeError"
        tone="error"
      >
        {{ barcodeError }}
      </ToolBanner>
      <div
        v-if="barcodePreview"
        class="barcode-preview"
      >
        <img
          :src="barcodePreview"
          alt="Podgląd kodu kreskowego"
        >
      </div>
      <ActionRow v-if="barcodePreview">
        <button
          class="btn"
          type="button"
          @click="downloadSvg"
        >
          Pobierz SVG
        </button>
        <button
          class="btn"
          type="button"
          @click="downloadPng"
        >
          Pobierz PNG
        </button>
      </ActionRow>
    </ToolPanel>
  </ToolLayout>
</template>
