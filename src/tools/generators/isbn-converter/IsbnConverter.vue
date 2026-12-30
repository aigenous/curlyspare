<script setup lang="ts">
import { ref } from 'vue'
import ActionRow from '../../../components/tool/ActionRow.vue'
import ToolLayout from '../../../components/tool/ToolLayout.vue'
import ToolPanel from '../../../components/tool/ToolPanel.vue'
import CopyButton from '../../../components/CopyButton.vue'
import { validateIsbn } from '../../../lib/generators'
import CheckResult from '../CheckResult.vue'
import { validationMessage } from '../messages'
import { VALID_NUMBER_LABEL } from '../verdicts'

const probe = ref('')
const verdict = ref('')
const verdictDetail = ref('')
const verdictError = ref(false)
const isbn10 = ref('')
const isbn13 = ref('')

function check() {
  isbn10.value = ''
  isbn13.value = ''
  verdictDetail.value = ''
  const result = validateIsbn(probe.value)
  verdictError.value = !result.valid
  if (!result.valid) {
    verdict.value = validationMessage(result.error)
    return
  }
  isbn10.value = result.isbn10 ?? ''
  isbn13.value = result.isbn13
  verdict.value = VALID_NUMBER_LABEL
  verdictDetail.value = result.isbn10 === null ? 'Prefiks 979 nie ma odpowiednika ISBN-10.' : ''
}

function resetProbe() {
  probe.value = ''
  verdict.value = ''
  verdictDetail.value = ''
  verdictError.value = false
  isbn10.value = ''
  isbn13.value = ''
}
</script>

<template>
  <ToolLayout>
    <ToolPanel
      title="Dane wejściowe"
      icon="text-cursor-input"
      resettable
      @reset="resetProbe"
    >
      <label class="field">
        <span>ISBN</span>
        <span class="control">
          <input
            v-model="probe"
            aria-label="ISBN"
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
    </ToolPanel>
    <ToolPanel
      title="Wynik weryfikacji"
      icon="list-checks"
    >
      <CheckResult
        :message="verdict"
        :error="verdictError"
        :detail="verdictDetail"
      />
      <label
        v-if="isbn10"
        class="field"
      >
        <span>ISBN-10</span>
        <span class="control">
          <input
            aria-label="ISBN-10"
            type="text"
            readonly
            :value="isbn10"
          >
        </span>
      </label>
      <ActionRow v-if="isbn10">
        <CopyButton :text="isbn10" />
      </ActionRow>
      <label
        v-if="isbn13"
        class="field"
      >
        <span>ISBN-13</span>
        <span class="control">
          <input
            aria-label="ISBN-13"
            type="text"
            readonly
            :value="isbn13"
          >
        </span>
      </label>
      <ActionRow v-if="isbn13">
        <CopyButton :text="isbn13" />
      </ActionRow>
    </ToolPanel>
  </ToolLayout>
</template>
