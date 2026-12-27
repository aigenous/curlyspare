<script setup lang="ts">
import { computed, useId } from 'vue'

const props = withDefaults(
  defineProps<{
    label: string
    hint?: string
    error?: string
    id?: string
  }>(),
  {
    hint: '',
    error: '',
    id: undefined,
  },
)

const autoId = useId()
const fieldId = computed(() => props.id ?? autoId)
const hintId = computed(() => `${fieldId.value}-hint`)
const errorId = computed(() => `${fieldId.value}-error`)
const describedBy = computed(() => {
  const ids = []
  if (props.hint) ids.push(hintId.value)
  if (props.error) ids.push(errorId.value)
  return ids.length > 0 ? ids.join(' ') : undefined
})
</script>

<template>
  <div class="ui-field">
    <label
      class="ui-field__label"
      :for="fieldId"
    >{{ label }}</label>
    <slot
      :id="fieldId"
      :described-by="describedBy"
      :invalid="Boolean(error)"
    />
    <p
      v-if="hint"
      :id="hintId"
      class="ui-field__hint"
    >
      {{ hint }}
    </p>
    <p
      v-if="error"
      :id="errorId"
      class="ui-field__error"
    >
      {{ error }}
    </p>
  </div>
</template>
