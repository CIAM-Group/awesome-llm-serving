import { atlas } from '../lib/data'

export function SiteFooter() {
  return <footer className="site-footer container">
    <strong>LLM Serving Papers</strong>
    <span>{atlas.papers.length} papers · {atlas.relations.length} relations · Apache-2.0</span>
  </footer>
}
