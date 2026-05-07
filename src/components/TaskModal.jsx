import { useState } from 'react'
import StatusBadge from './StatusBadge'

export default function TaskModal({ task, masters, onSave, onClose }) {
  const isNew = !task.id
  const [form, setForm] = useState({
    status:    task.status    || masters.statuses[0],
    assignees: task.assignees || [],
    startDate: task.startDate || '',
    dueDate:   task.dueDate   || '',
    category:  task.category  || masters.categories[0],
    content:   task.content   || '',
  })

  function set(key, val) {
    setForm(f => ({ ...f, [key]: val }))
  }

  function toggleAssignee(a) {
    setForm(f => ({
      ...f,
      assignees: f.assignees.includes(a) ? f.assignees.filter(x => x !== a) : [...f.assignees, a],
    }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.content.trim()) return alert('内容を入力してください')
    if (!form.startDate)      return alert('開始予定日を入力してください')
    if (!form.dueDate)        return alert('完了予定日を入力してください')
    if (form.assignees.length === 0) return alert('担当者を選択してください')
    onSave({ ...task, ...form })
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>{isNew ? 'タスク追加' : 'タスク編集'}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">

          <div className="form-group">
            <label>ステータス</label>
            <div className="status-options">
              {masters.statuses.map(s => (
                <label key={s} className={`status-option ${form.status === s ? 'selected' : ''}`}>
                  <input type="radio" name="status" value={s} checked={form.status === s} onChange={() => set('status', s)} />
                  <StatusBadge status={s} />
                </label>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>担当者</label>
            <div className="assignee-options">
              {masters.assignees.map(a => (
                <label key={a} className={`assignee-chip ${form.assignees.includes(a) ? 'selected' : ''}`}>
                  <input type="checkbox" checked={form.assignees.includes(a)} onChange={() => toggleAssignee(a)} />
                  {a}
                </label>
              ))}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>開始予定日</label>
              <input type="date" value={form.startDate} onChange={e => set('startDate', e.target.value)} required />
            </div>
            <div className="form-group">
              <label>完了予定日</label>
              <input type="date" value={form.dueDate} onChange={e => set('dueDate', e.target.value)} required />
            </div>
          </div>

          <div className="form-group">
            <label>カテゴリ</label>
            <select value={form.category} onChange={e => set('category', e.target.value)}>
              {masters.categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label>内容</label>
            <textarea value={form.content} onChange={e => set('content', e.target.value)} rows={3} required />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-ghost" onClick={onClose}>キャンセル</button>
            <button type="submit" className="btn-primary">{isNew ? '追加' : '保存'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}
