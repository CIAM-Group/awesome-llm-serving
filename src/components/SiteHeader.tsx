import { BookOpen, CalendarDays, Github, Network } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { assetUrl } from '../lib/data'

const navItems = [
  { to: '/', label: 'Timeline', icon: CalendarDays },
  { to: '/relations', label: 'Relations', icon: Network },
  { to: '/papers', label: 'Papers', icon: BookOpen },
]
const repository = import.meta.env.VITE_REPOSITORY

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="container">
        <NavLink to="/" className="wordmark" aria-label="LLM Serving Papers home">
          <img src={assetUrl('layers.svg')} width={36} height={36} alt="" />
          LLM Serving Papers
        </NavLink>
        <nav className="primary-nav" aria-label="Primary navigation">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink to={to} end={to === '/'} key={to}>
              <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
        {repository && <a className="github-link" href={'https://github.com/' + repository} target="_blank" rel="noreferrer" aria-label="GitHub repository">
          <Github size={22} aria-hidden="true" />
        </a>}
      </div>
    </header>
  )
}
