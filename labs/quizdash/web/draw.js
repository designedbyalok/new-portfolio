// The few plain shapes every picture is made of, on a 200 grid.
// Colours come from the page: a = light, b = accent, c = dark, d = white.
export const r=(x,y,w,h,f,q=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" class="${f}"/>`
export const o=(x,y,s,f)=>`<circle cx="${x}" cy="${y}" r="${s}" class="${f}"/>`
export const e=(x,y,w,h,f,deg=0)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" class="${f}"${deg?` transform="rotate(${deg} ${x} ${y})"`:''}/>`
export const p=(d,f)=>`<path d="${d}" class="${f}"/>`
export const l=(d,f,w)=>`<path d="${d}" class="l${f}" stroke-width="${w}"/>`
export const g=(t,...s)=>`<g transform="${t}">${s.join('')}</g>`
export const tilt=(deg,...s)=>g(`rotate(${deg} 100 100)`,...s)
export const flip=(...s)=>s.join('')+g('matrix(-1 0 0 1 200 0)',...s)
export const turn=(n,s,from=0)=>Array.from({length:n},(_,i)=>tilt(from+i*360/n,s)).join('')
export const row=(xs,f)=>xs.map(f).join('')
export const star=(x,y,s,f,n=5,q=.45)=>p('M'+Array.from({length:n*2},(_,i)=>{const a=Math.PI*i/n-Math.PI/2,k=i%2?s*q:s;return (x+k*Math.cos(a)).toFixed(1)+' '+(y+k*Math.sin(a)).toFixed(1)}).join('L')+'z',f)
export const text=(x,y,size,f,s)=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="800" text-anchor="middle" class="${f}">${s}</text>`
export const heart=(x,y,s,f)=>g(`translate(${x} ${y}) scale(${s})`,p('M0 42C-46 12-50-8-46-22C-40-46-10-46 0-22C10-46 40-46 46-22C50-8 46 12 0 42z',f))
