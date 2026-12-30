<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { computed, ref } from 'vue'
import ToolBanner from '../../components/ui/ToolBanner.vue'
import UiField from '../../components/ui/UiField.vue'
import { calculateCidr } from '../../lib/misc/cidr'

const input = ref('192.168.1.10/24')
const result = computed(() => calculateCidr(input.value))

const rows = computed(() => {
  if (!result.value.ok) return []
  const network = result.value.network
  return [
    ['Adres', network.address],
    ['Prefiks', `/${network.prefix}`],
    ['Sieć', network.network],
    ['Rozgłoszenie', network.broadcast],
    ['Maska', network.netmask],
    ['Wildcard', network.wildcard],
    ['Pierwszy host', network.firstHost],
    ['Ostatni host', network.lastHost],
    ['Hosty użyteczne', network.usableHosts],
    ['Adresy łącznie', network.totalAddresses],
  ]
})
</script>

<template>
  <ToolLayout>
    <ToolPanel
      title="Dane wejściowe"
      icon="sliders-horizontal"
    >
      <UiField
        v-slot="{ id }"
        label="Adres IPv4 i prefiks"
      >
        <input
          :id="id"
          v-model="input"
          class="ui-input mono"
          spellcheck="false"
          placeholder="192.168.1.10/24"
        >
      </UiField>
    </ToolPanel>
    <ToolPanel
      title="Wynik"
      icon="table-2"
    >
      <ToolBanner
        v-if="!result.ok"
        class="message-error"
        tone="error"
      >
        {{ result.error }}
      </ToolBanner>
      <dl
        v-else
        class="stats"
      >
        <div
          v-for="[label, value] in rows"
          :key="label"
        >
          <dt>{{ label }}</dt>
          <dd>{{ value }}</dd>
        </div>
      </dl>
    </ToolPanel>
  </ToolLayout>
</template>
