<script setup lang="ts">
import ToolLayout from '../../components/tool/ToolLayout.vue'
import ToolPanel from '../../components/tool/ToolPanel.vue'
import { computed, ref } from 'vue'
import ClientOnly from '../../components/ClientOnly.vue'
import ToolBanner from '../../components/ui/ToolBanner.vue'
import { SELECTOR_CHEATSHEET, queryCss, queryXPath } from '../../lib/qa/selectors'

const html = ref(`<main>
  <h1>Logowanie</h1>
  <form id="login">
    <label for="email">E-mail</label>
    <input id="email" name="email" type="email">
    <button type="submit" class="btn primary">Zaloguj</button>
  </form>
</main>`)
const css = ref('form button.primary')
const xpath = ref('//button[@type="submit"]')

const cssResult = computed(() => queryCss(html.value, css.value))
const xpathResult = computed(() => queryXPath(html.value, xpath.value))
</script>

<template>
  <ToolLayout>
    <ToolPanel
      title="Dane wejściowe"
      icon="sliders-horizontal"
    >
      <p class="muted">
        HTML jest parsowany przez DOMParser. Skrypty nie są uruchamiane, a wklejony kod nie trafia do żywego DOM strony.
      </p>
      <label>
        HTML
        <textarea
          v-model="html"
          class="ui-textarea mono"
          rows="10"
          spellcheck="false"
        />
      </label>
      <div class="grid-2">
        <label>
          Selektor CSS
          <input
            v-model="css"
            class="ui-input mono"
            type="text"
            spellcheck="false"
          >
        </label>
        <label>
          Wyrażenie XPath
          <input
            v-model="xpath"
            class="ui-input mono"
            type="text"
            spellcheck="false"
          >
        </label>
      </div>
    </ToolPanel>
    <ToolPanel
      title="Wynik"
      icon="table-2"
    >
      <ClientOnly>
        <section>
          <h2 class="h3">
            Wynik CSS
          </h2>
          <ToolBanner
            v-if="!cssResult.ok"
            tone="error"
          >
            {{ cssResult.error }}
          </ToolBanner>
          <template v-else>
            <p>Trafienia: {{ cssResult.count }}</p>
            <article
              v-for="(match, index) in cssResult.matches"
              :key="`css-${index}`"
              class="qa-param"
            >
              <strong class="mono">{{ match.tag }}</strong>
              <p class="muted">
                {{ match.text || '—' }}
              </p>
              <p class="mono small">
                {{ JSON.stringify(match.attributes) }}
              </p>
              <pre class="mono small">{{ match.html }}</pre>
            </article>
          </template>
        </section>
        <section>
          <h2 class="h3">
            Wynik XPath
          </h2>
          <ToolBanner
            v-if="!xpathResult.ok"
            tone="error"
          >
            {{ xpathResult.error }}
          </ToolBanner>
          <template v-else>
            <p>Trafienia: {{ xpathResult.count }}</p>
            <article
              v-for="(match, index) in xpathResult.matches"
              :key="`xpath-${index}`"
              class="qa-param"
            >
              <strong class="mono">{{ match.tag }}</strong>
              <p class="muted">
                {{ match.text || '—' }}
              </p>
              <p class="mono small">
                {{ JSON.stringify(match.attributes) }}
              </p>
              <pre class="mono small">{{ match.html }}</pre>
            </article>
          </template>
        </section>
        <template #fallback>
          <p class="muted">
            Wyniki selektorów pojawią się po wczytaniu narzędzia w przeglądarce.
          </p>
        </template>
      </ClientOnly>
      <section>
        <h2 class="h3">
          Ściąga selektorów
        </h2>
        <div class="qa-cheatsheet">
          <p
            v-for="item in SELECTOR_CHEATSHEET"
            :key="item.expression"
          >
            <span class="qa-badge">{{ item.kind }}</span>
            <code>{{ item.expression }}</code>
            — {{ item.meaning }}
          </p>
        </div>
      </section>
    </ToolPanel>
  </ToolLayout>
</template>

<style scoped src="./qa.css"></style>
