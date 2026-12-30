import assert from 'node:assert/strict'
import { pricePeriodAt, priceUsage, pricingForRoute } from './pricing.js'
import { applySessionCost, initSessionCostState, viewSessionCost } from './fold-core.js'

const sh = s => Date.parse(s + '+08:00')
assert.equal(pricePeriodAt(sh('2026-12-29T09:00:00')), 'peak')
assert.equal(pricePeriodAt(sh('2026-12-29T11:59:59')), 'peak')
assert.equal(pricePeriodAt(sh('2026-12-29T12:00:00')), 'offPeak')
assert.equal(pricePeriodAt(sh('2026-12-29T13:59:59')), 'offPeak')
assert.equal(pricePeriodAt(sh('2026-12-29T14:00:00')), 'peak')
assert.equal(pricePeriodAt(sh('2026-12-29T18:00:00')), 'offPeak')
assert.equal(pricePeriodAt(sh('2026-12-26T10:00:00')), 'offPeak') // Saturday
assert.equal(pricePeriodAt(sh('2026-10-01T10:00:00')), 'offPeak') // statutory holiday
assert.equal(pricePeriodAt(sh('2027-02-05T10:00:00')), 'offPeak') // 2027 Spring Festival
assert.equal(pricePeriodAt(sh('2027-02-15T10:00:00')), 'peak') // Monday after holiday

const usage = { inputTokens: 1000, cacheReadTokens: 2000, cacheWriteTokens: 0, outputTokens: 500 }
const route = { provider: 'deepseek-account', model: 'deepseek-flash' }
assert.deepEqual(priceUsage(usage, route, sh('2026-12-29T10:00:00')), {
  buckets: { uncachedInputTokens: 1000, cacheReadTokens: 2000, cacheWriteTokens: 0, outputTokens: 500 },
  totalNanoCny: 6_080_000,
  period: 'peak',
  pricingKey: 'deepseek-flash',
  fallback: false,
})
assert.equal(priceUsage(usage, route, sh('2026-12-29T19:00:00')).totalNanoCny, 3_040_000)
assert.equal(priceUsage(usage, { provider: 'x', model: 'local-qwen' }, sh('2026-12-29T10:00:00')).fallback, true)
assert.deepEqual(pricingForRoute({ provider: 'ollama', model: 'deepseek-v4-flash' }), { key: 'deepseek-flash', fallback: true })
assert.deepEqual(pricingForRoute({ provider: 'openrouter', model: 'deepseek/deepseek-v4-pro' }), { key: 'deepseek-flash', fallback: true })
assert.deepEqual(pricingForRoute({ provider: 'deepseek-official', model: 'deepseek-v4-flash' }), { key: 'deepseek-flash', fallback: false })
assert.deepEqual(pricingForRoute({ provider: 'deepseek-account', model: 'deepseek-v4-pro' }), { key: 'deepseek-v4-pro', fallback: false })

const header = {
  type: 'request/header', time: sh('2026-12-29T08:00:00'),
  data: { header: { config: { provider: 'deepseek-account', model: 'deepseek-flash' } } },
}
let state = initSessionCostState()
state = applySessionCost(state, header)
assert.equal(state.route.model, 'deepseek-flash')
state = applySessionCost(state, {
  type: 'assistant/message', time: sh('2026-12-29T10:00:00'),
  data: { turn: 1, step: 1, usage, message: { source: route }, stream: [] },
})
let view = viewSessionCost(state)
assert.equal(view.totalNanoCny, 6_080_000)
assert.equal(view.totalTokens, 3500)
assert.equal(view.samples, 1)
// Same usage as an assistant/attempt should replace, not add.
state = applySessionCost(state, {
  type: 'assistant/attempt', time: sh('2026-12-29T10:01:00'),
  data: { turn: 1, step: 1, stream: [{ type: 'chunk', time: 1, chunk: { type: 'usage', usage } }] },
})
view = viewSessionCost(state)
assert.equal(view.totalNanoCny, 6_080_000)
assert.equal(view.samples, 1)
// Retry starts with the same turn+step: last is cleared, so the next message adds a sample.
state = applySessionCost(state, { type: 'llm/retry-started', time: sh('2026-12-29T10:02:00'), data: { turn: 1, step: 1 } })
state = applySessionCost(state, {
  type: 'assistant/message', time: sh('2026-12-29T10:03:00'),
  data: { turn: 1, step: 1, usage, message: { source: route }, stream: [] },
})
view = viewSessionCost(state)
assert.equal(view.samples, 2)
assert.equal(view.totalNanoCny, 12_160_000)
// An attempt stream that reached finish closes the replacement slot.
const completion = {
  type: 'assistant/attempt', time: sh('2026-12-29T10:04:00'),
  data: { turn: 1, step: 1, stream: [
    { type: 'chunk', time: 1, chunk: { type: 'usage', usage } },
    { type: 'chunk', time: 2, chunk: { type: 'finish', reason: { kind: 'stop' } } },
  ] },
}
assert.equal(applySessionCost(state, completion).last, null)
console.log('pricing/fold tests passed')
