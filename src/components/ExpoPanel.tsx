import { useState, useEffect, useRef } from 'react'

type Status = 'stopped' | 'starting' | 'running'

function strip(s: string): string {
  return s.replace(/\x1B\[[0-9;]*[mGKHFJABCDSTu]/g, '')
}

export default function ExpoPanel() {
  const [status, setStatus] = useState<Status>('stopped')
  const [projectPath, setProjectPath] = useState('')
  const [lines, setLines]   = useState<string[]>([])
  const termRef = useRef<HTMLPreElement>(null)

  useEffect(() => {
    window.devbase.getSettings().then(s => setProjectPath(s.expoProjectPath))
    window.devbase.expoStatus().then(r => setStatus(r.running ? 'running' : 'stopped'))

    const offOut    = window.devbase.onExpoOutput(data => setLines(p => [...p, strip(data)]))
    const offStatus = window.devbase.onExpoStatus(s => setStatus(s as Status))
    return () => { offOut(); offStatus(); }
  }, [])

  useEffect(() => {
    if (termRef.current) termRef.current.scrollTop = termRef.current.scrollHeight
  }, [lines])

  async function start() {
    setStatus('starting'); setLines([])
    const res = await window.devbase.expoStart(projectPath)
    if ('error' in res) { setLines([res.error]); setStatus('stopped') }
  }

  async function stop() { await window.devbase.expoStop() }

  return (
    <div className="panel expo-panel">
      <div className="panel-header">
        <div className="ph-left">
          <span className="panel-title">Expo</span>
          <span className={`badge ${status === 'running' ? 'badge-green' : status === 'starting' ? 'badge-yellow' : 'badge-dim'}`}>
            {status}
          </span>
        </div>
        <div className="ph-right">
          {lines.length > 0 && (
            <button className="btn btn-ghost btn-xs" onClick={() => setLines([])}>Limpar</button>
          )}
          {status !== 'running' ? (
            <button
              className="btn btn-primary"
              onClick={start}
              disabled={status === 'starting' || !projectPath.trim()}
            >
              {status === 'starting'
                ? <><span className="spinner" /> Iniciando…</>
                : '▶ Start Expo'}
            </button>
          ) : (
            <button className="btn btn-danger" onClick={stop}>⏹ Stop</button>
          )}
        </div>
      </div>

      <div className="expo-path-row">
        <span className="expo-path-label">📁 Projeto</span>
        <input
          className="input expo-path-input"
          value={projectPath}
          onChange={e => setProjectPath(e.target.value)}
          placeholder="Caminho do projeto Expo…"
          disabled={status === 'running' || status === 'starting'}
        />
      </div>

      {lines.length === 0 ? (
        <div className="expo-empty">
          <div className="expo-empty-icon">📱</div>
          <div className="expo-empty-title">Expo parado</div>
          <div className="expo-empty-hint">Configure o caminho do projeto e clique em Start Expo.<br />O app abre com tunnel — use o QR code no Expo Go no iPhone.</div>
        </div>
      ) : (
        <pre className="expo-terminal" ref={termRef}>
          {lines.join('')}
        </pre>
      )}
    </div>
  )
}
