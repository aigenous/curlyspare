<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'

const props = withDefaults(
  defineProps<{
    as?: 'button' | 'a' | 'RouterLink'
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
    size?: 'sm' | 'md' | 'lg'
    iconOnly?: boolean
    loading?: boolean
    block?: boolean
    disabled?: boolean
    type?: 'button' | 'submit' | 'reset'
    href?: string
    to?: RouteLocationRaw
    target?: string
    rel?: string
  }>(),
  {
    as: 'button',
    variant: 'secondary',
    size: 'md',
    iconOnly: false,
    loading: false,
    block: false,
    disabled: false,
    type: 'button',
    href: undefined,
    to: undefined,
    target: undefined,
    rel: undefined,
  },
)

const tag = computed(() => {
  switch (props.as) {
    case 'button':
      return 'button'
    case 'a':
      return 'a'
    case 'RouterLink':
      return RouterLink
    default: {
      const unreachable: never = props.as
      return unreachable
    }
  }
})

const isDisabled = computed(() => props.disabled || props.loading)

const classes = computed(() => [
  'ui-btn',
  'btn',
  props.variant === 'primary' ? 'btn-primary' : '',
  `ui-btn--${props.variant}`,
  `ui-btn--${props.size}`,
  {
    'ui-btn--icon': props.iconOnly,
    'ui-btn--block': props.block,
    full: props.block,
    'is-loading': props.loading,
  },
])

const hostAttrs = computed(() => {
  switch (props.as) {
    case 'button':
      return {
        type: props.type,
        disabled: isDisabled.value,
      }
    case 'a':
      return {
        href: props.href,
        target: props.target,
        rel: props.rel,
        'aria-disabled': isDisabled.value ? 'true' : undefined,
        tabindex: isDisabled.value ? -1 : undefined,
      }
    case 'RouterLink':
      return {
        to: props.to,
        'aria-disabled': isDisabled.value ? 'true' : undefined,
        tabindex: isDisabled.value ? -1 : undefined,
      }
    default: {
      const unreachable: never = props.as
      return unreachable
    }
  }
})
</script>

<template>
  <component
    :is="tag"
    :class="classes"
    v-bind="hostAttrs"
    :aria-busy="loading ? 'true' : undefined"
  >
    <span
      v-if="loading"
      class="ui-btn__spinner"
      aria-hidden="true"
    />
    <span class="ui-btn__label">
      <slot />
    </span>
  </component>
</template>
