<script setup lang="ts">
import { ref } from 'vue'
import CopyButton from '../../../components/CopyButton.vue'
import ActionBar from '../../../components/ui/ActionBar.vue'
import UiButton from '../../../components/ui/UiButton.vue'
import UiField from '../../../components/ui/UiField.vue'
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
</script>

<template>
  <div class="stack">
    <UiField
      v-slot="{ id }"
      label="ISBN"
    >
      <input
        :id="id"
        v-model="probe"
        class="ui-input mono"
        type="text"
        autocomplete="off"
        spellcheck="false"
      >
    </UiField>
    <ActionBar>
      <UiButton
        variant="primary"
        @click="check"
      >
        Sprawdź
      </UiButton>
    </ActionBar>
    <CheckResult
      :message="verdict"
      :error="verdictError"
      :detail="verdictDetail"
    />
    <UiField
      v-if="isbn10"
      v-slot="{ id }"
      label="ISBN-10"
    >
      <input
        :id="id"
        class="ui-input mono"
        type="text"
        readonly
        :value="isbn10"
      >
    </UiField>
    <ActionBar v-if="isbn10">
      <CopyButton :text="isbn10" />
    </ActionBar>
    <UiField
      v-if="isbn13"
      v-slot="{ id }"
      label="ISBN-13"
    >
      <input
        :id="id"
        class="ui-input mono"
        type="text"
        readonly
        :value="isbn13"
      >
    </UiField>
    <ActionBar v-if="isbn13">
      <CopyButton :text="isbn13" />
    </ActionBar>
  </div>
</template>
