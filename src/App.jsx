import { useState } from 'react'
import { AppProvider } from './store/AppContext'
import TaskList from './pages/TaskList'
import GanttChart from './pages/GanttChart'
import MasterPage from './pages/MasterPage'

const TABS = [
  { id: 'tasks',   label: '📋 タスク一覧' },
  { id: 'gantt',   label: '📅 ガントチャート' },
  { id: 'masters', label: '⚙️ マスタ管理' },
]

function AppContent() {
  const [tab, setTab] = useState('tasks')
  return (
    <div className="app">
      <header className="app-header">
        <h1>タスク管理</h1>
        <nav className="tab-nav">
          {TABS.map(t => (
            <button
              key={t.id}
              className={`tab-btn${tab === t.id ? ' active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>
      <main className="app-main">
        {tab === 'tasks'   && <TaskList />}
        {tab === 'gantt'   && <GanttChart />}
        {tab === 'masters' && <MasterPage />}
      </main>
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  )
}
