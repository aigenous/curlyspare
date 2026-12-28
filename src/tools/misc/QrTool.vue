<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import V2Icon from '../../components/V2Icon.vue'
import ToolBanner from '../../components/ui/ToolBanner.vue'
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

const errorLevel = ref<'L' | 'M' | 'Q' | 'H'>('Q')
const foreground = ref('#171714')
const background = ref('#FFFFFF')
const marginModules = ref(4)
const size = ref(1024)
const exportFormat = ref<'0' | '1' | '2'>('0')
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

function isQrPayloadKind(value: string): value is QrPayloadKind {
  return QR_PAYLOAD_KINDS.some((item) => item.id === value)
}

function onKind(value: string) {
  if (isQrPayloadKind(value)) kind.value = value
}

function resetQr() {
  kind.value = 'text'
  text.value = 'Przykładowy tekst do kodu QR'
  url.value = 'https://example.test'
  errorLevel.value = 'Q'
  foreground.value = '#171714'
  background.value = '#FFFFFF'
  marginModules.value = 4
  size.value = 1024
  moduleStyle.value = 'square'
  exportFormat.value = '0'
  clearLogo()
  void generate()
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
  <div class="qr-form">
    <div class="qr-left">
      <section class="panel qr-content">
        <div class="panel-top">
          <h2>
            <V2Icon name="qr-code" />
            Treść kodu
          </h2>
          <button
            class="reset"
            type="button"
            title="Przywróć ustawienia początkowe"
            @click="resetQr"
          >
            <V2Icon name="rotate-ccw" />
            Resetuj
          </button>
        </div>
        <div class="panel-body stack">
          <fieldset
            class="segmented kind"
            aria-label="Rodzaj danych QR"
          >
            <legend class="sr-only">
              Typ treści
            </legend>
            <label>
              <input
                class="sr-only"
                type="radio"
                name="kind"
                value="0"
                :checked="kind === 'url'"
                @change="onKind('url')"
              >
              <V2Icon name="link" />
              URL
            </label>
            <label>
              <input
                class="sr-only"
                type="radio"
                name="kind"
                value="1"
                :checked="kind === 'text'"
                @change="onKind('text')"
              >
              <V2Icon name="type" />
              Tekst
            </label>
            <label>
              <input
                class="sr-only"
                type="radio"
                name="kind"
                value="2"
                :checked="kind === 'wifi'"
                @change="onKind('wifi')"
              >
              <V2Icon name="wifi" />
              Wi-Fi
            </label>
            <label>
              <input
                class="sr-only"
                type="radio"
                name="kind"
                value="3"
                :checked="kind === 'email'"
                @change="onKind('email')"
              >
              <V2Icon name="mail" />
              E-mail
            </label>
          </fieldset>
          <label class="field">
            <span>Inny rodzaj danych</span>
            <span class="select-wrap">
              <select
                aria-label="Inny rodzaj danych"
                :value="kind"
                @change="onKind(($event.target as HTMLSelectElement).value)"
              >
                <option
                  v-for="item in QR_PAYLOAD_KINDS"
                  :key="item.id"
                  :value="item.id"
                >
                  {{ item.label }}
                </option>
              </select>
              <V2Icon name="chevron-down" />
            </span>
          </label>

          <label
            v-if="kind === 'text'"
            class="field text-data"
          >
            <span>Treść</span>
            <textarea
              v-model="text"
              class="control"
              rows="4"
              aria-label="Treść"
            />
          </label>
          <label
            v-else-if="kind === 'url'"
            class="field url-data"
          >
            <span>Adres URL</span>
            <span class="control">
              <V2Icon name="globe" />
              <input
                v-model="url"
                type="text"
                aria-label="Adres URL"
              >
            </span>
          </label>
          <div
            v-else-if="kind === 'wifi'"
            class="stack wifi-data"
          >
            <label class="field">
              <span>Nazwa sieci (SSID)</span>
              <span class="control">
                <input
                  v-model="wifiSsid"
                  aria-label="SSID"
                >
              </span>
            </label>
            <div class="field-pair">
              <label class="field">
                <span>Zabezpieczenia</span>
                <span class="select-wrap">
                  <select
                    v-model="wifiEncryption"
                    aria-label="Szyfrowanie"
                  >
                    <option value="WPA">WPA/WPA2</option>
                    <option value="WEP">WEP</option>
                    <option value="nopass">Brak</option>
                  </select>
                  <V2Icon name="chevron-down" />
                </span>
              </label>
              <label class="field">
                <span>Hasło</span>
                <span class="control">
                  <input
                    v-model="wifiPassword"
                    aria-label="Hasło"
                  >
                </span>
              </label>
            </div>
            <label class="toggle">
              <span>Sieć ukryta</span>
              <input
                v-model="wifiHidden"
                type="checkbox"
                role="switch"
              >
            </label>
          </div>
          <div
            v-else-if="kind === 'vcard'"
            class="stack"
          >
            <label class="field"><span>Imię</span><span class="control"><input
              v-model="vcardFirst"
              aria-label="Imię"
            ></span></label>
            <label class="field"><span>Nazwisko</span><span class="control"><input
              v-model="vcardLast"
              aria-label="Nazwisko"
            ></span></label>
            <label class="field"><span>Firma</span><span class="control"><input
              v-model="vcardOrg"
              aria-label="Firma"
            ></span></label>
            <label class="field"><span>Telefon</span><span class="control"><input
              v-model="vcardPhone"
              aria-label="Telefon"
            ></span></label>
            <label class="field"><span>E-mail</span><span class="control"><input
              v-model="vcardEmail"
              aria-label="E-mail"
            ></span></label>
            <label class="field"><span>Strona</span><span class="control"><input
              v-model="vcardWebsite"
              aria-label="Strona"
            ></span></label>
            <label class="field"><span>Adres</span><span class="control"><input
              v-model="vcardAddress"
              aria-label="Adres"
            ></span></label>
          </div>
          <div
            v-else-if="kind === 'email'"
            class="stack mail-data"
          >
            <label class="field"><span>Adres e-mail</span><span class="control"><input
              v-model="emailTo"
              aria-label="Odbiorca"
            ></span></label>
            <label class="field"><span>Temat</span><span class="control"><input
              v-model="emailSubject"
              aria-label="Temat"
            ></span></label>
            <label class="field"><span>Wiadomość</span><textarea
              v-model="emailBody"
              class="control"
              rows="3"
              aria-label="Treść"
            /></label>
          </div>
          <div
            v-else-if="kind === 'sms'"
            class="stack"
          >
            <label class="field"><span>Numer</span><span class="control"><input
              v-model="smsPhone"
              aria-label="Numer"
            ></span></label>
            <label class="field"><span>Treść</span><textarea
              v-model="smsBody"
              class="control"
              rows="3"
              aria-label="Treść"
            /></label>
          </div>
          <label
            v-else-if="kind === 'phone'"
            class="field"
          >
            <span>Numer telefonu</span>
            <span class="control"><input
              v-model="phone"
              aria-label="Numer telefonu"
            ></span>
          </label>
          <div
            v-else-if="kind === 'geo'"
            class="field-pair"
          >
            <label class="field"><span>Szerokość</span><span class="control"><input
              v-model="latitude"
              aria-label="Szerokość"
            ></span></label>
            <label class="field"><span>Długość</span><span class="control"><input
              v-model="longitude"
              aria-label="Długość"
            ></span></label>
          </div>
          <div
            v-else-if="kind === 'event'"
            class="stack"
          >
            <label class="field"><span>Tytuł</span><span class="control"><input
              v-model="eventTitle"
              aria-label="Tytuł"
            ></span></label>
            <label class="field"><span>Start</span><span class="control"><input
              v-model="eventStart"
              type="datetime-local"
              aria-label="Start"
            ></span></label>
            <label class="field"><span>Koniec</span><span class="control"><input
              v-model="eventEnd"
              type="datetime-local"
              aria-label="Koniec"
            ></span></label>
            <label class="field"><span>Lokalizacja</span><span class="control"><input
              v-model="eventLocation"
              aria-label="Lokalizacja"
            ></span></label>
            <label class="field"><span>Opis</span><textarea
              v-model="eventDescription"
              class="control"
              rows="3"
              aria-label="Opis"
            /></label>
          </div>
        </div>
      </section>
      <section
        class="panel qr-config"
        aria-label="Konfiguracja kodu"
      >
        <details
          class="config-group"
          open
        >
          <summary>
            <span>
              <V2Icon name="palette" />
              Wygląd
            </span>
            <V2Icon name="chevron-down" />
          </summary>
          <div class="stack">
            <div class="field-pair">
              <label class="field">
                <span>Kolor modułów</span>
                <span class="control color-input">
                  <input
                    v-model="foreground"
                    type="color"
                    aria-label="Kolor kodu"
                  >
                  <span>{{ foreground }}</span>
                </span>
              </label>
              <label class="field">
                <span>Kolor tła</span>
                <span class="control color-input">
                  <input
                    v-model="background"
                    type="color"
                    aria-label="Kolor tła"
                  >
                  <span>{{ background }}</span>
                </span>
              </label>
            </div>
            <ToolBanner
              v-if="poorContrast"
              tone="warn"
            >
              Słaby kontrast kolorów — skaner może nie odczytać kodu.
            </ToolBanner>
            <fieldset class="field modules">
              <legend>Kształt modułów</legend>
              <div class="segmented">
                <label>
                  <input
                    v-model="moduleStyle"
                    class="sr-only"
                    type="radio"
                    value="square"
                  >
                  <V2Icon name="square" />
                  Kwadraty
                </label>
                <label>
                  <input
                    v-model="moduleStyle"
                    class="sr-only"
                    type="radio"
                    value="rounded"
                  >
                  <V2Icon name="square-round-corner" />
                  Zaokrąglone
                </label>
                <label>
                  <input
                    v-model="moduleStyle"
                    class="sr-only"
                    type="radio"
                    value="dots"
                  >
                  <V2Icon name="circle" />
                  Kropki
                </label>
              </div>
            </fieldset>
          </div>
        </details>
        <details
          class="config-group"
          open
        >
          <summary>
            <span>
              <V2Icon name="sliders-horizontal" />
              Parametry kodu
            </span>
            <V2Icon name="chevron-down" />
          </summary>
          <div class="stack">
            <label class="field">
              <span>Korekcja błędów</span>
              <span class="select-wrap">
                <select
                  v-model="errorLevel"
                  aria-label="Korekcja błędów"
                  :title="errorTips[errorLevel]"
                >
                  <option value="L">L · Niska (7%)</option>
                  <option value="M">M · Średnia (15%)</option>
                  <option value="Q">Q · Wysoka (25%)</option>
                  <option value="H">H · Najwyższa (30%)</option>
                </select>
                <V2Icon name="chevron-down" />
              </span>
            </label>
            <p class="hint">
              {{ errorTips[errorLevel] }}
            </p>
            <label class="field">
              <span>Cicha strefa</span>
              <span class="control">
                <input
                  v-model.number="marginModules"
                  type="number"
                  min="0"
                  max="8"
                  aria-label="Margines (strefa ciszy)"
                >
                <span class="unit">moduły</span>
              </span>
            </label>
            <button
              class="btn btn-primary full"
              type="button"
              @click="generate"
            >
              Generuj kod QR
            </button>
          </div>
        </details>
        <details class="config-group">
          <summary>
            <span>
              <V2Icon name="image" />
              Logo
            </span>
            <V2Icon name="chevron-down" />
          </summary>
          <div class="stack">
            <label class="upload">
              <V2Icon name="upload" />
              <span>Wybierz plik z logo</span>
              <input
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
              <label class="field">
                <span>Szerokość logo</span>
                <span class="control">
                  <input
                    v-model.number="logoSize"
                    type="number"
                    min="8"
                    max="32"
                  >
                  <span class="unit">%</span>
                </span>
              </label>
              <label class="toggle">
                <span>Wyczyść moduły pod logo</span>
                <input
                  v-model="logoCutout"
                  type="checkbox"
                  role="switch"
                >
              </label>
              <button
                class="btn"
                type="button"
                @click="clearLogo"
              >
                Usuń logo
              </button>
            </template>
          </div>
        </details>
      </section>
    </div>

    <section
      id="podglad"
      class="panel qr-preview"
    >
      <div class="panel-top">
        <h2>
          <V2Icon name="scan-line" />
          Podgląd kodu
        </h2>
        <span class="dimensions">{{ size }} × {{ size }} px</span>
      </div>
      <div class="panel-body stack">
        <ToolBanner
          v-if="error"
          tone="error"
        >
          {{ error }}
        </ToolBanner>
        <figure class="preview-canvas">
          <img
            v-if="image"
            class="qr"
            :src="image"
            alt="Wygenerowany kod QR"
          >
        </figure>
        <fieldset class="field">
          <legend>Format pliku</legend>
          <div class="segmented">
            <label>
              <input
                v-model="exportFormat"
                class="sr-only"
                type="radio"
                name="export"
                value="0"
              >
              PNG
            </label>
            <label>
              <input
                v-model="exportFormat"
                class="sr-only"
                type="radio"
                name="export"
                value="1"
              >
              SVG
            </label>
            <label>
              <input
                v-model="exportFormat"
                class="sr-only"
                type="radio"
                name="export"
                value="2"
              >
              WebP
            </label>
          </div>
        </fieldset>
        <label class="field">
          <span>Rozmiar obrazu</span>
          <span class="select-wrap">
            <select
              v-model.number="size"
              aria-label="Rozdzielczość"
            >
              <option :value="256">256 × 256 px</option>
              <option :value="512">512 × 512 px</option>
              <option :value="1024">1024 × 1024 px</option>
              <option :value="2048">2048 × 2048 px</option>
            </select>
            <V2Icon name="chevron-down" />
          </span>
        </label>
        <div
          v-if="image"
          class="qr-download"
        >
          <a
            v-if="exportFormat === '0'"
            class="btn btn-primary full"
            :href="image"
            download="kod-qr.png"
          >
            <V2Icon name="download" />
            Pobierz PNG
          </a>
          <button
            class="btn"
            :class="{ 'btn-primary full': exportFormat === '1' }"
            type="button"
            @click="downloadSvg"
          >
            <V2Icon name="download" />
            Pobierz SVG
          </button>
          <button
            class="btn"
            :class="{ 'btn-primary full': exportFormat === '2' }"
            type="button"
            @click="downloadWebp"
          >
            <V2Icon name="download" />
            Pobierz WebP
          </button>
          <button
            class="btn"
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
        <p class="note">
          <V2Icon name="info" />
          Obraz powstaje w tej przeglądarce. Plik logo nie jest wysyłany na serwer.
        </p>
      </div>
    </section>
  </div>
</template>
