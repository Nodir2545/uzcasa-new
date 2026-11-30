type Turnstile = {
  render: (element: HTMLElement, options: {
    sitekey: string; appearance: string; size: string; retry: string
    callback: (token: string) => void
    'error-callback': () => void
    'expired-callback': () => void
    'timeout-callback': () => void
  }) => string
  remove: (widget: string) => void
}

type VerificationWindow = Window & { turnstile?: Turnstile }
const scriptUrl = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

// Render a fresh challenge for each request because a token can only be used once.
export function verificationToken(sitekey: string, element: HTMLElement, signal: AbortSignal) {
  return new Promise<string>((resolve, reject) => {
    const browser = window as VerificationWindow
    let widget: string | undefined
    let script: HTMLScriptElement | null = null
    let settled = false
    const timer = window.setTimeout(() => finish(), 120_000)
    const abort = () => finish()
    function finish(token?: string) {
      if (settled) return
      settled = true
      clearTimeout(timer)
      signal.removeEventListener('abort', abort)
      script?.removeEventListener('load', render)
      script?.removeEventListener('error', failed)
      if (widget !== undefined) browser.turnstile?.remove(widget)
      if (token) resolve(token)
      else reject(new Error('Verification could not finish.'))
    }
    function failed() {
      script?.remove()
      finish()
    }
    function render() {
      if (!browser.turnstile || signal.aborted) return finish()
      try {
        widget = browser.turnstile.render(element, {
          sitekey, appearance: 'interaction-only', size: 'compact', retry: 'never',
          callback: finish, 'error-callback': abort, 'expired-callback': abort, 'timeout-callback': abort,
        })
      } catch { finish() }
    }
    signal.addEventListener('abort', abort, { once: true })
    if (signal.aborted) return finish()
    if (browser.turnstile) return render()
    script = document.querySelector<HTMLScriptElement>('script[src="' + scriptUrl + '"]')
    const existing = !!script
    script ??= document.createElement('script')
    script.addEventListener('load', render)
    script.addEventListener('error', failed)
    if (!existing) {
      script.src = scriptUrl
      script.async = true
      document.head.appendChild(script)
    }
  })
}
