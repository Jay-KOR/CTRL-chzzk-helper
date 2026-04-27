window.addEventListener('message', event => {
  if (event.source !== window) return
  if (event.origin !== window.location.origin) return
  if (!event.data || event.data.type !== 'CTRL_CHZZK_GET_COOKIES') return

  chrome.runtime.sendMessage({ type: 'CTRL_CHZZK_GET_COOKIES' }, response => {
    if (chrome.runtime.lastError) {
      window.postMessage({
        type: 'CTRL_CHZZK_COOKIES',
        error: chrome.runtime.lastError.message
      }, window.location.origin)
      return
    }

    window.postMessage({
      type: 'CTRL_CHZZK_COOKIES',
      nidAut: response?.nidAut || '',
      nidSes: response?.nidSes || '',
      error: response?.error || ''
    }, window.location.origin)
  })
})
