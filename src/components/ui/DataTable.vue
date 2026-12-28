<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import UiButton from './UiButton.vue'

export interface DataTableColumn {
  key: string
  label: string
  kind?: 'text' | 'numeric' | 'id' | 'action'
}

const props = withDefaults(
  defineProps<{
    columns: readonly DataTableColumn[]
    rows: readonly Record<string, unknown>[]
    caption: string
    density?: 'comfortable' | 'compact'
    pageSize?: number
    paginate?: boolean
  }>(),
  {
    density: 'comfortable',
    pageSize: 50,
    paginate: false,
  },
)

const page = ref(1)

const total = computed(() => props.rows.length)
const pageCount = computed(() => Math.max(1, Math.ceil(total.value / props.pageSize)))
const paged = computed(() => props.paginate || total.value > props.pageSize)

watch(
  () => [props.rows.length, props.pageSize] as const,
  () => {
    if (page.value > pageCount.value) page.value = pageCount.value
  },
)

const visibleRows = computed(() => {
  if (!paged.value) return props.rows
  const start = (page.value - 1) * props.pageSize
  return props.rows.slice(start, start + props.pageSize)
})

const rangeStart = computed(() => (total.value === 0 ? 0 : (page.value - 1) * props.pageSize + 1))
const rangeEnd = computed(() => Math.min(page.value * props.pageSize, total.value))

function formatCount(value: number): string {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}

function cellClass(column: DataTableColumn): string {
  switch (column.kind) {
    case 'numeric':
      return 'is-numeric'
    case 'id':
      return 'is-id'
    case 'action':
      return 'is-action'
    case 'text':
    case undefined:
      return ''
    default: {
      const unreachable: never = column.kind
      return unreachable
    }
  }
}

function cellText(row: Record<string, unknown>, key: string): string {
  const value = row[key]
  return value == null ? '' : String(value)
}

function go(next: number) {
  page.value = Math.min(pageCount.value, Math.max(1, next))
}
</script>

<template>
  <div class="data-table-shell">
    <div
      class="data-table-wrap"
      tabindex="0"
      role="region"
      :aria-label="caption"
    >
      <table
        class="data-table output-table"
        :class="`data-table--${density}`"
      >
        <caption class="sr-only">
          {{ caption }}
        </caption>
        <thead>
          <tr>
            <th
              v-for="column in columns"
              :key="column.key"
              scope="col"
              :class="cellClass(column)"
            >
              <span
                v-if="column.kind === 'action'"
                class="sr-only"
              >Akcje</span>
              <template v-else>
                {{ column.label }}
              </template>
            </th>
          </tr>
        </thead>
        <tbody v-if="visibleRows.length > 0">
          <tr
            v-for="(row, rowIndex) in visibleRows"
            :key="rowIndex"
          >
            <td
              v-for="column in columns"
              :key="column.key"
              :class="cellClass(column)"
            >
              <slot
                :name="`cell-${column.key}`"
                :row="row"
                :column="column"
                :value="row[column.key]"
              >
                <slot
                  v-if="column.kind === 'action'"
                  name="actions"
                  :row="row"
                />
                <template v-else>
                  {{ cellText(row, column.key) }}
                </template>
              </slot>
            </td>
          </tr>
        </tbody>
      </table>
      <div
        v-if="visibleRows.length === 0"
        class="data-table-empty"
      >
        <slot name="empty">
          Brak wyników do wyświetlenia
        </slot>
      </div>
    </div>
    <div
      v-if="paged && total > 0"
      class="data-table-foot"
    >
      <p>
        Wyświetlono {{ formatCount(rangeStart) }}–{{ formatCount(rangeEnd) }} z {{ formatCount(total) }} rekordów · Eksport obejmuje pełny zestaw ({{ formatCount(total) }})
      </p>
      <div class="data-table-pages">
        <UiButton
          size="sm"
          :disabled="page <= 1"
          @click="go(page - 1)"
        >
          Poprzednia
        </UiButton>
        <UiButton
          size="sm"
          :disabled="page >= pageCount"
          @click="go(page + 1)"
        >
          Następna
        </UiButton>
      </div>
    </div>
  </div>
</template>
