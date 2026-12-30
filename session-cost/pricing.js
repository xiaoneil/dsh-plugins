/**
 * DeepSeek API token price estimate for the session-cost plugin.
 *
 * Prices are in CNY per one million tokens, from:
 * https://api-docs.deepseek.com/zh-cn/quick_start/pricing/
 *
 * Peak windows are Beijing time (Asia/Shanghai), Monday-Friday, excluding
 * Chinese statutory holidays: 09:00-12:00 and 14:00-18:00. Everything else
 * is off-peak. Boundaries are left-inclusive and right-exclusive.
 */

export const DEFAULT_MODEL_KEY = 'deepseek-flash'

const OFFICIAL_PROVIDERS = new Set(['deepseek-account', 'deepseek-official'])

/** Official CNY list prices per 1M tokens. */
export const RATES_YUAN_PER_MILLION = {
  'deepseek-flash': {
    peak: { cacheHit: 0.04, cacheMiss: 2, output: 8 },
    offPeak: { cacheHit: 0.02, cacheMiss: 1, output: 4 },
  },
  'deepseek-v4-pro': {
    peak: { cacheHit: 0.30, cacheMiss: 9, output: 27 },
    offPeak: { cacheHit: 0.15, cacheMiss: 4.5, output: 13.5 },
  },
}

/**
 * State Council of the PRC statutory holiday arrangements. Weekend make-up
 * workdays are still weekends for DeepSeek pricing: the official rule calls
 * out Monday-Friday and weekends separately.
 *
 * @see https://www.gov.cn/zhengce/zhengceku/202511/content_7047091.htm (2026)
 * @see https://www.gov.cn/gongbao/2026/issue_13106/202611/content_7086651.html (2027)
 */
const HOLIDAY_RANGES = [
  // 2026
  ['2026-01-01', '2026-01-03'],
  ['2026-02-15', '2026-02-23'],
  ['2026-04-04', '2026-04-06'],
  ['2026-05-01', '2026-05-05'],
  ['2026-06-19', '2026-06-21'],
  ['2026-09-25', '2026-09-27'],
  ['2026-10-01', '2026-10-07'],
  // 2027
  ['2027-01-01', '2027-01-03'],
  ['2027-02-05', '2027-02-13'],
  ['2027-04-03', '2027-04-05'],
  ['2027-05-01', '2027-05-05'],
  ['2027-06-09', '2027-06-09'],
  ['2027-09-15', '2027-09-15'],
  ['2027-10-01', '2027-10-07'],
]

function enumerateDateRange(start, end) {
  const dates = []
  const [sy, sm, sd] = start.split('-').map(Number)
  const [ey, em, ed] = end.split('-').map(Number)
  const cursor = new Date(Date.UTC(sy, sm - 1, sd))
  const stop = new Date(Date.UTC(ey, em - 1, ed))
  while (cursor <= stop) {
    dates.push(cursor.toISOString().slice(0, 10))
    cursor.setUTCDate(cursor.getUTCDate() + 1)
  }
  return dates
}

const HOLIDAYS = new Set(HOLIDAY_RANGES.flatMap(([start, end]) => enumerateDateRange(start, end)))

const SHANGHAI_CLOCK = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

/** @param {number} timeMs */
function shanghaiParts(timeMs) {
  const parts = {}
  for (const part of SHANGHAI_CLOCK.formatToParts(new Date(timeMs))) {
    if (part.type !== 'literal') parts[part.type] = part.value
  }
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    weekday: parts.weekday,
    hour: Number(parts.hour),
    minute: Number(parts.minute),
  }
}

/**
 * Whether an instant falls in DeepSeek's peak-pricing window.
 * @param {number} timeMs epoch milliseconds
 * @returns {'peak' | 'offPeak'}
 */
