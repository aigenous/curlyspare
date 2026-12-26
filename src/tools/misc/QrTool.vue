<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import ActionBar from '../../components/ui/ActionBar.vue'
import ToolBanner from '../../components/ui/ToolBanner.vue'
import UiButton from '../../components/ui/UiButton.vue'
import UiField from '../../components/ui/UiField.vue'
import UiSegmented from '../../components/ui/UiSegmented.vue'
import { useToast } from '../../composables/useToast'
import { hasPoorQrContrast } from '../../lib/misc/qr-contrast'
import {
  buildQrPayload,
  QR_PAYLOAD_KINDS,
  type QrPayloadFields,
  type QrPayloadKind,
  type WifiEncryption,
} from '../../lib/misc/qr-payload'
import {
  canvasToBlob,
  renderQrCanvas,
  renderQrSvg,
  svgToDataUrl,
  type QrCutoutShape,
  type QrModuleStyle,
} from '../../lib/misc/qr-render'

const kind = ref<QrPayloadKind>('text')
const text = ref('Przykładowy tekst do kodu QR')
const url = ref('https://example.test')
const wifiSsid = ref('Testowa-Siec')
const wifiPassword = ref('haslo-testowe')
const wifiEncryption = ref<WifiEncryption>('WPA')
const wifiHidden = ref(false)
const vcardFirst = ref('Anna')
const vcardLast = ref('Testowa')
const vcardOrg = ref('Firma Testowa')
const vcardPhone = ref('+48500100200')
const vcardEmail = ref('anna.testowa@example.test')
const vcardWebsite = ref('https://example.test')
const vcardAddress = ref('ul. Testowa 1, Testowo')
const emailTo = ref('odbiorca@example.test')
const emailSubject = ref('Temat testowy')
const emailBody = ref('Treść wiadomości testowej')
const smsPhone = ref('+48500100200')
const smsBody = ref('Wiadomość testowa')
const phone = ref('+48500100200')
const latitude = ref('52.2297')
const longitude = ref('21.0122')
const eventTitle = ref('Spotkanie testowe')
const eventStart = ref('2026-12-23T10:00')
const eventEnd = ref('2026-12-23T11:00')
const eventLocation = ref('Sala A')
const eventDescription = ref('Opis wydarzenia testowego')

const errorLevel = ref<'L' | 'M' | 'Q' | 'H'>('M')
const foreground = ref('#0F172A')
const background = ref('#FFFFFF')
const marginModules = ref(2)
const size = ref(512)
const moduleStyle = ref<QrModuleStyle>('square')
const logoDataUrl = ref('')
const logoFileName = ref('')
const logoSize = ref(18)
const logoPadding = ref(2)
const logoCutout = ref(true)
const logoShape = ref<QrCutoutShape>('rounded')

const image = ref('')
const svgMarkup = ref('')
const error = ref('')
const copied = ref(false)
const toast = useToast()

const payloadKindOptions = QR_PAYLOAD_KINDS.map((item) => ({
  value: item.id,
  label: item.label,
}))

const payloadFields = computed<QrPayloadFields>(() => {
  switch (kind.value) {
    case 'url':
      return { kind: 'url', fields: { url: url.value } }
    case 'text':
      return { kind: 'text', fields: { text: text.value } }
    case 'wifi':
      return {
        kind: 'wifi',
        fields: {
          ssid: wifiSsid.value,
          password: wifiPassword.value,
          encryption: wifiEncryption.value,
          hidden: wifiHidden.value,
        },
      }
    case 'vcard':
      return {
        kind: 'vcard',
        fields: {
          firstName: vcardFirst.value,
          lastName: vcardLast.value,
          organization: vcardOrg.value,
          phone: vcardPhone.value,
          email: vcardEmail.value,
          website: vcardWebsite.value,
          address: vcardAddress.value,
        },
      }
    case 'email':
      return {
        kind: 'email',
        fields: { to: emailTo.value, subject: emailSubject.value, body: emailBody.value },
      }
    case 'sms':
      return { kind: 'sms', fields: { phone: smsPhone.value, body: smsBody.value } }
    case 'phone':
      return { kind: 'phone', fields: { phone: phone.value } }
    case 'geo':
      return { kind: 'geo', fields: { latitude: latitude.value, longitude: longitude.value } }
    case 'event':
      return {
        kind: 'event',
        fields: {
          title: eventTitle.value,
          start: eventStart.value,
          end: eventEnd.value,
          location: eventLocation.value,
          description: eventDescription.value,
        },
      }
    default: {
      const unexpected: never = kind.value
      return { kind: 'text', fields: { text: String(unexpected) } }
    }
  }
})

