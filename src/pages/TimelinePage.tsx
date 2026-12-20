import { ArrowDownWideNarrow, ArrowUpRight, ArrowUpWideNarrow, Network, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { InstitutionMark } from '../components/InstitutionMark'
import { atlas, formatMonthYear, getRelationsForPaper, titleLengthClass } from '../lib/data'
import { matches, topicOptions } from '../lib/search'
import { groupPapersByTimelineYear, relationPeer } from '../lib/timeline'
import illustration from '../../docs/assets/collection-cover.svg'

export function TimelinePage() {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const topic = params.get('topic') ?? 'all'
  const newest = params.get('order') !== 'oldest'
  const [active, setActive] = useState('')
  const [expanded, setExpanded] = useState<number[]>([])

  function update(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value && value !== 'all') next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const papers = useMemo(() => atlas.papers.filter(p => matches(p, query, topic)), [query, topic])
  const groups = useMemo(() => {
    const result = groupPapersByTimelineYear(papers, newest, expanded)
    return newest ? result.reverse() : result
  }, [papers, newest, expanded])
  const related = new Set(getRelationsForPaper(active).map(r => relationPeer(r, active)))

  return <div className="timeline-page container">
    <header className="hero">
      <div>
        <h1>Paper Timeline</h1>
        <p>Explore the systems behind fast, scalable LLM inference.</p>
      </div>
      <div className="schematic"><img src={illustration} alt="" /></div>
    </header>

    <div className="timeline-toolbar" role="search">
      <label className="search-field">
        <Search size={21} aria-hidden="true" />
        <input aria-label="Search papers" value={query} placeholder="Search papers, authors, institutions…" onChange={e => update('q', e.target.value)} />
        {query && <button onClick={() => update('q', '')} aria-label="Clear search"><X size={18} /></button>}
      </label>
      <label className="select-field">
        <select aria-label="Topic" value={topic} onChange={e => update('topic', e.target.value)}>
          {topicOptions.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
      </label>
      <button className="order" onClick={() => update('order', newest ? 'oldest' : '')}>
        {newest ? <ArrowDownWideNarrow size={20}/> : <ArrowUpWideNarrow size={20}/>}
        {newest ? 'Newest first' : 'Oldest first'}
      </button>
      <span className="filter-count" aria-live="polite">{papers.length} {papers.length === 1 ? 'paper' : 'papers'}</span>
    </div>

    {groups.length === 0 && <div className="empty-state">No matching papers. <button onClick={() => setParams({})}>Clear filters</button></div>}
    <div className="timeline-map">
      {groups.map(group => (
        <section className="year" key={group.year} id={'year-' + group.year} aria-label={String(group.year)}>
          <h2>{group.year}</h2>
          <div className="year-papers">
            {group.papers.map(p => (
              <article key={p.id} className={'paper-node' + (related.has(p.id) ? ' related' : '')}
                onMouseEnter={() => setActive(p.id)} onMouseLeave={() => setActive('')}
                onFocus={() => setActive(p.id)} onBlur={() => setActive('')}>
                <div className="paper-meta">
                  <time dateTime={p.date.slice(0, 7)}>{formatMonthYear(p.date)}</time>
                  <span className="venue">{p.venue}</span>
                  <ArrowUpRight size={21} strokeWidth={1.7} aria-hidden="true" />
                </div>
                <h3><Link to={'/papers/' + p.id}>{p.short_title}</Link></h3>
                <p className={titleLengthClass(p.title)}>{p.title}</p>
                <div className="node-foot">
                  <InstitutionMark ids={p.institutions} compact />
                  <Link to={'/relations?paper=' + p.id} aria-label={'View relations for ' + p.short_title} title="View relations">
                    <Network size={18} />{getRelationsForPaper(p.id).length}
                  </Link>
                </div>
              </article>
            ))}
            {group.hiddenCount > 0 && <button className="expand" onClick={() => setExpanded([...expanded, group.year])}>Show {group.hiddenCount} more from {group.year}</button>}
          </div>
        </section>
      ))}
    </div>
  </div>
}
