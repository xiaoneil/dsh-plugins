/** Host half: publish a reactive per-session estimated cost projection. */

import {
  SESSION_COST_KEY,
  applySessionCost,
  initSessionCostState,
  viewSessionCost,
} from './fold-core.js'

export const name = 'session-cost'

/** The projection registry is required; without it this plugin cannot compute cost. */
export const inject = ['sessionProjections']

const BUCKET_KEYS = ['uncachedInputTokens', 'cacheReadTokens', 'cacheWriteTokens', 'outputTokens']

function fail(message) {
  throw new Error('session-cost schema: ' + message)
}

function assertRecord(value, label) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) fail(label + ' must be an object')
}

function assertNonNegativeInt(value, label) {
  if (!Number.isSafeInteger(value) || value < 0) fail(label + ' must be a non-negative safe integer')
}

function assertNonEmptyString(value, label) {
  if (typeof value !== 'string' || value.length === 0) fail(label + ' must be a non-empty string')
}

function parseBuckets(value, label) {
  assertRecord(value, label)
  for (const key of BUCKET_KEYS) assertNonNegativeInt(value[key], label + '.' + key)
  const actual = Object.keys(value).sort().join(',')
  if (actual !== [...BUCKET_KEYS].sort().join(',')) fail(label + ' has unexpected fields')
  return value
}

function parseTotals(value) {
  assertRecord(value, 'totals')
  if (value.currency !== 'CNY') fail('totals.currency must be CNY')
  if (value.defaultModel !== 'deepseek-flash') fail('totals.defaultModel must be deepseek-flash')
  for (const key of ['totalNanoCny', 'peakNanoCny', 'offPeakNanoCny', 'totalTokens', 'samples', 'fallbackSamples']) {
    assertNonNegativeInt(value[key], 'totals.' + key)
  }
  parseBuckets(value.tokens, 'totals.tokens')
  parseBuckets(value.peakTokens, 'totals.peakTokens')
  parseBuckets(value.offPeakTokens, 'totals.offPeakTokens')
  const actual = Object.keys(value).sort().join(',')
  const expected = ['currency', 'defaultModel', 'totalNanoCny', 'peakNanoCny', 'offPeakNanoCny', 'totalTokens', 'tokens', 'peakTokens', 'offPeakTokens', 'samples', 'fallbackSamples'].sort().join(',')
  if (actual !== expected) fail('totals has unexpected fields')
  if (value.totalNanoCny !== value.peakNanoCny + value.offPeakNanoCny) fail('period costs must sum to the total cost')
  if (value.totalTokens !== BUCKET_KEYS.reduce((sum, key) => sum + value.tokens[key], 0)) fail('totalTokens must equal the token buckets')
  return value
}

function parseContribution(value, label) {
  assertRecord(value, label)
  for (const key of ['turn', 'step', 'totalNanoCny']) assertNonNegativeInt(value[key], label + '.' + key)
  if (value.period !== 'peak' && value.period !== 'offPeak') fail(label + '.period is invalid')
  if (value.pricingKey !== 'deepseek-flash' && value.pricingKey !== 'deepseek-v4-pro') fail(label + '.pricingKey is invalid')
  if (typeof value.fallback !== 'boolean') fail(label + '.fallback must be a boolean')
  parseBuckets(value.buckets, label + '.buckets')
  const actual = Object.keys(value).sort().join(',')
  const expected = ['turn', 'step', 'buckets', 'totalNanoCny', 'period', 'pricingKey', 'fallback'].sort().join(',')
  if (actual !== expected) fail(label + ' has unexpected fields')
  return value
}

function parseRoute(value) {
  assertRecord(value, 'route')
  assertNonEmptyString(value.provider, 'route.provider')
  assertNonEmptyString(value.model, 'route.model')
  return value
}

function parseState(value) {
  assertRecord(value, 'state')
  parseTotals(value.totals)
  if (value.last !== null) parseContribution(value.last, 'last')
  if (value.route !== null) parseRoute(value.route)
  const actual = Object.keys(value).sort().join(',')
  if (actual !== ['totals', 'last', 'route'].sort().join(',')) fail('state has unexpected fields')
  return value
}

const totalsSchema = { parse: parseTotals }
const stateSchema = { parse: parseState }

export async function apply(ctx) {
  await ctx.sessionProjections.register({
    key: SESSION_COST_KEY,
    stateSchema,
    stateVersion: 2,
    init: () => initSessionCostState(),
    apply: applySessionCost,
    wire: {
      viewSchema: totalsSchema,
      view: viewSessionCost,
      summary: false,
    },
  })
}
