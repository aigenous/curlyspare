<script setup lang="ts">
import { ref } from 'vue'
import CopyButton from '../../../components/CopyButton.vue'
import ActionBar from '../../../components/ui/ActionBar.vue'
import ToolBanner from '../../../components/ui/ToolBanner.vue'
import UiButton from '../../../components/ui/UiButton.vue'
import UiField from '../../../components/ui/UiField.vue'
import { generateKrsNumbers, validateKrs } from '../../../lib/generators'
import CheckResult from '../CheckResult.vue'
import { COUNT_RANGE_ERROR, readCount, validationMessage } from '../messages'
import { GENERATED_NUMBER_LABEL, VALID_NUMBER_LABEL } from '../verdicts'

const count = ref(1)
const generated = ref('')
const error = ref('')
const probe = ref('')
const verdict = ref('')
const verdictDetail = ref('')
const verdictError = ref(false)

function generate() {
  error.value = ''
  generated.value = ''
  const parsedCount = readCount(count.value)
  if (parsedCount === null) {
    error.value = COUNT_RANGE_ERROR
    return
  }
  generated.value = generateKrsNumbers(parsedCount).join('\n')
}

function check() {
  verdictDetail.value = ''
  const result = validateKrs(probe.value)
  verdictError.value = !result.valid
  if (!result.valid) {
    verdict.value = validationMessage(result.error)
    return
  }
  verdict.value = VALID_NUMBER_LABEL
  verdictDetail.value = `Numer ${result.krs}. Ten numer nie ma cyfry kontrolnej.`
}
</script>

<template>
  <div class="stack">
    <section class="stack">
      <h2>Generowanie</h2>
      <p class="muted">
        Numer KRS ma 10 cyfr, także z zerami na początku. Nie ma sumy kontrolnej i nie jest sprawdzany w rejestrze.
      </p>
      <UiField
        v-slot="{ id }"
        label="Ile numerów"
      >
        <input
          :id="id"
          v-model.number="count"
          class="ui-input"
          type="number"
          min="1"
          max="100"
        >
      </UiField>
      <ActionBar>
        <UiButton
          variant="primary"
          @click="generate"
        >
          Generuj
        </UiButton>
      </ActionBar>
      <ToolBanner
        v-if="error"
        tone="error"
      >
        {{ error }}
      </ToolBanner>
      <p
        v-if="generated"
        class="muted"
      >
        {{ GENERATED_NUMBER_LABEL }}
      </p>
      <UiField
        v-if="generated"
        v-slot="{ id }"
        label="Wynik"
      >
        <textarea
          :id="id"
          class="ui-textarea mono"
          rows="6"
          readonly
          :value="generated"
        />
      </UiField>
      <ActionBar v-if="generated">
        <CopyButton :text="generated" />
      </ActionBar>
    </section>
    <section class="stack">
      <h2>Sprawdzanie</h2>
      <UiField
        v-slot="{ id }"
        label="Numer KRS"
      >
        <input
          :id="id"
          v-model="probe"
          class="ui-input mono"
          type="text"
          inputmode="numeric"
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
    </section>
  </div>
</template>
