<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { computed, ref } from 'vue'
import CopyButton from '../../components/CopyButton.vue'
import ActionBar from '../../components/ui/ActionBar.vue'
import ToolBanner from '../../components/ui/ToolBanner.vue'
import UiButton from '../../components/ui/UiButton.vue'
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
  <ToolLayout>
    <ToolPanel
      title="Dane wejściowe"
      icon="sliders-horizontal"
    >
      <p class="muted">
        Katalog wartości do testów granicznych. Długie napisy i niewidoczne znaki kopiujesz jednym kliknięciem. Nic nie jest wysyłane.
      </p>
      <ToolBanner tone="warn">
        {{ SECURITY_NOTICE }}
      </ToolBanner>
    </ToolPanel>
    <ToolPanel
      title="Wynik"
      icon="table-2"
    >
      <div class="row">
        <label>
          Kategoria
          <select
            v-model="active"
            class="ui-select"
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
        <ActionBar>
          <UiButton @click="selectVisible(false)">
            Zaznacz widoczne
          </UiButton>
          <UiButton @click="selectVisible(true)">
            Zaznacz także ciągi QA
          </UiButton>
          <UiButton @click="clearVisible">
            Odznacz widoczne
          </UiButton>
        </ActionBar>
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
          <label class="ui-check">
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
      <ActionBar>
        <UiButton
          variant="primary"
          :disabled="chosen.length === 0"
          @click="download('json')"
        >
          Pobierz JSON
        </UiButton>
        <UiButton
          :disabled="chosen.length === 0"
          @click="download('csv')"
        >
          Pobierz CSV
        </UiButton>
        <UiButton
          :disabled="chosen.length === 0"
          @click="download('txt')"
        >
          Pobierz TXT
        </UiButton>
        <CopyButton :text="exportBoundary(chosen, 'txt')" />
      </ActionBar>
    </ToolPanel>
  </ToolLayout>
</template>

<style scoped src="./qa.css"></style>
