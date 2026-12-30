// Crayons drawing kit: colour first, then a loose ink line over it. Canvas is 400 x 400. No DOM, so it also runs in bun.
export const INK='#3b2b30'
let uid=0,seed=7,level=2
/** How much detail an art file is drawn with. 1 simple: colour only, no line or hatching. 2 medium. 3 rich. */
export const setDetail=n=>{level=n}
export const reset=(n=7,prefix='')=>{seed=n;uid=0;pre=prefix}
let pre=''
const rnd=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
export const R=(a,b)=>a+(b-a)*rnd()
export const range=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const f1=n=>+n.toFixed(1)
// ---- outlines as path data ----
export const box=(x,y,w,h)=>`M${x} ${y}L${x+w} ${y}L${x+w} ${y+h}L${x} ${y+h}Z`
export const rr=(x,y,w,h,r)=>{const k=r*.45;return `M${x+r} ${y}L${x+w-r} ${y}C${x+w-k} ${y} ${x+w} ${y+k} ${x+w} ${y+r}L${x+w} ${y+h-r}C${x+w} ${y+h-k} ${x+w-k} ${y+h} ${x+w-r} ${y+h}L${x+r} ${y+h}C${x+k} ${y+h} ${x} ${y+h-k} ${x} ${y+h-r}L${x} ${y+r}C${x} ${y+k} ${x+k} ${y} ${x+r} ${y}Z`}
export const ell=(x,y,a,b=a)=>{const p=a*.552,q=b*.552;return `M${x+a} ${y}C${x+a} ${y+q} ${x+p} ${y+b} ${x} ${y+b}C${x-p} ${y+b} ${x-a} ${y+q} ${x-a} ${y}C${x-a} ${y-q} ${x-p} ${y-b} ${x} ${y-b}C${x+p} ${y-b} ${x+a} ${y-q} ${x+a} ${y}Z`}
export const poly=(...p)=>'M'+p.map(q=>q.join(' ')).join('L')+'Z'
/** One lumpy outline for smoke, clouds, bushes and tree crowns. Many separate circles look like eggs. */
export const cloud=(x,y,a,b,n=9)=>{const at=i=>{const t=i/n*Math.PI*2;return[x+Math.cos(t)*a,y+Math.sin(t)*b]};let d='M'+at(0).map(f1).join(' ');for(let i=0;i<n;i++){const p=at(i),q=at(i+1),m=[(p[0]+q[0])/2-x,(p[1]+q[1])/2-y],k=R(1.45,1.75);d+=`Q${f1(x+m[0]*k)} ${f1(y+m[1]*k)} ${f1(q[0])} ${f1(q[1])}`}return d+'Z'}
// ---- flatten M L H V C Q Z, absolute or relative ----
function flat(d){const t=d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g),out=[];let i=0,c='',x=0,y=0,sx=0,sy=0,cur,qx,qy
  const n=()=>+t[i++];while(i<t.length){if(/[a-zA-Z]/.test(t[i]))c=t[i++];const r=c>='a',C=c.toUpperCase(),ox=r?x:0,oy=r?y:0
    if(C==='M'){x=ox+n();y=oy+n();sx=x;sy=y;cur={p:[[x,y]],z:false};out.push(cur);c=r?'l':'L'}
    else if(C==='L'){x=ox+n();y=oy+n();cur.p.push([x,y])}else if(C==='H'){x=ox+n();cur.p.push([x,y])}else if(C==='V'){y=oy+n();cur.p.push([x,y])}
    else if(C==='C'||C==='Q'||C==='T'){const a=C==='T'?[2*x-qx,2*y-qy]:[ox+n(),oy+n()],b=C==='C'?[ox+n(),oy+n()]:null,e=[ox+n(),oy+n()],s=[x,y]
      for(let k=1;k<=18;k++){const u=k/18,v=1-u;cur.p.push(b?[0,1].map(j=>v*v*v*s[j]+3*v*v*u*a[j]+3*v*u*u*b[j]+u*u*u*e[j]):[0,1].map(j=>v*v*s[j]+2*v*u*a[j]+u*u*e[j]))};[x,y]=e;[qx,qy]=a}
    else if(C==='Z'){if(Math.hypot(x-sx,y-sy)>.5)cur.p.push([sx,sy]);cur.z=true;x=sx;y=sy}
    else throw Error('Path command '+c+' is not supported: use M L H V C Q T Z')}
  return out}
const bounds=d=>{const p=flat(d).flatMap(s=>s.p),X=p.map(q=>q[0]),Y=p.map(q=>q[1]);return[Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)]}
// ---- the ink line: split at corners, each stroke wanders a little and overshoots its corner ----
function wander(p,amp,over){let L=0;const a=[0];for(let i=1;i<p.length;i++)a.push(L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));if(L<1)return''
  const n=p.length>4?Math.max(20,Math.round(L/5)):Math.max(2,Math.round(L/9)),ph=R(0,9),fq=R(.018,.03),o=Math.min(over,L*.12);let j=1,s=''
  for(let k=0;k<=n;k++){const at=L*k/n;while(j<p.length-1&&a[j]<at)j++;const u=(at-a[j-1])/((a[j]-a[j-1])||1),dx=p[j][0]-p[j-1][0],dy=p[j][1]-p[j-1][1],l=Math.hypot(dx,dy)||1
    const w=amp*(Math.sin(at*fq*6.3+ph)*.7+Math.sin(at*fq*15+ph*2)*.3),e=k===0?-o*R(.2,1):k===n?o*R(.2,1):0
    s+=(k?'L':'M')+f1(p[j-1][0]+dx*u-dy/l*w+dx/l*e)+' '+f1(p[j-1][1]+dy*u+dx/l*w+dy/l*e)}
  return s}
