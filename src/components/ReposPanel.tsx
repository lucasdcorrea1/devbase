import { useState, useEffect } from 'react'
import type { GithubRepo, LocalProject } from '../types'

const LANG_COLORS: Record<string, string> = {
  TypeScript: '#3178c6', JavaScript: '#f7df1e', Go: '#00add8',
  Python: '#3776ab', 'C#': '#28a745', HTML: '#e34f26',
  CSS: '#7c3aed', Dockerfile: '#384d54', Rust: '#dea584',
  Java: '#b07219', Kotlin: '#7f52ff', Swift: '#ff5533',
}

function ago(date: string): string {
  const d = Math.floor((Date.now() - new Date(date).getTime()) / 86400000)
  if (d === 0) return 'hoje'
  if (d === 1) return 'ontem'
  if (d < 7) return `${d}d`
  if (d < 30) return `${Math.floor(d / 7)}sem`
  if (d < 365) return `${Math.floor(d / 30)}m`
  return `${Math.floor(d / 365)}a`
}

export default function ReposPanel() {
  const [view, setView] = useState<'github' | 'local'>('github')
  const [repos, setRepos]   = useState<GithubRepo[]>([])
  const [locals, setLocals] = useState<LocalProject[]>([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => {
    if (view === 'github') loadGithub()
    else loadLocal()
  }, [view])

  async function loadGithub() {
    setLoading(true); setErr(null)
    const s = await window.devbase.getSettings()
    const data = await window.devbase.githubRepos(s.githubUsername)
    if ('error' in data) setErr(data.error)
    else setRepos(data as GithubRepo[])
    setLoading(false)
  }

  async function loadLocal() {
    setLoading(true); setErr(null)
    const s = await window.devbase.getSettings()
    const data = await window.devbase.listProjects(s.devProjectsRoot)
    if ('error' in data) setErr((data as { error: string }).error)
    else setLocals(data as LocalProject[])
    setLoading(false)
  }

  const q = search.toLowerCase()
  const filteredRepos = repos.filter(r =>
    r.name.toLowerCase().includes(q) || (r.description || '').toLowerCase().includes(q)
  )
  const filteredLocals = locals.filter(l => l.name.toLowerCase().includes(q))

  return (
    <div className="panel">
      <div className="panel-header">
        <div className="ph-left">
          <span className="panel-title">Repositórios</span>
          <div className="tab-group">
            <button className={`tab ${view === 'github' ? 'active' : ''}`} onClick={() => setView('github')}>
              GitHub
            </button>
            <button className={`tab ${view === 'local' ? 'active' : ''}`} onClick={() => setView('local')}>
              Local
            </button>
          </div>
        </div>
        <div className="ph-right">
          <div className="search-bar">
            <span className="search-icon">⌕</span>
            <input
              className="search-input"
              placeholder="Buscar..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <button className="btn btn-ghost icon-btn" onClick={view === 'github' ? loadGithub : loadLocal} title="Atualizar">
            {loading ? <span className="spinner" /> : '↻'}
          </button>
        </div>
      </div>

      {err && <div className="error-banner">⚠ {err}</div>}

      <div className="panel-body">
        {view === 'github' && (
          <div className="card-grid">
            {filteredRepos.map(r => (
              <div key={r.name} className="repo-card">
                <div className="rc-top">
                  <span className="rc-name">{r.name}</span>
                  {r.isPrivate && <span className="badge badge-dim">private</span>}
                </div>
                {r.description && <p className="rc-desc">{r.description}</p>}
                <div className="rc-meta">
                  {r.primaryLanguage && (
                    <span className="rc-lang">
                      <span className="lang-dot" style={{ background: LANG_COLORS[r.primaryLanguage.name] ?? '#94a3b8' }} />
                      {r.primaryLanguage.name}
                    </span>
                  )}
                  <span className="rc-time">{ago(r.updatedAt)}</span>
                  {r.stargazerCount > 0 && <span className="rc-stars">★ {r.stargazerCount}</span>}
                </div>
                <div className="rc-actions">
                  <button className="btn btn-ghost btn-xs" onClick={() => window.devbase.openGitHub(r.url)}>GitHub</button>
                  <button className="btn btn-ghost btn-xs" onClick={() => window.devbase.openVSCode(`D:/Development/${r.name}`)}>VS Code</button>
                  <button className="btn btn-ghost btn-xs" onClick={() => window.devbase.openTerminal(`D:/Development/${r.name}`)}>Terminal</button>
                  <button className="btn btn-claude btn-xs" onClick={() => window.devbase.openClaude(`D:/Development/${r.name}`)}>
                    ◈ Claude
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {view === 'local' && (
          <div className="card-grid">
            {filteredLocals.map(l => (
              <div key={l.name} className="repo-card">
                <div className="rc-top">
                  <span className="rc-name">{l.name}</span>
                  {l.gitRemote && <span className="badge badge-green">git</span>}
                </div>
                {l.lastCommit && <p className="rc-desc rc-commit">{l.lastCommit}</p>}
                <div className="rc-actions">
                  <button className="btn btn-ghost btn-xs" onClick={() => window.devbase.openExplorer(l.path)}>📁 Pasta</button>
                  <button className="btn btn-ghost btn-xs" onClick={() => window.devbase.openTerminal(l.path)}>Terminal</button>
                  <button className="btn btn-ghost btn-xs" onClick={() => window.devbase.openVSCode(l.path)}>VS Code</button>
                  <button className="btn btn-claude btn-xs" onClick={() => window.devbase.openClaude(l.path)}>
                    ◈ Claude
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
