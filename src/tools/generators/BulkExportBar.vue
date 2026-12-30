<script setup lang="ts">
import { ref } from 'vue'
import ActionRow from '../../components/tool/ActionRow.vue'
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
    class="bulk-export stack"
  >
    <label class="field">
      <span>Tabela SQL</span>
      <span class="control">
        <input
          v-model="tableName"
          type="text"
          aria-label="Nazwa tabeli SQL"
        >
      </span>
    </label>
    <ActionRow>
      <button
        class="btn"
        type="button"
        @click="download('csv')"
      >
        Pobierz CSV
      </button>
      <button
        class="btn"
        type="button"
        @click="download('json')"
      >
        Pobierz JSON
      </button>
      <button
        class="btn"
        type="button"
        @click="download('ndjson')"
      >
        Pobierz NDJSON
      </button>
      <button
        class="btn"
        type="button"
        @click="download('sql')"
      >
        Pobierz SQL
      </button>
    </ActionRow>
  </div>
</template>
