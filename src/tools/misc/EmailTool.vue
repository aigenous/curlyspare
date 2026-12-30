<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import ResultStatus from '../../components/tool/ResultStatus.vue'
import ValidatorWorkspace from '../../components/tool/ValidatorWorkspace.vue'
import { validateEmail } from '../../lib/misc/email'
import { takePaste } from '../../lib/paste-handoff'

const value = ref('')
const result = computed(() => validateEmail(value.value))

function resetProbe() {
  value.value = ''
}

onMounted(() => {
  const pasted = takePaste()
  if (pasted) value.value = pasted
})
</script>

<template>
  <ValidatorWorkspace
    field-label="Adres e-mail"
    @reset="resetProbe"
  >
    <template #input>
      <label class="field">
        <span>Adres e-mail</span>
        <span class="control">
          <input
            v-model="value"
            aria-label="Adres e-mail"
            type="email"
            autocomplete="off"
            spellcheck="false"
          >
        </span>
      </label>
    </template>
    <template #result>
      <ResultStatus
        v-if="!value"
        tone="empty"
        title="Wpisz adres e-mail, żeby zobaczyć wynik."
      />
      <ResultStatus
        v-else
        :tone="result.valid ? 'valid' : 'invalid'"
        :title="result.reason"
      />
      <dl
        v-if="result.valid"
        class="checks"
      >
        <div>
          <dt>Część lokalna</dt>
          <dd>{{ result.local }}</dd>
        </div>
        <div>
          <dt>Domena</dt>
          <dd>{{ result.domain }}</dd>
        </div>
      </dl>
    </template>
  </ValidatorWorkspace>
</template>
