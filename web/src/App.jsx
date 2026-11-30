import React, { useEffect, useState } from 'react'
import { viewFromHash } from './lib.js'
import { LanguageSwitch, useI18n } from './i18n.jsx'
import Overview from './views/Overview.jsx'
import Chat from './views/Chat.jsx'
import Groups from './views/Groups.jsx'
import Sem from './views/Sem.jsx'
import Anomalies from './views/Anomalies.jsx'
import ServiceNow from './views/ServiceNow.jsx'

const ICONS = {
  overview: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  chat: 'M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z',
  groups: 'M4 19V5M4 19h16M8 15v-4M12 15V8M16 15v-6',
  sem: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  anomalies: 'M12 9v4M12 17h.01M10.3 3.3L1.8 18a2 2 0 0 0 1.7 3h16.9a2 2 0 0 0 1.7-3L13.7 3.3a2 2 0 0 0-3.4 0z',
  servicenow: 'M4 4h16v4H4zM4 10h16v10H4zM8 14h8',
}

export default function App() {
  const [view, setView] = useState(viewFromHash)
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'dark')
  const [menu, setMenu] = useState(false)
  const { t } = useI18n()

  useEffect(() => {
    const onHash = () => { setView(viewFromHash()); setMenu(false) }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const applyTheme = (next) => {
    document.documentElement.dataset.theme = next
    localStorage.setItem('wb-theme', next)
    setTheme(next)
  }

  const pages = {
    overview: [t.crumbOverview, t.titleOverview, Overview],
    chat: [t.crumbChat, t.titleChat, Chat],
    groups: [t.crumbQuality, t.titleGroups, Groups],
    sem: [t.crumbQuality, t.titleSem, Sem],
    anomalies: [t.crumbQuality, t.titleAnomalies, Anomalies],
    servicenow: [t.crumbItsm, t.titleServiceNow, ServiceNow],
  }
  const [crumb, title, View] = pages[view] || pages.overview

  return (
    <div className="app">
      <aside className={`side${menu ? ' open' : ''}`}>
        <div className="brand">
          <div className="mark"><span>4C</span></div>
          <div><b>Materials Copilot</b><small>Snowflake Cortex · 4Cr13</small></div>
        </div>
        <nav className="nav">
          <div className="group">{t.navStart}</div>
          <Nav href="#/overview" id="overview" view={view} label={t.navOverview} />
          <div className="group">{t.navQuality}</div>
          <Nav href="#/chat" id="chat" view={view} label={t.navChat} live={t.live} />
          <Nav href="#/groups" id="groups" view={view} label={t.navGroups} />
          <Nav href="#/sem" id="sem" view={view} label={t.navSem} />
          <Nav href="#/anomalies" id="anomalies" view={view} label={t.navAnomalies} />
          <div className="group">{t.navItsm}</div>
          <Nav href="#/servicenow" id="servicenow" view={view} label={t.navServiceNow} />
        </nav>
        <div className="foot">
          <div className="row">
            <button className="toggle" type="button" onClick={() => applyTheme(theme === 'dark' ? 'light' : 'dark')}>
              {theme === 'dark' ? t.lightTheme : t.darkTheme}
            </button>
            <a href="https://github.com/Shyam-Gupta-Chiliveri/Snowflake-Cortex-Materials-Copilot" target="_blank" rel="noreferrer">GitHub</a>
          </div>
        </div>
      </aside>
      <div className="main">
        <header className="top">
          <button className="toggle menu-btn" type="button" onClick={() => setMenu((m) => !m)}>{t.menu}</button>
          <div>
            <div className="crumb">{crumb}</div>
            <h1>{title}</h1>
          </div>
          <div className="spacer" />
          <LanguageSwitch />
        </header>
        <section className="view">
          <View />
        </section>
      </div>
    </div>
  )
}

function Nav({ href, id, view, label, live }) {
  return (
    <a href={href} className={view === id ? 'active' : ''}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d={ICONS[id]} /></svg>
      {label}
      {live ? <span className="chip pos" style={{ marginLeft: 'auto' }}>{live}</span> : null}
    </a>
  )
}
