<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import V2Icon from '../../../components/V2Icon.vue'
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

function useExample(kind: 'ok' | 'bad') {
  probe.value = kind === 'ok' ? '44051401359' : '44051401358'
}

function resetProbe() {
  probe.value = '44051401359'
  bulkMode.value = 'single'
  measure()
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
    <div
      v-if="bulkMode === 'single'"
      class="tool-layout"
    >
      <div class="column">
        <section class="panel settings validator-input">
          <div class="panel-top">
            <h2>
              <V2Icon name="text-cursor-input" />
              Dane wejściowe
            </h2>
            <button
              class="reset"
              type="button"
              title="Przywróć ustawienia początkowe"
              @click="resetProbe"
            >
              <V2Icon name="rotate-ccw" />
              Resetuj
            </button>
          </div>
          <div class="panel-body stack">
            <label class="field">
              <span>Numer PESEL</span>
              <span class="control pesel-control">
                <input
                  v-model="probe"
                  aria-label="Numer PESEL"
                  inputmode="numeric"
                  autocomplete="off"
                  spellcheck="false"
                  maxlength="11"
                >
                <span class="unit">{{ digits.length }} / 11</span>
              </span>
            </label>
            <p class="hint">
              Wpisz 11 cyfr bez spacji i myślników.
            </p>
            <fieldset class="field">
              <legend>Przykładowy numer</legend>
              <div class="segmented">
                <label>
                  <input
                    class="sr-only"
                    type="radio"
                    name="example"
                    value="0"
                    :checked="probe === '44051401359'"
                    @change="useExample('ok')"
                  >
                  Poprawny
                </label>
                <label>
                  <input
                    class="sr-only"
                    type="radio"
                    name="example"
                    value="1"
                    :checked="probe === '44051401358'"
                    @change="useExample('bad')"
                  >
                  Błędny
                </label>
              </div>
            </fieldset>
            <button
              class="btn btn-primary full"
              type="button"
              @click="measure"
            >
              <V2Icon name="shield-check" />
              Sprawdź PESEL
            </button>
          </div>
        </section>
        <p class="note">
          <V2Icon name="info" />
          Walidacja sprawdza strukturę numeru. Nie potwierdza, czy nadano go konkretnej osobie.
        </p>
      </div>
      <section class="panel verification validator-result">
        <div class="panel-top">
          <h2>
            <V2Icon name="list-checks" />
            Wynik weryfikacji
          </h2>
        </div>
        <div class="panel-body">
          <div
            v-if="validation.valid"
            class="status valid"
            role="status"
          >
            <V2Icon name="circle-check" />
            <div>
              <h3>PESEL poprawny</h3>
              <p>Długość, data urodzenia i cyfra kontrolna są poprawne. Sprawdzono lokalnie · {{ elapsed }} ms</p>
            </div>
          </div>
          <div
            v-else-if="digits.length === 11"
            class="status invalid"
            role="alert"
          >
            <V2Icon name="circle-x" />
            <div>
              <h3>PESEL niepoprawny</h3>
              <p v-if="parsed.expected !== undefined && parsed.checksumOk === false">
                Niepoprawna cyfra kontrolna: wpisano {{ digits[10] }}, oczekiwano {{ parsed.expected }}.
              </p>
              <p v-else>
                Sprawdź format, datę urodzenia i cyfrę kontrolną.
              </p>
            </div>
          </div>
          <p
            v-else
            class="hint"
          >
            Wpisano {{ digits.length }} z 11 cyfr.
          </p>

          <template v-if="digits.length === 11">
            <h3 class="subheading">
              Struktura numeru
            </h3>
            <dl class="breakdown">
              <div class="digit-group group-0">
                <dt>Rok</dt>
                <dd>{{ digits.slice(0, 2) }}</dd>
              </div>
              <div class="digit-group group-1">
                <dt>Miesiąc</dt>
                <dd>{{ digits.slice(2, 4) }}</dd>
              </div>
              <div class="digit-group group-2">
                <dt>Dzień</dt>
                <dd>{{ digits.slice(4, 6) }}</dd>
              </div>
              <div class="digit-group group-3">
                <dt>Seria</dt>
                <dd>{{ digits.slice(6, 9) }}</dd>
              </div>
              <div class="digit-group group-4">
                <dt>Płeć</dt>
                <dd>{{ digits[9] }}</dd>
              </div>
              <div class="digit-group group-5">
                <dt>Kontrola</dt>
                <dd>{{ digits[10] }}</dd>
              </div>
            </dl>
          </template>

          <template v-if="validation.valid">
            <dl class="checks">
              <div>
                <dt>Data urodzenia</dt>
                <dd>{{ birthLabel }}</dd>
              </div>
              <div>
                <dt>Płeć</dt>
                <dd>{{ sexLabel }}</dd>
              </div>
              <div>
                <dt>Numer serii (cyfry 7–10)</dt>
                <dd>{{ digits.slice(6, 10) }}</dd>
              </div>
              <div>
                <dt>Cyfra kontrolna</dt>
                <dd class="valid">
                  <V2Icon name="check" />
                  {{ digits[10] }} · zgodna
                </dd>
              </div>
            </dl>
          </template>

          <details class="math">
            <summary>
              Jak obliczono cyfrę kontrolną?
              <V2Icon name="chevron-down" />
            </summary>
            <p>Pierwsze 10 cyfr mnożymy kolejno przez wagi 1, 3, 7, 9, 1, 3, 7, 9, 1, 3 i sumujemy wyniki.</p>
            <code>{{ products.map((item) => item.product).join(' + ') }} = {{ parsed.sum ?? '—' }}</code>
            <p>Od 10 odejmujemy ostatnią cyfrę sumy. Ostatnia cyfra różnicy jest cyfrą kontrolną.</p>
            <code v-if="parsed.sum !== undefined && parsed.expected !== undefined">
              (10 − ({{ parsed.sum }} mod 10)) mod 10 = {{ parsed.expected }}
            </code>
          </details>

          <section class="example-card">
            <strong>Przykład błędu</strong>
            <p class="mono example-pesel">
              44051401358
            </p>
            <p>Niepoprawna cyfra kontrolna: wpisano 8, oczekiwano 9. Sprawdź, czy nie zamieniono cyfr miejscami.</p>
          </section>
        </div>
      </section>
    </div>
    <BulkValidatePanel
      v-model:mode="bulkMode"
      kind="pesel"
      field-label="PESEL"
    />
  </div>
</template>
