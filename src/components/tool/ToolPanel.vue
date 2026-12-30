<script setup lang="ts">
import V2Icon from '../V2Icon.vue'

withDefaults(
  defineProps<{
    title: string
    icon?: string
    count?: number | string
    resettable?: boolean
    tag?: 'section' | 'form'
  }>(),
  {
    icon: '',
    count: undefined,
    resettable: false,
    tag: 'section',
  },
)

const emit = defineEmits<{
  reset: []
}>()
</script>

<template>
  <component
    :is="tag"
    class="panel"
  >
    <div class="panel-top">
      <h2>
        <V2Icon
          v-if="icon"
          :name="icon"
        />
        {{ title }}
        <span
          v-if="count !== undefined && count !== ''"
          class="total"
        >{{ count }}</span>
      </h2>
      <div class="panel-actions">
        <slot name="actions" />
        <button
          v-if="resettable"
          class="reset"
          type="button"
          title="Przywróć ustawienia początkowe"
          @click="emit('reset')"
        >
          <V2Icon name="rotate-ccw" />
          Resetuj
        </button>
      </div>
    </div>
    <div class="panel-body stack">
      <slot />
    </div>
    <div
      v-if="$slots.footer"
      class="panel-footer"
    >
      <slot name="footer" />
    </div>
  </component>
</template>
