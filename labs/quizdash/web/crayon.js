// The category pictures, drawn in crayon: one chunky subject each, with a dry edge and paper speckle.
// Still by default. public/crayon.css plays one small sequence while the pointer is over the tile.
// Each picture is drawn in its own coordinates and then fitted to the 200 grid the other pictures use.
export const range=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
export const Y='#f5c234',ink='#1c1a1f',W='#fff'
export const st=(d,c,w,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`
export const star=(x,y,r,c,d=0)=>`<path class="k-twinkle" style="animation-delay:${d}s" d="M${x} ${y-r}Q${x} ${y} ${x+r} ${y}Q${x} ${y} ${x} ${y+r}Q${x} ${y} ${x-r} ${y}Q${x} ${y} ${x} ${y-r}z" fill="${c}" stroke="${c}" stroke-width="1.2" stroke-linejoin="round"/>`
const art={
World(){const land=`<path d="M82 58q12-8 24-3 5 7-2 13-9 3-10 13-11 3-15-8z M110 96q11-4 14 7-1 14-8 21-8-7-8-17z M138 56q12-3 19 7-2 12-12 13-10-4-7-20z M96 112q6-2 8 4-2 6-7 5z" fill="#2f9a55"/>`
  return `<defs><clipPath id="wg"><circle cx="116" cy="88" r="44"/></clipPath></defs>
  <circle cx="150" cy="44" r="12" fill="${Y}"/>
  <circle cx="116" cy="88" r="44" fill="#a6cbff"/>
  <g clip-path="url(#wg)"><g class="k-turn">${land}<g transform="translate(-100)">${land}</g></g><path d="M72 120q44 12 88 0v14H72z" fill="#eaf3ff"/><path d="M92 44q24-8 48 0l-6 8q-18-5-36 0z" fill="#eaf3ff"/></g>
  <g fill="none" stroke="#123a9c" stroke-width="2.4" stroke-linecap="round"><circle cx="116" cy="88" r="44"/><ellipse cx="116" cy="88" rx="19" ry="44"/><path d="M116 44v88M72 88h88M79 66q37 10 74 0M79 110q37-10 74 0"/></g>
  ${st('M84 70q6-13 18-18','#fff',3,'opacity=".65"')}
  <g class="k-fly k-vb" style="transform-origin:116px 88px">${st('M62 92Q58 56 90 40','#fff',2,'stroke-dasharray=".1 5"')}<path d="M90 33l14 4-12 6-1-4-6-2z" fill="#e03a2a" stroke="#e03a2a" stroke-width="1.5" stroke-linejoin="round"/></g>`},
Movies(){const dk='#4a0b18'
  return `<defs><clipPath id="mv1"><rect x="86" y="62" width="92" height="13" rx="4"/></clipPath><clipPath id="mv2"><rect x="86" y="47" width="92" height="13" rx="4"/></clipPath></defs><rect x="90" y="72" width="84" height="64" rx="8" fill="#ffe1cf"/>
  ${st('M98 90h28M98 99h20M98 108h24M98 117h14','#e6b29b',2.4)}<path d="M98 84h66" stroke="#e6b29b" stroke-width="1.4"/>
  <path d="M138 92l20 12-20 12z" fill="${Y}" stroke="${Y}" stroke-width="3" stroke-linejoin="round"/>
  <rect x="86" y="62" width="92" height="13" rx="4" fill="${dk}"/><path d="${range(5,i=>`M${102+i*18} 63.500l-6 10`)}" stroke="#fff" stroke-width="5.500" clip-path="url(#mv1)"/>
  <g class="k-clap k-vb" style="transform-origin:90px 62px"><g transform="rotate(-16 90 62)"><rect x="86" y="47" width="92" height="13" rx="4" fill="#fff"/><path d="${range(5,i=>`M${106+i*18} 48.500l-7 10`)}" stroke="${dk}" stroke-width="6.500" clip-path="url(#mv2)"/></g></g>
  <circle cx="92" cy="62" r="4" fill="${Y}"/><circle cx="92" cy="62" r="1.500" fill="${dk}"/>
  <g class="k-pop">${st('M150 30l3-8M160 34l8-5M164 44h9','#fff',2.6)}</g>`},
Sports(){return `<ellipse class="k-shade" cx="122" cy="126" rx="36" ry="5" fill="#075c2d"/>
  <g class="k-bounce"><circle cx="122" cy="86" r="42" fill="#ff9a3c"/>
  ${[[100,66],[108,104],[140,70],[146,104],[112,78],[134,112],[98,96],[136,90],[118,58],[150,84]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.300" fill="#e2781f"/>`).join('')}
  ${st('M122 44v84M80 86h84M95 54q24 32 0 64M149 54q-24 32 0 64','#3a1a08',3)}${st('M92 62q8-10 18-13','#fff',3.200,'opacity=".6"')}</g>`},
Music(){const v='#3a0a2c'
  return `<circle cx="120" cy="92" r="46" fill="${v}"/>${[41,36.500,32,27.500,23].map((r,i)=>`<circle cx="120" cy="92" r="${r}" fill="none" stroke="#7a3562" stroke-width="${i%2?1:1.700}"/>`).join('')}
  ${st('M88 66q10-14 26-17M152 118q-10 14-26 17','#fff',3,'opacity=".3"')}
  <g class="k-disc k-vb" style="transform-origin:120px 92px"><circle cx="120" cy="92" r="16" fill="${Y}"/><path d="M120 76a16 16 0 0 1 0 32z" fill="#f2a91c"/>${st('M109 86h9M109 90.500h6M124 99h8','#3a0a2c',1.800)}<circle cx="120" cy="92" r="3.200" fill="#fff"/></g>
  <g class="k-arm k-vb" style="transform-origin:162px 42px">${st('M162 42L143 76','#e3e6ee',4.200)}<rect x="134" y="73" width="12" height="9" rx="2.500" transform="rotate(28 140 77)" fill="#fff"/>${st('M137 82l-2 4','#3a0a2c',1.600)}<circle cx="162" cy="42" r="8" fill="#e3e6ee"/><circle cx="162" cy="42" r="3.200" fill="#8f93a3"/></g>`},
India(){const cx=126,cy=88,gr='#0b8040'
  return `<path d="M82 126q2-20 22-22-1 16-22 22zM94 134q10-16 28-9-9 13-28 9zM168 120q-14-6-12-22 14 4 12 22z" fill="${gr}"/>${st('M86 122q8-8 15-14M100 132q10-6 18-6M166 116q-4-8-8-14','#5fb57a',1.500)}
  <g class="k-ring k-vb" style="transform-origin:${cx}px ${cy}px">${range(12,i=>`<g transform="rotate(${i*30} ${cx} ${cy})"><ellipse cx="${cx}" cy="${cy-33}" rx="9" ry="19" fill="${i%2?'#fff8ea':'#ffe9b0'}"/>${st(`M${cx} ${cy-47}v17`,i%2?'#f0dcae':'#f2c96a',1.500)}</g>`)}</g>
  <g class="k-ringr k-vb" style="transform-origin:${cx}px ${cy}px">${range(12,i=>`<ellipse transform="rotate(${i*30+15} ${cx} ${cy})" cx="${cx}" cy="${cy-20}" rx="6" ry="11" fill="${i%2?'#fff':'#ffd45a'}"/>`)}</g>
  <circle cx="${cx}" cy="${cy}" r="14" fill="${gr}"/><circle cx="${cx}" cy="${cy}" r="14" fill="none" stroke="#075c2d" stroke-width="1.600"/>
  <circle cx="${cx}" cy="${cy}" r="7.500" fill="#fff"/>${range(12,i=>`<path d="M${cx} ${cy-2}v-5" transform="rotate(${i*30} ${cx} ${cy})" stroke="#1b2468" stroke-width="1.100" stroke-linecap="round"/>`)}<circle cx="${cx}" cy="${cy}" r="1.800" fill="#1b2468"/>
  ${range(12,i=>`<circle transform="rotate(${i*30+15} ${cx} ${cy})" cx="${cx}" cy="${cy-10.700}" r="1.200" fill="${Y}"/>`)}`},
Science(){const cx=118,cy=86,g='#0a5a4c'
  return `
  <g class="k-atom k-vb" style="transform-origin:${cx}px ${cy}px">${[0,60,120].map((a,i)=>`<g transform="rotate(${a} ${cx} ${cy})"><ellipse cx="${cx}" cy="${cy}" rx="42" ry="15.500" fill="none" stroke="${g}" stroke-width="3.200"/><circle cx="${i==1?cx-42:cx+42}" cy="${cy}" r="5" fill="#fff"/><circle cx="${i==1?cx-42:cx+42}" cy="${cy}" r="5" fill="none" stroke="${g}" stroke-width="1.400"/></g>`).join('')}</g>
  <g class="k-pulse"><circle cx="${cx-5}" cy="${cy-4}" r="10" fill="#ff6a4d"/><circle cx="${cx+7}" cy="${cy+2}" r="8.500" fill="${Y}"/><circle cx="${cx-3}" cy="${cy+8}" r="7.500" fill="#e8452e"/>${st(`M${cx-11} ${cy-7}q2-5 7-6`,'#fff',2.200,'opacity=".7"')}</g>`},
'TV Shows'(){const b='#3d0f33',cols=[Y,'#3fd0c0','#6fa0ff','#ff7eb0','#ff6a4d']
  return `<defs><clipPath id="tvs"><rect x="94" y="68" width="56" height="50" rx="9"/></clipPath></defs>
  <g class="k-wiggle">${st('M118 64L101 38M124 64l17-25',b,4)}<circle cx="101" cy="38" r="3.500" fill="${Y}"/><circle cx="141" cy="39" r="3.500" fill="${Y}"/></g>
  <rect x="86" y="60" width="92" height="76" rx="14" fill="${b}"/>${st('M92 72q2-6 8-7','#8f2a70',2.400)}
  <rect x="94" y="68" width="56" height="50" rx="9" fill="#ffb0d8"/>
  <g clip-path="url(#tvs)"><g class="k-bars">${cols.map((c,i)=>`<rect x="${90+i*13}" y="66" width="13" height="54" fill="${c}"/>`).join('')}<rect x="86" y="104" width="70" height="5" fill="${b}" opacity=".5"/></g>${st('M98 76q3-5 9-5','#fff',2.600,'opacity=".7"')}</g>
  <path class="k-play" d="M113 82l22 11-22 11z" fill="${b}" stroke="${b}" stroke-width="3" stroke-linejoin="round"/>
  <circle cx="164" cy="80" r="5.500" fill="${Y}"/>${st('M164 77v3','#3d0f33',1.600)}<circle cx="164" cy="96" r="5.500" fill="#fff"/>${st('M162 96h3','#3d0f33',1.600)}${st('M158 108h12M158 113h12M158 118h12','#8f2a70',2)}`},
Gaming(){const l='#cfc7ff',d='#2a1e7a',m='#8f84e0'
  return `<g class="k-rumble"><rect x="95" y="60" width="20" height="9" rx="4" fill="${m}"/><rect x="133" y="60" width="20" height="9" rx="4" fill="${m}"/>
  <path d="M82 92q0-24 24-26h36q24 2 24 26l4 30q0 13-11 13-9 0-15-13l-4-8h-32l-4 8q-6 13-15 13-11 0-11-13z" fill="${l}"/>${st('M92 78q4-7 14-8h30','#fff',2.600,'opacity=".7"')}
  <path class="k-nudge" d="M99 80h10v5h5v10h-5v5H99v-5h-5V85h5z" fill="${d}" stroke="${d}" stroke-width="2" stroke-linejoin="round"/>
  ${[[146,81,'#ff6a4d'],[155,90,'#fff'],[146,99,d],[137,90,Y]].map(([x,y,c],i)=>`<circle class="k-press" style="animation-delay:${i*.22}s" cx="${x}" cy="${y}" r="4.700" fill="${c}"/>`).join('')}
  <rect x="117" y="82" width="5.500" height="3.400" rx="1.700" fill="${m}"/><rect x="126" y="82" width="5.500" height="3.400" rx="1.700" fill="${m}"/><circle cx="124" cy="93" r="3" fill="${m}"/>
  <circle cx="112" cy="108" r="7.500" fill="${m}"/><circle cx="112" cy="107" r="4.200" fill="${d}"/><circle cx="136" cy="108" r="7.500" fill="${m}"/><circle cx="136" cy="107" r="4.200" fill="${d}"/></g>`},
Food(){const br='#5a2a12'
  return `${['M106 62q-5-6 0-12t0-12','M126 58q-5-6 0-12t0-12','M146 62q-5-6 0-12t0-12'].map((d,i)=>st(d,'#fff',3,`class="k-steam" style="animation-delay:${-i*.8}s" opacity=".85"`)).join('')}
  <g class="k-lift k-vb" style="transform-origin:146px 94px">${st('M158 36L140 92M170 42L148 94',br,4.500)}${st('M140 92q4-10 12-6','#fff0c8',5)}</g>
  ${st('M94 90q4-15 14-8t12-5 12 3 12-5 14 13','#fff0c8',7)}${st('M98 88q4-9 10-4M122 82q5-5 10 1M146 84q5-3 8 4','#ecd193',1.600)}
  <ellipse cx="110" cy="86" rx="10" ry="7.500" fill="#fff"/><circle cx="111" cy="86" r="4.300" fill="#ff9a2a"/>
  ${st('M126 86l5-2M134 89l4 2M122 90l3 3','#2f9a55',2.600)}<circle cx="156" cy="88" r="2.600" fill="#e03a2a"/>
  <path d="M86 92h88Q174 134 130 136Q86 134 86 92z" fill="#e8452e"/>${st('M94 108q6-6 12 0t12 0 12 0 12 0 12 0 8-3','#ffd0a8',2.200)}${st('M92 98q2 14 10 22','#ff8a70',2.600)}
  <rect x="82" y="87" width="96" height="9" rx="4.500" fill="${br}"/>`},
Tech(){const n='#1d4a78'
  return `${st('M98 77H80V58M98 103H72M98 116H84v12',n,2.600)}${[[80,58,0],[72,103,.2],[84,124,.4]].map(([x,y,d])=>`<circle class="k-lamp" style="animation-delay:${d}s" cx="${x}" cy="${y}" r="3.400" fill="${Y}"/>`).join('')}
  ${range(4,i=>`<rect x="${112+i*13}" y="54" width="5.500" height="14" rx="2.500" fill="${n}"/><rect x="${112+i*13}" y="124" width="5.500" height="12" rx="2.500" fill="${n}"/><rect x="92" y="${74+i*13}" width="14" height="5.500" rx="2.500" fill="${n}"/><rect x="158" y="${74+i*13}" width="14" height="5.500" rx="2.500" fill="${n}"/>`)}
  <rect x="102" y="64" width="62" height="62" rx="11" fill="${n}"/>${st('M108 74q2-4 7-5','#5f8fc0',2.200)}<circle cx="156" cy="72" r="2" fill="#5f8fc0"/>
  <rect x="113" y="75" width="40" height="40" rx="7" fill="#eef7ff"/>${st('M117 119h10M131 119h5','#5f8fc0',1.800)}
  <path class="k-zap" d="M137 79l-13 18h9l-4 14 14-19h-9z" fill="${Y}" stroke="${Y}" stroke-width="2" stroke-linejoin="round"/>`},
Arts(){const dab=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>${st(`M${x-r*.55} ${y-r*.2}q${r*.15}-${r*.5} ${r*.6}-${r*.55}`,'#fff',1.800,'opacity=".6"')}`
  return `<path d="M80 104q0-36 42-42 46-4 48 32 0 18-18 16-13-2-15 8 0 18-23 16-34-4-34-30z" fill="#fff7ea"/><ellipse cx="150" cy="116" rx="8" ry="7" fill="#f3b3d0"/>
  ${dab(102,86,9,'#ff5a4f')}${dab(126,74,9,'#4a1238')}${dab(150,84,8.500,'#4aa8f0')}${dab(96,110,8,Y)}${dab(118,124,7.500,'#2f9a55')}
  <path class="k-stroke" d="M110 102q10 7 22-1" fill="none" stroke="#ff5a4f" stroke-width="5" stroke-linecap="round"/>
  <g class="k-paint k-vb" style="transform-origin:160px 44px">${st('M172 24L146 78','#6b3a22',5)}${st('M146 78l-5 10','#b9c0cc',6.500)}${st('M140 90l-5 9','#ff5a4f',6)}</g>`},
Politics(){const p='#dfe8ff',m='#8fb0ff',r='#b9c8f5'
  return `
  ${st('M128 44V22',p,2.400)}<path class="k-flap" d="M129 22l19 5-19 5.500z" fill="#e03a2a" stroke="#e03a2a" stroke-width="1.200" stroke-linejoin="round"/>
  <path d="M108 64Q108 45 128 43Q148 45 148 64z" fill="${p}"/>${st('M118 62q0-12 6-17M138 62q0-12-6-17M128 44v18',r,1.600)}<rect x="104" y="62" width="48" height="7" rx="2.500" fill="${m}"/>${range(5,i=>`<rect x="${110+i*8.500}" y="55" width="3" height="6" rx="1.500" fill="#22407c" opacity=".6"/>`)}
  <path d="M80 90L128 68l48 22z" fill="${p}" stroke="${p}" stroke-width="3" stroke-linejoin="round"/><circle cx="128" cy="81" r="5.500" fill="#22407c"/>${star(128,81,3.200,Y)}${st('M98 87h60',r,1.800)}${st('M106 84l22-10 22 10',r,1.400)}
  <rect x="78" y="89" width="100" height="9" rx="2.500" fill="${m}"/><path d="${range(12,i=>`M${84+i*8} 91v5`)}" stroke="#22407c" stroke-width="1.600" stroke-linecap="round" opacity=".55"/>
  <rect x="84" y="100" width="88" height="29" fill="#c9d6fb"/>${[100.500,118.500,136.500,154.500].map((x,i)=>`<rect class="k-lamp" style="animation-delay:${i*.18}s" x="${x-3}" y="106" width="6" height="12" rx="3" fill="${Y}"/>`).join('')}
  ${[86,104,122,140,158].map(x=>`<rect x="${x}" y="101" width="11" height="28" rx="2" fill="#f1f5ff"/><rect x="${x-2}" y="98" width="15" height="5" rx="2" fill="${r}"/><rect x="${x-1.500}" y="125" width="14" height="4" rx="1.500" fill="${r}"/>${st(`M${x+3.500} 106v17M${x+7.500} 106v17`,r,1.300)}`).join('')}
  <rect x="74" y="128" width="108" height="5" fill="${m}"/><rect x="70" y="133" width="116" height="8" fill="${p}"/>${st('M76 136h104','#b9c8f5',1.400)}
  <circle cx="72" cy="124" r="7" fill="#2f9a55"/><circle cx="64" cy="128" r="5" fill="#1f7a41"/><circle cx="184" cy="124" r="7" fill="#2f9a55"/>`},
Comedy(){const dk='#5a1a0a'
  return `<defs><clipPath id="mic"><circle cx="144" cy="68" r="23"/></clipPath></defs>
  ${['M114 52q-10 10-10 24','M103 42q-17 15-15 38','M92 32q-24 20-20 52'].map((d,i)=>st(d,'#ffe0d6',3,`class="k-lamp" style="animation-delay:${i*.18}s"`)).join('')}
  ${st('M130 88L94 138',dk,13)}${st('M126 96L96 138','#7a2a14',3)}${st('M127 79l15 11',Y,8)}
  <g class="k-pulse"><circle cx="144" cy="68" r="23" fill="#ffe0d6"/><g clip-path="url(#mic)">${st(range(7,i=>`M${106+i*10} 44l36 50M${182-i*10} 44l-36 50`),'#7a2a14',1.900)}</g><circle cx="144" cy="68" r="23" fill="none" stroke="#7a2a14" stroke-width="2.200"/>${st('M128 60q3-9 11-12','#fff',3,'opacity=".8"')}</g>
  ${star(166,40,4,Y)}`},
Business(){const d='#3f5a00'
  return `${st('M90 128h84','#26380a',3)}
  <rect class="k-grow" x="97" y="100" width="19" height="30" rx="3" fill="${d}"/><rect class="k-grow" style="animation-delay:.18s" x="122" y="82" width="19" height="48" rx="3" fill="#f0ffc8"/><rect class="k-grow" style="animation-delay:.36s" x="147" y="60" width="19" height="70" rx="3" fill="${d}"/>
  ${st('M101 106h11M101 112h7M151 68h11M151 74h7M151 80h9','#7a9a20',1.700)}${st('M126 90h11M126 96h7','#b9d878',1.700)}
  ${st('M92 88L112 74l12 8 26-30','#26380a',3,'class="k-draw" stroke-dasharray="90"')}<path d="M152 50l-9 1 7 7z" fill="#26380a" stroke="#26380a" stroke-width="2" stroke-linejoin="round"/>
  <g class="k-flip"><circle cx="100" cy="56" r="13" fill="#ffb82a"/><circle cx="100" cy="56" r="9" fill="none" stroke="#fff3c4" stroke-width="2"/><circle cx="100" cy="56" r="3.600" fill="#fff"/></g>`},
Lifestyle(){const n='#06406a',lens=x=>`M${x} 74h40v10q0 24-20 24t-20-24z`
  return `<defs><clipPath id="ln"><path d="${lens(92)}${lens(140)}"/></clipPath></defs>
  <circle cx="158" cy="42" r="9" fill="${Y}"/>${range(8,i=>`<path d="M158 29v-4" transform="rotate(${i*45} 158 42)" stroke="${Y}" stroke-width="2.400" stroke-linecap="round"/>`)}
  ${st('M94 76q-12-5-17 9',n,5)}<path d="${lens(92)}${lens(140)}" fill="${n}"/>${st('M90 74h92',n,8)}${st('M132 82q4-7 8 0',n,5)}
  <g clip-path="url(#ln)"><path d="M88 92h96v18H88z" fill="#0d6aa8"/><circle cx="112" cy="94" r="8" fill="#ffb82a"/><circle cx="160" cy="94" r="8" fill="#ffb82a"/><path d="M88 97h96v14H88z" fill="#ff6a4d" opacity=".6"/>${st('M98 102h10M118 104h8M146 102h10M166 104h8','#ffd0a8',1.600)}
  <path class="k-glint" d="M112 68l-13 44h8l13-44zM125 68l-13 44h3l13-44z" fill="#fff" opacity=".55"/></g>
  ${st('M99 81v7M147 81v7','#fff',3.200)}${st('M84 122q5-4 10 0t10 0 10 0M130 124q5-4 10 0t10 0 10 0','#fff',2.200,'opacity=".7"')}`}
}

const fit={"World": [58, 30, 106, 104], "Movies": [82, 22, 96, 114], "Sports": [80, 44, 84, 87], "Music": [74, 34, 96, 104], "India": [74, 36, 104, 104], "Science": [76, 38, 89, 97], "TV Shows": [86, 35, 92, 102], "Gaming": [78, 60, 92, 75], "Food": [82, 34, 96, 102], "Tech": [69, 54, 103, 82], "Arts": [80, 24, 92, 110], "Politics": [70, 22, 116, 119], "Comedy": [84, 30, 90, 110], "Business": [87, 43, 87, 87], "Lifestyle": [77, 25, 107, 101]}
// Three takes of one texture. Swapping them on hover makes the edge shimmer like a redrawn frame.
const texture=[3,11,23].map((seed,n)=>`<filter id="cr${n}" x="-8%" y="-8%" width="116%" height="116%">
<feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="3" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="3" xChannelSelector="R" yChannelSelector="G" result="d"/>
<feTurbulence type="fractalNoise" baseFrequency=".28" numOctaves="2" seed="${seed+1}" result="g"/><feDisplacementMap in="d" in2="g" scale="2" xChannelSelector="G" yChannelSelector="R" result="e"/>
<feTurbulence type="fractalNoise" baseFrequency=".25 .4" numOctaves="2" seed="${seed+2}"/><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 10 -7.3" result="h"/>
<feComposite in="e" in2="h" operator="out"/></filter>`).join('')
/** A finished picture: the drawing fitted to the 200 grid from the box it was drawn in, under the crayon texture. */
export const picture=([x,y,w,h],inside)=>{const s=Math.min(184/w,184/h)
  return `<g class="crayon"><defs>${texture}</defs><g class="k-boil" filter="url(#cr0)"><g transform="translate(${(100-(x+w/2)*s).toFixed(1)} ${(100-(y+h/2)*s).toFixed(1)}) scale(${s.toFixed(3)})">${inside}</g></g></g>`}
/** The inside of each category's picture, keyed by the category's name in the app. */
export const crayons=Object.fromEntries(Object.keys(art).map(name=>[name==='TV Shows'?'TV shows':name,picture(fit[name],art[name]())]))
