// A short hello, once per visit. The page is already there and usable underneath:
// this never blocks a press, and any press, key or scroll clears it at once.
(() => {
  const splash = document.getElementById('splash')
  const done = () => splash.remove()
  try {
    if(location.search || document.hidden || sessionStorage.getItem('quizdash.splash')) return done()
    sessionStorage.setItem('quizdash.splash','1')
  } catch { return done() }
  splash.hidden = false
  // On a slow connection the page matters more than the hello.
  const art = splash.querySelector('img')
  setTimeout(() => { if(!art.complete) done() }, 200)
  for(const type of ['pointerdown','keydown','wheel','touchmove']) addEventListener(type,done,{once:true,passive:true})
  setTimeout(done,matchMedia('(prefers-reduced-motion: reduce)').matches ? 700 : 1150)
})()
