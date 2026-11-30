import { useState } from 'react'
import TitleBar from './components/TitleBar'
import Sidebar from './components/Sidebar'
import ReposPanel from './components/ReposPanel'
import DockerPanel from './components/DockerPanel'
import ExpoPanel from './components/ExpoPanel'
import SettingsPanel from './components/SettingsPanel'
import type { Page } from './types'

export default function App() {
  const [page, setPage] = useState<Page>('repos')

  return (
    <div className="app">
      <TitleBar />
      <div className="shell">
        <Sidebar page={page} onNavigate={setPage} />
        <main className="stage">
          <div className="page-card">
            {page === 'repos'    && <ReposPanel />}
            {page === 'docker'   && <DockerPanel />}
            {page === 'expo'     && <ExpoPanel />}
            {page === 'settings' && <SettingsPanel />}
          </div>
        </main>
      </div>
    </div>
  )
}
