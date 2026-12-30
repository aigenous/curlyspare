<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import ResultStatus from '../../../components/tool/ResultStatus.vue'
import ValidatorWorkspace from '../../../components/tool/ValidatorWorkspace.vue'
import V2Icon from '../../../components/V2Icon.vue'
import { PESEL_WEIGHTS, parsePesel, validatePesel } from '../../../lib/generators/pesel'
import { takePaste } from '../../../lib/paste-handoff'

const probe = ref('')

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

function resetProbe() {
  probe.value = ''
}

watch(probe, () => {
  probe.value = probe.value.replace(/[^\d]/g, '').slice(0, 11)
})

onMounted(() => {
  const pasted = takePaste()
  if (pasted) probe.value = pasted
})
</script>

<template>
  <ValidatorWorkspace
    kind="pesel"
    field-label="PESEL"
    bulk
    @reset="resetProbe"
  >
    <template #input>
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
    </template>
    <template #note>
      <p class="note">
        <V2Icon name="info" />
        Walidacja sprawdza strukturę numeru. Nie potwierdza, czy nadano go konkretnej osobie.
      </p>
    </template>
    <template #result>
      <ResultStatus
        v-if="digits.length === 0"
        tone="empty"
        title="Wpisz numer PESEL, żeby zobaczyć wynik."
      />
      <ResultStatus
        v-else-if="validation.valid"
        tone="valid"
        title="PESEL poprawny"
        detail="Długość, data urodzenia i cyfra kontrolna są poprawne."
      />
      <ResultStatus
        v-else-if="digits.length === 11"
        tone="invalid"
        title="PESEL niepoprawny"
        :detail="parsed.expected !== undefined && parsed.checksumOk === false
          ? `Niepoprawna cyfra kontrolna: wpisano ${digits[10]}, oczekiwano ${parsed.expected}.`
          : 'Sprawdź format, datę urodzenia i cyfrę kontrolną.'"
      />
      <ResultStatus
        v-else
        tone="empty"
        :title="`Wpisano ${digits.length} z 11 cyfr.`"
      />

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
          <div
            class="digit-group group-5"
            :class="validation.valid ? 'is-valid' : 'is-invalid'"
          >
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

      <details
        v-if="digits.length === 11"
        class="math"
      >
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
    </template>
  </ValidatorWorkspace>
</template>
