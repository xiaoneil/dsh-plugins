window.__ModuleLoader__.load({
  id: '@local/dsh-session-cost',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const NS = 'sessionCost'

    const zh = {
      'aria': '估算会话费用',
      'title': '按 DeepSeek 分时价估算的会话费用',
      'totalTokens': '计费 token 总数',
      'totalCost': '估算费用',
      'peak': '高峰时段',
      'offPeak': '空闲时段',
      'inputHit': '输入 · 缓存命中',
      'inputMiss': '输入 · 缓存未命中',
      'cacheWrite': '缓存写入',
      'output': '输出',
      'fallback': '部分或全部用量未识别为 DeepSeek 官方直连，已按默认 DeepSeek V4.1 Flash 价估算。',
      'pricingBasis': '计价口径：按每条用量对应的模型路由使用 DeepSeek 官方分时价；未识别或非官方路由按 DeepSeek V4.1 Flash 默认价估算。',
      'scope': '只统计会话主循环的模型 token；不含会话标题等旁路调用、Search/Fetch、第三方加价或折扣。',
      'timeBasis': '按用量记录写入会话日志的时间判断峰谷；跨价格边界的长请求可能与供应商账单不同。',
      'coverage': '内置节假日表覆盖 2026–2027 年；其他年份只判断周末。',
      'note': '价格为估算，以 DeepSeek 官方价目为准。',
    }

    const en = {
      'aria': 'Estimated session cost',
      'title': 'Estimated session cost using DeepSeek time-of-day pricing',
      'totalTokens': 'Billed tokens',
      'totalCost': 'Estimated cost',
      'peak': 'Peak window',
      'offPeak': 'Off-peak',
      'inputHit': 'Input · cache hit',
      'inputMiss': 'Input · cache miss',
      'cacheWrite': 'Cache write',
      'output': 'Output',
      'fallback': 'Some or all usage was not an official DeepSeek route and was priced with the default DeepSeek V4.1 Flash rate.',
      'pricingBasis': 'Pricing basis: official DeepSeek time-of-day rates per routed model; unknown or non-official routes use the default DeepSeek V4.1 Flash rate.',
      'scope': 'Counts main-loop model tokens only; excludes side calls such as session titles, Search/Fetch, third-party markups, and discounts.',
      'timeBasis': 'Peak/off-peak is judged by when each usage record is written to the session log; long requests across a price boundary may differ from a provider bill.',
      'coverage': 'The built-in holiday calendar covers 2026–2027; other years use weekends only.',
      'note': 'Estimate only; DeepSeek official pricing is authoritative.',
    }

    const anchorStyle = {
      display: 'inline-flex',
      minWidth: 0,
      maxWidth: '100%',
      fontSize: 'calc(var(--dsh-content-font-size-secondary, 13px) - 1px)',
      lineHeight: 'calc(20px + var(--dsh-content-font-delta-secondary, 0px))',
    }

    const pillStyle = {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      boxSizing: 'border-box',
      maxWidth: '100%',
      padding: '1px 8px',
      border: 'none',
      borderRadius: 'var(--dsw-radius-sm)',
      background: 'transparent',
      color: 'var(--dsw-alias-label-tertiary)',
      font: 'inherit',
      fontVariantNumeric: 'tabular-nums',
      lineHeight: 'inherit',
      whiteSpace: 'nowrap',
      cursor: 'default',
    }

    const labelStyle = {
      minWidth: 0,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
    }

    function formatYuan(nanoCny) {
      const yuan = Math.max(0, Number(nanoCny) || 0) / 1_000_000_000
      let digits
      if (yuan >= 1) digits = 3
      else if (yuan >= 0.001) digits = 4
      else digits = 6
      return '¥' + yuan.toFixed(digits)
    }

    function formatCost(nanoCny) {
      const n = Math.max(0, Number(nanoCny) || 0)
      if (n > 0 && n < 500) return '< ¥0.000001'
      return '≈ ' + formatYuan(n)
    }

    function formatCount(value) {
      const n = Number(value) || 0
      return n.toLocaleString('en-US')
    }

    function sumBuckets(buckets) {
      return buckets.uncachedInputTokens + buckets.cacheReadTokens + buckets.cacheWriteTokens + buckets.outputTokens
    }

    function tooltipOf(cost, t) {
      const tokens = cost.tokens
      const lines = [
        t('title'),
        t('totalCost') + ': ' + formatCost(cost.totalNanoCny),
        t('totalTokens') + ': ' + formatCount(cost.totalTokens),
        t('peak') + ': ' + formatCost(cost.peakNanoCny) + ' · ' + formatCount(sumBuckets(cost.peakTokens)) + ' tokens',
        t('offPeak') + ': ' + formatCost(cost.offPeakNanoCny) + ' · ' + formatCount(sumBuckets(cost.offPeakTokens)) + ' tokens',
        '',
        t('inputMiss') + ': ' + formatCount(tokens.uncachedInputTokens),
        t('inputHit') + ': ' + formatCount(tokens.cacheReadTokens),
      ]
      if (tokens.cacheWriteTokens > 0) lines.push(t('cacheWrite') + ': ' + formatCount(tokens.cacheWriteTokens))
      lines.push(t('output') + ': ' + formatCount(tokens.outputTokens))
      if (cost.fallbackSamples > 0) lines.push('', t('fallback'))
      lines.push('', t('pricingBasis'), t('scope'), t('timeBasis'), t('coverage'), t('note'))
      return lines.join('\n')
    }

    /** A compact cost reading in the composer footer, immediately after the built-in usage pill. */
    function CostPill({ useProjection, t }) {
      const cost = useProjection('sessionCostEstimate')
      if (!cost || cost.totalTokens === 0) return null
      const amount = formatCost(cost.totalNanoCny)
      const tooltip = tooltipOf(cost, t)
      return h('span', { style: anchorStyle, 'data-composer-cost': 'session-cost' },
        h('span', {
          role: 'note',
          tabIndex: 0,
          'aria-label': tooltip,
          'data-session-cost-amount': formatYuan(cost.totalNanoCny),
          title: tooltip,
          style: pillStyle,
        }, h('span', { style: labelStyle }, amount)))
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, {
          zh, en, ja: en, es: en, fr: en, de: en, ru: en, pt: en,
        }), 'session-cost: dictionaries')

        // Built-in activity is order 0 and usage is order 1. Order 2 places
        // this reading directly after usage and before the context meter.
        ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
          name: 'conversation.composer.dock',
          id: 'session-cost',
          order: 2,
          locale: NS,
        }, CostPill))
      },
    }
  },
})
