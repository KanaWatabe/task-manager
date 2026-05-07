import { useMemo } from 'react'
import { useApp } from '../store/AppContext'

const STATUS_COLORS = {
  '完了':   '#22c55e',
  '対応中': '#f59e0b',
  '未対応': '#ef4444',
}

const COL_W = 36
const LABEL_W = 300
const ROW_H = 38
const HEADER_H = 64

function parseDate(str) {
  return new Date(str + 'T00:00:00')
}

function getDayRange(min, max) {
  const dates = []
  const cur = new Date(min)
  while (cur <= max) {
    dates.push(new Date(cur))
    cur.setDate(cur.getDate() + 1)
  }
  return dates
}

export default function GanttChart() {
  const { state } = useApp()
  const { tasks } = state

  const today = useMemo(() => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    return d
  }, [])

  const { dates, minDate } = useMemo(() => {
    if (tasks.length === 0) return { dates: [], minDate: null }
    const all = tasks.flatMap(t => [
      parseDate(t.startDate || t.dueDate),
      parseDate(t.dueDate),
    ])
    const minD = new Date(Math.min(...all))
    const maxD = new Date(Math.max(...all))
    minD.setDate(minD.getDate() - 2)
    maxD.setDate(maxD.getDate() + 3)
    return { dates: getDayRange(minD, maxD), minDate: minD }
  }, [tasks])

  function dayOffset(dateStr) {
    if (!dateStr || !minDate) return 0
    return Math.round((parseDate(dateStr) - minDate) / 86400000)
  }

  // Group dates into months for the top header
  const months = useMemo(() => {
    const result = []
    dates.forEach((d, i) => {
      const key = `${d.getFullYear()}-${d.getMonth()}`
      if (!result.length || result[result.length - 1].key !== key) {
        result.push({ key, label: `${d.getFullYear()}年${d.getMonth() + 1}月`, startIdx: i, count: 1 })
      } else {
        result[result.length - 1].count++
      }
    })
    return result
  }, [dates])

  const todayOff = minDate ? Math.round((today - minDate) / 86400000) : -1
  const totalW = dates.length * COL_W

  if (tasks.length === 0) {
    return <div className="empty-state">タスクがありません</div>
  }

  return (
    <div className="gantt-page">
      <h2>ガントチャート</h2>

      <div className="gantt-wrap">
        {/* ── Left fixed labels ── */}
        <div className="gantt-labels" style={{ width: LABEL_W }}>
          {/* header placeholder */}
          <div className="gantt-labels-header" style={{ height: HEADER_H }}>
            <span className="gantt-col-num">#</span>
            <span>内容</span>
          </div>
          {tasks.map(task => (
            <div key={task.id} className="gantt-label-row" style={{ height: ROW_H }}>
              <span className="gantt-col-num">{task.id}</span>
              <span className="gantt-label-text" title={task.content}>{task.content}</span>
            </div>
          ))}
        </div>

        {/* ── Right scrollable timeline ── */}
        <div className="gantt-scroll">
          <div className="gantt-inner" style={{ width: totalW }}>

            {/* Month row */}
            <div className="gantt-month-row" style={{ height: 28 }}>
              {months.map(m => (
                <div key={m.key} className="gantt-month-cell" style={{ width: m.count * COL_W }}>
                  {m.label}
                </div>
              ))}
            </div>

            {/* Day row */}
            <div className="gantt-day-row" style={{ height: 36 }}>
              {dates.map((d, i) => {
                const isToday = d.getTime() === today.getTime()
                const isWeekend = d.getDay() === 0 || d.getDay() === 6
                return (
                  <div
                    key={i}
                    className={`gantt-day-cell${isToday ? ' is-today' : ''}${isWeekend ? ' is-weekend' : ''}`}
                    style={{ width: COL_W }}
                  >
                    {d.getDate()}
                  </div>
                )
              })}
            </div>

            {/* Task rows */}
            {tasks.map(task => {
              const startOff = dayOffset(task.startDate || task.dueDate)
              const endOff   = dayOffset(task.dueDate)
              const barLeft  = startOff * COL_W + 2
              const barW     = Math.max((endOff - startOff + 1) * COL_W - 4, COL_W - 4)
              const color    = STATUS_COLORS[task.status] || '#94a3b8'

              return (
                <div key={task.id} className="gantt-task-row" style={{ height: ROW_H }}>
                  {/* bg cells */}
                  {dates.map((d, i) => {
                    const isToday = d.getTime() === today.getTime()
                    const isWeekend = d.getDay() === 0 || d.getDay() === 6
                    return (
                      <div
                        key={i}
                        className={`gantt-bg-cell${isToday ? ' is-today' : ''}${isWeekend ? ' is-weekend' : ''}`}
                        style={{ width: COL_W }}
                      />
                    )
                  })}
                  {/* bar */}
                  <div
                    className="gantt-bar"
                    style={{ left: barLeft, width: barW, background: color }}
                    title={`#${task.id} ${task.content}\n${task.startDate} → ${task.dueDate}\n担当: ${task.assignees.join(', ')}`}
                  >
                    <span className="gantt-bar-label">#{task.id} {task.assignees.join('・')}</span>
                  </div>
                </div>
              )
            })}

            {/* Today marker */}
            {todayOff >= 0 && todayOff < dates.length && (
              <div
                className="today-marker"
                style={{ left: todayOff * COL_W + COL_W / 2, top: 0, bottom: 0 }}
              />
            )}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="gantt-legend">
        {Object.entries(STATUS_COLORS).map(([s, c]) => (
          <div key={s} className="legend-item">
            <div className="legend-dot" style={{ background: c }} />
            <span>{s}</span>
          </div>
        ))}
        <div className="legend-item">
          <div className="legend-dot today-dot" />
          <span>今日</span>
        </div>
      </div>
    </div>
  )
}
