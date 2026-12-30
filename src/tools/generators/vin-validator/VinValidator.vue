<script setup lang="ts">
import { ref } from 'vue'
import ValidatorWorkspace from '../../../components/tool/ValidatorWorkspace.vue'
import { validateVin } from '../../../lib/generators'
import CheckResult from '../CheckResult.vue'
import { validationMessage } from '../messages'
import { vinPassLabel } from '../verdicts'

const probe = ref('')
const verdict = ref('')
const verdictError = ref(false)

function check() {
  const result = validateVin(probe.value)
  verdictError.value = !result.valid
  verdict.value = result.valid ? vinPassLabel(result.checkDigitVerified) : validationMessage(result.error)
}

function resetProbe() {
  probe.value = ''
  verdict.value = ''
  verdictError.value = false
}
</script>

<template>
  <ValidatorWorkspace
    field-label="VIN"
    @reset="resetProbe"
  >
    <template #input>
      <p class="hint">
        Sprawdza format VIN (ISO 3779). Cyfrę kontrolną sprawdza tylko dla numerów z rynku północnoamerykańskiego.
        Litery I, O i Q są niedozwolone.
      </p>
      <label class="field">
        <span>VIN</span>
        <span class="control">
          <input
            v-model="probe"
            aria-label="VIN"
            type="text"
            autocomplete="off"
            spellcheck="false"
            maxlength="24"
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
    </template>
    <template #result>
      <CheckResult
        :message="verdict"
        :error="verdictError"
      />
    </template>
  </ValidatorWorkspace>
</template>
