// Apply the saved palette before the first paint, including on topic pages.
(() => {
  const scheme = matchMedia('(prefers-color-scheme: dark)')
  const page = document.documentElement
  let mode = 'system'
  try { mode = localStorage.getItem('quizdash.mode') || mode } catch {}
  function render() {
    const dark = mode === 'dark' || (mode === 'system' && scheme.matches)
    page.dataset.mode = mode
    page.dataset.scheme = dark ? 'dark' : 'light'
    document.querySelector('meta[name=theme-color]').content = dark ? '#100f0e' : '#fffaf1'
  }
  scheme.addEventListener('change', render)
  window.setQuizdashMode = value => {
    mode = value
    try { localStorage.setItem('quizdash.mode', value) } catch {}
    render()
  }
  render()
})()
