<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { computed, reactive, ref } from 'vue'
import CopyButton from '../../components/CopyButton.vue'
import {
  defaultCspDirectives,
  exportSecurityHeaders,
  type FrameOption,
  type HeaderExportFormat,
  type ReferrerPolicy,
} from '../../lib/dev/csp'

const format = ref<HeaderExportFormat>('vercel')
const options = reactive({
  csp: { ...defaultCspDirectives },
  hsts: true,
  hstsMaxAge: 31536000,
  hstsIncludeSubDomains: true,
  hstsPreload: false,
  frameOptions: 'DENY' as FrameOption,
  referrerPolicy: 'strict-origin-when-cross-origin' as ReferrerPolicy,
  permissionsPolicy: 'camera=(), microphone=(), geolocation=()',
})

const output = computed(() => exportSecurityHeaders(options, format.value))
</script>

<template>
  <ToolLayout>
    <ToolPanel
      title="Dane wejściowe"
      icon="sliders-horizontal"
    >
      <p class="dev-note">
        Nagłówki składasz lokalnie. Wklejasz wynik do `vercel.json`, `next.config` albo Nginx.
      </p>
      <div class="dev-grid">
        <label class="dev-field">default-src <input
          v-model="options.csp.defaultSrc"
          class="ui-input"
          type="text"
        ></label>
        <label class="dev-field">script-src <input
          v-model="options.csp.scriptSrc"
          class="ui-input"
          type="text"
        ></label>
        <label class="dev-field">style-src <input
          v-model="options.csp.styleSrc"
          class="ui-input"
          type="text"
        ></label>
        <label class="dev-field">img-src <input
          v-model="options.csp.imgSrc"
          class="ui-input"
          type="text"
        ></label>
        <label class="dev-field">font-src <input
          v-model="options.csp.fontSrc"
          class="ui-input"
          type="text"
        ></label>
        <label class="dev-field">connect-src <input
          v-model="options.csp.connectSrc"
          class="ui-input"
          type="text"
        ></label>
        <label class="dev-field">frame-src <input
          v-model="options.csp.frameSrc"
          class="ui-input"
          type="text"
        ></label>
        <label class="dev-field">object-src <input
          v-model="options.csp.objectSrc"
          class="ui-input"
          type="text"
        ></label>
        <label class="dev-field">base-uri <input
          v-model="options.csp.baseUri"
          class="ui-input"
          type="text"
        ></label>
        <label class="dev-field">form-action <input
          v-model="options.csp.formAction"
          class="ui-input"
          type="text"
        ></label>
        <label class="dev-field">frame-ancestors <input
          v-model="options.csp.frameAncestors"
          class="ui-input"
          type="text"
        ></label>
      </div>
      <div class="dev-options">
        <label class="ui-check"><input
          v-model="options.hsts"
          type="checkbox"
        > HSTS</label>
        <label class="dev-field">
          max-age
          <input
            v-model.number="options.hstsMaxAge"
            class="ui-input dev-narrow"
            type="number"
            min="0"
          >
        </label>
        <label class="ui-check"><input
          v-model="options.hstsIncludeSubDomains"
          type="checkbox"
        > includeSubDomains</label>
        <label class="ui-check"><input
          v-model="options.hstsPreload"
          type="checkbox"
        > preload</label>
      </div>
      <div class="dev-grid">
        <label class="dev-field">
          X-Frame-Options
          <select
            v-model="options.frameOptions"
            class="ui-select"
          >
            <option value="DENY">DENY</option>
            <option value="SAMEORIGIN">SAMEORIGIN</option>
            <option value="off">wyłączony</option>
          </select>
        </label>
        <label class="dev-field">
          Referrer-Policy
          <select
            v-model="options.referrerPolicy"
            class="ui-select"
          >
            <option value="no-referrer">no-referrer</option>
            <option value="strict-origin-when-cross-origin">strict-origin-when-cross-origin</option>
            <option value="same-origin">same-origin</option>
            <option value="origin">origin</option>
          </select>
        </label>
      </div>
      <label class="dev-field">
        Permissions-Policy
        <input
          v-model="options.permissionsPolicy"
          class="ui-input"
          type="text"
        >
      </label>
      <label class="dev-field">
        Format eksportu
        <select
          v-model="format"
          class="ui-select dev-narrow"
        >
          <option value="vercel">
            vercel.json
          </option>
          <option value="next">
            next.config
          </option>
          <option value="nginx">
            Nginx
          </option>
        </select>
      </label>
    </ToolPanel>
    <ToolPanel
      title="Wynik"
      icon="table-2"
    >
      <pre class="dev-code">{{ output }}</pre>
      <CopyButton :text="output" />
    </ToolPanel>
  </ToolLayout>
</template>

<style
  scoped
  src="./tool.css"
></style>
