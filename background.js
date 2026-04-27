const COOKIE_URLS = [
  'https://www.naver.com/',
  'https://nid.naver.com/',
  'https://chzzk.naver.com/'
]

function cookiesGet(details) {
  return new Promise(resolve => {
    chrome.cookies.get(details, cookie => resolve(cookie || null))
  })
}

function cookiesGetAll(details) {
  return new Promise(resolve => {
    chrome.cookies.getAll(details, cookies => resolve(cookies || []))
  })
}

async function getNaverCookie(name) {
  for (const url of COOKIE_URLS) {
    const cookie = await cookiesGet({ url, name })
    if (cookie?.value) return cookie.value
  }

  const cookies = await cookiesGetAll({ name })
  const matched = cookies.find(cookie => {
    const domain = (cookie.domain || '').replace(/^\./, '')
    return domain === 'naver.com' || domain.endsWith('.naver.com')
  })
  return matched?.value || ''
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || message.type !== 'CTRL_CHZZK_GET_COOKIES') return false

  ;(async () => {
    try {
      const [nidAut, nidSes] = await Promise.all([
        getNaverCookie('NID_AUT'),
        getNaverCookie('NID_SES')
      ])
      sendResponse({ ok: Boolean(nidAut && nidSes), nidAut, nidSes })
    } catch (error) {
      sendResponse({ ok: false, error: error?.message || 'Could not read Naver cookies' })
    }
  })()

  return true
})
