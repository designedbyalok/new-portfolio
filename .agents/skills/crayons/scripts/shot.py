#!/usr/bin/env python3
"""Screenshot a batch page without the shared browser.

usage: shot.py <page.html> <out.png> [--hover MS] [--zoom Z] [--width W] [--height H]

Renders the page in Playwright's headless Chromium (already cached on this machine). With
--hover, every tile is drawn as if hovered and each animation is frozen MS milliseconds in,
with each part's delay counted, so late-starting parts need a later time; take two or three. Also prints each tile's raw
getBBox() so the `box` table can be started from it. Writes its scratch copy next to <out.png>.
"""
import argparse, glob, os, re, subprocess, sys
from pathlib import Path

a = argparse.ArgumentParser(); a.add_argument('page'); a.add_argument('out')
a.add_argument('--hover', type=int); a.add_argument('--zoom', default='1.4')
a.add_argument('--width', type=int, default=1180); a.add_argument('--height', type=int, default=640)
o = a.parse_args()
page, out = Path(o.page).resolve(), Path(o.out).resolve()
bins = sorted(glob.glob(os.path.expanduser('~/Library/Caches/ms-playwright/chromium_headless_shell-*/*/*headless*')))
bins = [b for b in bins if os.access(b, os.X_OK) and os.path.isfile(b)]
if not bins: sys.exit('No headless Chromium found in ~/Library/Caches/ms-playwright. Use the browser tools instead.')
h = page.read_text().replace('url(geist.woff2)', f'url("file://{page.parent}/geist.woff2")')
if o.hover is not None:
    h = h.replace('.t:hover', '.t')
    h = h.replace('</script>', f'document.getAnimations().forEach(x=>{{x.pause();x.currentTime={o.hover}}})\n</script>')
h = h.replace('</style>', f'body{{zoom:{o.zoom};padding:16px!important}}.grid{{max-width:none!important}}h1,.note,.search{{display:none}}</style>', 1)
h = h.replace('</script>', "document.title=JSON.stringify(Object.fromEntries([...document.querySelectorAll('.t')].map(t=>{const b=t.querySelector('.boil>g').getBBox();return [t.querySelector('b').textContent,[b.x,b.y,b.width,b.height].map(Math.round)]})))\n</script>")
tmp = out.with_suffix('.html'); tmp.write_text(h)
subprocess.run([bins[-1], '--headless', '--hide-scrollbars', f'--window-size={o.width},{o.height}', f'--screenshot={out}', f'file://{tmp}'], stderr=subprocess.DEVNULL, check=False)
dom = subprocess.run([bins[-1], '--headless', '--dump-dom', f'file://{tmp}'], capture_output=True, text=True).stdout
m = re.search(r'<title>(.*?)</title>', dom, re.S)
print('wrote', out); print('raw boxes:', m.group(1).replace('&quot;', '"') if m else 'not read')
