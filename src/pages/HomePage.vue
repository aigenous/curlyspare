<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { brand } from '../brand'
import V2Icon from '../components/V2Icon.vue'
import { usePageMeta } from '../composables/usePageMeta'
import { homeDescription } from '../lib/landing/copy'
import { legacyAnchorRedirect } from '../registry/catalogue'

const router = useRouter()

usePageMeta({
  title: `CurlySpare – 78 narzędzi dla programistów i testerów`,
  description: homeDescription,
  path: '/',
})

onMounted(() => {
  const next = legacyAnchorRedirect(window.location.hash)
  if (next) void router.replace({ hash: `#${next}` })
})
</script>

<template>
  <section
    class="wrap hero"
    aria-labelledby="headline"
  >
    <div class="hero-copy">
      <h1 id="headline">
        78 narzędzi.
        <br>
        <span>Jedno miejsce.</span>
      </h1>
      <p>
        Generatory, walidatory i konwertery dla programistów i&nbsp;testerów QA. Bez logowania, zawsze za
        darmo.
      </p>
      <div class="hero-actions">
        <RouterLink
          class="btn btn-primary hero-btn"
          to="/narzedzia"
        >
          Przeglądaj narzędzia
          <V2Icon name="arrow-right" />
        </RouterLink>
        <a
          class="btn hero-more"
          href="#jak"
        >
          Jak to działa?
          <V2Icon name="arrow-down" />
        </a>
      </div>
    </div>
    <div class="showcase">
      <div
        class="editor"
        role="group"
        aria-label="Przykładowa konfiguracja kodu QR"
      >
        <div class="editor-bar">
          <span class="dots">
            <i />
            <i />
            <i />
          </span>
          <span>
            <V2Icon name="braces" />
            qr-config.json
          </span>
        </div>
        <code class="editor-body">
          <span>{</span>
          <span> <b>"type"</b>: <em>"url"</em>, </span>
          <span> <b>"value"</b>: <em>"https://curlyspare.pl"</em>, </span>
          <span> <b>"format"</b>: <em>"png"</em>, </span>
          <span> <b>"size"</b>: <strong>1024</strong>, </span>
          <span> <b>"margin"</b>: <strong>4</strong>, </span>
          <span> <b>"color"</b>: <em>"#171714"</em> </span>
          <span>}</span>
        </code>
      </div>
      <RouterLink
        to="/generator-qr"
        class="qr-card"
        aria-label="Otwórz generator kodu QR"
      >
        <span class="qr-scan">
          <img
            width="1024"
            height="1024"
            src="/qr-sample.svg"
            alt="Kod QR z adresem strony CurlySpare"
          >
          <i />
          <i />
          <i />
          <i />
        </span>
      </RouterLink>
    </div>
  </section>

  <section
    id="popularne"
    class="featured"
    aria-labelledby="popularne-tytul"
  >
    <div class="wrap">
      <div class="section-top">
        <h2 id="popularne-tytul">
          Popularne narzędzia
        </h2>
        <RouterLink
          class="text-link"
          to="/narzedzia"
        >
          Zobacz wszystkie
          <V2Icon name="arrow-right" />
        </RouterLink>
      </div>
      <div class="popular-grid">
        <RouterLink
          to="/generator-pesel"
          class="feature-card"
        >
          <span class="tool-art color-0">
            <V2Icon name="id-card" />
          </span>
          <V2Icon
            class="go"
            name="arrow-up-right"
          />
          <div>
            <h3>Generator PESEL</h3>
            <p>Wygeneruj numery PESEL dla wybranej daty urodzenia i płci.</p>
          </div>
        </RouterLink>
        <RouterLink
          to="/walidator-pesel"
          class="feature-card"
        >
          <span class="tool-art color-1">
            <V2Icon name="shield-check" />
          </span>
          <V2Icon
            class="go"
            name="arrow-up-right"
          />
          <div>
            <h3>Walidator PESEL</h3>
            <p>Sprawdź poprawność numeru PESEL i odczytaj zakodowane dane.</p>
          </div>
        </RouterLink>
        <RouterLink
          to="/generator-qr"
          class="feature-card"
        >
          <span class="tool-art color-2">
            <V2Icon name="qr-code" />
          </span>
          <V2Icon
            class="go"
            name="arrow-up-right"
          />
          <div>
            <h3>Generator kodu QR</h3>
            <p>Zamień link, tekst lub dane sieci Wi-Fi w kod QR.</p>
          </div>
        </RouterLink>
      </div>
    </div>
  </section>

  <section
    id="jak"
    class="wrap how"
    aria-labelledby="how-title"
  >
    <h2 id="how-title">
      Jak to działa?
    </h2>
    <ol class="steps">
      <li>
        <span>01</span>
        <h3>Wybierz narzędzie</h3>
        <p>
          Otwórz
          <RouterLink to="/narzedzia">
            katalog
          </RouterLink>
          i wybierz kategorię. Często używane narzędzia oznacz gwiazdką.
        </p>
      </li>
      <li>
        <span>02</span>
        <h3>Ustaw parametry</h3>
        <p>Wpisz dane lub skorzystaj z przykładu. Dopasuj ustawienia do swojego testu.</p>
      </li>
      <li>
        <span>03</span>
        <h3>Wykorzystaj wynik</h3>
        <p>Sprawdź szczegóły walidacji, pobierz tabelę z danymi lub zapisz grafikę z kodem QR.</p>
      </li>
    </ol>
  </section>

  <section
    id="faq"
    class="questions"
    aria-labelledby="faq-title"
  >
    <div class="wrap faq-grid">
      <h2 id="faq-title">
        Częste pytania
      </h2>
      <div>
        <details>
          <summary>
            Czy korzystanie z CurlySpare jest bezpłatne?
            <V2Icon name="plus" />
          </summary>
          <p>
            Tak. Wszystkie narzędzia są dostępne bez opłat. Nie musisz zakładać konta ani podawać adresu
            e-mail.
          </p>
        </details>
        <details>
          <summary>
            Czy moje dane trafiają na serwer?
            <V2Icon name="plus" />
          </summary>
          <p>
            Wprowadzane dane pozostają w Twojej przeglądarce. Do testów używaj przykładowych danych i unikaj
            wpisywania prawdziwych numerów dokumentów.
          </p>
        </details>
        <details>
          <summary>
            Czy mogę korzystać z narzędzi na telefonie?
            <V2Icon name="plus" />
          </summary>
          <p>
            Tak. Otwórz katalog w przeglądarce telefonu. Formularz i wyniki znajdziesz jeden pod drugim, a
            ustawienia kodu QR możesz rozwijać osobno.
          </p>
        </details>
        <details>
          <summary>
            Czy poprawny PESEL potwierdza tożsamość?
            <V2Icon name="plus" />
          </summary>
          <p>
            Nie. Walidator sprawdza budowę numeru, zakodowaną datę i cyfrę kontrolną. Nie ma połączenia z
            rejestrem PESEL.
          </p>
        </details>
      </div>
    </div>
  </section>
  <span class="sr-only">{{ brand.name }}</span>
</template>
