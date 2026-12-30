window.__ModuleLoader__.load({
  id: '@local/dsh-conversation-finder',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const {
      useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore,
    } = React

    const NS = 'conversationFinder'

    const zh = {
      'trigger.label': '搜索对话',
      'trigger.title': '搜索对话',
      'trigger.close': '关闭对话搜索',
      'trigger.closeTitle': '关闭对话搜索',
      'shortcut.label': '搜索当前对话',
      'bar.label': '在对话中搜索',
      'input.label': '搜索关键词',
      'input.placeholder': '在对话中搜索关键词…',
      'nav.previous': '上一个匹配',
      'nav.previousTitle': '上一个匹配（Shift+Enter）',
      'nav.next': '下一个匹配',
      'nav.nextTitle': '下一个匹配（Enter）',
      'bar.close': '关闭搜索',
      'bar.noResults': '无结果',
      'bar.searching': '正在搜索…',
      'bar.chatOnly': '请切换到「对话」视图后搜索',
      'bar.loadingOlder': '正在加载更早的消息…',
      'bar.historyError': '更早的消息未能加载。',
      'bar.retry': '重试',
    }

    const en = {
      'trigger.label': 'Search conversation',
      'trigger.title': 'Search conversation',
      'trigger.close': 'Close conversation search',
      'trigger.closeTitle': 'Close conversation search',
      'shortcut.label': 'Search current conversation',
      'bar.label': 'Search conversation',
      'input.label': 'Search keywords',
      'input.placeholder': 'Search this conversation…',
      'nav.previous': 'Previous match',
      'nav.previousTitle': 'Previous match (Shift+Enter)',
      'nav.next': 'Next match',
      'nav.nextTitle': 'Next match (Enter)',
      'bar.close': 'Close search',
      'bar.noResults': 'No matches',
      'bar.searching': 'Searching…',
      'bar.chatOnly': 'Switch to Chat to search this conversation',
      'bar.loadingOlder': 'Loading older messages…',
      'bar.historyError': "Older messages couldn't be loaded.",
      'bar.retry': 'Retry',
    }

    const TRIGGER_CSS = [
      '.dsf-trigger{display:inline-flex;flex:none;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:0;border-radius:28px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;}',
      '.dsf-trigger:hover{color:var(--dsw-alias-label-primary);background:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent);}',
      '.dsf-trigger[aria-expanded="true"]{color:var(--dsw-alias-label-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 16%,transparent);}',
      '.dsf-trigger:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px;}',
      '.dsf-trigger svg{display:block;flex:none;}',
      '@media (prefers-reduced-motion:reduce){.dsf-trigger{transition:none;}}',
    ].join('\n')

    const BAR_CSS = [
      '.dsf-bar{position:relative;display:flex;flex-direction:column;box-sizing:border-box;flex:none;overflow:hidden;width:calc(100% - var(--dsh-composer-side-clearance) - var(--dsh-composer-side-clearance) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset));max-width:calc(var(--dsh-composer-card-max-width) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset));margin:0 auto;border:0.5px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-lg,16px);background:var(--dsw-specific-menu,var(--dsw-alias-bg-overlay));backdrop-filter:var(--dsw-menu-backdrop-filter);-webkit-backdrop-filter:var(--dsw-menu-backdrop-filter);color:var(--dsw-alias-label-primary);box-shadow:var(--dsw-elevation-panel,0 6px 18px color-mix(in srgb,var(--dsw-alias-label-primary) 9%,transparent));font-family:inherit;font-size:13px;line-height:20px;}',
      '.dsf-bar:focus-within{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 1px color-mix(in srgb,var(--dsw-alias-brand-primary) 35%,transparent),var(--dsw-elevation-panel,0 6px 18px color-mix(in srgb,var(--dsw-alias-label-primary) 9%,transparent));}',
      '.dsf-row{display:flex;align-items:center;gap:4px;box-sizing:border-box;min-height:40px;padding:5px 6px 5px 10px;}',
      '.dsf-lead{display:inline-flex;flex:none;align-items:center;justify-content:center;width:16px;height:16px;color:var(--dsw-alias-label-secondary);}',
      '.dsf-input{flex:1 1 auto;box-sizing:border-box;min-width:0;height:28px;margin:0 4px 0 2px;padding:0;border:0;outline:none;background:transparent;color:var(--dsw-alias-label-primary);caret-color:var(--dsw-alias-brand-primary);font:inherit;font-size:13px;line-height:20px;}',
      '.dsf-input::placeholder{color:var(--dsw-alias-label-primary);opacity:.68;}',
      '.dsf-status{flex:none;min-width:44px;max-width:220px;overflow:hidden;text-align:end;text-overflow:ellipsis;white-space:nowrap;color:var(--dsw-alias-label-primary);font-size:12px;line-height:18px;font-variant-numeric:tabular-nums;}',
      '.dsf-status[data-empty="true"]{visibility:hidden;}',
      '.dsf-status[data-message="true"]{flex:1 1 auto;max-width:none;min-width:0;overflow:visible;text-align:start;text-overflow:clip;white-space:normal;}',
      '.dsf-btn{display:inline-flex;flex:none;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;transition:background-color 120ms ease,color 120ms ease;}',
      '.dsf-btn:hover:not(:disabled){color:var(--dsw-alias-label-primary);background:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent);}',
      '.dsf-btn:focus-visible,.dsf-retry:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-1px;}',
      '.dsf-btn:disabled{opacity:.35;cursor:default;}',
      '.dsf-btn svg{display:block;flex:none;}',
      '.dsf-progress{position:absolute;inset-inline:14px;bottom:1px;height:2px;overflow:hidden;border-radius:2px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent);pointer-events:none;}',
      '.dsf-progress>span{display:block;width:34%;height:100%;border-radius:inherit;background:var(--dsw-alias-brand-primary);animation:dsf-progress 1.15s ease-in-out infinite;}',
      '@keyframes dsf-progress{0%{transform:translateX(-110%);}100%{transform:translateX(320%);}}',
      '.dsf-notice{display:flex;align-items:center;gap:8px;padding:0 12px 8px;color:var(--dsw-alias-state-error-primary);font-size:12px;line-height:17px;}',
      '.dsf-notice>span{flex:1 1 auto;min-width:0;}',
      '.dsf-retry{flex:none;padding:1px 7px;border:0.5px solid currentColor;border-radius:7px;background:transparent;color:inherit;font:inherit;font-size:12px;line-height:19px;cursor:pointer;}',
      '.dsf-retry:hover{background:color-mix(in srgb,currentColor 10%,transparent);}',
      '@media (max-width:520px){.dsf-status{max-width:120px;}.dsf-row{gap:2px;padding-inline:8px 5px;}}',
      '@media (prefers-reduced-motion:reduce){.dsf-btn{transition:none;}.dsf-progress>span{width:100%;animation:none;opacity:.5;}}',
    ].join('\n')

    function highlightCss(names) {
      return [
        '::highlight(' + names.all + '){background-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 24%,transparent);color:inherit;}',
        '::highlight(' + names.current + '){background-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-bg-base);}',
      ].join('\n')
    }

    const EXCLUDED_TEXT_ANCESTORS = [
      'button', '[role="menuitem"]', '[role="checkbox"]', '[role="switch"]', '[role="tab"]',
      '[data-chat-running]', '[data-chat-history]', '[data-turn-tail]', '[data-chat-aside]', '[data-chat-turn-spacer]',
      '.katex-mathml', '.sr-only', '[data-shimmer-decoration]', '[data-text-interaction-exclude]',
      '[data-session-finder-ignore]', '[hidden]', '[inert]', '[aria-hidden="true"]',
      'script', 'style', 'noscript', 'textarea', 'input', 'select', 'option', 'template',
    ].join(',')

    function escapeRegExp(value) {
      return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    }

    function supportsHighlights() {
      return typeof CSS !== 'undefined' && CSS.highlights !== undefined && typeof Highlight === 'function'
    }

    function clearHighlights(names) {
      if (!supportsHighlights()) return
      try {
        CSS.highlights.delete(names.all)
        CSS.highlights.delete(names.current)
      } catch (_error) {
        // Highlight cleanup is best effort; unmounting the style also removes its paint.
      }
    }

    function applyHighlights(names, matches, activeIndex) {
      if (!supportsHighlights()) return
      try {
        const rest = new Highlight()
        let active = null
        for (let index = 0; index < matches.length; index++) {
          const match = matches[index]
          if (match.node.isConnected !== true) continue
          const range = match.node.ownerDocument.createRange()
          try {
            range.setStart(match.node, match.start)
            range.setEnd(match.node, match.end)
          } catch (_error) {
            continue
          }
          if (index === activeIndex) active = range
          else rest.add(range)
        }
        if (rest.size > 0) CSS.highlights.set(names.all, rest)
        else CSS.highlights.delete(names.all)
        if (active !== null) {
          const current = new Highlight()
          current.add(active)
          CSS.highlights.set(names.current, current)
        } else {
          CSS.highlights.delete(names.current)
        }
      } catch (error) {
        console.error('[conversation-finder] could not paint match highlights:', error)
      }
    }

    function isSearchableTextNode(node) {
      const parent = node.parentElement
      if (parent === null) return false
      if (parent.closest(EXCLUDED_TEXT_ANCESTORS) !== null) return false
      if (typeof parent.checkVisibility === 'function'
        && !parent.checkVisibility({ checkVisibilityCSS: true })) return false
      return true
    }

    function findMatches(flow, needle) {
      if (needle === '') return []
      const expression = new RegExp(escapeRegExp(needle), 'gi')
      const matches = []
      const walker = flow.ownerDocument.createTreeWalker(flow, NodeFilter.SHOW_TEXT)
      let node = walker.nextNode()
      while (node !== null) {
        if (isSearchableTextNode(node)) {
          const text = node.nodeValue || ''
          if (text.length >= needle.length) {
            expression.lastIndex = 0
            let found
            while ((found = expression.exec(text)) !== null) {
              if (found[0].length === 0) {
                expression.lastIndex += 1
                continue
              }
              matches.push({ node, start: found.index, end: found.index + found[0].length })
            }
          }
        }
        node = walker.nextNode()
      }
      return matches
    }

    function revealMatch(match, flow, onlyIfNeeded = false) {
      const doc = match.node.ownerDocument
      const range = doc.createRange()
      try {
        range.setStart(match.node, match.start)
        range.setEnd(match.node, match.end)
      } catch (_error) {
        return
      }
      const scroller = flow.closest('[data-conversation-scroll]')
      if (scroller === null) {
        const parent = match.node.parentElement
        if (parent !== null && typeof parent.scrollIntoView === 'function') {
          parent.scrollIntoView({ block: 'center', inline: 'nearest' })
        }
        return
      }
      // Expanded tool or reasoning bodies can be scrollers of their own. Center the
      // match there first so the outer scrollport can see its real position.
      let inner = match.node.parentElement
      while (inner !== null && inner !== scroller) {
        if (inner.scrollHeight > inner.clientHeight + 1) {
          const box = inner.getBoundingClientRect()
          const mark = range.getBoundingClientRect()
          if (mark.top < box.top + 8 || mark.bottom > box.bottom - 8) {
            inner.scrollTop += (mark.top + mark.height / 2) - (box.top + box.height / 2)
          }
        }
        inner = inner.parentElement
      }
      const mark = range.getBoundingClientRect()
      if (mark.width === 0 && mark.height === 0) return
      const viewport = scroller.getBoundingClientRect()
      const composer = scroller.querySelector('[data-composer-seat]')
      const composerBox = composer === null ? null : composer.getBoundingClientRect()
      let visibleTop = viewport.top + 20
      let visibleBottom = viewport.bottom - 20
      if (composerBox !== null && composerBox.top > viewport.top + 40 && composerBox.top < viewport.bottom) {
        visibleBottom = composerBox.top - 20
      }
      if (visibleBottom <= visibleTop) {
        visibleTop = viewport.top + 8
        visibleBottom = viewport.bottom - 8
      }
      if (onlyIfNeeded && mark.top >= visibleTop && mark.bottom <= visibleBottom) return
      const center = (visibleTop + visibleBottom) / 2
      const markCenter = mark.top + mark.height / 2
      const maximum = Math.max(0, scroller.scrollHeight - scroller.clientHeight)
      const target = Math.max(0, Math.min(maximum, scroller.scrollTop + markCenter - center))
      // Chat may still retain a paging/jump anchor while its history grew. A reader
      // gesture releases that retention before we move to the requested match.
      try {
        scroller.dispatchEvent(new Event('beforematch', { bubbles: true }))
      } catch (_error) {
        // The position write below still runs if the event cannot be dispatched.
      }
      const before = scroller.scrollTop
      if (Math.abs(target - before) < 0.5) return
      scroller.scrollTop = target
      if (Math.abs(scroller.scrollTop - before) > 0.5) {
        // Chat stays pinned to the tail until its scroll sampling says otherwise. Deliver
        // the new position now so a pending layout pass cannot snap the reader back before
        // the native scroll event is processed. This is an ordinary scroll on the host's
        // own scrollport; the owning Chat reading policy decides whether to release follow.
        try {
          scroller.dispatchEvent(new Event('scroll'))
        } catch (_error) {
          // The position write above already landed.
        }
      }
    }

    function SearchIcon({ size = 16 }) {
      return h('svg', {
        viewBox: '0 0 16 16', width: size, height: size, fill: 'none', 'aria-hidden': true, focusable: 'false',
      },
      h('circle', { cx: 7, cy: 7, r: 4.35, stroke: 'currentColor', strokeWidth: 1.5 }),
      h('path', { d: 'M10.25 10.25 13.5 13.5', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' }))
    }

    function ChevronIcon({ direction }) {
      return h('svg', {
        viewBox: '0 0 16 16', width: 16, height: 16, fill: 'none', 'aria-hidden': true, focusable: 'false',
      },
      h('path', {
        d: direction === 'up' ? 'M4.25 9.75 8 5.75l3.75 4' : 'M4.25 6.25 8 10.25l3.75-4',
        stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round',
      }))
    }

    function CloseIcon() {
      return h('svg', {
        viewBox: '0 0 16 16', width: 16, height: 16, fill: 'none', 'aria-hidden': true, focusable: 'false',
      },
      h('path', {
        d: 'M4.25 4.25 11.75 11.75M11.75 4.25 4.25 11.75',
        stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round',
      }))
    }

    let controllerSequence = 0
    let barSequence = 0

    function createFinderController(sessionId, loadOlder) {
      const listeners = new Set()
      let state = { open: false, query: '', focusVersion: 0 }
      const publish = () => {
        for (const listener of [...listeners]) listener()
      }
      const update = (patch) => {
        state = { ...state, ...patch }
        publish()
      }
      const open = () => { update({ open: true, focusVersion: state.focusVersion + 1 }) }
      const close = () => { if (state.open) update({ open: false }) }
      return {
        sessionId,
        instance: ++controllerSequence,
        subscribe(listener) {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
        getSnapshot() { return state },
        open,
        close,
        toggle() { if (state.open) close(); else open() },
        setQuery(value) { if (state.query !== value) update({ query: value }) },
        loadOlder() { return loadOlder() },
      }
    }

    function FinderToggle({ controller, t }) {
      const open = useSyncExternalStore(controller.subscribe, () => controller.getSnapshot().open)
      const label = t(open ? 'trigger.close' : 'trigger.label')
      return h(React.Fragment, null,
        h('style', null, TRIGGER_CSS),
        h('button', {
          type: 'button',
          className: 'dsf-trigger',
          'data-session-finder-toggle': '',
          'aria-label': label,
          'aria-expanded': open,
          'aria-controls': open ? 'dsf-finder-bar-' + controller.instance : undefined,
          title: t(open ? 'trigger.closeTitle' : 'trigger.title'),
          onClick: () => { controller.toggle() },
        }, h(SearchIcon, { size: 16 })))
    }

    const INITIAL_SCAN = { checked: false, flowFound: false, matches: [], activeIndex: -1 }

    function FinderBar({ sessionId, controller, t, useConversation }) {
      const snapshot = useSyncExternalStore(controller.subscribe, controller.getSnapshot)
      const { open, query, focusVersion } = snapshot
      const inheritedFolded = useConversation(value => value.inheritedHistoryFolded === true)

      const barRef = useRef(null)
      const inputRef = useRef(null)
      const previousFocusRef = useRef(null)
      const activeAnchorRef = useRef(null)
      const scanRef = useRef(INITIAL_SCAN)
      const queryRef = useRef(query)
      const composingRef = useRef(false)
      const [scanView, setScanView] = useState(INITIAL_SCAN)
      // The input owns the in-progress text while an IME composes. Only committed
      // text reaches `controller.query`, so pinyin candidates never move the view.
      const [draftQuery, setDraftQuery] = useState(query)
      const [historyState, setHistoryState] = useState('idle')
      const [retryTick, setRetryTick] = useState(0)
      const namesRef = useRef(null)
      queryRef.current = query

      if (namesRef.current === null) {
        const id = String(++barSequence)
        namesRef.current = {
          id: 'dsf-finder-bar-' + id,
          all: 'dsf-finder-all-' + id,
          current: 'dsf-finder-current-' + id,
        }
      }
      const names = namesRef.current

      const commitScan = useCallback((next) => {
        const previous = scanRef.current
        scanRef.current = next
        if (previous.checked !== next.checked
          || previous.flowFound !== next.flowFound
          || previous.activeIndex !== next.activeIndex
          || previous.matches.length !== next.matches.length) {
          setScanView(next)
        }
      }, [])

      const runScan = useCallback((resetActive) => {
        const bar = barRef.current
        const contentRoot = bar === null ? null : bar.closest('[data-conversation-content]')
        const flow = contentRoot === null ? null : contentRoot.querySelector('[data-chat-flow]')
        const needle = queryRef.current
        if (needle.trim() === '') {
          activeAnchorRef.current = null
          clearHighlights(namesRef.current)
          commitScan({ checked: true, flowFound: flow !== null, matches: [], activeIndex: -1 })
          return
        }
        if (flow === null) {
          activeAnchorRef.current = null
          clearHighlights(namesRef.current)
          commitScan({ checked: true, flowFound: false, matches: [], activeIndex: -1 })
          return
        }
        const matches = findMatches(flow, needle)
        let nextIndex = -1
        if (resetActive) {
          nextIndex = matches.length > 0 ? 0 : -1
        } else {
          const anchor = activeAnchorRef.current
          if (anchor !== null) {
            nextIndex = matches.findIndex(match => match.node === anchor.node && match.start === anchor.start)
          }
          if (nextIndex < 0 && matches.length > 0) {
            const previous = scanRef.current.activeIndex
            nextIndex = previous < 0 ? 0 : Math.min(previous, matches.length - 1)
          }
        }
        activeAnchorRef.current = nextIndex >= 0
          ? { node: matches[nextIndex].node, start: matches[nextIndex].start }
          : null
        applyHighlights(namesRef.current, matches, nextIndex)
        commitScan({ checked: true, flowFound: true, matches, activeIndex: nextIndex })
        if (resetActive && nextIndex >= 0) revealMatch(matches[nextIndex], flow)
      }, [commitScan])

      const focusInput = useCallback(() => {
        const input = inputRef.current
        if (input !== null) input.focus({ preventScroll: true })
      }, [])

      const closeAndRestore = useCallback(() => {
        const previous = previousFocusRef.current
        previousFocusRef.current = null
        controller.close()
        requestAnimationFrame(() => {
          if (previous !== null && previous.isConnected && typeof previous.focus === 'function') {
            previous.focus({ preventScroll: true })
          }
        })
      }, [controller])

      const moveActive = useCallback((delta) => {
        const current = scanRef.current
        const count = current.matches.length
        if (!current.flowFound || count === 0) return
        const base = current.activeIndex < 0 ? (delta > 0 ? -1 : 0) : current.activeIndex
        const next = ((base + delta) % count + count) % count
        const match = current.matches[next]
        activeAnchorRef.current = { node: match.node, start: match.start }
        applyHighlights(namesRef.current, current.matches, next)
        commitScan({ ...current, activeIndex: next })
        const bar = barRef.current
        const contentRoot = bar === null ? null : bar.closest('[data-conversation-content]')
        const flow = contentRoot === null ? null : contentRoot.querySelector('[data-chat-flow]')
        if (flow !== null) revealMatch(match, flow)
      }, [commitScan])

      const revealActiveIfNeeded = useCallback(() => {
        const current = scanRef.current
        if (!current.flowFound || current.activeIndex < 0) return
        const match = current.matches[current.activeIndex]
        if (match === undefined || match.node.isConnected !== true) return
        const bar = barRef.current
        const contentRoot = bar === null ? null : bar.closest('[data-conversation-content]')
        const flow = contentRoot === null ? null : contentRoot.querySelector('[data-chat-flow]')
        if (flow !== null) revealMatch(match, flow, true)
      }, [])

      // Remember what had focus so Escape / Close can hand it back without stealing focus on session switches.
      useEffect(() => {
        if (!open) return
        previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
      }, [open])

      useEffect(() => {
        if (!open) return
        const frame = requestAnimationFrame(() => {
          const input = inputRef.current
          if (input === null) return
          input.focus({ preventScroll: true })
          input.select()
        })
        return () => { cancelAnimationFrame(frame) }
      }, [open, focusVersion])

      useEffect(() => {
        if (!composingRef.current) setDraftQuery(query)
      }, [query])

      useEffect(() => {
        composingRef.current = false
        if (open) setDraftQuery(controller.getSnapshot().query)
      }, [open, controller])

      // Recompute immediately before paint whenever the bar opens or the query changes.
      useLayoutEffect(() => {
        if (open) runScan(true)
        else clearHighlights(namesRef.current)
      }, [open, query, runScan])

      // The conversation DOM is framework-owned. Observe it instead of mutating it, so new
      // messages, expanded disclosures, and DOM reflows update counts and highlights.
      useEffect(() => {
        if (!open) return
        const bar = barRef.current
        const contentRoot = bar === null ? null : bar.closest('[data-conversation-content]')
        if (contentRoot === null) return
        let timer = null
        const observer = new MutationObserver((mutations) => {
          let relevant = false
          for (const mutation of mutations) {
            const currentBar = barRef.current
            if (currentBar !== null && mutation.target instanceof Node && currentBar.contains(mutation.target)) continue
            relevant = true
            break
          }
          if (!relevant) return
          if (timer !== null) clearTimeout(timer)
          timer = setTimeout(() => {
            timer = null
            runScan(false)
          }, 100)
        })
        observer.observe(contentRoot, {
          childList: true,
          subtree: true,
          characterData: true,
          attributes: true,
          attributeFilter: ['hidden'],
        })
        return () => {
          if (timer !== null) clearTimeout(timer)
          observer.disconnect()
        }
      }, [open, runScan])

      useEffect(() => () => { clearHighlights(namesRef.current) }, [])

      const hasQuery = query.trim() !== ''
      const flowFound = scanView.flowFound

      // Bring in older history through the Session controller when the user actually searches.
      // Existing Chat scroll-anchoring keeps the reader's place while pages are prepended.
      useEffect(() => {
        if (!open || !hasQuery || !flowFound || inheritedFolded) return
        let cancelled = false
        let wakeSleep = null
        const sleep = (milliseconds) => new Promise((resolve) => {
          const timer = setTimeout(() => { wakeSleep = null; resolve() }, milliseconds)
          wakeSleep = () => { clearTimeout(timer); wakeSleep = null; resolve() }
        })
        const finish = (next) => {
          setHistoryState(next)
          // Older pages are prepended above the current match. Once the last page has
          // committed and the observer rescanned, bring that same match back on screen.
          window.setTimeout(() => { if (!cancelled) revealActiveIfNeeded() }, 260)
        }
        const load = async () => {
          setHistoryState('loading')
          let busyRounds = 0
          while (!cancelled) {
            if (queryRef.current.trim() === '') break
            let outcome
            try {
              outcome = await controller.loadOlder()
            } catch (_error) {
              if (!cancelled) finish('error')
              return
            }
            if (cancelled) return
            if (outcome === 'done' || outcome === 'missing') { finish('idle'); return }
            if (outcome === 'error') { finish('error'); return }
            if (outcome === 'busy') {
              busyRounds += 1
              if (busyRounds > 300) { finish('error'); return }
              await sleep(120)
              continue
            }
            busyRounds = 0
          }
          if (!cancelled) finish('idle')
        }
        void load()
        return () => {
          cancelled = true
          if (wakeSleep !== null) wakeSleep()
        }
      }, [open, hasQuery, flowFound, inheritedFolded, retryTick, controller, revealActiveIfNeeded])

      useEffect(() => {
        if (!open) return
        const onKeyDown = (event) => {
          if (event.key === 'Escape') {
            if (event.defaultPrevented || event.isComposing || composingRef.current || event.keyCode === 229) return
            const target = event.target
            const bar = barRef.current
            // A modal opened above the page owns Escape; the finder closes from anywhere else.
            if (target instanceof Element && target.closest('[aria-modal="true"]') !== null
              && (bar === null || !bar.contains(target))) return
            event.preventDefault()
            event.stopPropagation()
            closeAndRestore()
            return
          }
          if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
          if (event.key === 'F3') {
            event.preventDefault()
            event.stopPropagation()
            moveActive(event.shiftKey ? -1 : 1)
          }
        }
        window.addEventListener('keydown', onKeyDown, true)
        return () => { window.removeEventListener('keydown', onKeyDown, true) }
      }, [open, moveActive, closeAndRestore])

      if (!open) return null

      let statusText = ''
      let statusMessage = false
      if (hasQuery) {
        if (scanView.checked && !flowFound) {
          statusText = t('bar.chatOnly')
          statusMessage = true
        } else if (scanView.checked && scanView.matches.length === 0) {
          statusText = historyState === 'loading' ? t('bar.searching') : t('bar.noResults')
          statusMessage = true
        } else if (scanView.checked && scanView.matches.length > 0) {
          statusText = (scanView.activeIndex + 1) + ' / ' + scanView.matches.length
            + (historyState === 'loading' ? '+' : '')
        }
      }
      const canNavigate = scanView.checked && flowFound && scanView.matches.length > 0
      const statusId = names.id + '-status'
      const showProgress = hasQuery && flowFound && historyState === 'loading'
      const showHistoryError = hasQuery && historyState === 'error'

      const onInputKeyDown = (event) => {
        const composing = composingRef.current || event.nativeEvent.isComposing || event.keyCode === 229
        if (event.key === 'Enter') {
          if (composing) return
          event.preventDefault()
          moveActive(event.shiftKey ? -1 : 1)
        }
      }
      const keepInputFocus = (event) => { event.preventDefault() }

      return h('section', {
        ref: barRef,
        id: names.id,
        className: 'dsf-bar',
        role: 'search',
        'aria-label': t('bar.label'),
        'aria-busy': showProgress || undefined,
        'data-session-finder-bar': '',
        'data-chat-finder-ignore': '',
      },
      h('style', null, BAR_CSS + '\n' + highlightCss(names)),
      h('div', { className: 'dsf-row' },
        h('span', { className: 'dsf-lead', 'aria-hidden': true }, h(SearchIcon, { size: 14 })),
        h('input', {
          ref: inputRef,
          className: 'dsf-input',
          type: 'text',
          value: draftQuery,
          spellCheck: false,
          autoComplete: 'off',
          autoCorrect: 'off',
          autoCapitalize: 'off',
          placeholder: t('input.placeholder'),
          'aria-label': t('input.label'),
          'aria-describedby': statusId,
          'aria-keyshortcuts': 'Enter Shift+Enter Escape F3 Shift+F3',
          onChange: (event) => {
            const value = event.target.value
            setDraftQuery(value)
            if (!composingRef.current) controller.setQuery(value)
          },
          onKeyDown: onInputKeyDown,
          onCompositionStart: () => { composingRef.current = true },
          onCompositionEnd: (event) => {
            composingRef.current = false
            const value = event.currentTarget.value
            setDraftQuery(value)
            controller.setQuery(value)
          },
        }),
        h('span', {
          id: statusId,
          className: 'dsf-status',
          role: 'status',
          'aria-live': 'polite',
          'aria-atomic': 'true',
          'data-empty': hasQuery ? 'false' : 'true',
          'data-message': statusMessage ? 'true' : undefined,
          title: showProgress ? t('bar.loadingOlder') : undefined,
        }, statusText === '' ? '\u00a0' : statusText),
        h('button', {
          type: 'button',
          className: 'dsf-btn',
          disabled: !canNavigate,
          'aria-label': t('nav.previous'),
          title: t('nav.previousTitle'),
          'aria-keyshortcuts': 'Shift+Enter Shift+F3',
          onMouseDown: keepInputFocus,
          onClick: () => { moveActive(-1); focusInput() },
        }, h(ChevronIcon, { direction: 'up' })),
        h('button', {
          type: 'button',
          className: 'dsf-btn',
          disabled: !canNavigate,
          'aria-label': t('nav.next'),
          title: t('nav.nextTitle'),
          'aria-keyshortcuts': 'Enter F3',
          onMouseDown: keepInputFocus,
          onClick: () => { moveActive(1); focusInput() },
        }, h(ChevronIcon, { direction: 'down' })),
        h('button', {
          type: 'button',
          className: 'dsf-btn',
          'aria-label': t('bar.close'),
          title: t('bar.close'),
          onMouseDown: keepInputFocus,
          onClick: closeAndRestore,
        }, h(CloseIcon))),
      showProgress ? h('div', {
        className: 'dsf-progress', role: 'progressbar', 'aria-label': t('bar.loadingOlder'),
      }, h('span', null)) : null,
      showHistoryError ? h('div', { className: 'dsf-notice', role: 'alert' },
        h('span', null, t('bar.historyError')),
        h('button', {
          type: 'button',
          className: 'dsf-retry',
          onMouseDown: keepInputFocus,
          onClick: () => { setRetryTick(value => value + 1); focusInput() },
        }, t('bar.retry'))) : null)
    }

    return {
      inject: ['slots', 'locale', 'sessions', 'shortcuts'],
      apply(ctx) {
        // Keep the complete built-in locale set registered; languages without a
        // dedicated dictionary fall back to English instead of raw message keys.
        ctx.effect(() => ctx.locale.register(NS, {
          zh, en, ja: en, es: en, fr: en, de: en, ru: en, pt: en,
        }), 'conversation-finder: dictionaries')
        const t = ctx.locale.bind(NS)
        const controllers = new Map()
        const controllerFor = (sessionId) => {
          let controller = controllers.get(sessionId)
          if (controller === undefined) {
            controller = createFinderController(sessionId, async () => {
              const binding = ctx.sessions.binding(sessionId)
              if (binding === undefined) return 'missing'
              const session = binding.session
              const before = session.getSnapshot()
              if (before.openState === 'loading' || before.loadingOlder) return 'busy'
              if (before.openState !== 'open') return 'missing'
              if (!before.hasMore) return 'done'
              await session.loadOlder()
              const after = session.getSnapshot()
              if (after.historyLoadStatus === 'error') return 'error'
              return after.hasMore ? 'more' : 'done'
            })
            controllers.set(sessionId, controller)
          }
          return controller
        }

        // An editable command, not a global key listener: it appears in Keyboard
        // shortcuts, respects modal/input arbitration, and never steals Web's Fork.
        ctx.effect(() => ctx.shortcuts.register({
          id: 'conversation-finder.open',
          label: () => t('shortcut.label'),
          aliases: ['find in conversation', 'search conversation', '会话内搜索', '对话搜索'],
          defaults: {
            'desktop:macos': { code: 'KeyF', modifiers: ['primary', 'shift'] },
            'desktop:windows': { code: 'KeyF', modifiers: ['primary', 'shift'] },
            'desktop:linux': { code: 'KeyF', modifiers: ['primary', 'shift'] },
            'web:macos': { code: 'KeyF', modifiers: ['primary', 'alt'] },
            'web:windows': { code: 'KeyF', modifiers: ['primary', 'alt'] },
          },
          regions: ['page', 'editable'],
          modals: [],
          resolve: (context) => {
            if (context.modal != null) return { status: 'pass' }
            const root = document.querySelector('[data-conversation-content][data-conversation-variant="main"]')
            const currentSession = root === null ? null : root.getAttribute('data-conversation-session')
            if (currentSession === null) return { status: 'pass' }
            return { status: 'handled', run: () => { controllerFor(currentSession).open() } }
          },
        }), 'conversation-finder: shortcut')

        ctx.slots.inject('conversation.session.header.utilities', () => ctx.slots.register({
          name: 'conversation.session.header.utilities',
          id: 'conversation-finder',
          order: 0,
          locale: NS,
          inject: (sessionId) => ({ controller: controllerFor(sessionId) }),
        }, FinderToggle))

        ctx.slots.inject('conversation.input.dock', () => ctx.slots.register({
          name: 'conversation.input.dock',
          id: 'conversation-finder',
          order: 10,
          locale: NS,
          inject: (sessionId) => ({ controller: controllerFor(sessionId) }),
        }, FinderBar))

        ctx.effect(() => () => { controllers.clear() }, 'conversation-finder: controllers')
      },
    }
  },
})
