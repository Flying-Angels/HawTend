import assert from 'node:assert/strict'
import { bodyFields, bodyRecordFromFields, isBodyRecords, saveBodyRecord } from '../src/body.ts'
import { emptyJournal, isUneditedSample, seedJournal } from '../src/model.ts'
import { isJournal } from '../src/cloud/journal-validation.ts'

const today = '2026-12-02'
const base = emptyJournal()
const partial = bodyRecordFromFields(today, { ...bodyFields(), weight: '72.35', leftThigh: '55.5' }, today)
assert.deepEqual(partial.values, { weight: 72.35, leftThigh: 55.5 }, 'unmeasured metrics remain absent')
const journal = saveBodyRecord(base, partial, today)
assert.equal(isJournal(journal), true)
assert.equal(base.bodyRecords, undefined, 'saving does not mutate the old journal')
const previous = { date: '2026-11-01', values: { weight: 73, rightThigh: 55.8 } }
const withPast = saveBodyRecord(journal, previous, today)
assert.deepEqual(withPast.bodyRecords?.map(r => r.date), ['2026-11-01', today])
const corrected = saveBodyRecord(withPast, { ...partial, values: { ...partial.values, waist: 80 } }, today)
assert.equal(corrected.bodyRecords?.length, 2, 'a same-day correction replaces that day')
assert.deepEqual(corrected.bodyRecords?.[0], previous, 'other dates are preserved')
assert.equal(corrected.moments, withPast.moments)
assert.equal(corrected.funds, withPast.funds)
assert.equal(isUneditedSample({ ...seedJournal(), bodyRecords: [partial] }), false, 'body-only edits must survive legacy sample detection')
assert.equal(isJournal(base), true, 'old journals need no body-field migration')
assert.equal(isJournal(JSON.parse(JSON.stringify(corrected))), true, 'exports remain valid after a round trip')
assert.equal(isBodyRecords([partial, partial]), false)
assert.equal(isBodyRecords([{ date: today, values: { weight: NaN } }]), false)
assert.equal(isBodyRecords([{ date: today, values: { weight: 0 } }]), false)
assert.equal(isBodyRecords([{ date: '2026-02-30', values: { waist: 80 } }]), false)
assert.equal(isBodyRecords([{ date: today, values: { wrongMetric: 80 } }]), false)
assert.throws(() => bodyRecordFromFields(today, bodyFields(), today), /至少/)
assert.throws(() => bodyRecordFromFields(today, { ...bodyFields(), chest: '85.123' }, today), /两位/)
assert.throws(() => bodyRecordFromFields(today, { ...bodyFields(), leftCalf: '-5' }, today), /大于/)
assert.throws(() => bodyRecordFromFields('2026-12-03', { ...bodyFields(), weight: '70' }, today), /不晚于/)
console.log('Body measurements passed: partial entries, daily corrections, date validation, preservation, export compatibility and legacy sample detection')
