import { createContext, useContext, useReducer, useEffect } from 'react'

const AppContext = createContext(null)

const initialMasters = {
  statuses: ['完了', '対応中', '未対応'],
  assignees: ['渡部', '中島', '三浦', '淡島'],
  categories: ['国際音声', '販促2部', 'クリ菅'],
}

const initialTasks = [
  { id: 1,  status: '完了',   assignees: ['渡部'],        startDate: '2026-04-28', dueDate: '2026-05-01', category: '国際音声', content: '機能定義書改修（ヒアリングシート #121〜126）' },
  { id: 2,  status: '対応中', assignees: ['中島'],        startDate: '2026-05-01', dueDate: '2026-05-08', category: '国際音声', content: 'セキュリティ設定（ヒアリングシート #120）' },
  { id: 3,  status: '完了',   assignees: ['三浦'],        startDate: '2026-04-28', dueDate: '2026-05-03', category: '販促2部', content: '印刷範囲外に記載のあるPPTファイルを別ファイルに書き写してPDF化' },
  { id: 4,  status: '対応中', assignees: ['渡部'],        startDate: '2026-04-28', dueDate: '2026-05-01', category: '販促2部', content: '#3でPDF化したファイルでCRC実施' },
  { id: 5,  status: '完了',   assignees: ['中島'],        startDate: '2026-04-25', dueDate: '2026-04-29', category: 'クリ菅', content: '淡島さん開発のCRC画面のシステム反映' },
  { id: 6,  status: '完了',   assignees: ['渡部'],        startDate: '2026-04-25', dueDate: '2026-04-29', category: 'クリ菅', content: '#5のテスト用にCRRをdxr環境に設定' },
  { id: 7,  status: '完了',   assignees: ['渡部'],        startDate: '2026-04-27', dueDate: '2026-04-29', category: 'クリ菅', content: '#6の完了後に動作確認' },
  { id: 8,  status: '対応中', assignees: ['淡島', '中島'], startDate: '2026-04-30', dueDate: '2026-05-07', category: 'クリ菅', content: '#7の結果として動作不良対応' },
  { id: 9,  status: '未対応', assignees: ['渡部', '三浦'], startDate: '2026-05-07', dueDate: '2026-05-08', category: 'クリ菅', content: '#8の対応後に#5の最終動作確認' },
  { id: 10, status: '未対応', assignees: ['渡部'],        startDate: '2026-05-06', dueDate: '2026-05-08', category: 'クリ菅', content: '古いCRR記述の素材に対して、新CRRでの指摘が入らないことを確認' },
  { id: 11, status: '対応中', assignees: ['三浦'],        startDate: '2026-05-01', dueDate: '2026-05-07', category: 'クリ菅', content: '概算見積書の機能一覧作成' },
  { id: 12, status: '未対応', assignees: ['中島'],        startDate: '2026-05-07', dueDate: '2026-05-08', category: 'クリ菅', content: '#11の各機能の工数を算出' },
  { id: 13, status: '未対応', assignees: ['三浦'],        startDate: '2026-05-08', dueDate: '2026-05-11', category: 'クリ菅', content: '#12を元に概算見積書を作成して提出' },
]

function reducer(state, action) {
  switch (action.type) {
    case 'ADD_TASK': {
      const newId = state.tasks.length > 0 ? Math.max(...state.tasks.map(t => t.id)) + 1 : 1
      return { ...state, tasks: [...state.tasks, { ...action.payload, id: newId }] }
    }
    case 'UPDATE_TASK':
      return { ...state, tasks: state.tasks.map(t => t.id === action.payload.id ? action.payload : t) }
    case 'DELETE_TASK':
      return { ...state, tasks: state.tasks.filter(t => t.id !== action.payload) }
    case 'ADD_MASTER_ITEM': {
      const { key, value } = action.payload
      return { ...state, masters: { ...state.masters, [key]: [...state.masters[key], value] } }
    }
    case 'UPDATE_MASTER_ITEM': {
      const { key, oldValue, newValue } = action.payload
      const newItems = state.masters[key].map(v => v === oldValue ? newValue : v)
      let newTasks = state.tasks
      if (key === 'statuses') newTasks = state.tasks.map(t => t.status === oldValue ? { ...t, status: newValue } : t)
      if (key === 'assignees') newTasks = state.tasks.map(t => ({ ...t, assignees: t.assignees.map(a => a === oldValue ? newValue : a) }))
      if (key === 'categories') newTasks = state.tasks.map(t => t.category === oldValue ? { ...t, category: newValue } : t)
      return { ...state, tasks: newTasks, masters: { ...state.masters, [key]: newItems } }
    }
    case 'DELETE_MASTER_ITEM': {
      const { key, value } = action.payload
      return { ...state, masters: { ...state.masters, [key]: state.masters[key].filter(v => v !== value) } }
    }
    default:
      return state
  }
}

const STORAGE_KEY = 'task-manager-data'

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) return JSON.parse(saved)
    } catch {}
    return { tasks: initialTasks, masters: initialMasters }
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>
}

export function useApp() {
  return useContext(AppContext)
}
