import { computed, ref } from 'vue'

export const FAVOURITES_KEY = 'curlyspare.favourites'
export const RECENTS_KEY = 'curlyspare.recents'
const RECENT_LIMIT = 12

function readSlugs(key: string): string[] {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((item): item is string => typeof item === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item))
  } catch {
    return []
  }
}

function writeSlugs(key: string, slugs: readonly string[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(slugs))
  } catch {
    /* Storage can be blocked; the in-memory list still updates for this visit. */
  }
}

const favourites = ref<string[]>([])
const recents = ref<string[]>([])
let hydrated = false

function hydrate(): void {
  if (hydrated || typeof localStorage === 'undefined') return
  favourites.value = readSlugs(FAVOURITES_KEY)
  recents.value = readSlugs(RECENTS_KEY)
  hydrated = true
}

export function useLibrary() {
  hydrate()

  const favouriteSet = computed(() => new Set(favourites.value))

  function isFavourite(slug: string): boolean {
    return favouriteSet.value.has(slug)
  }

  function toggleFavourite(slug: string): void {
    hydrate()
    favourites.value = isFavourite(slug)
      ? favourites.value.filter((item) => item !== slug)
      : [slug, ...favourites.value.filter((item) => item !== slug)]
    writeSlugs(FAVOURITES_KEY, favourites.value)
  }

  function remember(slug: string): void {
    hydrate()
    recents.value = [slug, ...recents.value.filter((item) => item !== slug)].slice(0, RECENT_LIMIT)
    writeSlugs(RECENTS_KEY, recents.value)
  }

  return {
    favourites,
    recents,
    isFavourite,
    toggleFavourite,
    remember,
  }
}
