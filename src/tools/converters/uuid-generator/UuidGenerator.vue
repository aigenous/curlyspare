<script setup lang="ts">
import { ref } from 'vue'
import ActionRow from '../../../components/tool/ActionRow.vue'
import PairLink from '../../../components/tool/PairLink.vue'
import ToolLayout from '../../../components/tool/ToolLayout.vue'
import ToolPanel from '../../../components/tool/ToolPanel.vue'
import ToolBanner from '../../../components/ui/ToolBanner.vue'
import CopyButton from '../../../components/CopyButton.vue'
import { generateUuids, type UuidVersion } from '../../../lib/converters/uuid'

const version = ref<UuidVersion>(4)
const count = ref(5)
const uppercase = ref(false)
const output = ref('')
const error = ref('')

function generate(): void {
  const result = generateUuids({
    version: version.value,
    count: count.value,
    uppercase: uppercase.value,
  })
  if (!result.ok) {
    output.value = ''
    error.value = result.error
    return
  }
  error.value = ''
  output.value = result.value.join('\n')
}

function resetOptions() {
  version.value = 4
  count.value = 5
  uppercase.value = false
  output.value = ''
  error.value = ''
}
</script>

<template>
  <ToolLayout>
    <ToolPanel
      title="Parametry"
      icon="sliders-horizontal"
      resettable
      @reset="resetOptions"
    >
      <fieldset class="field">
        <legend>Wersja</legend>
        <div class="segmented">
          <label>
            <input
              v-model="version"
              class="sr-only"
              type="radio"
              name="wersja-uuid"
              :value="4"
            >
            v4 — losowy
          </label>
          <label>
            <input
              v-model="version"
              class="sr-only"
              type="radio"
              name="wersja-uuid"
              :value="7"
            >
            v7 — czas uniksowy
          </label>
        </div>
      </fieldset>
      <label class="field">
        <span>Liczba</span>
        <span class="control">
          <input
            v-model.number="count"
            aria-label="Liczba"
            type="number"
            min="1"
            max="1000"
            step="1"
          >
        </span>
      </label>
      <label class="toggle">
        <span>Wielkie litery</span>
        <input
          v-model="uppercase"
          type="checkbox"
          role="switch"
        >
      </label>
      <button
        class="btn btn-primary full"
        type="button"
        @click="generate"
      >
        Generuj
      </button>
      <ToolBanner
        v-if="error"
        tone="error"
      >
        {{ error }}
      </ToolBanner>
      <PairLink
        to="/walidator-uuid"
        label="Walidator UUID"
        icon="shield-check"
      />
    </ToolPanel>
    <ToolPanel
      title="Wyniki"
      icon="table-2"
    >
      <label class="field">
        <span>Identyfikatory</span>
        <textarea
          aria-label="Identyfikatory"
          class="cv-output"
          readonly
          spellcheck="false"
          :value="output"
        />
      </label>
      <ActionRow>
        <CopyButton :text="output" />
      </ActionRow>
    </ToolPanel>
  </ToolLayout>
</template>
