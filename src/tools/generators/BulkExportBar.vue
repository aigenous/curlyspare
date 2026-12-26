<script setup lang="ts">
import { ref } from 'vue'
import ActionBar from '../../components/ui/ActionBar.vue'
import UiButton from '../../components/ui/UiButton.vue'
import UiField from '../../components/ui/UiField.vue'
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
    <UiField
      v-slot="{ id }"
      label="Tabela SQL"
    >
      <input
        :id="id"
        v-model="tableName"
        class="ui-input mono"
        type="text"
        aria-label="Nazwa tabeli SQL"
      >
    </UiField>
    <ActionBar>
      <UiButton @click="download('csv')">
        Pobierz CSV
      </UiButton>
      <UiButton @click="download('json')">
        Pobierz JSON
      </UiButton>
      <UiButton @click="download('ndjson')">
        Pobierz NDJSON
      </UiButton>
      <UiButton @click="download('sql')">
        Pobierz SQL
      </UiButton>
    </ActionBar>
  </div>
</template>
