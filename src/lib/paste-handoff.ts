const KEY = 'curlyspare.paste'

/** Holds a pasted value for the next tool screen, then forgets it. */
export function stashPaste(value: string): void {
  try {
    sessionStorage.setItem(KEY, value)
  } catch {
    /* The tool still opens even if session storage is blocked. */
  }
}

export function takePaste(): string | null {
  try {
    const value = sessionStorage.getItem(KEY)
    sessionStorage.removeItem(KEY)
    return value
  } catch {
    return null
  }
}
