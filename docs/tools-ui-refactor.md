# Tools UI refactor

Audit and plan for putting every CurlySpare tool on the v2 HTML design. The PESEL generator and PESEL validator screens in `curlyspare-design-v2` are the visual source of truth.

## Inventory (before this change)

Main had 78 tools. Only the PESEL generator and PESEL validator used the new two-panel look, and both still had layout bugs. Every other tool used the older `.stack` / `.cv` / `.dev` / `.qa-tool` screens or a one-off layout.

| Type | Count | Notes |
| --- | ---: | --- |
| Generator | 22 | Several mixed generation with checking on one URL |
| Validator | 8 | PESEL validator still showed mock sample numbers |
| Converter | 24 | Each screen owned its own spacing |
| Calculator / other | 24 | Formatters, QA helpers, parsers |

### Mixed generator + validator screens

These tools generated and checked on the same page:

| Old URL | After split |
| --- | --- |
| `/generator-nip` | generator stays; `/walidator-nip` added |
| `/generator-regon` | generator stays; `/walidator-regon` added |
| `/generator-krs` | generator stays; `/walidator-krs` added |
| `/generator-ean` | generator stays; `/walidator-ean` added |
| `/walidator-iban` | validator stays; `/generator-iban` added |
| `/generator-uuid` | generator stays; `/walidator-uuid` added |
| `/numer-dowodu-osobistego` | validator stays; `/generator-numeru-dowodu` added |
| `/numer-paszportu` | validator stays; `/generator-numeru-paszportu` added |

Old aliases keep working:

- `/generator-dowod-osobisty` → `/generator-numeru-dowodu`
- `/generator-paszport` → `/generator-numeru-paszportu`
- `/generator-nrb` → `/generator-iban`

The catalogue now has **86** tools.

## Full tool list after the split

| Slug | Category | Type |
| --- | --- | --- |
| generator-pesel | generatory | generator |
| walidator-pesel | walidatory | validator |
| generator-nip | generatory | generator |
| walidator-nip | walidatory | validator |
| generator-regon | generatory | generator |
| walidator-regon | walidatory | validator |
| numer-dowodu-osobistego | walidatory | validator |
| generator-numeru-dowodu | generatory | generator |
| numer-paszportu | walidatory | validator |
| generator-numeru-paszportu | generatory | generator |
| generator-krs | generatory | generator |
| walidator-krs | walidatory | validator |
| generator-ean | generatory | generator |
| walidator-ean | walidatory | validator |
| walidator-vat-ue | walidatory | validator |
| walidator-vin | walidatory | validator |
| konwerter-isbn | walidatory | converter |
| generator-danych-testowych | generatory | generator |
| generator-iban | generatory | generator |
| walidator-iban | walidatory | validator |
| formatowanie-html | formatery | converter |
| formatowanie-json | formatery | converter |
| kodowanie-base64 | kodowanie | converter |
| dekoder-jwt | kodowanie | converter |
| generator-uuid | generatory | generator |
| walidator-uuid | walidatory | validator |
| kodowanie-url | kodowanie | converter |
| generator-sha256 | kodowanie | generator |
| unix-timestamp | konwertery | converter |
| json-na-yaml | konwertery | converter |
| json-na-csv | konwertery | converter |
| generator-hmac | kodowanie | generator |
| kodowanie-base32 | kodowanie | converter |
| hex-na-tekst | kodowanie | converter |
| escape-unicode | kodowanie | converter |
| formatowanie-xml | formatery | converter |
| parser-url | konwertery | converter |
| formatowanie-sql | formatery | converter |
| walidator-json-schema | walidatory | validator |
| xml-na-json | konwertery | converter |
| json-na-typescript | konwertery | converter |
| tester-jsonpath | walidatory | validator |
| toml-na-json | konwertery | converter |
| curl-na-fetch | konwertery | converter |
| generator-jwt | generatory | generator |
| kompresja-gzip | kodowanie | converter |
| csv-na-markdown | konwertery | converter |
| zmiana-wielkosci-liter | konwertery | converter |
| licznik-znakow | kalkulatory | other |
| lorem-ipsum | generatory | generator |
| generator-slug | konwertery | converter |
| generator-qr | generatory | generator |
| generator-hasel | generatory | generator |
| parser-user-agent | konwertery | converter |
| sortowanie-alfabetyczne | formatery | converter |
| walidator-email | walidatory | validator |
| konwerter-jednostek | konwertery | converter |
| kalkulator-bajtow | konwertery | converter |
| kalkulator-procentow | kalkulatory | other |
| kalkulator-chmod | kalkulatory | other |
| konwerter-stref-czasowych | konwertery | converter |
| roznica-dat | kalkulatory | other |
| kalkulator-dni-roboczych | kalkulatory | other |
| kalkulator-vat | kalkulatory | other |
| kwota-slownie | konwertery | converter |
| wyrazenie-cron | kalkulatory | other |
| kalkulator-podsieci | kalkulatory | other |
| edytor-markdown | formatery | converter |
| encje-html | kodowanie | converter |
| porownanie-tekstu | formatery | converter |
| tester-regex | walidatory | validator |
| zamiana-systemow-liczbowych | konwertery | converter |
| hex-na-rgb | konwertery | converter |
| kreator-plikow-startowych | generatory | generator |
| generator-env | formatery | converter |
| json-csv-na-sql | konwertery | converter |
| kreator-naglowkow-bezpieczenstwa | generatory | generator |
| kalkulator-semver | kalkulatory | other |
| generator-robots-seo | generatory | generator |
| generator-schematow-zod | konwertery | converter |
| generator-wartosci-brzegowych | generatory | generator |
| generator-pairwise | generatory | generator |
| analizator-har | walidatory | other |
| generator-zgloszen-bledow | formatery | generator |
| tester-selektorow | walidatory | validator |
| kalkulator-kontrastu-wcag | kalkulatory | other |

After this change every tool renders through the shared v2 panels (`ToolLayout` + `ToolPanel`, or `ValidatorWorkspace` for checkers). The QR generator keeps the design’s dedicated `qr-form` two-column layout, which already matches the v2 HTML.

## Plan

1. Shared template: `ToolLayout`, `ToolPanel`, `ModeSwitch`, `ValidatorWorkspace`, `ResultStatus`, `ActionRow`, `PairLink`.
2. Fix PESEL generator spacing and button alignment; PESEL validator is input + result only, with single and list/file sharing the same look.
3. Split mixed identifier tools; keep old URLs via redirects; update catalogue, search, sitemap and SEO counts.
4. Move remaining tools onto the two-panel template.
5. Remove the unused bulk-validate screen that still used the old look.
6. Keep unit and E2E green; add template coverage and 375 / 1440 overflow checks.