const poorContrast = computed(() => hasPoorQrContrast(foreground.value, background.value))

const errorTips: Record<'L' | 'M' | 'Q' | 'H', string> = {
  L: 'L (7%) — najmniejsza korekcja, najwięcej miejsca na dane.',
  M: 'M (15%) — domyślny poziom, dobry kompromis.',
  Q: 'Q (25%) — wyższa odporność na uszkodzenia i zabrudzenia.',
  H: 'H (30%) — najwyższa korekcja, zalecana gdy wstawiasz logo.',
}

function isQrPayloadKind(value: string): value is QrPayloadKind {
  return QR_PAYLOAD_KINDS.some((item) => item.id === value)
}

function onKind(value: string) {
  if (isQrPayloadKind(value)) kind.value = value
}

async function generate() {
  error.value = ''
  const built = buildQrPayload(payloadFields.value)
  if (!built.ok) {
    image.value = ''
    svgMarkup.value = ''
    error.value = built.error
    return
  }
  try {
    const options = {
      payload: built.payload,
      errorCorrectionLevel: errorLevel.value,
      foreground: foreground.value,
      background: background.value,
      marginModules: marginModules.value,
      size: size.value,
      moduleStyle: moduleStyle.value,
      logo: logoDataUrl.value
        ? {
            dataUrl: logoDataUrl.value,
            sizePercent: logoSize.value,
            paddingPercent: logoPadding.value,
            cutout: logoCutout.value,
            cutoutShape: logoShape.value,
          }
        : null,
    }
    svgMarkup.value = renderQrSvg(options)
    try {
      const canvas = await renderQrCanvas(options)
      image.value = canvas.toDataURL('image/png')
    } catch {
      image.value = svgToDataUrl(svgMarkup.value)
    }
  } catch {
    image.value = ''
    svgMarkup.value = ''
    error.value = 'Nie udało się wygenerować kodu QR.'
  }
}

function onLogo(event: Event) {
  const input = event.target
  if (!(input instanceof HTMLInputElement) || !input.files?.[0]) return
  const file = input.files[0]
  if (!/^image\/(png|jpeg|webp|svg\+xml)$/.test(file.type) && !file.name.toLowerCase().endsWith('.svg')) {
    error.value = 'Wybierz plik PNG, JPG, WebP albo SVG.'
    return
  }
  const reader = new FileReader()
  reader.onload = () => {
    logoDataUrl.value = typeof reader.result === 'string' ? reader.result : ''
    logoFileName.value = file.name
    errorLevel.value = 'H'
    void generate()
  }
  reader.readAsDataURL(file)
}

function clearLogo() {
  logoDataUrl.value = ''
  logoFileName.value = ''
  void generate()
}

async function downloadWebp() {
  await downloadRaster('image/webp', 'kod-qr.webp')
}

function downloadSvg() {
  if (!svgMarkup.value) return
  const blob = new Blob([svgMarkup.value], { type: 'image/svg+xml;charset=utf-8' })
  triggerDownload(blob, 'kod-qr.svg')
}