export function pricePeriodAt(timeMs) {
  const local = shanghaiParts(timeMs)
  if (local.weekday === 'Sat' || local.weekday === 'Sun') return 'offPeak'
  if (HOLIDAYS.has(local.date)) return 'offPeak'
  const minutes = local.hour * 60 + local.minute
  const morningPeak = minutes >= 9 * 60 && minutes < 12 * 60
  const afternoonPeak = minutes >= 14 * 60 && minutes < 18 * 60
  return morningPeak || afternoonPeak ? 'peak' : 'offPeak'
}

/**
 * Map a DSH provider/model route to the price table. Unknown models use the
 * requested default, DeepSeek V4.1 Flash, and are marked as a fallback.
 * @param {{provider?: string, model?: string} | null | undefined} route
 * @returns {{key: string, fallback: boolean}}
 */
export function pricingForRoute(route) {
  const provider = String(route && route.provider || '').trim().toLowerCase()
  const model = String(route && route.model || '').trim().toLowerCase()
  // Official DeepSeek direct routes get their exact table. Third-party gateways
  // and local servers may use a DeepSeek-looking model name but do not
  // necessarily bill at DeepSeek's official rates, so use the requested Flash
  // default and mark those samples as fallback.
  if (!OFFICIAL_PROVIDERS.has(provider)) {
    return { key: DEFAULT_MODEL_KEY, fallback: true }
  }
  if (model === 'deepseek-v4-pro' || model.includes('deepseek-v4-pro')) {
    return { key: 'deepseek-v4-pro', fallback: false }
  }
  if (
    model === 'deepseek-flash'
    || model.includes('deepseek-v4.1-flash')
    || model.includes('deepseek-v4-flash')
    || (model.includes('deepseek') && model.includes('flash'))
  ) {
    return { key: 'deepseek-flash', fallback: false }
  }
  return { key: DEFAULT_MODEL_KEY, fallback: true }
}

function count(value) {
  const n = typeof value === 'number' && Number.isFinite(value) ? Math.trunc(value) : 0
  return n > 0 ? n : 0
}

/** @param {number} yuanPerMillion */
function nanoCnyPerToken(yuanPerMillion) {
  // 1 CNY = 1e9 nanoCNY; price is quoted per 1e6 tokens.
  return Math.round(yuanPerMillion * 1_000)
}

/**
 * @typedef {{uncachedInputTokens:number, cacheReadTokens:number, cacheWriteTokens:number, outputTokens:number}} TokenBuckets
 */

/**
 * Price one provider-reported usage sample with the rates in force at `timeMs`.
 * `inputTokens` in the DSH TokenUsage type is uncached input; cache reads are
 * separate. Cache writes are conservatively billed at the cache-miss rate.
 *
 * @param {{inputTokens?:number, outputTokens?:number, cacheReadTokens?:number, cacheWriteTokens?:number}} usage
 * @param {{provider?: string, model?: string} | null | undefined} route
 * @param {number} timeMs
 */
export function priceUsage(usage, route, timeMs) {
  const buckets = {
    uncachedInputTokens: count(usage && usage.inputTokens),
    cacheReadTokens: count(usage && usage.cacheReadTokens),
    cacheWriteTokens: count(usage && usage.cacheWriteTokens),
    outputTokens: count(usage && usage.outputTokens),
  }
  const pricing = pricingForRoute(route)
  const period = pricePeriodAt(timeMs)
  const rates = RATES_YUAN_PER_MILLION[pricing.key][period]
  const hit = nanoCnyPerToken(rates.cacheHit)
  const miss = nanoCnyPerToken(rates.cacheMiss)
  const output = nanoCnyPerToken(rates.output)
  const totalNanoCny =
    buckets.uncachedInputTokens * miss
    + buckets.cacheReadTokens * hit
    + buckets.cacheWriteTokens * miss
    + buckets.outputTokens * output
  return {
    buckets,
    totalNanoCny,
    period,
    pricingKey: pricing.key,
    fallback: pricing.fallback,
  }
}
