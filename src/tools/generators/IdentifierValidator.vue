<script setup lang="ts">
import { ref } from 'vue'
import PairLink from '../../components/tool/PairLink.vue'
import ValidatorWorkspace from '../../components/tool/ValidatorWorkspace.vue'
import type { BulkValidatorKind } from '../../lib/generators'
import CheckResult from './CheckResult.vue'
import { validationMessage } from './messages'
import { VALID_NUMBER_LABEL } from './verdicts'

const props = withDefaults(
  defineProps<{
    fieldLabel: string
    pairTo?: string
    pairLabel?: string
    bulkKind?: BulkValidatorKind
    validate: (input: string) => { valid: true; detail?: string } | { valid: false; error: Parameters<typeof validationMessage>[0] }
    passLabel?: string
  }>(),
  {
    pairTo: undefined,
    pairLabel: undefined,
    bulkKind: undefined,
    passLabel: VALID_NUMBER_LABEL,
  },
)

const probe = ref('')
const verdict = ref('')
const verdictDetail = ref('')
const verdictError = ref(false)

function check() {
  verdictDetail.value = ''
  const result = props.validate(probe.value)
  verdictError.value = !result.valid
  if (!result.valid) {
    verdict.value = validationMessage(result.error)
    return
  }
  verdict.value = props.passLabel
  verdictDetail.value = result.detail ?? ''
}

function resetProbe() {
  probe.value = ''
  verdict.value = ''
  verdictDetail.value = ''
  verdictError.value = false
}
</script>

<template>
  <ValidatorWorkspace
    :kind="bulkKind"
    :field-label="fieldLabel"
    :bulk="Boolean(bulkKind)"
    @reset="resetProbe"
  >
    <template #input>
      <slot name="intro" />
      <label class="field">
        <span>{{ fieldLabel }}</span>
        <span class="control">
          <input
            v-model="probe"
            :aria-label="fieldLabel"
            type="text"
            autocomplete="off"
            spellcheck="false"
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
        v-if="pairTo && pairLabel"
        :to="pairTo"
        :label="pairLabel"
        icon="wand-sparkles"
      />
    </template>
    <template #result>
      <CheckResult
        :message="verdict"
        :error="verdictError"
        :detail="verdictDetail"
      />
    </template>
  </ValidatorWorkspace>
</template>
