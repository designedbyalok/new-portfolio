import {App,blank,tint} from '../web/app'
import {paint,topicArt} from '../web/shapes'
import {familyOf} from '../web/ui'
import {Action} from '../web/ui'
import {createElement as el} from 'react'
import {renderToStaticMarkup,renderToString} from 'react-dom/server'
import {mkdir,readdir,rm,writeFile} from 'node:fs/promises'
import {packs} from '../src/packs'
import {isLogoTopic} from '../src/logo-pictures'
import {asset,esc} from '../public/lobby.js'
import type {Pack} from './library'
import {creditsPage} from './credits'
import logoCredits from '../content/logo-credits.json'
import credits from '../content/published-covers.json'
/** The crayon grain for drawings that are made in the page (birds, clothes), used from CSS as filter:url(#crayon-small) or url(#crayon-large). */
const crayonTexture=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${[['crayon-small',.08,2.6,.42,1.9,.4,-7.6],['crayon-large',.022,5,.2,2.6,.3,-7.6]].map(([id,a,b,c,d,h,cut])=>`<filter id="${id}" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${a}" numOctaves="2" seed="3" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="${b}" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency="${c}" numOctaves="2" seed="4" result="g"/><feDisplacementMap in="d" in2="g" scale="${d}" xChannelSelector="G" yChannelSelector="R" result="e"/><feTurbulence type="fractalNoise" baseFrequency="${h}" numOctaves="2" seed="5"/><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 10 ${cut}" result="h"/><feComposite in="e" in2="h" operator="out"/></filter>`).join('')}</defs></svg>`
const topics=packs.map(p=>p.id)

const origin='https://quizdash.designedbyalok.com'
const dir=import.meta.dir+'/../public'
/** A style sheet's address changes with its contents, so browsers can keep it (see _headers) and still get every change. */
const sheets=Object.fromEntries(await Promise.all(['styles','crayon','game','home','edge-to-edge','parked'].map(async k=>[k,`<link rel="stylesheet" href="/${k}.css?v=${Bun.hash(await Bun.file(dir+`/${k}.css`).text()).toString(36)}">`])))
const name = (k:string)=>packs.find(p=>p.id===k)!.title
function sources(pack:Pack){
  if(!pack.sources?.length)return ''
  const art=credits[pack.id as keyof typeof credits]
  const artwork=art
    ? `<a href="${esc(art.source)}">${esc(art.title)}</a> by ${esc(art.author)} · <a href="${esc(art.licenseURL)}">${esc(art.license)}</a>. ${esc(art.changes)}. Share cards add a background, type and Quizdash branding.${art.license==='MIT'?' <a href="/fluent-emoji-license.txt">MIT notice</a>':''}`
    : esc(pack.credit)+(pack.id==='flags'?' · <a href="/flag-icons-license.txt">Flag artwork by flag-icons</a>':'')
  const community=pack.community?`<p>Questions adapted from Open Trivia Database contributors via lipschultz/open-trivia-dataset and from uberspot/OpenTriviaQA contributors. We edited the wording and choices, corrected answers and grouped questions by topic. Imported questions and adaptations are available under <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</p>`:''
  const links=pack.sources.map(s=>{
    const label=s.includes('OpenTriviaQA/')?'OpenTriviaQA · '+s.split('/').pop():s.includes('open-trivia-dataset/')?'Open Trivia DB dataset':new URL(s).hostname
    return `<a href="${esc(s)}" rel="noreferrer">${esc(label)}</a>`
  })
  return `<details><summary>Sources and artwork</summary>${community}<div class="guides">${links.join('')}</div><small>${artwork}</small></details>`
}
const path = (k:string)=>'/quiz/'+k+'/'
const links = topics.map(k=>`<a href="${path(k)}">${name(k)} quiz</a>`).join('\n')
const gameTitle='Quizdash | Free online trivia with friends'
const description='Play fast, free 1v1 trivia online. Invite a friend, find a live opponent or practice with a bot. Play TV, movies, sports, music and picture quizzes. No sign-up required.'
function documentHead(title:string,desc:string,url:string) {
  const image=url===origin+'/' ? origin+'/share.jpg' : url+'share.jpg'
  const data = url===origin+'/' ? {
    '@context':'https://schema.org','@type':'VideoGame',name:'Quizdash',url,description:desc,
    inLanguage:'en',genre:'Trivia',applicationCategory:'GameApplication',gamePlatform:'Web browser',
    operatingSystem:'Any',image,isAccessibleForFree:true,playMode:'MultiPlayer',
    author:{'@type':'Person',name:'Alok Kumar',url:'https://designedbyalok.com/'}
  } : {'@context':'https://schema.org','@type':'WebPage',name:title,url,description:desc,image,inLanguage:'en',isPartOf:{'@type':'WebSite',name:'Quizdash',url:origin+'/'}}
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
  <meta name="theme-color" content="#0c0c10">
  <meta name="mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <title>${title}</title>
  <meta name="description" content="${esc(desc)}">
  <meta name="robots" content="max-image-preview:large">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Quizdash">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${title}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${esc(desc)}">
  <meta name="twitter:image" content="${image}">
  <link rel="icon" href="/favicon.png">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="manifest" href="/manifest.webmanifest">
  <link rel="preload" as="font" href="/geist.woff2" type="font/woff2" crossorigin>
  <script src="/appearance.js"></script>
  ${sheets['styles']}
  ${sheets['crayon']}
  <script type="application/ld+json">${JSON.stringify(data)}</script>`
}
const brand=`<a class="brand" href="/"><img src="${asset('art/sunny.webp')}" width="34" height="34" alt="">Quizdash</a>`
for (const pack of packs as Pack[]) {
  const {id:k,intro,examples}=pack,family=familyOf(k)
  const title=pack.title+' trivia quiz'
  const html=`${documentHead(title+' | Quizdash',intro,origin+path(k))}
</head>
<body class="guide topicGuide" data-topic="${k}" style="${paint(family)}">
  <script src="/guide.js"></script>
  <header>
    ${brand}
    <div class="guideArt" aria-hidden="true">${topicArt(k,family)}</div>
    <h1>${title}</h1>
    <p>${esc(intro)}${pack.spoilers?' Includes spoilers.':''}</p>
  </header>
  <main>
    <h2>Warm-up questions</h2>
    ${examples.map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
    <h2>How to play</h2>
    <p>Choose 5, 7 or 10 questions. Find a live opponent, share a private room or practice with a bot. Both players get the same time for each question, from 10 seconds for a short one to about 30 for the longest. Quicker correct answers score more, and the last question counts double.</p>
    <p>Each correct answer earns 10 ${pack.title} XP, plus 5 if you were faster. Finish the game to save your progress in this browser.</p>
    ${sources(pack)}
    <h2>Explore more quizzes</h2><div class="guides">${links.replace(`<a href="${path(k)}">${name(k)} quiz</a>`,'')}</div>
  </main>
  <a class="guidePlay" href="/?topic=${k}">Play ${pack.title} trivia</a>
</body>
</html>`
  await mkdir(dir+path(k),{recursive:true})
  await writeFile(dir+path(k)+'index.html',html)
}

