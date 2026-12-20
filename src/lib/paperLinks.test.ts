import { describe, expect, it } from 'vitest'
import { resolvePaperNoteLinks } from './paperLinks'

const papers = new Set(['sarathi-serve', 'distserve'])

describe('paper note links', () => {
  it('maps a sibling note to its route under root hosting', () => {
    expect(resolvePaperNoteLinks('<a href="../sarathi-serve/index.md">Sarathi-Serve</a>', papers, '/'))
      .toBe('<a href="/papers/sarathi-serve">Sarathi-Serve</a>')
  })

  it('preserves a project base path', () => {
    expect(resolvePaperNoteLinks('<a href="../sarathi-serve/index.md">Sarathi-Serve</a>', papers, '/collection/'))
      .toBe('<a href="/collection/papers/sarathi-serve">Sarathi-Serve</a>')
  })

  it('accepts a base path without a trailing slash', () => {
    expect(resolvePaperNoteLinks('<a href="../sarathi-serve/index.md">Sarathi-Serve</a>', papers, '/collection'))
      .toBe('<a href="/collection/papers/sarathi-serve">Sarathi-Serve</a>')
  })

  it('retains fragments and rewrites multiple links', () => {
    const html = '<a href="../sarathi-serve/index.md#core-method">A</a><a href="../distserve/index.md">B</a>'
    expect(resolvePaperNoteLinks(html, papers, '/collection/'))
      .toBe('<a href="/collection/papers/sarathi-serve#core-method">A</a><a href="/collection/papers/distserve">B</a>')
  })

  it('does not rewrite missing paper IDs', () => {
    const html = '<a href="../unknown/index.md">Unknown</a>'
    expect(resolvePaperNoteLinks(html, papers, '/collection/')).toBe(html)
  })

  it('preserves external links, images and unrelated documents', () => {
    const html = '<a href="https://example.org/sarathi-serve/index.md">External</a><img src="../sarathi-serve/index.md"><a href="../sarathi-serve/appendix.md">Appendix</a><a href="#method">Anchor</a>'
    expect(resolvePaperNoteLinks(html, papers, '/collection/')).toBe(html)
  })
})
