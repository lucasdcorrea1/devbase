import { useState, useEffect, useCallback } from 'react'
import type { DockerContainer } from '../types'

function stateClass(state: string) {
  if (state === 'running') return 'running'
  if (state === 'paused')  return 'paused'
  return 'exited'
}

function stateBadge(state: string) {
  if (state === 'running') return 'badge-green'
  if (state === 'paused')  return 'badge-yellow'
  return 'badge-red'
}

export default function DockerPanel() {
  const [containers, setContainers] = useState<DockerContainer[]>([])
  const [loading, setLoading]  = useState(false)
  const [err, setErr]          = useState<string | null>(null)
  const [busy, setBusy]        = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true); setErr(null)
    const data = await window.devbase.dockerList()
    if ('error' in data) setErr((data as { error: string }).error)
    else setContainers(data as DockerContainer[])
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
    const t = setInterval(load, 8000)
    return () => clearInterval(t)
  }, [load])

  async function act(action: string, id: string) {
    setBusy(id + action)
    await window.devbase.dockerAction(action, id)
    await load()
    setBusy(null)
  }

  const running = containers.filter(c => c.State === 'running').length
  const stopped = containers.filter(c => c.State !== 'running').length

  return (
    <div className="panel">
      <div className="panel-header">
        <div className="ph-left">
          <span className="panel-title">Docker</span>
          <span className="badge badge-green">{running} running</span>
          {stopped > 0 && <span className="badge badge-red">{stopped} stopped</span>}
        </div>
        <button className="btn btn-ghost icon-btn" onClick={load} disabled={loading} title="Atualizar">
          {loading ? <span className="spinner" /> : '↻'}
        </button>
      </div>

      {err && <div className="error-banner">⚠ Docker não acessível — verifique se o daemon está rodando. <code>{err}</code></div>}

      <div className="panel-body">
        <div className="container-list">
          {containers.length === 0 && !loading && !err && (
            <div className="empty-state">
              <span className="empty-icon">🐳</span>
              <span>Nenhum container encontrado</span>
            </div>
          )}
          {containers.map(c => {
            const name = c.Names.replace(/^\//, '')
            const sc   = stateClass(c.State)
            return (
              <div key={c.ID} className={`container-row ${sc}`}>
                <div className={`status-dot ${sc}`} />
                <div className="ctr-info">
                  <span className="ctr-name">{name}</span>
                  <span className="ctr-image">{c.Image}</span>
                  {c.Ports && <span className="ctr-ports">{c.Ports}</span>}
                </div>
                <div className="ctr-mid">
                  <span className={`badge ${stateBadge(c.State)}`}>{c.State}</span>
                  <span className="ctr-uptime">{c.Status}</span>
                </div>
                <div className="ctr-actions">
                  {c.State === 'running' ? (
                    <>
                      <button
                        className="btn btn-xs btn-danger"
                        disabled={busy === c.ID + 'stop'}
                        onClick={() => act('stop', c.ID)}
                      >Stop</button>
                      <button
                        className="btn btn-xs btn-ghost"
                        disabled={busy === c.ID + 'restart'}
                        onClick={() => act('restart', c.ID)}
                      >Restart</button>
                    </>
                  ) : (
                    <button
                      className="btn btn-xs btn-success"
                      disabled={busy === c.ID + 'start'}
                      onClick={() => act('start', c.ID)}
                    >Start</button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
