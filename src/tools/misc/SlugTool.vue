<script setup lang="ts">
import { computed, ref } from 'vue'
import CopyButton from '../../components/CopyButton.vue'
import ActionBar from '../../components/ui/ActionBar.vue'
import UiField from '../../components/ui/UiField.vue'
import { slugifyPolish } from '../../lib/misc/slug'

const input = ref('Zażółć gęślą jaźń — przykładowy tytuł')
const output = computed(() => slugifyPolish(input.value))
</script>

<template>
  <div class="stack">
    <UiField
      v-slot="{ id }"
      label="Tekst"
    >
      <input
        :id="id"
        v-model="input"
        class="ui-input"
        type="text"
      >
    </UiField>
    <UiField
      v-slot="{ id }"
      label="Slug"
    >
      <input
        :id="id"
        class="ui-input mono"
        type="text"
        readonly
        :value="output"
      >
    </UiField>
    <ActionBar>
      <CopyButton :text="output" />
    </ActionBar>
  </div>
</template>
