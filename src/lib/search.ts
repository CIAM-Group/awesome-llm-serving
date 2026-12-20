import { atlas, paperYear } from './data'
import type { Paper } from '../types'

export const topics = Object.entries(atlas.taxonomy.dimensions).map(([value, item]) => ({ value, label: item.label }))
export const topicOptions = [{ value: 'all', label: 'All topics' }, ...topics]

const normalize = (value: string) => value.toLowerCase().replace(/[-\s]/g, '')
const index = new Map(atlas.papers.map(p => [p.id, normalize([
  p.short_title, p.title, p.summary, p.venue, paperYear(p), ...p.authors, ...p.problems,
  ...p.dimensions.map(d => atlas.taxonomy.dimensions[d].label),
  ...p.institutions.flatMap(i => [atlas.institutions[i].name, atlas.institutions[i].short_name]),
].join(' | '))]))

export function matches(paper: Paper, query: string, topic: string) {
  return (topic === 'all' || paper.dimensions.includes(topic)) && index.get(paper.id)?.includes(normalize(query))
}
