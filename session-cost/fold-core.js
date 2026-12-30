/**
 * Pure fold for the sessionCostEstimate projection.
 *
 * It mirrors the built-in tokenUsage projection's replacement rules so an
 * assistant/attempt that is later settled by an assistant/message for the
 * same turn+step is replaced rather than double-counted. Unlike tokenUsage,
 * each sample is priced at its own event time and model route.
 */

import { DEFAULT_MODEL_KEY, priceUsage } from './pricing.js'

export const SESSION_COST_KEY = 'sessionCostEstimate'

function emptyBuckets() {
  return { uncachedInputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0, outputTokens: 0 }
}

function sumBuckets(buckets) {
  return buckets.uncachedInputTokens + buckets.cacheReadTokens + buckets.cacheWriteTokens + buckets.outputTokens
}

function emptyTotals() {
  return {
    currency: 'CNY',
    defaultModel: DEFAULT_MODEL_KEY,
    totalNanoCny: 0,
    peakNanoCny: 0,
    offPeakNanoCny: 0,
    totalTokens: 0,
    tokens: emptyBuckets(),
    peakTokens: emptyBuckets(),
    offPeakTokens: emptyBuckets(),
    samples: 0,
    fallbackSamples: 0,
  }
}

export function initSessionCostState() {
  return { totals: emptyTotals(), last: null, route: null }
}

function addBuckets(left, right, sign) {
  return {
    uncachedInputTokens: left.uncachedInputTokens + sign * right.uncachedInputTokens,
    cacheReadTokens: left.cacheReadTokens + sign * right.cacheReadTokens,
    cacheWriteTokens: left.cacheWriteTokens + sign * right.cacheWriteTokens,
    outputTokens: left.outputTokens + sign * right.outputTokens,
  }
}

function changeTotals(totals, contribution, sign) {
  const tokens = addBuckets(totals.tokens, contribution.buckets, sign)
  return {
    ...totals,
    totalNanoCny: totals.totalNanoCny + sign * contribution.totalNanoCny,
    peakNanoCny: totals.peakNanoCny + sign * (contribution.period === 'peak' ? contribution.totalNanoCny : 0),
    offPeakNanoCny: totals.offPeakNanoCny + sign * (contribution.period === 'offPeak' ? contribution.totalNanoCny : 0),
    totalTokens: sumBuckets(tokens),
    tokens,
    peakTokens: contribution.period === 'peak'
      ? addBuckets(totals.peakTokens, contribution.buckets, sign)
      : totals.peakTokens,
    offPeakTokens: contribution.period === 'offPeak'
      ? addBuckets(totals.offPeakTokens, contribution.buckets, sign)
      : totals.offPeakTokens,
    samples: totals.samples + sign,
    fallbackSamples: totals.fallbackSamples + sign * (contribution.fallback ? 1 : 0),
  }
}

function usageFromStream(stream) {
  if (!Array.isArray(stream)) return undefined
  for (let i = stream.length - 1; i >= 0; i -= 1) {
    const record = stream[i]
    if (record && record.type === 'chunk' && record.chunk && record.chunk.type === 'usage') {
      return record.chunk.usage
    }
  }
  return undefined
}

function hasFinishInStream(stream) {
  return Array.isArray(stream)
    && stream.some(record => record && record.type === 'chunk' && record.chunk && record.chunk.type === 'finish')
}

function usageOf(event) {
  if (event.type === 'assistant/message') {
    return event.data && event.data.usage !== undefined
      ? event.data.usage
      : usageFromStream(event.data && event.data.stream)
  }
  if (event.type === 'assistant/attempt') return usageFromStream(event.data && event.data.stream)
  return undefined
}

function cleanRoute(provider, model) {
  if (typeof provider !== 'string' || provider.length === 0) return undefined
  if (typeof model !== 'string' || model.length === 0) return undefined
  return { provider, model }
}

function routeFromEvent(event) {
  if (event.type === 'assistant/message') {
    const source = event.data && event.data.message && event.data.message.source
    if (!source) return undefined
    return cleanRoute(source.provider, source.model)
  }
  if (event.type === 'request/header') {
    const config = event.data && event.data.header && event.data.header.config
    if (!config) return undefined
    return cleanRoute(config.provider, config.model)
  }
  return undefined
}

function sameRoute(left, right) {
  return left !== null && right !== null
    && left !== undefined && right !== undefined
    && left.provider === right.provider
    && left.model === right.model
}

function applyUsage(state, event, usage, route) {
  const turn = event.data && event.data.turn
  const step = event.data && event.data.step
  if (!Number.isSafeInteger(turn) || !Number.isSafeInteger(step)) return state
  const priced = priceUsage(usage, route, event.time)
  const contribution = {
    turn,
    step,
    buckets: priced.buckets,
    totalNanoCny: priced.totalNanoCny,
    period: priced.period,
    pricingKey: priced.pricingKey,
    fallback: priced.fallback,
  }
  const previous = state.last !== null && state.last.turn === turn && state.last.step === step
    ? state.last
    : null
  let totals = state.totals
  if (previous !== null) totals = changeTotals(totals, previous, -1)
  totals = changeTotals(totals, contribution, 1)
  const clearLast = event.type === 'assistant/attempt' && hasFinishInStream(event.data && event.data.stream)
  return {
    ...state,
    totals,
    last: clearLast ? null : contribution,
    ...(route === undefined ? {} : { route }),
  }
}

/**
 * Apply one durable session event.
 * @param {ReturnType<typeof initSessionCostState>} state
 * @param {{type:string, time:number, data:any}} event
 */
export function applySessionCost(state, event) {
  if (event.type === 'request/header') {
    const route = routeFromEvent(event)
    if (route === undefined || sameRoute(state.route, route)) return state
    return { ...state, route }
  }

  // Mirror tokenUsage's replacement-slot closing on an explicit retry.
  if (event.type === 'llm/retry-started') {
    const data = event.data
    if (state.last !== null && data && data.turn === state.last.turn && data.step === state.last.step) {
      return { ...state, last: null }
    }
    return state
  }

  if (event.type === 'assistant/message') {
    const route = routeFromEvent(event)
    const withRoute = route === undefined || sameRoute(state.route, route)
      ? state
      : { ...state, route }
    const usage = usageOf(event)
    return usage === undefined ? withRoute : applyUsage(withRoute, event, usage, route || state.route)
  }

  if (event.type === 'assistant/attempt') {
    const usage = usageOf(event)
    return usage === undefined ? state : applyUsage(state, event, usage, state.route)
  }

  return state
}

/** Client view equals totals directly, so route-only state updates do not publish. */
export function viewSessionCost(state) {
  return state.totals
}
