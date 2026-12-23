<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import LiniaIcon from '../../../components/LiniaIcon.vue'
import { PESEL_WEIGHTS, parsePesel, validatePesel } from '../../../lib/generators/pesel'
import { takePaste } from '../../../lib/paste-handoff'
import BulkValidatePanel from '../BulkValidatePanel.vue'

const probe = ref('44051401359')
const elapsed = ref('0,2')
const bulkMode = ref<'single' | 'bulk'>('single')

const digits = computed(() => probe.value.replace(/\D/g, '').slice(0, 11))
const parsed = computed(() => parsePesel(digits.value))
const validation = computed(() => validatePesel(digits.value))

const monthNames = [
  'stycznia',
  'lutego',
  'marca',
  'kwietnia',
  'maja',
  'czerwca',
  'lipca',
  'sierpnia',
  'września',
  'października',
  'listopada',
  'grudnia',
]

function ageYears(year: number, month: number, day: number): number {
  const now = new Date()
  let age = now.getFullYear() - year
  const beforeBirthday =
    now.getMonth() + 1 < month || (now.getMonth() + 1 === month && now.getDate() < day)
  if (beforeBirthday) age -= 1
  return age
}

const birthLabel = computed(() => {
  const result = validation.value
  if (!result.valid) return ''
  const { year, month, day } = result.birthDate
  return `${day} ${monthNames[month - 1]} ${year} (${ageYears(year, month, day)} lata)`
})

const sexLabel = computed(() => {
  const result = validation.value
  if (!result.valid) return ''
  const digit = Number(digits.value[9])
  const odd = digit % 2 === 1
  return result.sex === 'mezczyzna'
    ? `Mężczyzna — cyfra płci ${digit} (${odd ? 'nieparzysta' : 'parzysta'})`
    : `Kobieta — cyfra płci ${digit} (${odd ? 'nieparzysta' : 'parzysta'})`
})

const products = computed(() =>
  PESEL_WEIGHTS.map((weight, index) => {
    const digit = Number(digits.value[index] ?? 0)
    return { digit, weight, product: digit * weight }
  }),
)

function measure() {
  const start = performance.now()
  parsePesel(digits.value)
  const ms = Math.max(0.1, performance.now() - start)
  elapsed.value = ms.toFixed(1).replace('.', ',')
}

watch(digits, measure)
onMounted(() => {
  const pasted = takePaste()
  if (pasted) probe.value = pasted
  measure()
})
</script>

<template>
  <div>
    <BulkValidatePanel
      v-model:mode="bulkMode"
      kind="pesel"
      field-label="PESEL"
    >
      <section class="linia-card validator-input">
        <label class="field-label">Numer PESEL</label>
        <div class="validator-bar">
          <div class="validator-field">
            <input
              v-model="probe"
              aria-label="Numer PESEL"
              inputmode="numeric"
              autocomplete="off"
              spellcheck="false"
              maxlength="11"
            >
            <span class="validator-count">{{ digits.length }}/11</span>
          </div>
          <button
            class="btn-linia-primary"
            type="button"
            @click="measure"
          >
            Sprawdź
          </button>
        </div>
      </section>
    </BulkValidatePanel>

    <div
      v-if="bulkMode === 'single'"
      class="validator-split"
    >
      <section class="linia-card validator-result">
        <div
          v-if="validation.valid"
          class="result-ok"
        >
          <strong>
            <LiniaIcon name="ccheckActive" />
            PESEL poprawny
          </strong>
          <span>Sprawdzono lokalnie · {{ elapsed }} ms</span>
        </div>
        <div
          v-else-if="digits.length === 11"
          class="result-bad"
        >
          <strong>PESEL niepoprawny</strong>
          <span v-if="parsed.expected !== undefined && parsed.checksumOk === false">
            Niepoprawna cyfra kontrolna: wpisano {{ digits[10] }}, oczekiwano {{ parsed.expected }}.
          </span>
          <span v-else>Sprawdź format, datę urodzenia i cyfrę kontrolną.</span>
        </div>
        <p
          v-else
          class="hint"
        >
          Wpisano {{ digits.length }} z 11 cyfr.
        </p>

        <template v-if="validation.valid">
          <div class="detail-row">
            <span>Data urodzenia</span>
            <strong>{{ birthLabel }}</strong>
          </div>
          <div class="detail-row">
            <span>Płeć</span>
            <strong>{{ sexLabel }}</strong>
          </div>
          <div class="detail-row">
            <span>Cyfra kontrolna</span>
            <strong>{{ digits[10] }} — zgodna z wyliczoną</strong>
          </div>
          <div class="detail-row">
            <span>Numer serii</span>
            <strong>{{ digits.slice(6, 10) }}</strong>
          </div>
        </template>

        <h2
          class="h3"
          style="margin-top: 16px"
        >
          Wyliczenie cyfry kontrolnej
        </h2>
        <div class="table-scroll">
          <table class="calc-table">
            <tbody>
              <tr>
                <td
                  v-for="item in products"
                  :key="`d-${item.weight}-${item.digit}`"
                >
                  {{ item.digit }}
                </td>
                <td class="check-col">
                  {{ digits[10] ?? '' }}
                </td>
              </tr>
              <tr>
                <td
                  v-for="item in products"
                  :key="`w-${item.weight}`"
                >
                  ×{{ item.weight }}
                </td>
                <td class="check-col">
                  kontr.
                </td>
              </tr>
              <tr>
                <td
                  v-for="item in products"
                  :key="`p-${item.weight}-${item.product}`"
                >
                  {{ item.product }}
                </td>
                <td class="check-col">
                  = {{ parsed.expected ?? '' }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p
          v-if="parsed.sum !== undefined && parsed.expected !== undefined"
          class="hint"
        >
          Suma iloczynów = {{ parsed.sum }} → ostatnia cyfra {{ parsed.sum % 10 }} → cyfra kontrolna = (10 − {{ parsed.sum % 10 }}) mod 10 = {{ parsed.expected }}.
        </p>
      </section>

      <aside>
        <section class="linia-card example-card">
          <strong>
            <LiniaIcon name="close" />
            Przykład błędu
          </strong>
          <p
            class="mono"
            style="margin: 10px 0; color: var(--color-text); font-family: var(--font-mono)"
          >
            44051401358
          </p>
          <p>Niepoprawna cyfra kontrolna: wpisano 8, oczekiwano 9. Sprawdź, czy nie zamieniono cyfr miejscami.</p>
        </section>
        <section
          class="linia-card"
          style="margin-top: 16px"
        >
          <h2
            class="h3"
            style="padding: 14px 16px 0"
          >
            Powiązane narzędzia
          </h2>
          <div class="related-list">
            <RouterLink
              class="related-row"
              to="/generator-pesel"
            >
              <span>
                <strong>Generator PESEL</strong>
                <span>Dane testowe z cyfrą kontrolną</span>
              </span>
              <LiniaIcon name="chevR" />
            </RouterLink>
            <RouterLink
              class="related-row"
              to="/generator-nip"
            >
              <span>
                <strong>Walidator NIP</strong>
                <span>Suma kontrolna NIP</span>
              </span>
              <LiniaIcon name="chevR" />
            </RouterLink>
            <RouterLink
              class="related-row"
              to="/walidator-iban"
            >
              <span>
                <strong>Walidator IBAN</strong>
                <span>Rachunki PL i UE</span>
              </span>
              <LiniaIcon name="chevR" />
            </RouterLink>
          </div>
        </section>
      </aside>
    </div>
  </div>
</template>
