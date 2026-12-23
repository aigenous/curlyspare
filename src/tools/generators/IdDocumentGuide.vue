<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import DataTable, { type DataTableColumn } from '../../components/ui/DataTable.vue'
import type { IdDocumentPage } from './id-document-copy'

const props = defineProps<{
  page: IdDocumentPage
}>()

const columns: DataTableColumn[] = [
  { key: 'input', label: 'Wejście', kind: 'id' },
  { key: 'output', label: 'Wynik' },
]

const rows = computed(() =>
  props.page.examples.map((example) => ({
    input: example.input,
    output: example.output,
  })),
)
</script>

<template>
  <div class="guide">
    <p>{{ page.intro }}</p>
    <section>
      <h2>Jak użyć</h2>
      <ol>
        <li
          v-for="step in page.steps"
          :key="step"
        >
          {{ step }}
        </li>
      </ol>
    </section>
    <section>
      <h2>Przykłady</h2>
      <DataTable
        :columns="columns"
        :rows="rows"
        caption="Przykłady numerów testowych"
        density="compact"
      />
    </section>
    <section>
      <div
        v-for="item in page.faq"
        :key="item.question"
      >
        <details>
          <summary>{{ item.question }}</summary>
          <p>{{ item.answer }}</p>
        </details>
      </div>
    </section>
    <section>
      <h2>Powiązane narzędzia</h2>
      <ul>
        <li
          v-for="link in page.related"
          :key="link.href"
        >
          <RouterLink :to="link.href">
            {{ link.label }}
          </RouterLink>
        </li>
      </ul>
    </section>
    <p class="crumbs">
      <RouterLink to="/">
        {{ page.breadcrumb[0] }}
      </RouterLink>
      › {{ page.breadcrumb[1] }} › {{ page.breadcrumb[2] }}
    </p>
  </div>
</template>

<style scoped>
.guide {
  display: grid;
  gap: 1.25rem;
  margin-top: 1.5rem;
}

.guide h2 {
  margin: 0 0 0.5rem;
}

.guide ol,
.guide ul {
  margin: 0;
  padding-left: 1.2rem;
}

details {
  border-top: 1px solid var(--color-border);
  padding: 0.55rem 0;
}

summary {
  cursor: pointer;
  font-weight: 700;
}

.crumbs {
  margin: 0;
  color: var(--color-text-muted);
}
</style>
