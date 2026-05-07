import { useState, useMemo } from 'react'
import { useApp } from '../store/AppContext'
import StatusBadge from '../components/StatusBadge'
import TaskModal from '../components/TaskModal'

export default function TaskList() {
  const { state, dispatch } = useApp()
  const { tasks, masters } = state

  const [filters, setFilters] = useState({ status: '', assignee: '', category: '' })
  const [sort, setSort] = useState({ key: 'id', dir: 'asc' })
  const [modalTask, setModalTask] = useState(null)

  const filtered = useMemo(() => {
    let result = tasks.filter(t => {
      if (filters.status   && t.status !== filters.status) return false
      if (filters.assignee && !t.assignees.includes(filters.assignee)) return false
      if (filters.category && t.category !== filters.category) return false
      return true
    })
    return [...result].sort((a, b) => {
      let av = Array.isArray(a[sort.key]) ? a[sort.key].join(',') : a[sort.key]
      let bv = Array.isArray(b[sort.key]) ? b[sort.key].join(',') : b[sort.key]
      if (av < bv) return sort.dir === 'asc' ? -1 : 1
      if (av > bv) return sort.dir === 'asc' ?  1 : -1
      return 0
    })
  }, [tasks, filters, sort])

  function handleSort(key) {
    setSort(prev => prev.key === key
      ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
      : { key, dir: 'asc' })
  }

  function sortIcon(key) {
    if (sort.key !== key) return ' ↕'
    return sort.dir === 'asc' ? ' ↑' : ' ↓'
  }

  function handleDelete(id) {
    if (confirm('このタスクを削除しますか？')) dispatch({ type: 'DELETE_TASK', payload: id })
  }

  function handleSave(task) {
    dispatch({ type: task.id ? 'UPDATE_TASK' : 'ADD_TASK', payload: task })
    setModalTask(null)
  }

  const hasFilter = filters.status || filters.assignee || filters.category

  return (
    <div className="task-list">
      <div className="toolbar">
        <div className="filters">
          <select value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}>
            <option value="">ステータス: すべて</option>
            {masters.statuses.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={filters.assignee} onChange={e => setFilters(f => ({ ...f, assignee: e.target.value }))}>
            <option value="">担当: すべて</option>
            {masters.assignees.map(a => <option key={a} value={a}>{a}</option>)}
          </select>
          <select value={filters.category} onChange={e => setFilters(f => ({ ...f, category: e.target.value }))}>
            <option value="">カテゴリ: すべて</option>
            {masters.categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          {hasFilter && (
            <button className="btn-ghost" onClick={() => setFilters({ status: '', assignee: '', category: '' })}>
              クリア
            </button>
          )}
        </div>
        <button className="btn-primary" onClick={() => setModalTask({})}>＋ タスク追加</button>
      </div>

      <div className="table-wrapper">
        <table className="task-table">
          <thead>
            <tr>
              <th className="sortable" onClick={() => handleSort('id')}>#{ sortIcon('id')}</th>
              <th className="sortable" onClick={() => handleSort('status')}>ステータス{sortIcon('status')}</th>
              <th className="sortable" onClick={() => handleSort('assignees')}>担当{sortIcon('assignees')}</th>
              <th className="sortable" onClick={() => handleSort('startDate')}>開始予定日{sortIcon('startDate')}</th>
              <th className="sortable" onClick={() => handleSort('dueDate')}>完了予定日{sortIcon('dueDate')}</th>
              <th className="sortable" onClick={() => handleSort('category')}>カテゴリ{sortIcon('category')}</th>
              <th>内容</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(task => (
              <tr key={task.id} className={`row-${task.status}`}>
                <td className="col-id">{task.id}</td>
                <td><StatusBadge status={task.status} /></td>
                <td>{task.assignees.join(', ')}</td>
                <td className="col-date">{task.startDate}</td>
                <td className="col-date">{task.dueDate}</td>
                <td><span className="category-tag">{task.category}</span></td>
                <td className="col-content">{task.content}</td>
                <td className="col-actions">
                  <button className="btn-icon" onClick={() => setModalTask(task)} title="編集">✏️</button>
                  <button className="btn-icon btn-danger" onClick={() => handleDelete(task.id)} title="削除">🗑️</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={8} className="empty">タスクがありません</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="task-summary">
        {filtered.length} 件表示
        {masters.statuses.map(s => {
          const count = filtered.filter(t => t.status === s).length
          return count > 0 ? (
            <span key={s} className="summary-badge">
              <StatusBadge status={s} /> {count}件
            </span>
          ) : null
        })}
      </div>

      {modalTask !== null && (
        <TaskModal
          task={modalTask}
          masters={masters}
          onSave={handleSave}
          onClose={() => setModalTask(null)}
        />
      )}
    </div>
  )
}
