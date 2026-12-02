import type { Journal } from '../model'
import { isCategoryDefinitions } from '../categories.ts'
import { isMonthlySummaries } from '../monthly.ts'
import { isAssetAccounts, validFundDetails } from '../assets.ts'
import { validGoalDetails } from '../goals.ts'
import { isFinancialPlan } from '../cashflow.ts'
import { isAccountSnapshots, isAccountSettlements } from '../account-ledger.ts'
import { isBodyRecords } from '../body.ts'

const legacyCategories = ['life', 'growth', 'travel', 'health']
const themes = new Set(['paper', 'forest', 'dusk'])
const modes = new Set(['simple', 'compound'])
const object = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === 'object' && !Array.isArray(value)
const text = (value: unknown): value is string => typeof value === 'string'
const textFormat = (value: unknown): boolean => value === undefined || value === 'markdown'
const money = (value: unknown): value is number => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
const boundedNumber = (value: unknown, max: number): value is number => typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= max
const date = (value: unknown): value is string => {
  if (!text(value) || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(`${value}T00:00:00Z`)
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}

function records(value: unknown, valid: (row: Record<string, unknown>) => boolean): boolean {
  if (!Array.isArray(value) || value.length > 2000) return false
  const ids = new Set<string>()
  return value.every(row => {
    if (!object(row) || !text(row.id) || !row.id.trim() || ids.has(row.id) || !valid(row)) return false
    ids.add(row.id)
    return true
  })
}

// Validate remote data before a later sync coordinator is allowed to replace a local journal.
export function isJournal(value: unknown): value is Journal {
  if (!object(value) || value.schemaVersion !== 1 || !text(value.theme) || !themes.has(value.theme)) return false
  if (value.categories !== undefined && !isCategoryDefinitions(value.categories)) return false
  if (value.monthlySummaries !== undefined && !isMonthlySummaries(value.monthlySummaries)) return false
  if (value.accounts !== undefined && !isAssetAccounts(value.accounts)) return false
  if (value.accountSnapshots !== undefined && !isAccountSnapshots(value.accountSnapshots)) return false
  if (value.accountSettlements !== undefined && !isAccountSettlements(value.accountSettlements)) return false
  if (value.lastBookkeepingDay !== undefined && !date(value.lastBookkeepingDay)) return false
  if (value.financialPlan !== undefined && !isFinancialPlan(value.financialPlan)) return false
  if (value.bodyRecords !== undefined && !isBodyRecords(value.bodyRecords)) return false
  const accountIds = new Set(value.accounts === undefined ? [] : value.accounts.map(a => a.id))
  const categories = new Set(value.categories === undefined ? legacyCategories : value.categories.map(c => c.id))
  return records(value.moments, row => text(row.title) && date(row.date) && text(row.category) && categories.has(row.category)
    && [1, 2, 3].includes(row.importance as number) && text(row.story) && text(row.reflection)
    && textFormat(row.storyFormat) && textFormat(row.reflectionFormat))
    && records(value.goals, row => text(row.title) && date(row.date) && text(row.category) && categories.has(row.category)
      && validGoalDetails(row) && text(row.description)
      && (row.newSavingRate === undefined || boundedNumber(row.newSavingRate, 30)))
    && records(value.funds, row => text(row.name) && money(row.principalCents) && boundedNumber(row.rate, 30)
      && date(row.startDate) && typeof row.liquid === 'boolean' && text(row.mode) && modes.has(row.mode)
      && validFundDetails(row, accountIds)
      && (row.liquid ? row.maturityDate === '' : date(row.maturityDate) && row.maturityDate > (row.returnMode === 'manual' ? (row.valuationBase as { date: string }).date : row.startDate)))
}

export function assertJournal(value: unknown): asserts value is Journal {
  if (!isJournal(value)) throw new Error('手账格式不受支持，已保留本地内容。')
  if (new TextEncoder().encode(JSON.stringify(value)).byteLength > 900_000) {
    throw new Error('手账超出原型同步大小限制，请先导出留存。')
  }
}
