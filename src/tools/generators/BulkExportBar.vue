<script setup lang="ts">
import { ref } from 'vue'
import { exportRecords, type BulkExportFormat } from '../../lib/generators'
import { downloadText } from './download'

const props = defineProps<{
  records: Record<string, unknown>[]
  filenameStem: string
}>()

const tableName = ref('dane_testowe')

function download(format: BulkExportFormat) {
  if (props.records.length === 0) return
  const exported = exportRecords(props.records, {
    format,
    tableName: tableName.value,
    filenameStem: props.filenameStem,
  })
  downloadText(exported.filename, exported.content, exported.mimeType)
}
</script>

<template>
  <div
    v-if="records.length > 0"
    class="bulk-export"
  >
    <label>
      Tabela SQL
      <input
        v-model="tableName"
        class="input mono"
        type="text"
        aria-label="Nazwa tabeli SQL"
      >
    </label>
    <div class="row">
      <button
        class="button button-ghost"
        type="button"
        @click="download('csv')"
      >
        Pobierz CSV
      </button>
      <button
        class="button button-ghost"
        type="button"
        @click="download('json')"
      >
        Pobierz JSON
      </button>
      <button
        class="button button-ghost"
        type="button"
        @click="download('ndjson')"
      >
        Pobierz NDJSON
      </button>
      <button
        class="button button-ghost"
        type="button"
        @click="download('sql')"
      >
        Pobierz SQL
      </button>
    </div>
  </div>
</template>
