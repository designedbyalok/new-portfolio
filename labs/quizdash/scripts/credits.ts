// The Credits page, at /credits/: TMDB, the brand notice and every logo picture that needs a credit. Built by scripts/site.ts from content/logo-credits.json.
// It names each brand in words and links to the picture's source, and never shows a logo.
import {esc} from '../public/lobby.js'
import type {Pack} from './library'

export interface Credit {brand:string, picture:string, licence:string, source:string, licenceURL?:string, author?:string}
const PUBLIC=/^(public domain|cc0|unlicense)/i
export const needsCredit=(c:Credit)=>!PUBLIC.test(c.licence)

/** A licence's name and the page that explains it. Sources spell the same licence differently: "CC-BY-SA-4.0" and "CC BY-SA 4.0". */
export function licence({licence:name,licenceURL,source}:Credit):[string,string] {
  if(name.startsWith('custom '))return ['The brand’s own terms',name.slice(7)]
  const cc=name.match(/^CC[ -]BY(-SA)?[ -](\d\.\d)$/)
  if(cc)return [`CC BY${cc[1]??''} ${cc[2]}`,`https://creativecommons.org/licenses/by${(cc[1]??'').toLowerCase()}/${cc[2]}/`]
  if(/^CC0/.test(name))return ['CC0','https://creativecommons.org/publicdomain/zero/1.0/']
  if(name==='Public domain')return [name,'']
  if(name==='Attribution')return ['Free to use with credit',source]
  return [name,licenceURL||`https://spdx.org/licenses/${name}.html`]
}

export function creditsPage(all:Credit[],packs:Pick<Pack,'id'|'title'|'questions'>[]) {
  const by=new Map(all.map(c=>[c.picture,c]))
  const topics=packs.map(p=>({title:p.title,list:p.questions.flatMap(q=>by.get((q as any).image)??[]).sort((a,b)=>a.brand.localeCompare(b.brand,'en'))})).filter(t=>t.list.length).sort((a,b)=>a.title.localeCompare(b.title,'en'))
  const link=(url:string,text:string)=>`<a href="${esc(url)}" rel="noreferrer">${esc(text)}</a>`
  const item=(c:Credit)=>{const [name,url]=licence(c);return `<li>${link(c.source,c.brand)}${c.author?' by '+esc(c.author):''}${needsCredit(c)?' · '+(url?link(url,name):esc(name)):''}</li>`}
  const part=(wanted:(c:Credit)=>boolean,open:boolean)=>topics.map(t=>[t.title,t.list.filter(wanted)] as const).filter(([,l])=>l.length)
    .map(([title,l])=>`<details${open?' open':''}><summary>${esc(title)} <small>${l.length}</small></summary><ul>${l.map(item).join('')}</ul></details>`).join('\n')
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Credits | Quizdash</title>
<meta name="description" content="Where the posters and logo pictures in Quizdash come from, and the licences they are shared under.">
<meta name="robots" content="noindex">
<link rel="canonical" href="https://quizdash.designedbyalok.com/credits/">
<link rel="icon" href="/favicon.png">
<meta name="theme-color" content="#100f0e">
<script src="/appearance.js"></script>
<link rel="stylesheet" href="/styles.css">
<style>.guide main{max-width:680px;margin:auto;padding:calc(32px + env(safe-area-inset-top)) 24px 70px}.guide a{color:var(--lav);overflow-wrap:anywhere}.guide ul{margin:0;padding:0 0 14px 18px}.guide li{margin:7px 0;line-height:1.45}.guide summary small{display:inline;margin:0 0 0 6px;opacity:.6}</style>
</head>
<body class="guide"><main>
<a class="brand" href="/"><img src="/art/sunny.webp" width="28" height="28" alt="">Quizdash</a>
<h1>Credits</h1>
<h2>Films and shows</h2>
<!-- Wording required by TMDB's terms. -->
<p>Film and show posters from <a href="https://www.themoviedb.org/" rel="noreferrer">TMDB</a>. This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
<h2>Logos</h2>
<!-- Draft wording, for a lawyer to settle. -->
<p>Logos and brand names belong to their owners. They appear in Quizdash only as quiz questions. Quizdash is not connected with or endorsed by these brands. To ask for a logo to be removed or a credit to be corrected, write to <a href="mailto:designedbyalok@gmail.com">designedbyalok@gmail.com</a>.</p>
<p>Below are the logo pictures whose source names a licence or says the picture is in the public domain. A licence covers the picture, not the trademark. We resized the pictures and placed them on a white background. Each brand name links to its source.</p>
<h2>Logo pictures shared under a licence</h2>
${part(needsCredit,true)}
<h2>Logo pictures in the public domain</h2>
<p>These pictures are free to use without credit. We list them so you can see where they come from.</p>
${part(c=>!needsCredit(c),false)}
</main></body></html>
`
}
