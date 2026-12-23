<script setup lang="ts">
import { computed, ref } from 'vue'
import CopyButton from '../../components/CopyButton.vue'
import {
  BOUNDARY_CATEGORIES,
  BOUNDARY_CATEGORY_LABELS,
  SECURITY_NOTICE,
  boundaryCatalogue,
  exportBoundary,
  previewValue,
  type BoundaryCategory,
} from '../../lib/qa/boundary'
import { downloadText } from '../../lib/qa/download'

const catalogue = boundaryCatalogue()
const selected = ref<string[]>(catalogue.filter((item) => !item.sensitive).map((item) => item.id))
const active = ref<BoundaryCategory | 'wszystkie'>('wszystkie')

const visible = computed(() =>
  active.value === 'wszystkie' ? catalogue : catalogue.filter((item) => item.category === active.value),
)

const chosen = computed(() => catalogue.filter((item) => selected.value.includes(item.id)))

function toggle(id: string, checked: boolean) {
  if (checked) {
    if (!selected.value.includes(id)) selected.value = [...selected.value, id]
    return
  }
  selected.value = selected.value.filter((item) => item !== id)
}

function selectVisible(includeSensitive: boolean) {
  const ids = visible.value.filter((item) => includeSensitive || !item.sensitive).map((item) => item.id)
  selected.value = [...new Set([...selected.value, ...ids])]
}

function clearVisible() {
  const ids = new Set(visible.value.map((item) => item.id))
  selected.value = selected.value.filter((id) => !ids.has(id))
}

function download(format: 'json' | 'csv' | 'txt') {
  if (chosen.value.length === 0) return
  const mime = format === 'json' ? 'application/json' : format === 'csv' ? 'text/csv' : 'text/plain'
  downloadText(`wartosci-brzegowe.${format}`, exportBoundary(chosen.value, format), `${mime};charset=utf-8`)
}
</script>

<template>
  <div class="stack qa-tool">
    <p class="muted">
      Katalog wartości do testów granicznych. Długie napisy i niewidoczne znaki kopiujesz jednym kliknięciem. Nic nie jest wysyłane.
    </p>
    <div
      class="alert alert--warn"
      role="note"
    >
      {{ SECURITY_NOTICE }}
    </div>
    <div class="row">
      <label>
        Kategoria
        <select
          v-model="active"
          class="input"
        >
          <option value="wszystkie">
            Wszystkie
          </option>
          <option
            v-for="category in BOUNDARY_CATEGORIES"
            :key="category"
            :value="category"
          >
            {{ BOUNDARY_CATEGORY_LABELS[category] }}
          </option>
        </select>
      </label>
      <button
        class="button-ghost"
        type="button"
        @click="selectVisible(false)"
      >
        Zaznacz widoczne
      </button>
      <button
        class="button-ghost"
        type="button"
        @click="selectVisible(true)"
      >
        Zaznacz także ciągi QA
      </button>
      <button
        class="button-ghost"
        type="button"
        @click="clearVisible"
      >
        Odznacz widoczne
      </button>
    </div>
    <p class="muted">
      Zaznaczono {{ chosen.length }} z {{ catalogue.length }}.
    </p>
    <div>
      <article
        v-for="entry in visible"
        :key="entry.id"
        class="qa-item"
      >
        <label class="check">
          <input
            type="checkbox"
            :checked="selected.includes(entry.id)"
            @change="toggle(entry.id, ($event.target as HTMLInputElement).checked)"
          >
          <span class="sr-only">Zaznacz {{ entry.label }}</span>
        </label>
        <div>
          <strong>{{ entry.label }}</strong>
          <span
            v-if="entry.sensitive"
            class="qa-badge qa-badge--warn"
          >tylko autoryzowane QA</span>
          <p class="qa-preview mono">
            {{ previewValue(entry.value) }}
          </p>
          <p class="muted small">
            {{ entry.note }}
          </p>
        </div>
        <CopyButton :text="entry.value" />
      </article>
    </div>
    <div class="row">
      <button
        class="button"
        type="button"
        :disabled="chosen.length === 0"
        @click="download('json')"
      >
        Pobierz JSON
      </button>
      <button
        class="button-ghost"
        type="button"
        :disabled="chosen.length === 0"
        @click="download('csv')"
      >
        Pobierz CSV
      </button>
      <button
        class="button-ghost"
        type="button"
        :disabled="chosen.length === 0"
        @click="download('txt')"
      >
        Pobierz TXT
      </button>
      <CopyButton :text="exportBoundary(chosen, 'txt')" />
    </div>
  </div>
</template>

<style scoped src="./qa.css"></style>