async function downloadRaster(type: string, filename: string) {
  if (!image.value) return
  try {
    const canvas = await renderQrCanvas(currentOptions())
    const blob = await canvasToBlob(canvas, type, 0.92)
    triggerDownload(blob, filename)
  } catch {
    error.value = 'Nie udało się pobrać obrazu.'
  }
}

async function copyImage() {
  copied.value = false
  try {
    const canvas = await renderQrCanvas(currentOptions())
    const blob = await canvasToBlob(canvas, 'image/png')
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
    copied.value = true
    toast.show('Skopiowano obraz QR')
  } catch {
    toast.show('Nie udało się skopiować obrazu.')
  }
}

function currentOptions() {
  const built = buildQrPayload(payloadFields.value)
  if (!built.ok) throw new Error(built.error)
  return {
    payload: built.payload,
    errorCorrectionLevel: errorLevel.value,
    foreground: foreground.value,
    background: background.value,
    marginModules: marginModules.value,
    size: size.value,
    moduleStyle: moduleStyle.value,
    logo: logoDataUrl.value
      ? {
          dataUrl: logoDataUrl.value,
          sizePercent: logoSize.value,
          paddingPercent: logoPadding.value,
          cutout: logoCutout.value,
          cutoutShape: logoShape.value,
        }
      : null,
  }
}

function triggerDownload(blob: Blob, filename: string) {
  const href = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = href
  link.download = filename
  link.click()
  URL.revokeObjectURL(href)
}

watch(
  [
    payloadFields,
    errorLevel,
    foreground,
    background,
    marginModules,
    size,
    moduleStyle,
    logoDataUrl,
    logoSize,
    logoPadding,
    logoCutout,
    logoShape,
  ],
  () => {
    void generate()
  },
)

onMounted(() => {
  void generate()
})
</script>

