import type { Journal } from './model'
import { emptyJournal, isUneditedSample } from './model'
import { isJournal } from './cloud/journal-validation'

export interface JournalRevision { id: string; at: string; label: string; journal: Journal }
export const HISTORY_LIMIT = 50
const historyKey = (accountId?: string) => `history:${journalKey(accountId)}`
function revisions(value: unknown): JournalRevision[] {
  if (value === undefined) return []
  if (!Array.isArray(value) || value.some(r => !r || typeof r.id !== 'string' || typeof r.at !== 'string' || typeof r.label !== 'string' || !isJournal(r.journal))) throw new Error('修改历史暂时无法读取，请先导出当前手账。')
  return value
}

// Keep the original database ID so the HawTend rename preserves existing local journals.
const DB = 'shiguang-prototype-v1'
const STORE = 'journal'
function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, 1)
    request.onupgradeneeded = () => request.result.createObjectStore(STORE)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}
// Account IDs must come from authenticated sessions once Auth is connected.
// Account stores never inherit local or sample records.
const journalKey = (accountId?: string) => accountId ? `account:${accountId}:v1` : 'personal-local-v1'
export async function readJournal(accountId?: string): Promise<Journal | undefined> {
  const db = await open()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, 'readonly')
    const store = transaction.objectStore(STORE)
    const request = store.get(journalKey(accountId))
    request.onsuccess = () => {
      if (request.result || accountId) { db.close(); resolve(request.result); return }
      const legacy = store.get('current')
      legacy.onsuccess = () => {
        const previous = legacy.result as Journal | undefined
        db.close()
        resolve(previous && isUneditedSample(previous) ? emptyJournal(previous.theme) : previous)
      }
      legacy.onerror = () => { db.close(); reject(legacy.error) }
    }
    request.onerror = () => { db.close(); reject(request.error) }
  })
}
export async function readJournalHistory(accountId?: string): Promise<JournalRevision[]> {
  const db = await open()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly'), request = tx.objectStore(STORE).get(historyKey(accountId))
    tx.oncomplete = () => { db.close(); try { resolve(revisions(request.result)) } catch (e) { reject(e) } }
    tx.onerror = () => { db.close(); reject(tx.error) }
  })
}
export async function writeJournal(journal: Journal, accountId?: string, label = '保存手账'): Promise<void> {
  if (!isJournal(journal)) throw new Error('手账格式无效，未保存。')
  const db = await open()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, 'readwrite')
    const store = transaction.objectStore(STORE)
    const current = store.get(journalKey(accountId)), history = store.get(historyKey(accountId))
    const legacy = accountId ? undefined : store.get('current')
    let remaining = legacy ? 3 : 2, error: unknown
    const ready = () => {
      if (--remaining) return
      try {
        const previous = current.result ?? (legacy?.result && !isUneditedSample(legacy.result) ? legacy.result : emptyJournal())
        if (!isJournal(previous)) throw new Error('原手账无法备份，未覆盖。')
        const rows = revisions(history.result)
        if (JSON.stringify(previous) !== JSON.stringify(journal)) {
          store.put([{ id: crypto.randomUUID(), at: new Date().toISOString(), label: label.slice(0, 160), journal: previous }, ...rows].slice(0, HISTORY_LIMIT), historyKey(accountId))
        }
        store.put(journal, journalKey(accountId))
      } catch (e) { error = e; transaction.abort() }
    }
    current.onsuccess = ready; history.onsuccess = ready
    if (legacy) legacy.onsuccess = ready
    transaction.oncomplete = () => { db.close(); resolve() }
    transaction.onerror = () => { db.close(); reject(transaction.error) }
    transaction.onabort = () => { db.close(); reject(error ?? transaction.error) }
  })
}
