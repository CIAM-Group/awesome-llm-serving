import { describe, it, expect } from 'vitest'
import { marked } from 'marked'
import { buildContent, validateGraph, validateSections } from './build-content.mjs'

describe('collection quality gates', () => {
  it('rejects isolated subgraphs even if every paper has a neighbor', () => {
    const ids = ['a', 'b', 'c', 'd']
    const relations = [{ from: 'b', to: 'a' }, { from: 'c', to: 'd' }]
    expect(() => validateGraph(ids, relations)).toThrow(/Disconnected papers/)
    expect(() => validateGraph(ids, [...relations, { from: 'c', to: 'a' }])).not.toThrow()
  })

  it('rejects incomplete notes', () => {
    expect(() => validateSections(marked.lexer('## Core method\n\nSee abstract.'), 'test', new Set())).toThrow(/six headings/)
  })

  it('validates every paper and its cross references without generating files', async () => {
    const result = await buildContent({ write: false })
    expect(result.papers.length).toBeGreaterThan(0)
  })
})
