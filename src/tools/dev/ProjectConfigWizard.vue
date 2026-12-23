<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import CopyButton from '../../components/CopyButton.vue'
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
  <div class="dev">
    <p class="dev-note">
      Pliki powstają w przeglądarce. Nic nie jest wysyłane na serwer.
    </p>
    <div
      class="dev-presets"
      role="group"
      aria-label="Szablon projektu"
    >
      <button
        v-for="preset in presets"
        :key="preset"
        class="button-ghost"
        type="button"
        :aria-pressed="options.preset === preset"
        @click="options.preset = preset"
      >
        {{ presetLabels[preset] }}
      </button>
    </div>
    <div class="dev-grid">
      <label class="dev-field">
        Nazwa projektu
        <input
          v-model="options.name"
          class="input"
          type="text"
          autocomplete="off"
        >
      </label>
      <label class="dev-field">
        Wersja
        <input
          v-model="options.version"
          class="input"
          type="text"
          autocomplete="off"
        >
      </label>
      <label class="dev-field">
        Licencja
        <input
          v-model="options.license"
          class="input"
          type="text"
          autocomplete="off"
        >
      </label>
      <label class="dev-field">
        type w package.json
        <select
          v-model="options.packageType"
          class="input"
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
          class="input"
          type="text"
          autocomplete="off"
        >
      </label>
      <label class="dev-field">
        Python
        <input
          v-model="options.pythonVersion"
          class="input"
          type="text"
          autocomplete="off"
        >
      </label>
    </div>
    <label class="dev-field">
      Skrypty (nazwa=polecenie)
      <textarea
        v-model="options.scriptsText"
        class="input dev-area"
        rows="6"
        spellcheck="false"
      />
    </label>
    <div class="dev-options">
      <label class="dev-check"><input
        v-model="options.files.packageJson"
        type="checkbox"
      > package.json</label>
      <label class="dev-check"><input
        v-model="options.files.tsconfig"
        type="checkbox"
      > tsconfig.json</label>
      <label class="dev-check"><input
        v-model="options.files.eslint"
        type="checkbox"
      > eslint.config.mjs</label>
      <label class="dev-check"><input
        v-model="options.files.prettier"
        type="checkbox"
      > .prettierrc</label>
      <label class="dev-check"><input
        v-model="options.files.gitignore"
        type="checkbox"
      > .gitignore</label>
      <label class="dev-check"><input
        v-model="options.files.editorconfig"
        type="checkbox"
      > .editorconfig</label>
      <label class="dev-check"><input
        v-model="options.files.docker"
        type="checkbox"
      > Dockerfile</label>
      <label class="dev-check"><input
        v-model="options.files.ci"
        type="checkbox"
      > CI GitHub Actions</label>
      <label class="dev-check"><input
        v-model="options.files.pyproject"
        type="checkbox"
      > pyproject.toml</label>
    </div>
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
        <div class="dev-actions">
          <CopyButton :text="current?.content ?? ''" />
          <button
            class="button-ghost"
            type="button"
            :disabled="!current"
            @click="downloadCurrent"
          >
            Pobierz plik
          </button>
          <button
            class="button"
            type="button"
            :disabled="files.length === 0"
            @click="downloadZip"
          >
            Pobierz paczkę ZIP
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style
  scoped
  src="./tool.css"
></style>
