import { ArrowUpRight, Code2, FileText } from 'lucide-react'
import { useMemo } from 'react'
import { matches, topicOptions } from '../lib/search'
import { Link, useSearchParams } from 'react-router-dom'
import { FilterBar } from '../components/FilterBar'
import { InstitutionMark } from '../components/InstitutionMark'
import { atlas, paperYear, titleLengthClass } from '../lib/data'

export function PapersPage() {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const year = params.get('year') ?? 'all'
  const dimension = params.get('topic') ?? 'all'
  function change(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value && value !== 'all') next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  const papers = useMemo(() => atlas.papers.filter(p =>
    (year === 'all' || paperYear(p) === Number(year)) && matches(p, query, dimension)
  ).reverse(), [query, year, dimension])
  const years = [...new Set(atlas.papers.map(paperYear))].reverse()
  const yearOptions = [{ value: 'all', label: 'All years' }, ...years.map(y => ({ value: String(y), label: String(y) }))]

  return (
    <div className="papers-page page-shell">
      <header className="page-heading">
        <h1>Paper index</h1>
      </header>
      <FilterBar
        query={query}
        onQueryChange={value => change('q', value)}
        placeholder="Search title, author, venue, or problem…"
        firstLabel="Year"
        firstValue={year}
        firstOptions={yearOptions}
        onFirstChange={value => change('year', value)}
        secondLabel="Topic"
        secondValue={dimension}
        secondOptions={topicOptions}
        onSecondChange={value => change('topic', value)}
        resultCount={papers.length}
      />
      {papers.length > 0 ? (
        <div className="paper-table-wrap">
          <table className="paper-table">
            <thead><tr><th>Paper</th><th>Institution</th><th>Date</th><th>Venue</th><th>Topic</th><th><span>Links</span></th></tr></thead>
            <tbody>
              {papers.map((paper) => (
                <tr key={paper.id}>
                  <td><Link to={`/papers/${paper.id}`}><strong>{paper.short_title}</strong><span className={titleLengthClass(paper.title)}>{paper.title}</span></Link></td>
                  <td><InstitutionMark ids={paper.institutions} compact /></td>
                  <td>{paper.date.slice(0, 7)}</td>
                  <td>{paper.venue}</td>
                  <td>{atlas.taxonomy.dimensions[paper.primary_dimension]?.label}</td>
                  <td>
                    <span className="paper-table__resources">
                      <a href={paper.paper_url} target="_blank" rel="noreferrer" aria-label={`Open ${paper.short_title} paper`}><FileText size={14} />Paper</a>
                      {paper.code_url && <a href={paper.code_url} target="_blank" rel="noreferrer" aria-label={`Open ${paper.short_title} code`}><Code2 size={14} />Code</a>}
                      <Link to={`/papers/${paper.id}`} aria-label={`Read ${paper.short_title} note`}><ArrowUpRight size={14} />Note</Link>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state"><strong>No papers match this view.</strong><p>Try clearing the search or using a broader filter.</p></div>
      )}
    </div>
  )
}
