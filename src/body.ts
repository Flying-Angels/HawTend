import type { BodyMetric, BodyRecord, Journal } from './model.ts'
import { isCalendarDay } from './calendar-picker.ts'

export const bodyMetrics: { id: BodyMetric; label: string; unit: string; color: string; group: string }[] = [
  { id: 'weight', label: '体重', unit: 'kg', color: '#566958', group: '体重' },
  { id: 'chest', label: '胸围', unit: 'cm', color: '#6b83a5', group: '上身围度' },
  { id: 'waist', label: '腰围', unit: 'cm', color: '#b77b57', group: '上身围度' },
  { id: 'hips', label: '臀围', unit: 'cm', color: '#9c80a5', group: '上身围度' },
  { id: 'leftThigh', label: '左大腿围', unit: 'cm', color: '#609c94', group: '大腿围' },
  { id: 'rightThigh', label: '右大腿围', unit: 'cm', color: '#b77b57', group: '大腿围' },
  { id: 'leftCalf', label: '左小腿围', unit: 'cm', color: '#609c94', group: '小腿围' },
  { id: 'rightCalf', label: '右小腿围', unit: 'cm', color: '#b77b57', group: '小腿围' },
]
const bodyNumber = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 2 })
export const bodyValue = (value: number) => bodyNumber.format(value)
export const bodyFields = (record?: BodyRecord) => Object.fromEntries(bodyMetrics.map(m => [m.id, record?.values[m.id] === undefined ? '' : String(record.values[m.id])])) as Record<BodyMetric, string>

export function isBodyRecords(value: unknown): value is BodyRecord[] {
  if (!Array.isArray(value)) return false
  const dates = new Set<string>()
  return value.every(row => {
    if (!row || !isCalendarDay(row.date) || dates.has(row.date) || !row.values || typeof row.values !== 'object' || Array.isArray(row.values)) return false
    const entries = Object.entries(row.values)
    if (!entries.length || entries.some(([id, n]) => !bodyMetrics.some(m => m.id === id) || typeof n !== 'number' || !Number.isFinite(n) || n <= 0 || n > 1000 || Math.abs(n * 100 - Math.round(n * 100)) > 1e-8)) return false
    dates.add(row.date)
    return true
  })
}

export function bodyRecordFromFields(date: string, fields: Record<BodyMetric, string>, today: string): BodyRecord {
  if (!isCalendarDay(date) || date > today) throw new Error('请选择不晚于今天的测量日期。')
  const values: BodyRecord['values'] = {}
  for (const metric of bodyMetrics) {
    const raw = fields[metric.id].trim()
    if (!raw) continue
    if (!/^\d+(\.\d{1,2})?$/.test(raw) || Number(raw) <= 0 || Number(raw) > 1000) throw new Error(`${metric.label}请填写大于 0、至多 1000 的数值，最多两位小数；未测量可留空。`)
    values[metric.id] = Number(raw)
  }
  if (!Object.keys(values).length) throw new Error('至少填写一个测量项目。')
  return { date, values }
}

export function saveBodyRecord(journal: Journal, record: BodyRecord, today: string): Journal {
  if (!isBodyRecords([record]) || record.date > today) throw new Error('请核对测量日期和数值。')
  const bodyRecords = [...(journal.bodyRecords ?? []).filter(row => row.date !== record.date), record].sort((a, b) => a.date.localeCompare(b.date))
  return { ...journal, bodyRecords }
}
