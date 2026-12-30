<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { computed, ref } from 'vue'
import CopyButton from '../../components/CopyButton.vue'
import ActionBar from '../../components/ui/ActionBar.vue'
import ToolBanner from '../../components/ui/ToolBanner.vue'
import UiButton from '../../components/ui/UiButton.vue'
import UiField from '../../components/ui/UiField.vue'
import {
  cryptoRandomInt,
  entropyBits,
  entropyLevel,
  generatePassword,
  passwordAlphabet,
  passwordMaxLength,
  passwordMinLength,
  type PasswordClasses,
} from '../../lib/misc/password'

const length = ref(16)
const classes = ref<PasswordClasses>({ lower: true, upper: true, digits: true, symbols: false })
const password = ref('')
const error = ref('')

const bits = computed(() => entropyBits(length.value, passwordAlphabet(classes.value).length))
const level = computed(() => entropyLevel(bits.value))

const levelLabel: Record<typeof level.value, string> = {
  niska: 'niska',
  umiarkowana: 'umiarkowana',
  wysoka: 'wysoka',
}

function generate() {
  const result = generatePassword(length.value, classes.value, cryptoRandomInt)
  if (!result.ok) {
    password.value = ''
    error.value =
      result.reason === 'classes'
        ? 'Zaznacz co najmniej jeden zestaw znaków.'
        : `Długość musi mieć od ${passwordMinLength} do ${passwordMaxLength} znaków i wystarczyć na każdy zaznaczony zestaw.`
    return
  }
  error.value = ''
  password.value = result.password
}
</script>

<template>
  <ToolLayout>
    <ToolPanel
      title="Dane wejściowe"
      icon="sliders-horizontal"
    >
      <UiField
        v-slot="{ id }"
        :label="`Długość (${passwordMinLength}–${passwordMaxLength})`"
      >
        <input
          :id="id"
          v-model.number="length"
          class="ui-input"
          type="number"
          :min="passwordMinLength"
          :max="passwordMaxLength"
          step="1"
        >
      </UiField>
      <fieldset class="checks">
        <legend>Zestawy znaków</legend>
        <label class="ui-check"><input
          v-model="classes.lower"
          type="checkbox"
        > Małe litery</label>
        <label class="ui-check"><input
          v-model="classes.upper"
          type="checkbox"
        > Wielkie litery</label>
        <label class="ui-check"><input
          v-model="classes.digits"
          type="checkbox"
        > Cyfry</label>
        <label class="ui-check"><input
          v-model="classes.symbols"
          type="checkbox"
        > Znaki specjalne</label>
      </fieldset>
      <p class="hint">
        Szacunek entropii: {{ bits }} bitów ({{ levelLabel[level] }}). Losowanie używa crypto.getRandomValues i zostaje w przeglądarce.
      </p>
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
        class="message-error"
        tone="error"
      >
        {{ error }}
      </ToolBanner>
    </ToolPanel>
    <ToolPanel
      title="Wynik"
      icon="table-2"
    >
      <UiField
        v-slot="{ id }"
        label="Hasło"
      >
        <input
          :id="id"
          class="ui-input mono"
          readonly
          :value="password"
        >
      </UiField>
      <ActionBar>
        <CopyButton :text="password" />
      </ActionBar>
    </ToolPanel>
  </ToolLayout>
</template>