function strokes(d){const out=[];for(const s of flat(d)){let c=[s.p[0]];const p=s.p;for(let i=1;i<p.length;i++){c.push(p[i]);const q=p[i+1];if(q){const a=Math.atan2(p[i][1]-p[i-1][1],p[i][0]-p[i-1][0]),b=Math.atan2(q[1]-p[i][1],q[0]-p[i][0]);let t=Math.abs(a-b);if(t>Math.PI)t=2*Math.PI-t;if(t>.6){out.push(c);c=[p[i]]}}}out.push(c)}return out}
/** Ink along a path. w: line weight. twice: the second, lighter pass that makes it look sketched. */
export const ink=(d,w=2,o={})=>{w=f1(w*.72);const s=strokes(d),b=bounds(d),k=Math.min(1,Math.max(b[2]-b[0],b[3]-b[1])/60),c=o.c??INK,one=(amp,over)=>s.map(p=>wander(p,amp*k,over*k)).join('')
  return `<path data-p="1" d="${one(.7,2)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`+(o.twice===false?'':`<path data-p="1" d="${one(1.5,3.5)}" fill="none" stroke="${c}" stroke-width="${f1(w*.5)}" stroke-linecap="round" opacity=".4"/>`)}
/** A plain crayon stroke, for letters, veins, stems and highlights. */
export const st=(d,c,w=3)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
export const fill=(d,c,o=1)=>`<path d="${d}" fill="${c}"${o<1?` opacity="${o}"`:''}/>`
const area=(b,a)=>{const[x,y,X,Y]=b,w=X-x,h=Y-y;return a==='r'?[x+w*.62,y,X,Y]:a==='l'?[x,y,x+w*.38,Y]:a==='b'?[x,y+h*.6,X,Y]:a==='t'?[x,y,X,y+h*.35]:a===true?b:[x+w*a[0],y+h*a[1],x+w*a[2],y+h*a[3]]}
/** Parallel slanted strokes across a box. Used for both wax streaks and pencil hatching. */
const slant=(b,gap,w,c,op,jag)=>{const[x,y,X,Y]=b,h=Y-y||1,k=h*.55;let s='';for(let i=x-k;i<X+2;i+=gap*R(.8,1.2)){const a=Math.max(R(0,jag),1-(X+2-i)/k),z=Math.min(R(1-jag,1),1-(x-R(0,5)-i)/k);if(z-a<.04)continue;const A=i+k*(1-a),B=i+k*(1-z);s+=`M${f1(A)} ${f1(y+h*a)}L${f1(B)} ${f1(y+h*z)}`}
  return `<path d="${s}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`}
/**
 * One finished part, bottom to top: colour, wax streaks, shaded side, what is painted on it, hatching, ink.
 * wax: tone of the streaks. dark: [colour, side] for a flat shaded side; on a curved form draw the shaded shape in `on` instead. hatch: side, true or [x0,y0,x1,y1] as fractions.
 * on: svg drawn on the surface and clipped to it. ink: weight, or 0 for soft things (petals, leaves, cloth, food).
 */
export const part=(d,c,o={})=>{const b=bounds(d),id=`${pre}k${uid++}`,m=Math.min(b[2]-b[0],b[3]-b[1]),simple=level===1;let g=''
  if(o.wax)g+=slant(b,Math.max(7,m*.16),Math.max(3,Math.min(8,m*.09)),o.wax,.5,.45)
  if(o.dark){const a=area(b,o.dark[1]);g+=fill(box(a[0],a[1],a[2]-a[0]+2,a[3]-a[1]+2),o.dark[0],.85)}
  if(o.on)g+=o.on
  if(o.hatch&&!simple)g+=slant(area(b,o.hatch),4.2,.65,o.hc??INK,.34,.3)
  return (g?`<clipPath id="${id}"><path d="${d}"/></clipPath>`:'')+fill(d,c)+(g?`<g clip-path="url(#${id})">${g}</g>`:'')+(o.ink===0||simple&&!o.ink?'':ink(d,o.ink??2,{c:o.lc}))}
/** Fine paper grain: edges stay readable, wax lets a few flecks through. */
export const grain=[3,11,23].map((s,n)=>`<filter id="ink${n}" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".32" numOctaves="2" seed="${s}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.7" xChannelSelector="R" yChannelSelector="G" result="e"/><feTurbulence type="fractalNoise" baseFrequency=".5 .42" numOctaves="2" seed="${s+4}"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 9 0 0 -6.7" result="h"/><feComposite in="e" in2="h" operator="out"/></filter>`).join('')

/** A part that moves on hover. name: a class with its rule in `motion`. x, y: the point it turns around, in canvas units. */
export const move=(name,svg,x=200,y=200,delay=0)=>`<g class="${name}" style="transform-origin:${x}px ${y}px${delay?`;animation-delay:${delay}s`:''}">${svg}</g>`
