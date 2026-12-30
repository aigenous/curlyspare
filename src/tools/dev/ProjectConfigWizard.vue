<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { computed, ref, watch } from 'vue'
import CopyButton from '../../components/CopyButton.vue'
import ActionBar from '../../components/ui/ActionBar.vue'
import UiButton from '../../components/ui/UiButton.vue'
import UiSegmented from '../../components/ui/UiSegmented.vue'
import { downloadBytes, downloadText } from '../../lib/dev/download'
import {
  defaultProjectOptions,
  defaultScripts,
  defaultToggles,
  generateProjectFiles,
  presetLabels,
  scriptsToText,
  type ProjectPreset,
} from '../../lib/dev/project-config'
import { createZip } from '../../lib/dev/zip'

const presets = Object.keys(presetLabels) as ProjectPreset[]
const options = ref(defaultProjectOptions())
const selected = ref('package.json')

const presetOptions = presets.map((preset) => ({
  value: preset,
  label: presetLabels[preset],
}))

const files = computed(() => generateProjectFiles(options.value))
const current = computed(() => files.value.find((file) => file.path === selected.value) ?? files.value[0] ?? null)

watch(
  () => options.value.preset,
  (preset) => {
    options.value.files = defaultToggles(preset)
    options.value.scriptsText = scriptsToText(defaultScripts(preset))
    options.value.packageType = preset === 'nestjs' ? 'commonjs' : 'module'
  },
)

watch(files, (next) => {
  if (!next.some((file) => file.path === selected.value)) {
    selected.value = next[0]?.path ?? ''
  }
})

function setPreset(value: string): void {
  if (presets.includes(value as ProjectPreset)) {
    options.value.preset = value as ProjectPreset
  }
}

function downloadCurrent(): void {
  const file = current.value
  if (!file) return
  downloadText(file.path.split('/').pop() ?? file.path, file.content, 'text/plain;charset=utf-8')
}

function downloadZip(): void {
  const zip = createZip(files.value.map((file) => ({ path: file.path, content: file.content })))
  downloadBytes(`${options.value.name.trim() || 'projekt'}.zip`, zip, 'application/zip')
}
</script>

<template>
  <ToolLayout>
    <ToolPanel
      title="Dane wejściowe"
      icon="sliders-horizontal"
    >
      <p class="dev-note">
        Pliki powstają w przeglądarce. Nic nie jest wysyłane na serwer.
      </p>
      <UiSegmented
        :model-value="options.preset"
        :options="presetOptions"
        label="Szablon projektu"
        @update:model-value="setPreset"
      />
      <div class="dev-grid">
        <label class="dev-field">
          Nazwa projektu
          <input
            v-model="options.name"
            class="ui-input"
            type="text"
            autocomplete="off"
          >
        </label>
        <label class="dev-field">
          Wersja
          <input
            v-model="options.version"
            class="ui-input"
            type="text"
            autocomplete="off"
          >
        </label>
        <label class="dev-field">
          Licencja
          <input
            v-model="options.license"
            class="ui-input"
            type="text"
            autocomplete="off"
          >
        </label>
        <label class="dev-field">
          type w package.json
          <select
            v-model="options.packageType"
            class="ui-select"
          >
            <option value="module">
              module
            </option>
            <option value="commonjs">
              commonjs
            </option>
          </select>
        </label>
        <label class="dev-field">
          Node.js
          <input
            v-model="options.nodeVersion"
            class="ui-input"
            type="text"
            autocomplete="off"
          >
        </label>
        <label class="dev-field">
          Python
          <input
            v-model="options.pythonVersion"
            class="ui-input"
            type="text"
            autocomplete="off"
          >
        </label>
      </div>
      <label class="dev-field">
        Skrypty (nazwa=polecenie)
        <textarea
          v-model="options.scriptsText"
          class="ui-textarea dev-area"
          rows="6"
          spellcheck="false"
        />
      </label>
      <div class="dev-options">
        <label class="ui-check"><input
          v-model="options.files.packageJson"
          type="checkbox"
        > package.json</label>
        <label class="ui-check"><input
          v-model="options.files.tsconfig"
          type="checkbox"
        > tsconfig.json</label>
        <label class="ui-check"><input
          v-model="options.files.eslint"
          type="checkbox"
        > eslint.config.mjs</label>
        <label class="ui-check"><input
          v-model="options.files.prettier"
          type="checkbox"
        > .prettierrc</label>
        <label class="ui-check"><input
          v-model="options.files.gitignore"
          type="checkbox"
        > .gitignore</label>
        <label class="ui-check"><input
          v-model="options.files.editorconfig"
          type="checkbox"
        > .editorconfig</label>
        <label class="ui-check"><input
          v-model="options.files.docker"
          type="checkbox"
        > Dockerfile</label>
        <label class="ui-check"><input
          v-model="options.files.ci"
          type="checkbox"
        > CI GitHub Actions</label>
        <label class="ui-check"><input
          v-model="options.files.pyproject"
          type="checkbox"
        > pyproject.toml</label>
      </div>
    </ToolPanel>
    <ToolPanel
      title="Wynik"
      icon="table-2"
    >
      <div class="dev-wizard">
        <ul
          class="dev-tree"
          aria-label="Drzewo plików"
        >
          <li
            v-for="file in files"
            :key="file.path"
          >
            <button
              type="button"
              :aria-current="current?.path === file.path"
              @click="selected = file.path"
            >
              {{ file.path }}
            </button>
          </li>
        </ul>
        <div>
          <pre class="dev-code">{{ current?.content ?? 'Zaznacz co najmniej jeden plik.' }}</pre>
          <ActionBar>
            <CopyButton :text="current?.content ?? ''" />
            <UiButton
              :disabled="!current"
              @click="downloadCurrent"
            >
              Pobierz plik
            </UiButton>
            <UiButton
              variant="primary"
              :disabled="files.length === 0"
              @click="downloadZip"
            >
              Pobierz paczkę ZIP
            </UiButton>
          </ActionBar>
        </div>
      </div>
    </ToolPanel>
  </ToolLayout>
</template>

<style
  scoped
  src="./tool.css"
></style>
