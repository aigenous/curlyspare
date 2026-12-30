<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { computed, ref } from 'vue'
import UiField from '../../components/ui/UiField.vue'
import { textStats } from '../../lib/misc/stats'

const input = ref('')
const stats = computed(() => textStats(input.value))
</script>

<template>
  <ToolLayout>
    <ToolPanel
      title="Dane wejściowe"
      icon="sliders-horizontal"
    >
      <UiField
        v-slot="{ id }"
        label="Tekst"
      >
        <textarea
          :id="id"
          v-model="input"
          class="ui-textarea"
          rows="8"
        />
      </UiField>
    </ToolPanel>
    <ToolPanel
      title="Wynik"
      icon="table-2"
    >
      <dl class="stats">
        <div>
          <dt>Znaki</dt>
          <dd>{{ stats.characters }}</dd>
        </div>
        <div>
          <dt>Znaki bez spacji</dt>
          <dd>{{ stats.charactersNoSpaces }}</dd>
        </div>
        <div>
          <dt>Słowa</dt>
          <dd>{{ stats.words }}</dd>
        </div>
        <div>
          <dt>Linie</dt>
          <dd>{{ stats.lines }}</dd>
        </div>
        <div>
          <dt>Akapity</dt>
          <dd>{{ stats.paragraphs }}</dd>
        </div>
      </dl>
    </ToolPanel>
  </ToolLayout>
</template>
