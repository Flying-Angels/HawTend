import { useEffect, useRef, useState } from 'react'
import type { Journal } from './model'
import { HISTORY_LIMIT, readJournalHistory } from './storage'
import type { JournalRevision } from './storage'
import { exactYuan } from './finance'
import './journal-history.css'

function changes(from: Journal, to: Journal): string[] {
  const result: string[] = []
  for (const key of ['moments', 'goals', 'funds', 'accounts', 'accountSnapshots', 'monthlySummaries', 'accountSettlements', 'bodyRecords', 'categories'] as const) {
    const a = from[key] ?? [], b = to[key] ?? []
    const id = (r: unknown) => { const row = r as Record<string, unknown>; return String(row.id ?? (key === 'accountSnapshots' ? `${row.accountId}/${row.date}` : row.date ?? row.month ?? `${row.from}/${row.to}`)) }
    const ids = new Set([...a.map(id), ...b.map(id)])
    const names = { moments: '日子', goals: '心愿', funds: '资产', accounts: '账户', accountSnapshots: '余额记录', monthlySummaries: '月结', accountSettlements: '区间收支', bodyRecords: '身体测量', categories: '分类' }
    for (const identity of ids) {
      const old = a.find(r => id(r) === identity) as unknown as Record<string, unknown> | undefined
      const next = b.find(r => id(r) === identity) as unknown as Record<string, unknown> | undefined
      if (JSON.stringify(old) === JSON.stringify(next)) continue
      const row = next ?? old!
      const title = [row.title ?? row.name, row.date ?? row.month].filter(Boolean).join(' · ')
      const amount = (r: typeof old) => r ? `¥${exactYuan(Number(key === 'funds' ? r.principalCents : r.balanceCents))}` : '无记录'
      result.push(`${names[key]}${title ? ` · ${title}` : ''}：${key === 'funds' || key === 'accountSnapshots' ? `${amount(old)} → ${amount(next)}` : !old ? '恢复记录' : !next ? '移除记录' : '恢复历史内容'}`)
    }
  }
  if (JSON.stringify(from.financialPlan) !== JSON.stringify(to.financialPlan)) result.push('恢复规划假设')
  if (from.theme !== to.theme) result.push('恢复手账配色')
  if (from.lastBookkeepingDay !== to.lastBookkeepingDay) result.push(`记账提醒起算日：${to.lastBookkeepingDay ?? '未设置'}`)
  return result
}
const time = (at: string) => new Date(at).toLocaleString('zh-CN', { hour12: false })
export function JournalHistory({ journal, sample, busy, restore }: { journal: Journal; sample: boolean; busy: boolean; restore: (row: JournalRevision) => Promise<boolean> }) {
  const [rows, setRows] = useState<JournalRevision[]>([]), [chosen, choose] = useState<JournalRevision>(), [error, setError] = useState(''), [loading, setLoading] = useState(true), [pending, setPending] = useState(false)
  const confirmation = useRef<HTMLDivElement>(null)
  const refresh = async () => {
    if (sample) { setLoading(false); return }
    setLoading(true); setError('')
    try { setRows(await readJournalHistory()) } catch { setError('修改历史未能读取，请重试。') } finally { setLoading(false) }
  }
  useEffect(() => { void refresh() }, [sample])
  useEffect(() => { if (chosen) { confirmation.current?.focus({ preventScroll: true }); confirmation.current?.scrollIntoView({ block: 'nearest' }) } }, [chosen?.id])
  const preview = chosen ? changes(journal, chosen.journal) : []
  return <section className="journal-history" aria-label="修改历史与恢复">
    <p className="fine-print">最近 {HISTORY_LIMIT} 次已保存修改会自动留在本机，重开后仍可恢复。从 v0.0.31 起开始记录；草稿和样例不进入这里。</p>
    {sample ? <p>正在体验样例，不读取或恢复个人手账历史。</p> : loading ? <p role="status">正在读取修改历史…</p> : <>
      {chosen && <div className="history-confirm" role="region" aria-label="恢复预览" ref={confirmation} tabIndex={-1}>
        <h3>回到这次修改之前？</h3><p>{time(chosen.at)} · {chosen.label}</p>
        <p>恢复会把整本手账回到该操作前，之后的修改也会回退。当前版本会先自动备份，可以再次找回。</p>
        <ul>{preview.slice(0, 12).map((item, i) => <li key={i}>{item}</li>)}</ul>{preview.length > 12 && <p>还有 {preview.length - 12} 项变化。</p>}
        {!preview.length && <p>与当前手账内容相同，无需恢复。</p>}
        <div><button className="quiet-button" disabled={busy || pending} onClick={() => choose(undefined)}>取消恢复</button><button className="primary-button" disabled={busy || pending || !preview.length} onClick={async () => {
          setPending(true); setError('')
          try { if (await restore(chosen)) { choose(undefined); await refresh() } else setError('恢复未完成，当前手账保留，请重试。') } catch { setError('恢复未完成，当前手账保留，请重试。') } finally { setPending(false) }
        }}>{pending ? '正在恢复…' : '确认恢复此版本'}</button></div>
      </div>}
      {!rows.length && !error && <p>还没有修改历史。之后每次保存前，都会自动备份原来的版本。</p>}
      <ol className="history-list">{rows.map(row => <li key={row.id}><div><time>{time(row.at)}</time><strong>{row.label}</strong><small>保存前的完整手账</small></div><button className="quiet-button" disabled={busy || pending} onClick={() => choose(row)}>查看恢复预览</button></li>)}</ol>
    </>}
    {error && <p role="alert" className="form-error">{error}<button className="text-button" disabled={pending} onClick={() => void refresh()}>重新读取</button></p>}
  </section>
}
