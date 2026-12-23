import { generateNip, validateNip } from './nip'
import { generateNrb, validateNrb } from './nrb'
import { generatePesel, peselCheckDigit, validatePesel } from './pesel'
import { cryptoRandomInt, generateUnique, type RandomInt } from './random'
import { generateRegon, validateRegon, type RegonLength } from './regon'

export type InvalidFixtureKind = 'checksum' | 'length' | 'date'

export const INVALID_FIXTURE_LABEL =
  'Niepoprawne dane testowe (QA) — celowo błędne, nie używać jako prawdziwych numerów.'

export function generateInvalidPesels(
  count: number,
  kind: InvalidFixtureKind,
  rng: RandomInt = cryptoRandomInt,
): string[] {
  return generateUnique(count, () => invalidPesel(kind, rng)).map(assertInvalidPesel)
}

export function generateInvalidNips(
  count: number,
  kind: Exclude<InvalidFixtureKind, 'date'>,
  rng: RandomInt = cryptoRandomInt,
): string[] {
  return generateUnique(count, () => invalidNip(kind, rng)).map((value) => {
    if (validateNip(value).valid) throw new Error('Invalid NIP fixture unexpectedly validated')
    return value
  })
}

export function generateInvalidRegons(
  count: number,
  kind: Exclude<InvalidFixtureKind, 'date'>,
  length: RegonLength = 9,
  rng: RandomInt = cryptoRandomInt,
): string[] {
  return generateUnique(count, () => invalidRegon(kind, length, rng)).map((value) => {
    if (validateRegon(value).valid) throw new Error('Invalid REGON fixture unexpectedly validated')
    return value
  })
}

export function generateInvalidIbans(
  count: number,
  kind: Exclude<InvalidFixtureKind, 'date'>,
  rng: RandomInt = cryptoRandomInt,
): string[] {
  return generateUnique(count, () => invalidIban(kind, rng)).map((value) => {
    if (validateNrb(value).valid) throw new Error('Invalid IBAN fixture unexpectedly validated')
    return value
  })
}

function invalidPesel(kind: InvalidFixtureKind, rng: RandomInt): string {
  switch (kind) {
    case 'checksum': {
      const valid = generatePesel({}, rng)
      return `${valid.slice(0, 10)}${flipDigit(valid[10] ?? '0')}`
    }
    case 'length': {
      const valid = generatePesel({}, rng)
      return rng(2) === 0 ? valid.slice(0, 10) : `${valid}${rng(10)}`
    }
    case 'date':
      return peselWithInvalidDate(rng)
    default: {
      const unexpected: never = kind
      throw new RangeError(String(unexpected))
    }
  }
}

function invalidNip(kind: Exclude<InvalidFixtureKind, 'date'>, rng: RandomInt): string {
  const valid = generateNip(rng)
  switch (kind) {
    case 'checksum':
      return `${valid.slice(0, 9)}${flipDigit(valid[9] ?? '0')}`
    case 'length':
      return rng(2) === 0 ? valid.slice(0, 9) : `${valid}${rng(10)}`
    default: {
      const unexpected: never = kind
      throw new RangeError(String(unexpected))
    }
  }
}

function invalidRegon(
  kind: Exclude<InvalidFixtureKind, 'date'>,
  length: RegonLength,
  rng: RandomInt,
): string {
  const valid = generateRegon(length, rng)
  switch (kind) {
    case 'checksum':
      return `${valid.slice(0, -1)}${flipDigit(valid.at(-1) ?? '0')}`
    case 'length':
      return rng(2) === 0 ? valid.slice(0, -1) : `${valid}${rng(10)}`
    default: {
      const unexpected: never = kind
      throw new RangeError(String(unexpected))
    }
  }
}

function invalidIban(kind: Exclude<InvalidFixtureKind, 'date'>, rng: RandomInt): string {
  const nrb = generateNrb({}, rng)
  const iban = `PL${nrb}`
  switch (kind) {
    case 'checksum': {
      const flipped = flipDigit(iban.at(-1) ?? '0')
      return `${iban.slice(0, -1)}${flipped}`
    }
    case 'length':
      return rng(2) === 0 ? iban.slice(0, -1) : `${iban}${rng(10)}`
    default: {
      const unexpected: never = kind
      throw new RangeError(String(unexpected))
    }
  }
}

function peselWithInvalidDate(rng: RandomInt): string {
  const samples = [
    [9, 9, 1, 3, 3, 2],
    [9, 9, 0, 2, 3, 0],
    [9, 9, 0, 0, 1, 1],
    [9, 9, 1, 4, 0, 1],
  ] as const
  const sample = samples[rng(samples.length)] ?? samples[0]
  const body = [...sample, rng(10), rng(10), rng(10), rng(10)]
  const check = peselCheckDigit(body)
  return `${body.join('')}${check}`
}

function flipDigit(digit: string): string {
  const value = Number(digit)
  return String((value + 1) % 10)
}

function assertInvalidPesel(value: string): string {
  if (validatePesel(value).valid) {
    throw new Error('Invalid PESEL fixture unexpectedly validated')
  }
  return value
}

export function describeInvalidKind(kind: InvalidFixtureKind): string {
  switch (kind) {
    case 'checksum':
      return 'zła suma kontrolna'
    case 'length':
      return 'zła długość'
    case 'date':
      return 'nieistniejąca data'
    default: {
      const unexpected: never = kind
      return String(unexpected)
    }
  }
}
