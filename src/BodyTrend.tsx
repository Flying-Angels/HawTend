import { useEffect, useRef, useState } from 'react'
import type { BodyMetric, BodyRecord } from './model'
import { bodyMetrics, bodyValue } from './body'
import { calendarTime, shiftCalendarMonth } from './calendar-picker'

export function BodyTrend({ records, active, choose, today }: { records: BodyRecord[]; active: BodyMetric; choose: (metric: BodyMetric) => void; today: string }) {
  const [months, setMonths] = useState(3), [selected, select] = useState(''), [width, setWidth] = useState(700)
  const plot = useRef<HTMLDivElement>(null)
  const currentMetric = bodyMetrics.find(m => m.id === active)!
  const metrics = bodyMetrics.filter(m => m.group === currentMetric.group)
  const recent = records.filter(r => r.date <= today && (months === 0 || r.date >= shiftCalendarMonth(today, -months)))
  const points = recent.filter(r => metrics.some(m => r.values[m.id] !== undefined)).sort((a, b) => a.date.localeCompare(b.date))
  const current = points.find(p => p.date === selected) ?? points.at(-1)
  const measured = recent.filter(r => r.values[active] !== undefined).sort((a, b) => a.date.localeCompare(b.date))
  const latest = measured.at(-1), previous = measured.at(-2)
  const delta = latest && previous ? latest.values[active]! - previous.values[active]! : null
  useEffect(() => {
    const observer = new ResizeObserver(entries => setWidth(Math.max(200, entries[0].contentRect.width)))
    if (plot.current) observer.observe(plot.current)
    return () => observer.disconnect()
  }, [])
  const values = points.flatMap(p => metrics.flatMap(m => p.values[m.id] === undefined ? [] : [p.values[m.id]!]))
  const smallest = Math.min(...values), largest = Math.max(...values)
  const padding = Math.max((largest - smallest) * .15, 1)
  const min = Math.max(0, smallest - padding), max = largest + padding
  const left = 48, right = width - 18, top = 24, bottom = 232
  const firstTime = points.length ? calendarTime(points[0].date) : 0
  const lastTime = points.length ? calendarTime(points.at(-1)!.date) : 0
  const x = (date: string) => firstTime === lastTime ? (left + right) / 2 : left + (calendarTime(date) - firstTime) / (lastTime - firstTime) * (right - left)
  const y = (value: number) => bottom - (value - min) / (max - min) * (bottom - top)
  const inspect = (clientX: number) => {
    if (!points.length) return
    const target = clientX - plot.current!.getBoundingClientRect().left
    select(points.reduce((best, point) => Math.abs(x(point.date) - target) < Math.abs(x(best.date) - target) ? point : best).date)
  }
  return <section className="body-trend" aria-label="身体变化曲线">
    <div className="body-section-heading"><h2>让变化慢慢显现</h2><div className="body-ranges" role="group" aria-label="身体曲线时间范围">{[{ n: 3, text: '近 3 个月' }, { n: 12, text: '近 1 年' }, { n: 0, text: '全部' }].map(r => <button key={r.n} aria-pressed={months === r.n} onClick={() => { setMonths(r.n); select('') }}>{r.text}</button>)}</div></div>
    <div className="body-group-tabs" role="group" aria-label="身体曲线指标">{['体重', '上身围度', '大腿围', '小腿围'].map(group => <button key={group} aria-pressed={currentMetric.group === group} onClick={() => { choose(bodyMetrics.find(m => m.group === group)!.id); select('') }}>{group}</button>)}</div>
    <div className="body-trend-summary">
      <div><span>{currentMetric.label}{latest ? ` · ${latest.date.replaceAll('-', '.')}` : ''}</span><strong>{latest ? bodyValue(latest.values[active]!) : '尚未记录'}{latest && <small> {currentMetric.unit}</small>}</strong></div>
      {delta !== null && <div><span>较上次测量</span><b>{delta > 0 ? '+' : ''}{bodyValue(delta)} {currentMetric.unit}</b></div>}
    </div>
    <div ref={plot} className="body-trend-plot" tabIndex={points.length ? 0 : undefined} role="group" aria-label="身体曲线，左右键查看测量日期"
      onPointerMove={e => { if (e.pointerType === 'mouse' && !e.buttons) inspect(e.clientX) }} onPointerDown={e => inspect(e.clientX)}
      onKeyDown={e => {
        if (!current || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
        e.preventDefault()
        const index = points.indexOf(current)
        const next = e.key === 'Home' ? 0 : e.key === 'End' ? points.length - 1 : Math.max(0, Math.min(points.length - 1, index + (e.key === 'ArrowLeft' ? -1 : 1)))
        select(points[next].date)
      }}>
      {current ? <svg viewBox={`0 0 ${width} 275`} role="img" aria-label={`${currentMetric.group}随测量日期的变化，单位${currentMetric.unit}`}>
        {[0, .5, 1].map(fraction => <g key={fraction}><line x1={left} x2={right} y1={y(min + (max - min) * fraction)} y2={y(min + (max - min) * fraction)} stroke="var(--line)" /><text x={left - 8} y={y(min + (max - min) * fraction) + 4} textAnchor="end">{bodyValue(min + (max - min) * fraction)}</text></g>)}
        {metrics.map(metric => {
          const series = points.filter(p => p.values[metric.id] !== undefined)
          return <g key={metric.id} data-metric={metric.id} stroke={metric.color} fill={metric.color}>
            <polyline points={series.map(p => `${x(p.date)},${y(p.values[metric.id]!)}`).join(' ')} fill="none" strokeWidth={active === metric.id ? 3 : 1.7} />
            {series.map(p => <circle key={p.date} cx={x(p.date)} cy={y(p.values[metric.id]!)} r={p.date === current.date ? 4.5 : 3} stroke="var(--surface)" strokeWidth="1.5"><title>{p.date} · {metric.label} {bodyValue(p.values[metric.id]!)} {metric.unit}</title></circle>)}
          </g>
        })}
        <line x1={x(current.date)} x2={x(current.date)} y1={top} y2={bottom} stroke="var(--muted)" opacity=".3" />
        {[...new Set([points[0].date, points.at(-1)!.date])].map((date, i) => <text key={date} x={x(date)} y={bottom + 28} textAnchor={points.length === 1 ? 'middle' : i === 0 ? 'start' : 'end'}>{date.replaceAll('-', '.')}</text>)}
      </svg> : <p className="body-trend-empty">这段时间还没有{currentMetric.group}记录。填写一次测量后，这里会留下起点。</p>}
    </div>
    <div className="body-trend-detail" aria-live="polite"><span>{current ? `${current.date.replaceAll('-', '.')} · 实测` : currentMetric.unit}</span>{metrics.map(metric => <button key={metric.id} type="button" aria-pressed={active === metric.id} onClick={() => choose(metric.id)}><i style={{ background: metric.color }} />{metric.label}<strong>{current?.values[metric.id] === undefined ? '未测量' : `${bodyValue(current.values[metric.id]!)} ${metric.unit}`}</strong></button>)}</div>
    <p className="body-fine-print">实线连接测量点，中间日期未记录。体重与围度按各自单位展示，纵轴随实测范围调整。</p>
  </section>
}