<template>
  <div class="qr-layout">
    <section class="linia-card stack">
      <h2>Treść kodu</h2>
      <UiSegmented
        :model-value="kind"
        :options="payloadKindOptions"
        label="Rodzaj danych QR"
        @update:model-value="onKind"
      />

      <UiField
        v-if="kind === 'text'"
        v-slot="{ id }"
        label="Treść"
      >
        <textarea
          :id="id"
          v-model="text"
          class="ui-textarea"
          rows="4"
        />
      </UiField>
      <UiField
        v-else-if="kind === 'url'"
        v-slot="{ id }"
        label="Adres URL"
      >
        <input
          :id="id"
          v-model="url"
          class="ui-input"
          type="text"
        >
      </UiField>
      <div
        v-else-if="kind === 'wifi'"
        class="stack"
      >
        <UiField
          v-slot="{ id }"
          label="SSID"
        >
          <input
            :id="id"
            v-model="wifiSsid"
            class="ui-input"
          >
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Hasło"
        >
          <input
            :id="id"
            v-model="wifiPassword"
            class="ui-input"
            type="text"
          >
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Szyfrowanie"
        >
          <select
            :id="id"
            v-model="wifiEncryption"
            class="ui-select"
          >
            <option value="WPA">
              WPA/WPA2
            </option>
            <option value="WEP">
              WEP
            </option>
            <option value="nopass">
              Brak
            </option>
          </select>
        </UiField>
        <label class="ui-check">
          <input
            v-model="wifiHidden"
            type="checkbox"
          >
          Sieć ukryta
        </label>
      </div>
      <div
        v-else-if="kind === 'vcard'"
        class="stack"
      >
        <UiField
          v-slot="{ id }"
          label="Imię"
        >
          <input
            :id="id"
            v-model="vcardFirst"
            class="ui-input"
          >
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Nazwisko"
        >
          <input
            :id="id"
            v-model="vcardLast"
            class="ui-input"
          >
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Firma"
        >
          <input
            :id="id"
            v-model="vcardOrg"
            class="ui-input"
          >
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Telefon"
        >
          <input
            :id="id"
            v-model="vcardPhone"
            class="ui-input"
          >
        </UiField>
        <UiField
          v-slot="{ id }"
          label="E-mail"
        >
          <input
            :id="id"
            v-model="vcardEmail"
            class="ui-input"
          >
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Strona"
        >
          <input
            :id="id"
            v-model="vcardWebsite"
            class="ui-input"
          >
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Adres"
        >
          <input
            :id="id"
            v-model="vcardAddress"
            class="ui-input"
          >
        </UiField>
      </div>
      <div
        v-else-if="kind === 'email'"
        class="stack"
      >
        <UiField
          v-slot="{ id }"
          label="Odbiorca"
        >
          <input
            :id="id"
            v-model="emailTo"
            class="ui-input"
          >
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Temat"
        >
          <input
            :id="id"
            v-model="emailSubject"
            class="ui-input"
          >
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Treść"
        >
          <textarea
            :id="id"
            v-model="emailBody"
            class="ui-textarea"
            rows="3"
          />
        </UiField>
      </div>
      <div
        v-else-if="kind === 'sms'"
        class="stack"
      >
        <UiField
          v-slot="{ id }"
          label="Numer"
        >
          <input
            :id="id"
            v-model="smsPhone"
            class="ui-input"
          >
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Treść"
        >
          <textarea
            :id="id"
            v-model="smsBody"
            class="ui-textarea"
            rows="3"
          />
        </UiField>
      </div>
      <UiField
        v-else-if="kind === 'phone'"
        v-slot="{ id }"
        label="Numer telefonu"
      >
        <input
          :id="id"
          v-model="phone"
          class="ui-input"
        >
      </UiField>
      <div
        v-else-if="kind === 'geo'"
        class="stack"
      >
        <UiField
          v-slot="{ id }"
          label="Szerokość"
        >
          <input
            :id="id"
            v-model="latitude"
            class="ui-input"
          >
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Długość"
        >
          <input
            :id="id"
            v-model="longitude"
            class="ui-input"
          >
        </UiField>
      </div>
      <div
        v-else-if="kind === 'event'"
        class="stack"
      >
        <UiField
          v-slot="{ id }"
          label="Tytuł"
        >
          <input
            :id="id"
            v-model="eventTitle"
            class="ui-input"
          >
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Start"
        >
          <input
            :id="id"
            v-model="eventStart"
            class="ui-input"
            type="datetime-local"
          >
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Koniec"
        >
          <input
            :id="id"
            v-model="eventEnd"
            class="ui-input"
            type="datetime-local"
          >
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Lokalizacja"
        >
          <input
            :id="id"
            v-model="eventLocation"
            class="ui-input"
          >
        </UiField>
        <UiField
          v-slot="{ id }"
          label="Opis"
        >
          <textarea
            :id="id"
            v-model="eventDescription"
            class="ui-textarea"
            rows="3"
          />
        </UiField>
      </div>

      <h2>Jakość i wygląd</h2>
      <UiField
        v-slot="{ id, describedBy }"
        label="Korekcja błędów"
        :hint="errorTips[errorLevel]"
      >
        <select
          :id="id"
          v-model="errorLevel"
          class="ui-select"
          :title="errorTips[errorLevel]"
          :aria-describedby="describedBy"
        >
          <option
            value="L"
            :title="errorTips.L"
          >
            L (7%)
          </option>
          <option
            value="M"
            :title="errorTips.M"
          >
            M (15%)
          </option>
          <option
            value="Q"
            :title="errorTips.Q"
          >
            Q (25%)
          </option>
          <option
            value="H"
            :title="errorTips.H"
          >
            H (30%)
          </option>
        </select>
      </UiField>
      <div class="color-row">
        <label>
          Kolor kodu
          <input
            v-model="foreground"
            type="color"
          >
        </label>
        <label>
          Kolor tła
          <input
            v-model="background"
            type="color"
          >
        </label>
      </div>
      <ToolBanner
        v-if="poorContrast"
        tone="warn"
      >
        Słaby kontrast kolorów — skaner może nie odczytać kodu.
      </ToolBanner>
      <label>
        Margines (strefa ciszy): {{ marginModules }}
        <input
          v-model.number="marginModules"
          type="range"
          min="0"
          max="8"
        >
      </label>
      <UiField
        v-slot="{ id }"
        label="Rozdzielczość"
      >
        <select
          :id="id"
          v-model.number="size"
          class="ui-select"
        >
          <option :value="256">
            256 px
          </option>
          <option :value="512">
            512 px
          </option>
          <option :value="1024">
            1024 px
          </option>
          <option :value="2048">
            2048 px
          </option>
        </select>
      </UiField>
      <UiField
        v-slot="{ id }"
        label="Styl modułów"
      >
        <select
          :id="id"
          v-model="moduleStyle"
          class="ui-select"
        >
          <option value="square">
            Kwadraty
          </option>
          <option value="rounded">
            Zaokrąglone
          </option>
          <option value="dots">
            Kropki
          </option>
        </select>
      </UiField>

      <h2>Logo</h2>
      <p class="hint">
        Obraz lokalny (PNG, JPG, WebP, SVG)
      </p>
      <label class="file-picker">
        Wybierz obraz
        <input
          class="file-picker-input"
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          aria-label="Obraz lokalny (PNG, JPG, WebP, SVG)"
          @change="onLogo"
        >
      </label>
      <p class="hint">
        {{ logoFileName || 'Nie wybrano pliku' }}
      </p>
      <template v-if="logoDataUrl">
        <label>
          Rozmiar logo: {{ logoSize }}%
          <input
            v-model.number="logoSize"
            type="range"
            min="8"
            max="32"
          >
        </label>
        <label>
          Odstęp wokół logo: {{ logoPadding }}%
          <input
            v-model.number="logoPadding"
            type="range"
            min="0"
            max="8"
          >
        </label>
        <label class="ui-check">
          <input
            v-model="logoCutout"
            type="checkbox"
          >
          Wytnij tło pod logo
        </label>
        <UiField
          v-slot="{ id }"
          label="Kształt wycięcia"
        >
          <select
            :id="id"
            v-model="logoShape"
            class="ui-select"
          >
            <option value="square">
              Kwadrat
            </option>
            <option value="rounded">
              Zaokrąglony
            </option>
            <option value="circle">
              Koło
            </option>
          </select>
        </UiField>
        <ActionBar>
          <UiButton
            variant="ghost"
            @click="clearLogo"
          >
            Usuń logo
          </UiButton>
        </ActionBar>
      </template>

      <ActionBar>
        <UiButton
          variant="primary"
          @click="generate"
        >
          Generuj kod QR
        </UiButton>
      </ActionBar>
    </section>

    <section class="linia-card stack">
      <h2>Podgląd na żywo</h2>
      <ToolBanner
        v-if="error"
        tone="error"
      >
        {{ error }}
      </ToolBanner>
      <div class="qr-preview-frame">
        <img
          v-if="image"
          class="qr"
          :src="image"
          alt="Wygenerowany kod QR"
        >
      </div>
      <ActionBar v-if="image">
        <UiButton
          as="a"
          variant="primary"
          :href="image"
          download="kod-qr.png"
        >
          Pobierz PNG
        </UiButton>
        <UiButton @click="downloadSvg">
          Pobierz SVG
        </UiButton>
        <UiButton @click="downloadWebp">
          Pobierz WebP
        </UiButton>
        <UiButton @click="copyImage">
          Kopiuj obraz
        </UiButton>
        <span
          v-if="copied"
          class="copied-badge"
        >
          Skopiowano
        </span>
      </ActionBar>
      <p class="hint">
        Obraz powstaje w tej przeglądarce. Plik logo nie jest wysyłany na serwer.
      </p>
    </section>
  </div>
</template>
