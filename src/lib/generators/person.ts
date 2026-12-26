import { formatIsoDate, formatPolishDate, parseIsoDate } from './dates'
import { formatIban } from './iban'
import { generateNip } from './nip'
import { generateNrb } from './nrb'
import { generatePesel, validatePesel, type PeselGenerateOptions, type PeselSex } from './pesel'
import { cryptoRandomInt, type RandomInt } from './random'

/**
 * Short name and address lists written for this tool.
 * They are not taken from a population register or a published dataset.
 * Every person is fictional; the PESEL only has a valid checksum.
 */
const GIVEN_NAMES: Record<PeselSex, readonly string[]> = {
  kobieta: [
    'Anna', 'Maria', 'Katarzyna', 'Agnieszka', 'Ewa',
    'Joanna', 'Magdalena', 'Monika', 'Natalia', 'Zofia',
  ],
  mezczyzna: [
    'Adam', 'Piotr', 'Krzysztof', 'Tomasz', 'Paweł',
    'Marcin', 'Michał', 'Jakub', 'Kamil', 'Łukasz',
  ],
}

const SURNAMES: readonly Record<PeselSex, string>[] = [
  { kobieta: 'Nowak', mezczyzna: 'Nowak' },
  { kobieta: 'Kowalska', mezczyzna: 'Kowalski' },
  { kobieta: 'Wiśniewska', mezczyzna: 'Wiśniewski' },
  { kobieta: 'Wójcik', mezczyzna: 'Wójcik' },
  { kobieta: 'Kamińska', mezczyzna: 'Kamiński' },
  { kobieta: 'Lewandowska', mezczyzna: 'Lewandowski' },
  { kobieta: 'Zielińska', mezczyzna: 'Zieliński' },
  { kobieta: 'Woźniak', mezczyzna: 'Woźniak' },
  { kobieta: 'Dąbrowska', mezczyzna: 'Dąbrowski' },
  { kobieta: 'Kozłowska', mezczyzna: 'Kozłowski' },
]

const CITIES = ['Testowo', 'Przykładów', 'Fikcyjnów', 'Debugowo', 'Atrapa'] as const

const STREETS = [
  'ul. Testowa',
  'ul. Przykładowa',
  'ul. Fikcyjna',
  'ul. Próbna',
  'al. Wymyślona',
  'os. Debugowe',
] as const

/** Same marker in CSV and JSON, so a downloaded file is obviously test data. */
export const TEST_DATA_MARKER = 'tak'

/** Terms of use: copied lines use this prefix, unchanged. */
export const TEST_COPY_PREFIX = '[TEST]'

/** Terms of use: the CSV column and JSON field use this name, unchanged. */
export const TEST_DATA_FIELD = 'dane_testowe'

export const TEST_PERSON_CSV_HEADER =
  `imie,nazwisko,plec,data_urodzenia,pesel,telefon,email,nip,iban,kod_pocztowy,miejscowosc,ulica,numer,${TEST_DATA_FIELD}`

export interface TestPerson {
  firstName: string
  lastName: string
  sex: PeselSex
  birthDate: string
  pesel: string
  phone: string
  email: string
  nip: string
  iban: string
  postalCode: string
  city: string
  street: string
  houseNumber: string
}

export type TestPersonOptions = Pick<PeselGenerateOptions, 'birthDate' | 'sex' | 'from' | 'to'>

export function generateTestPerson(
  options: TestPersonOptions = {},
  rng: RandomInt = cryptoRandomInt,
): TestPerson {
  const sex = options.sex ?? randomSex(rng)
  const names = GIVEN_NAMES[sex]
  const firstName = names[rng(names.length)] ?? ''
  const surname = SURNAMES[rng(SURNAMES.length)]
  const pesel = generatePesel({ ...options, sex }, rng)
  const parsed = validatePesel(pesel)
  if (!parsed.valid || surname === undefined) {
    throw new Error('Generated PESEL did not validate')
  }
  const city = CITIES[rng(CITIES.length)] ?? ''
  const street = STREETS[rng(STREETS.length)] ?? ''
  const lastName = surname[sex]
  const postal = postalCode(rng)
  const houseNumber = String(1 + rng(200))
  return {
    firstName,
    lastName,
    sex,
    birthDate: formatIsoDate(parsed.birthDate),
    pesel,
    phone: syntheticPhone(pesel),
    email: syntheticEmail(firstName, lastName, pesel),
    nip: generateNip(),
    iban: formatIban(`PL${generateNrb()}`),
    postalCode: postal,
    city,
    street,
    houseNumber,
  }
}

