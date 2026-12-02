import { useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { BodyMetric, BodyRecord } from './model'
import { bodyFields, bodyMetrics, bodyRecordFromFields, bodyValue } from './body'
import { isCalendarDay } from './calendar-picker'
import { CalendarField } from './CalendarField'
import { BodyGuide } from './BodyGuide'
import { BodyTrend } from './BodyTrend'
import { Icon } from './Icons'
import './body.css'

const draftPrefix = 'hawtend:personal-local-v1:body-draft:'
const lastDraftKey = 'hawtend:personal-local-v1:body-last-draft'
function draftFields(date: string, record?: BodyRecord, sample = false): Record<BodyMetric, string> {
  if (!sample) {
    try {
      const cached = JSON.parse(localStorage.getItem(draftPrefix + date) ?? 'null')
      if (cached && bodyMetrics.every(m => typeof cached[m.id] === 'string' && cached[m.id].length <= 20)) return cached
    } catch { /* The saved journal remains usable if draft storage is unavailable. */ }
  }
  return bodyFields(record)
}

export function BodyPage({ records, today, sample, busy, save, remove }: {
  records: BodyRecord[]; today: string; sample: boolean; busy: boolean
  save: (record: BodyRecord) => Promise<boolean>; remove: (date: string) => Promise<boolean>
}) {
  const [date, setDate] = useState(() => {
    try {
      const last = !sample && localStorage.getItem(lastDraftKey)
      if (last && isCalendarDay(last) && last <= today && localStorage.getItem(draftPrefix + last)) return last
    } catch { /* Start with today's saved measurements. */ }
    return today
  })
  const [fields, setFields] = useState(() => draftFields(date, records.find(r => r.date === date), sample))
  const [active, setActive] = useState<BodyMetric>('weight')
  const [pending, setPending] = useState(false), [error, setError] = useState(''), [draftFailed, setDraftFailed] = useState(false)
  const [deleting, setDeleting] = useState(''), [all, setAll] = useState(false)
  const inputs = useRef<Partial<Record<BodyMetric, HTMLInputElement | null>>>({}), id = useId()
  const locked = busy || pending
  const clearDraft = (day: string) => {
    if (!sample) try { localStorage.removeItem(draftPrefix + day) } catch { setDraftFailed(true) }
  }
  const persist = (day: string, values: Record<BodyMetric, string>) => {
    if (sample) return
    try {
      localStorage.setItem(draftPrefix + day, JSON.stringify(values))
      localStorage.setItem(lastDraftKey, day)
      setDraftFailed(false)
    } catch { setDraftFailed(true) }
  }
  const loadDay = (day: string) => {
    setDate(day); setFields(draftFields(day, records.find(r => r.date === day), sample)); setError('')
  }
  const choose = (metric: BodyMetric) => {
    setActive(metric)
    inputs.current[metric]?.focus({ preventScroll: true })
    inputs.current[metric]?.scrollIntoView({ block: 'nearest' })
  }
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setError('')
    let record: BodyRecord
    try { record = bodyRecordFromFields(date, fields, today) }
    catch (e) { setError(e instanceof Error ? e.message : '请检查测量数值。'); return }
    setPending(true)
    try {
      if (await save(record)) {
        clearDraft(date)
      } else setError('记录未保存，填写内容仍在这里，请重试。')
    } catch { setError('记录未保存，请重试。') }
    finally { setPending(false) }
  }
  const sorted = [...records].sort((a, b) => b.date.localeCompare(a.date))
  return <section className="body-page" aria-label="身体记录">
    <div className="page-heading"><h1>身体记录</h1></div>
    <section className="body-entry" aria-label="记录身体测量">
      <div className="body-entry-guide"><BodyGuide active={active} values={fields} choose={choose} /></div>
      <form className="body-form" onSubmit={submit} noValidate>
        <fieldset disabled={locked}>
          <div className="body-section-heading"><div><h2>记下这次测量</h2><p className="body-fine-print">点击人体部位，或直接填写。未测量的项目可留空。</p></div></div>
          <CalendarField label="测量日期" value={date} min="1900-01-01" max={today} change={loadDay} />
          <div className="body-input-grid">{bodyMetrics.map(metric => <label key={metric.id} className={active === metric.id ? 'active' : ''} htmlFor={`${id}-${metric.id}`}>
            <span>{metric.label}<small>{metric.unit}</small></span>
            <input id={`${id}-${metric.id}`} aria-label={`${metric.label} / ${metric.unit}`} ref={node => { inputs.current[metric.id] = node }} inputMode="decimal" maxLength={20} value={fields[metric.id]} placeholder="未测量"
              onFocus={() => setActive(metric.id)} onChange={e => {
                const next = { ...fields, [metric.id]: e.target.value }
                setFields(next); persist(date, next); setError('')
              }} />
          </label>)}</div>
          {records.some(r => r.date === date) && <p className="body-fine-print">这一天已有记录，保存会补填或更正当天数据。</p>}
          {error && <p className="form-error" role="alert">{error}</p>}
          {draftFailed && <p className="form-error" role="status">草稿暂存不可用，请先保存测量记录。</p>}
          <div className="body-form-actions"><span>{sample ? '样例体验 · 不写入个人记录' : '草稿自动暂存 · 保存后入册'}</span><button type="submit" className="primary-button">{pending ? '正在保存…' : '保存测量'}<Icon name="check" size={16} /></button></div>
        </fieldset>
      </form>
    </section>
    <BodyTrend records={records} active={active} choose={setActive} today={today} />
    {sorted.length > 0 && <section className="body-history" aria-label="身体测量历史">
      <div className="body-section-heading"><h2>每次测量，都留在这里</h2><span>{sorted.length} 次记录</span></div>
      <div className="body-history-list">{sorted.slice(0, all ? undefined : 6).map(record => <article key={record.date}>
        <time>{record.date.replaceAll('-', '.')}</time>
        <div className="body-history-values">{bodyMetrics.filter(m => record.values[m.id] !== undefined).map(m => <span key={m.id}>{m.label} <b>{bodyValue(record.values[m.id]!)}</b> {m.unit}</span>)}</div>
        <div className="body-history-actions">
          {deleting === record.date ? <><span>删除这次记录？</span><button type="button" className="text-button" disabled={locked} onClick={async () => {
            setPending(true)
            try {
              if (await remove(record.date)) {
                setDeleting('')
                clearDraft(record.date)
                if (date === record.date) setFields(bodyFields())
              } else setError('删除未完成，请重试。')
            } finally { setPending(false) }
          }}>确认删除</button><button className="text-button" disabled={locked} onClick={() => setDeleting('')}>保留</button></> : <>
            <button type="button" className="text-button" disabled={locked} aria-label={`编辑 ${record.date} 的身体记录`} onClick={() => { loadDay(record.date); inputs.current[active]?.focus({ preventScroll: true }); document.querySelector('.body-entry')?.scrollIntoView({ block: 'start' }) }}>编辑</button>
            <button type="button" className="text-button" disabled={locked} aria-label={`删除 ${record.date} 的身体记录`} onClick={() => setDeleting(record.date)}>删除</button>
          </>}
        </div>
      </article>)}</div>
      {sorted.length > 6 && <button className="text-button" onClick={() => setAll(!all)}>{all ? '收起历史' : `查看全部 ${sorted.length} 次记录`}</button>}
    </section>}
  </section>
}
