const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'])

/** Pretty-prints HTML without executing it. */
export function formatHtml(input: string): { ok: true; html: string } | { ok: false; error: string } {
  const source = input.trim()
  if (!source) return { ok: false, error: 'Wklej kod HTML.' }
  const tokens = source.replace(/>\s+</g, '><').split(/(<[^>]+>)/g).filter((token) => token.trim().length > 0)
  let depth = 0
  const lines: string[] = []
  for (const token of tokens) {
    const trimmed = token.trim()
    const closing = /^<\//.test(trimmed)
    const opening = /^<[^/!]/.test(trimmed)
    const tag = trimmed.match(/^<\/?([a-zA-Z0-9-]+)/)?.[1]?.toLowerCase() ?? ''
    const selfClosing = /\/>$/.test(trimmed) || VOID.has(tag)
    if (closing) depth = Math.max(0, depth - 1)
    lines.push(`${'  '.repeat(depth)}${trimmed}`)
    if (opening && !selfClosing && !closing) depth += 1
  }
  return { ok: true, html: lines.join('\n') }
}
