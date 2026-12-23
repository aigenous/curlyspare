<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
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
      <div
        class="qr-tabs"
        role="tablist"
        aria-label="Rodzaj danych QR"
      >
        <button
          v-for="item in QR_PAYLOAD_KINDS"
          :key="item.id"
          type="button"
          role="tab"
          :aria-pressed="kind === item.id"
          @click="kind = item.id"
        >
          {{ item.label }}
        </button>
      </div>

      <label v-if="kind === 'text'">
        Treść
        <textarea
          v-model="text"
          class="input"
          rows="4"
        />
      </label>
      <label v-else-if="kind === 'url'">
        Adres URL
        <input
          v-model="url"
          class="input"
          type="text"
        >
      </label>
      <div
        v-else-if="kind === 'wifi'"
        class="stack"
      >
        <label>
          SSID
          <input
            v-model="wifiSsid"
            class="input"
          >
        </label>
        <label>
          Hasło
          <input
            v-model="wifiPassword"
            class="input"
            type="text"
          >
        </label>
        <label>
          Szyfrowanie
          <select
            v-model="wifiEncryption"
            class="input"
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
        </label>
        <label>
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
        <label>Imię <input
          v-model="vcardFirst"
          class="input"
        ></label>
        <label>Nazwisko <input
          v-model="vcardLast"
          class="input"
        ></label>
        <label>Firma <input
          v-model="vcardOrg"
          class="input"
        ></label>
        <label>Telefon <input
          v-model="vcardPhone"
          class="input"
        ></label>
        <label>E-mail <input
          v-model="vcardEmail"
          class="input"
        ></label>
        <label>Strona <input
          v-model="vcardWebsite"
          class="input"
        ></label>
        <label>Adres <input
          v-model="vcardAddress"
          class="input"
        ></label>
      </div>
      <div
        v-else-if="kind === 'email'"
        class="stack"
      >
        <label>Odbiorca <input
          v-model="emailTo"
          class="input"
        ></label>
        <label>Temat <input
          v-model="emailSubject"
          class="input"
        ></label>
        <label>Treść <textarea
          v-model="emailBody"
          class="input"
          rows="3"
        /></label>
      </div>
      <div
        v-else-if="kind === 'sms'"
        class="stack"
      >
        <label>Numer <input
          v-model="smsPhone"
          class="input"
        ></label>
        <label>Treść <textarea
          v-model="smsBody"
          class="input"
          rows="3"
        /></label>
      </div>
      <label v-else-if="kind === 'phone'">
        Numer telefonu
        <input
          v-model="phone"
          class="input"
        >
      </label>
      <div
        v-else-if="kind === 'geo'"
        class="stack"
      >
        <label>Szerokość <input
          v-model="latitude"
          class="input"
        ></label>
        <label>Długość <input
          v-model="longitude"
          class="input"
        ></label>
      </div>
      <div
        v-else-if="kind === 'event'"
        class="stack"
      >
        <label>Tytuł <input
          v-model="eventTitle"
          class="input"
        ></label>
        <label>Start <input
          v-model="eventStart"
          class="input"
          type="datetime-local"
        ></label>
        <label>Koniec <input
          v-model="eventEnd"
          class="input"
          type="datetime-local"
        ></label>
        <label>Lokalizacja <input
          v-model="eventLocation"
          class="input"
        ></label>
        <label>Opis <textarea
          v-model="eventDescription"
          class="input"
          rows="3"
        /></label>
      </div>

      <h2>Jakość i wygląd</h2>
      <label>
        Korekcja błędów
        <select
          v-model="errorLevel"
          class="input"
          :title="errorTips[errorLevel]"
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
      </label>
      <p class="hint">
        {{ errorTips[errorLevel] }}
      </p>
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
      <p
        v-if="poorContrast"
        class="contrast-warn"
        role="status"
      >
        Słaby kontrast kolorów — skaner może nie odczytać kodu.
      </p>
      <label>
        Margines (strefa ciszy): {{ marginModules }}
        <input
          v-model.number="marginModules"
          type="range"
          min="0"
          max="8"
        >
      </label>
      <label>
        Rozdzielczość
        <select
          v-model.number="size"
          class="input"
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
      </label>
      <label>
        Styl modułów
        <select
          v-model="moduleStyle"
          class="input"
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
      </label>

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
        <label>
          <input
            v-model="logoCutout"
            type="checkbox"
          >
          Wytnij tło pod logo
        </label>
        <label>
          Kształt wycięcia
          <select
            v-model="logoShape"
            class="input"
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
        </label>
        <button
          class="button button-ghost"
          type="button"
          @click="clearLogo"
        >
          Usuń logo
        </button>
      </template>

      <button
        class="button"
        type="button"
        @click="generate"
      >
        Generuj kod QR
      </button>
    </section>

    <section class="linia-card stack">
      <h2>Podgląd na żywo</h2>
      <p
        v-if="error"
        class="message-error"
        role="alert"
      >
        {{ error }}
      </p>
      <div class="qr-preview-frame">
        <img
          v-if="image"
          class="qr"
          :src="image"
          alt="Wygenerowany kod QR"
        >
      </div>
      <div
        v-if="image"
        class="qr-actions"
      >
        <a
          :href="image"
          download="kod-qr.png"
        >
          Pobierz PNG
        </a>
        <button
          class="button button-ghost"
          type="button"
          @click="downloadSvg"
        >
          Pobierz SVG
        </button>
        <button
          class="button button-ghost"
          type="button"
          @click="downloadWebp"
        >
          Pobierz WebP
        </button>
        <button
          class="button button-ghost"
          type="button"
          @click="copyImage"
        >
          Kopiuj obraz
        </button>
        <span
          v-if="copied"
          class="copied-badge"
        >
          Skopiowano
        </span>
      </div>
      <p class="hint">
        Obraz powstaje w tej przeglądarce. Plik logo nie jest wysyłany na serwer.
      </p>
    </section>
  </div>
</template>
