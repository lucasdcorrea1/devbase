import { useState, useEffect } from 'react'
import type { Settings } from '../types'

const DEFAULT: Settings = {
  expoProjectPath: 'D:\\Development',
  devProjectsRoot: 'D:\\Development',
  githubUsername: 'lucasdcorrea1',
}

export default function SettingsPanel() {
  const [cfg, setCfg]           = useState<Settings>(DEFAULT)
  const [autoStart, setAutoStart] = useState(false)
  const [saved, setSaved]         = useState(false)

  useEffect(() => {
    window.devbase.getSettings().then(setCfg)
    window.devbase.getAutoStart().then(setAutoStart)
  }, [])

  async function save() {
    await window.devbase.setSettings(cfg)
    setSaved(true); setTimeout(() => setSaved(false), 2000)
  }

  async function toggleAutoStart(e: React.ChangeEvent<HTMLInputElement>) {
    const v = await window.devbase.setAutoStart(e.target.checked)
    setAutoStart(v)
  }

  function field(label: string, hint: string, key: keyof Settings) {
    return (
      <div className="settings-row">
        <div className="settings-label">
          <div className="settings-name">{label}</div>
          <div className="settings-hint">{hint}</div>
        </div>
        <input
          className="input settings-input"
          value={cfg[key] as string}
          onChange={e => setCfg(s => ({ ...s, [key]: e.target.value }))}
        />
      </div>
    )
  }

  return (
    <div className="panel settings-panel">
      <div className="panel-header">
        <span className="panel-title">Configurações</span>
      </div>

      <div className="panel-body settings-body">
        <section className="settings-section">
          <div className="settings-section-title">Geral</div>

          <div className="settings-row">
            <div className="settings-label">
              <div className="settings-name">Iniciar com o Windows</div>
              <div className="settings-hint">Abrir DevBase automaticamente ao ligar o PC</div>
            </div>
            <label className="toggle">
              <input type="checkbox" checked={autoStart} onChange={toggleAutoStart} />
              <span className="toggle-slider" />
            </label>
          </div>

          {field('GitHub Username', 'Para buscar seus repositórios públicos e privados', 'githubUsername')}
        </section>

        <section className="settings-section">
          <div className="settings-section-title">Projetos</div>
          {field('Pasta de projetos', 'Raiz dos seus projetos locais', 'devProjectsRoot')}
          {field('Projeto Expo', 'Caminho do app React Native para testar no iPhone', 'expoProjectPath')}
        </section>

        <div className="settings-footer">
          <button className="btn btn-primary" onClick={save}>
            {saved ? '✓ Salvo!' : 'Salvar configurações'}
          </button>
        </div>
      </div>
    </div>
  )
}
