// Apply the saved palette before the first paint, including on topic pages.
(() => {
  const scheme = matchMedia('(prefers-color-scheme: dark)')
  const page = document.documentElement
  let mode = 'system', scene = '', tint = ''
  try { mode = localStorage.getItem('quizdash.mode') || mode } catch {}
  function render() {
    const dark = mode === 'dark' || (mode === 'system' && scheme.matches)
    page.dataset.mode = mode
    page.dataset.scheme = dark ? 'dark' : 'light'
    document.querySelector('meta[name=theme-color]').content = scene || tint || (dark ? '#100f0e' : '#ffffff')
  }
  // Topic pages and matches are always dark and carry their own color.
  window.setQuizdashScene = color => {
    scene = color
    if (color) page.dataset.scene = ''
    else delete page.dataset.scene
    render()
  }
  // Home, categories and topics are filled with one flat colour in either palette.
  window.setQuizdashTint = color => { tint = color; render() }
  scheme.addEventListener('change', render)
  window.setQuizdashMode = value => {
    mode = value
    try { localStorage.setItem('quizdash.mode', value) } catch {}
    render()
  }
  render()
  // The prerendered home page is hidden for a moment when the link leads elsewhere.
  if (/[?&](topic|category|view|room|challenge)=/.test(location.search)) page.dataset.deep = ''
})()
