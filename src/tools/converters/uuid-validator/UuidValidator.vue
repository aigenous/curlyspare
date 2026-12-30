<script setup lang="ts">
import { ref } from 'vue'
import PairLink from '../../../components/tool/PairLink.vue'
import ResultStatus from '../../../components/tool/ResultStatus.vue'
import ValidatorWorkspace from '../../../components/tool/ValidatorWorkspace.vue'
import { inspectUuid } from '../../../lib/converters/uuid'

const probe = ref('')
const title = ref('')
const detail = ref('')
const failed = ref(false)
const checked = ref(false)

function check(): void {
  const result = inspectUuid(probe.value)
  checked.value = true
  if (!result.valid) {
    failed.value = true
    title.value = result.error
    detail.value = ''
    return
  }
  failed.value = false
  const stamp = result.timestampMs === null ? '' : ` Znacznik czasu v7: ${result.timestampMs}.`
  title.value = 'Poprawny UUID'
  detail.value = `Wersja ${result.versionLabel}, wariant ${result.variantLabel}.${stamp}`
}

function resetProbe() {
  probe.value = ''
  title.value = ''
  detail.value = ''
  failed.value = false
  checked.value = false
}
</script>

<template>
  <ValidatorWorkspace
    field-label="UUID"
    @reset="resetProbe"
  >
    <template #input>
      <label class="field">
        <span>UUID</span>
        <span class="control">
          <input
            v-model="probe"
            aria-label="UUID"
            type="text"
            spellcheck="false"
            autocomplete="off"
            @keydown.enter.prevent="check"
          >
        </span>
      </label>
      <button
        class="btn btn-primary full"
        type="button"
        @click="check"
      >
        Sprawdź
      </button>
      <PairLink
        to="/generator-uuid"
        label="Generator UUID"
        icon="wand-sparkles"
      />
    </template>
    <template #result>
      <ResultStatus
        v-if="!checked"
        tone="empty"
        title="Wpisz UUID, żeby zobaczyć wynik."
      />
      <ResultStatus
        v-else
        :tone="failed ? 'invalid' : 'valid'"
        :title="title"
        :detail="detail"
      />
    </template>
  </ValidatorWorkspace>
</template>