export function generateTestPeople(
  count: number,
  options: TestPersonOptions = {},
  rng: RandomInt = cryptoRandomInt,
): TestPerson[] {
  if (!Number.isInteger(count) || count < 0) {
    throw new RangeError('count must be a non-negative integer')
  }
  const people: TestPerson[] = []
  const seen = new Set<string>()
  const maxAttempts = count * 50 + 1000
  for (let attempt = 0; people.length < count; attempt += 1) {
    if (attempt >= maxAttempts) {
      throw new RangeError('Unable to generate the requested number of unique people')
    }
    const person = generateTestPerson(options, rng)
    if (seen.has(person.pesel)) {
      continue
    }
    seen.add(person.pesel)
    people.push(person)
  }
  return people
}

export function formatTestPersonCopyLine(person: TestPerson, sexLabel: string): string {
  const date = parseIsoDate(person.birthDate)
  const when = date === null ? person.birthDate : formatPolishDate(date)
  return `${TEST_COPY_PREFIX} ${person.firstName} ${person.lastName}, ${sexLabel}, ${when}, PESEL ${person.pesel}, tel. ${person.phone}, ${person.email}, NIP ${person.nip}, IBAN ${person.iban}, ${person.street} ${person.houseNumber}, ${person.postalCode} ${person.city}`
}

export function testPeopleToCsv(people: readonly TestPerson[]): string {
  const rows = people.map((person) =>
    [
      person.firstName,
      person.lastName,
      person.sex,
      person.birthDate,
      person.pesel,
      person.phone,
      person.email,
      person.nip,
      person.iban,
      person.postalCode,
      person.city,
      person.street,
      person.houseNumber,
      TEST_DATA_MARKER,
    ].map(csvField).join(','),
  )
  return [TEST_PERSON_CSV_HEADER, ...rows].join('\n')
}

export function testPeopleToJson(people: readonly TestPerson[]): string {
  return JSON.stringify(people.map(exportedPerson), null, 2)
}

function exportedPerson(person: TestPerson): Record<string, string> {
  return {
    imie: person.firstName,
    nazwisko: person.lastName,
    plec: person.sex,
    data_urodzenia: person.birthDate,
    pesel: person.pesel,
    telefon: person.phone,
    email: person.email,
    nip: person.nip,
    iban: person.iban,
    kod_pocztowy: person.postalCode,
    miejscowosc: person.city,
    ulica: person.street,
    numer: person.houseNumber,
    [TEST_DATA_FIELD]: TEST_DATA_MARKER,
  }
}

function syntheticPhone(pesel: string): string {
  const tail = pesel.replace(/\D/g, '').slice(-6).padStart(6, '0')
  return `+48 500 ${tail.slice(0, 3)} ${tail.slice(3)}`
}

function syntheticEmail(firstName: string, lastName: string, pesel: string): string {
  const local = `${foldAscii(firstName)}.${foldAscii(lastName)}.${pesel.slice(-4)}`
  return `${local}@example.test`
}

function foldAscii(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/ł/g, 'l')
    .replace(/Ł/g, 'l')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
}

function csvField(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replaceAll('"', '""')}"`
  }
  return value
}

function postalCode(rng: RandomInt): string {
  return `${String(rng(100)).padStart(2, '0')}-${String(rng(1000)).padStart(3, '0')}`
}

function randomSex(rng: RandomInt): PeselSex {
  return rng(2) === 0 ? 'kobieta' : 'mezczyzna'
}
