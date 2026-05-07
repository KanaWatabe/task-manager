import { useState } from 'react'
import { useApp } from '../store/AppContext'
import StatusBadge from '../components/StatusBadge'

function MasterSection({ title, items, masterKey, onAdd, onUpdate, onDelete }) {
  const [newVal, setNewVal]   = useState('')
  const [editIdx, setEditIdx] = useState(null)
  const [editVal, setEditVal] = useState('')

  function handleAdd(e) {
    e.preventDefault()
    if (!newVal.trim()) return
    onAdd(masterKey, newVal.trim())
    setNewVal('')
  }

  function startEdit(i, val) {
    setEditIdx(i)
    setEditVal(val)
  }

  function commitEdit(oldVal) {
    if (editVal.trim() && editVal !== oldVal) onUpdate(masterKey, oldVal, editVal.trim())
    setEditIdx(null)
  }

  return (
    <div className="master-section">
      <h3>{title}</h3>
      <div className="master-items">
        {items.map((item, i) => (
          <div key={item} className="master-item">
            {editIdx === i ? (
              <>
                <input
                  className="master-edit-input"
                  value={editVal}
                  onChange={e => setEditVal(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') commitEdit(item); if (e.key === 'Escape') setEditIdx(null) }}
                  autoFocus
                />
                <div className="master-actions">
                  <button className="btn-primary btn-sm" onClick={() => commitEdit(item)}>保存</button>
                  <button className="btn-ghost btn-sm" onClick={() => setEditIdx(null)}>×</button>
                </div>
              </>
            ) : (
              <>
                {masterKey === 'statuses'
                  ? <StatusBadge status={item} />
                  : <span className="master-label">{item}</span>
                }
                <div className="master-actions">
                  <button className="btn-icon" onClick={() => startEdit(i, item)} title="編集">✏️</button>
                  <button className="btn-icon btn-danger" onClick={() => {
                    if (confirm(`「${item}」を削除しますか？`)) onDelete(masterKey, item)
                  }} title="削除">🗑️</button>
                </div>
              </>
            )}
          </div>
        ))}
        {items.length === 0 && <p className="master-empty">項目がありません</p>}
      </div>
      <form onSubmit={handleAdd} className="master-add-form">
        <input
          value={newVal}
          onChange={e => setNewVal(e.target.value)}
          placeholder={`新しい${title}を追加...`}
        />
        <button type="submit" className="btn-primary btn-sm">追加</button>
      </form>
    </div>
  )
}

export default function MasterPage() {
  const { state, dispatch } = useApp()
  const { masters } = state

  function onAdd(key, value)                   { dispatch({ type: 'ADD_MASTER_ITEM',    payload: { key, value } }) }
  function onUpdate(key, oldValue, newValue)   { dispatch({ type: 'UPDATE_MASTER_ITEM', payload: { key, oldValue, newValue } }) }
  function onDelete(key, value)                { dispatch({ type: 'DELETE_MASTER_ITEM', payload: { key, value } }) }

  return (
    <div className="master-page">
      <h2>マスタ管理</h2>
      <p className="master-desc">ステータス・担当者・カテゴリの項目を管理します。編集・削除すると既存タスクにも反映されます。</p>
      <div className="master-grid">
        <MasterSection title="ステータス" items={masters.statuses}   masterKey="statuses"   onAdd={onAdd} onUpdate={onUpdate} onDelete={onDelete} />
        <MasterSection title="担当者"     items={masters.assignees}  masterKey="assignees"  onAdd={onAdd} onUpdate={onUpdate} onDelete={onDelete} />
        <MasterSection title="カテゴリ"   items={masters.categories} masterKey="categories" onAdd={onAdd} onUpdate={onUpdate} onDelete={onDelete} />
      </div>
    </div>
  )
}