// The four places in the game. A match, a topic or a lesson has no tabs.
const dock=[['home','Play','Play'],['topics','Search','Topics'],['learn','BookOpen','Learn'],['friends','Users','Friends']]
  .map(([to,glyph,label])=>renderToStaticMarkup(el(Action,{action:'tab:'+to,glyph,size:23,className:''} as any,el('span',null,label)))).join('')
const first=blank(),colours=paint(tint(first)!)

// Dash's head and fur come straight from where he is made.
await mkdir(dir+'/dash',{recursive:true})
const made=dir+'/../prototypes/dash-orange/'
// Cloudflare does not compress models, so the head is sent gzipped and dash.js opens it.
await Bun.write(dir+'/dash/face.glb',Bun.gzipSync(await Bun.file(made+'face.glb').bytes(),{level:9}))
await Bun.write(dir+'/dash/down.bin',Bun.file(made+'down.bin'))
// Both bodies, from the Blender file. The game fetches only the one it needs.
for(const who of ['Dash','Zip'])await Bun.write(dir+'/dash/'+who.toLowerCase()+'.body',Bun.gzipSync(await Bun.file(dir+'/../prototypes/duo/'+who+'.body').bytes(),{level:9}))
// The live bird is its own file, fetched when a match is about to start.
const bird=await Bun.build({entrypoints:[dir+'/../web/live-bird.js'],target:'browser',format:'esm',minify:true})
if(!bird.success)throw new AggregateError(bird.logs)
await Bun.write(dir+'/live-bird.js',bird.outputs[0])
// So are the lessons that start with a trick.
const tricks=await Bun.build({entrypoints:[dir+'/../web/tricks/index.js'],target:'browser',format:'esm',minify:true})
if(!tricks.success)throw new AggregateError(tricks.logs)
await Bun.write(dir+'/tricks.js',tricks.outputs[0]!)
const trickStyles=Bun.hash(await Bun.file(dir+'/tricks.css').text()).toString(36)
const pack=Bun.hash(await Bun.file(dir+'/live-bird.qdb').arrayBuffer()).toString(36)
const result=await Bun.build({entrypoints:[dir+'/app.js'],target:'browser',minify:true,external:['/live-bird.js*','/tricks.js*'],define:{'process.env.NODE_ENV':'"production"','process.env.TRICKS':JSON.stringify('/tricks.js?v='+tricks.outputs[0]!.hash),'process.env.TRICKS_CSS':JSON.stringify('/tricks.css?v='+trickStyles),'process.env.LIVE_BIRD':JSON.stringify('/live-bird.js?v='+bird.outputs[0].hash),'process.env.LIVE_BIRD_PACK':JSON.stringify('/live-bird.qdb?v='+pack)}})
if(!result.success)throw new AggregateError(result.logs)
const bundle=result.outputs[0]
await Bun.write(dir+'/client.js',bundle)
await writeFile(dir+'/index.html',`${documentHead(gameTitle,description,origin+'/').replace('<html lang="en">',`<html lang="en" data-view="home" data-tint style="${colours}">`)}
  ${sheets['game']}
  ${sheets['home']}
  ${sheets['crayon']}
  ${sheets['edge-to-edge']}
  ${sheets['parked']}
  <script src="/edge-to-edge.js"></script>
  <script type="module" src="/client.js?v=${bundle.hash}"></script>
</head>
<body>
  <script src="/edge-start.js"></script>
  <div id="backdrop" class="e2e-bleed" aria-hidden="true"></div>
  ${crayonTexture}
  <div id="root" class="e2e-scroll">${renderToString(el(App,{s:first}))}</div>
  <noscript>Enable JavaScript to start a live game. You can still read the topic guides and try their warm-up questions.<br>${links.replaceAll('\n',' ')}</noscript>
  <nav id="dock" class="tabs glass e2e-fixed" aria-label="Main" style="--at:0">${dock}</nav>
  <dialog id="sheet" tabindex="-1" aria-labelledby="heading"></dialog>
  <div id="toast" class="e2e-fixed" role="status"></div>
  <div id="splash" class="e2e-bleed" aria-hidden="true" hidden><img src="${asset('art/sunny.webp')}" width="224" height="224" alt=""><span class="wordmark">Quizdash</span></div>
  <script src="/splash.js"></script>
</body>
</html>`)
// Every logo picture that needs a credit, whichever platform shows it. Opened from the profile on web and iPhone.
await mkdir(dir+'/credits',{recursive:true})
await writeFile(dir+'/credits/index.html',creditsPage(logoCredits,await Promise.all((await Array.fromAsync(new Bun.Glob('*-logos.json').scan(import.meta.dir+'/../content/live'))).map(f=>Bun.file(import.meta.dir+'/../content/live/'+f).json()))))
// A logo topic that was switched off or taken out must not leave its page behind.
for(const id of await readdir(dir+'/quiz'))if(isLogoTopic(id)&&!topics.includes(id))await rm(dir+'/quiz/'+id+'/index.html',{force:true})
await writeFile(dir+'/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['/',...topics.map(path)].map(route=>`  <url><loc>${origin}${route}</loc></url>`).join('\n')}
</urlset>`)
await writeFile(dir+'/robots.txt',`User-agent: *
Allow: /
Disallow: /ws
Sitemap: ${origin}/sitemap.xml
`)

