window.__ModuleLoader__.load({
  id: '@local/dsh-file-link-fix',
  factory() {
    // A file link with a leading slash before a Windows drive is encoded in a
    // session file address as `.../session/<id>//C:/path`. Remove only that
    // extra separator so the Host receives `C:/path` instead of `/C:/path`.
    const normalizeAddress = (address) => {
      if (typeof address !== 'string') return address
      return address.replace(/^(dsh-resource:\/\/file\/session\/[^/?#]+\/)\/([A-Za-z]:\/)/, '$1$2')
    }
    return {
      inject: ['sidebarRight'],
      apply(ctx) {
        const sidebar = ctx.sidebarRight
        const patchKey = Symbol.for('local.dsh-file-link-fix.patch')
        if (sidebar[patchKey] !== undefined) return
        const originalOpenResource = sidebar.openResource
        const originalOpenResourceIn = typeof sidebar.openResourceIn === 'function' ? sidebar.openResourceIn : undefined
        const wrappedOpenResource = function (address, options) {
          return originalOpenResource.call(this, normalizeAddress(address), options)
        }
        const wrappedOpenResourceIn = originalOpenResourceIn === undefined ? undefined : function (sessionId, address, options) {
          return originalOpenResourceIn.call(this, sessionId, normalizeAddress(address), options)
        }
        sidebar.openResource = wrappedOpenResource
        if (wrappedOpenResourceIn !== undefined) sidebar.openResourceIn = wrappedOpenResourceIn
        sidebar[patchKey] = true
        ctx.effect(() => () => {
          if (sidebar.openResource === wrappedOpenResource) sidebar.openResource = originalOpenResource
          if (wrappedOpenResourceIn !== undefined && sidebar.openResourceIn === wrappedOpenResourceIn) {
            sidebar.openResourceIn = originalOpenResourceIn
          }
          delete sidebar[patchKey]
        }, 'file-link-fix: normalize Windows file resource addresses')
      },
    }
  },
})
