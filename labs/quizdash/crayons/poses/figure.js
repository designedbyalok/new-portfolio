// The person in the yoga pictures: one body with fixed proportions, drawn from joint positions.
// Lengths are in body units (a standing person is about 100 tall). y grows downwards.
// A shape is laid down in its shaded tone, then again smaller and shifted to the light, so every form has two tones and no outline.
const f=n=>String(+n.toFixed(1)), P=([x,y])=>f(x)+' '+f(y)
export const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k], sub=(a,b)=>[a[0]-b[0],a[1]-b[1]], len=a=>Math.hypot(...a)
export const unit=a=>{ const l=len(a)||1; return [a[0]/l,a[1]/l] }, turn=([x,y])=>[-y,x], mix=(a,b,t)=>typeof a==='number'?a+(b-a)*t:a.map((v,i)=>mix(v,b[i],t))
export const line=(d,c,w,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x&&' '+x}/>`
const fill=(d,c)=>`<path d="${d}" fill="${c}"/>`, dot=([x,y],r,c)=>`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c}"/>`
const LIGHT=unit([-.55,-.85])

const skin={lit:'#bd7446',dark:'#8d4d2b',shine:'#e6a675'}, skinFar={lit:'#99572f',dark:'#75401f',shine:'#99572f'}
const cloth={lit:'#3346b4',dark:'#1b2468',shine:'#7f92f5'}, clothFar={lit:'#26348c',dark:'#161d55',shine:'#26348c'}
const top={lit:'#ff6a4d',dark:'#cf3c2a',shine:'#ffb39c'}, hair={lit:'#33211f',dark:'#1c1a1f',shine:'#74503f'}, trim='#f5c234'

/** A limb segment from a to b. `l` and `r` push its two sides out at one and two thirds of the way, for muscle. */
const seg=(a,b,ra,rb,l=[0,0],r=[0,0])=>{
  const u=unit(sub(b,a)),n=turn(u),at=(t,o)=>add(add(a,sub(b,a),t),n,o),ro=t=>ra+(rb-ra)*t
  return `M${P(at(0,ra))}C${P(at(.33,ro(.33)+l[0]))} ${P(at(.67,ro(.67)+l[1]))} ${P(at(1,rb))}A${f(rb)} ${f(rb)} 0 0 0 ${P(at(1,-rb))}C${P(at(.67,-ro(.67)-r[1]))} ${P(at(.33,-ro(.33)-r[0]))} ${P(at(0,-ra))}A${f(ra)} ${f(ra)} 0 0 0 ${P(at(0,ra))}z`
}
/** Two tones of the same chain of segments, each [a,b,ra,rb,l,r]. */
const form=(parts,c)=>{
  const lit=([a,b,ra,rb,l=[0,0],r=[0,0]])=>{ const k=.74,o=(p,q)=>add(p,LIGHT,q*.24); return seg(o(a,ra),o(b,rb),ra*k,rb*k,l.map(x=>x*.9),r.map(x=>x*.9)) }
  return fill(parts.map(p=>seg(...p)).join(''),c.dark)+fill(parts.map(lit).join(''),c.lit)
}
/** A stroke along the lit edge of a segment, part of the way. */
const shine=(a,b,ra,rb,c,from=.2,to=.7,w=1)=>{
  const u=unit(sub(b,a)),n=turn(u),s=n[0]*LIGHT[0]+n[1]*LIGHT[1]>0?1:-1,at=t=>add(add(a,sub(b,a),t),n,s*(ra+(rb-ra)*t)*.52)
  return line(`M${P(at(from))}L${P(at(to))}`,c,w)
}
const along=(a,b,t,o=0)=>add(add(a,sub(b,a),t),turn(unit(sub(b,a))),o)

/** Feet. `side`: seen from the side, toes towards `toe`, with the sole clockwise (1) or anticlockwise (-1) of that. `front`: pointing at the viewer. */
function foot(ankle,toe,kind,c,sole) {
  const u=unit(sub(toe,ankle))
  if(kind==='front') {
    const [x,y]=ankle,lean=toe[0]-x,ty=toe[1]
    const toes=[-3.1,-1.4,.1,1.5,2.7].map((o,i)=>dot([x+lean+o*(lean>0?-1:1),ty-.4+Math.abs(o)*-.12],[1.45,1.05,1,.9,.8][i],c.lit)).join('')
    return fill(`M${P([x-2.3,y-2])}C${P([x-2.4,y+1])} ${P([x+lean-4.6,ty-3])} ${P([x+lean-4.4,ty])}Q${P([x+lean,ty+1.6])} ${P([x+lean+4.2,ty])}C${P([x+lean+4.4,ty-3])} ${P([x+2.4,y+1])} ${P([x+2.3,y-2])}z`,c.dark)
      +fill(`M${P([x-1.9,y-2])}C${P([x-2,y+1])} ${P([x+lean-4,ty-3])} ${P([x+lean-3.8,ty-.6])}L${P([x+lean+2.6,ty-.8])}C${P([x+lean+2.8,ty-3])} ${P([x+1.2,y+1])} ${P([x+1.1,y-2])}z`,c.lit)+toes+line(`M${P([x+lean-1.9,ty-1.6])}l.2 1.4M${P([x+lean-.3,ty-1.7])}l.1 1.5M${P([x+lean+1.1,ty-1.6])}l0 1.3`,c.dark,.45)
  }
  // Pointing straight up, seen from the front: the top of the foot, with the toes at the far end.
  if(kind==='up') return form([[ankle,toe,2.300,2.700]],c)+[-1.900,-.6,.6,1.700].map(o=>dot([toe[0]+o,toe[1]-1.900],.95,c.lit)).join('')
  // Heel behind the ankle, arch, ball, then the big toe.
  const n=turn(u),down=sole,at=(x,y)=>P(add(add(ankle,u,x),n,y*down)),L=len(sub(toe,ankle))
  const shape=(k)=>`M${at(-2.300*k,-1.8)}C${at(-3.6,1)} ${at(-4.2,3.4*k)} ${at(-2.4,3.9*k)}C${at(0,4.1*k)} ${at(1.8,2.9*k)} ${at(L*.45,3*k)}C${at(L*.66,3.1*k)} ${at(L*.74,4*k)} ${at(L-1.4,3.9*k)}Q${at(L+.6,3.7*k)} ${at(L+.3,2.5)}Q${at(L-.3,1.5)} ${at(L-2.200,1.5)}C${at(L*.6,.6)} ${at(3.4,-.6)} ${at(2.3,-2.2)}z`
  return fill(shape(1),c.dark)+fill(shape(.8),c.lit)+line(`M${at(L-1.8,2.6)}L${at(L-.2,2.5)}M${at(-1,0)}q.6 -.6 1.200 0`,c.dark,.5)+line(`M${at(3.4,.2)}L${at(L*.6,1.3)}`,c.shine,.7)
}
/** Hands. `out`: arm reaching, fingers together. `floor`: palm down and fingers spread. `palm`: against the other hand. */
function hand(wrist,to,kind,c,side=1) {
  const u=unit(sub(to,wrist)),n=turn(u),at=(x,y)=>P(add(add(wrist,u,x),n,y*side))
  if(kind==='floor') {
    const d=Math.sign(to[0]-wrist[0])||1,g=(x,h)=>P([wrist[0]+d*x,wrist[1]+2-h]),tips=[[8.400,2.300],[10,1.100],[10,-.4],[8.300,-1.800]],roots=[[3.6,1.7],[4,.9],[3.900,.1],[3.200,-.7]]
    const fingers=(w,c)=>line(tips.map((t,i)=>`M${g(...roots[i])}L${g(...t)}`).join(''),c,w)
    return line(`M${g(.6,2.300)}L${g(4.200,3.400)}`,c.dark,1.700)+fingers(1.9,c.dark)+fingers(1.200,c.lit)
      +fill(`M${g(-1.9,3)}Q${g(-3,.6)} ${g(-1.800,-.5)}Q${g(.6,-1.300)} ${g(3.300,-1.300)}Q${g(5.200,.4)} ${g(4,2)}Q${g(2.200,2.600)} ${g(1.700,3.600)}z`,c.dark)
      +fill(`M${g(-1.6,3)}Q${g(-2.300,1)} ${g(-1.2,.4)}Q${g(1,-.3)} ${g(3.300,-.3)}Q${g(4.400,.6)} ${g(3.600,1.700)}Q${g(2,2.400)} ${g(1.400,3.600)}z`,c.lit)
  }
  if(kind==='palm') return fill(`M${at(-1,-.1)}L${at(1.400,2.300)}Q${at(3.4,2.700)} ${at(5,2.1)}Q${at(7.4,1.700)} ${at(9.4,.7)}Q${at(9.9,0)} ${at(9.200,-.1)}z`,side>0?c.lit:c.dark)
    +line(`M${at(4.2,2)}Q${at(3.6,1)} ${at(5.4,.7)}`,side>0?c.dark:c.lit,.6)+line(`M${at(6.2,1)}L${at(9,.4)}`,side>0?c.shine:c.lit,.5)
  // A reaching hand, seen from its thumb side: four fingers together, the thumb tucked along.
  return fill(`M${at(-.6,-1.6)}Q${at(2.4,-2.300)} ${at(4.6,-1.7)}L${at(9,-.8)}Q${at(9.9,-.2)} ${at(9.200,.4)}L${at(5,1.3)}Q${at(2,1.900)} ${at(-.6,1.5)}z`,c.dark)
    +fill(`M${at(-.6,-1.5)}Q${at(2.4,-2.100)} ${at(4.6,-1.5)}L${at(8.8,-.7)}L${at(8.6,-.1)}L${at(4.6,.4)}Q${at(2,.9)} ${at(-.6,.6)}z`,c.lit)
    +line(`M${at(1.6,.5)}Q${at(3.4,1.6)} ${at(5.4,1)}`,c.lit,1.300)+line(`M${at(5,-.5)}L${at(8.4,-.2)}`,c.dark,.4)
}
/** `bend` is which side of the limb is its back: the calf and the point of the elbow. */
function leg({hip,knee,ankle,toe,kind='side',bend=1,sole=1},far,thigh) {
  const s=far?skinFar:skin,c=far?clothFar:cloth,back=v=>bend>0?[v,[.2,0]]:[[.2,0],v],hem=along(knee,ankle,.56),fold=o=>P(along(hip,knee,.93,o))
  if(thigh) return form([[hip,knee,6.2,3.9,...back([.7,.3])]],c)+shine(hip,knee,6,3.9,c.shine,.25,.72,1.1)
  return form([[knee,ankle,3.6,2.100,...back([1.5,.2])]],s)+foot(ankle,toe,kind,s,sole)
    +form([[hip,knee,6.2,3.9,...back([.7,.3])],[knee,hem,3.9,3.3,...back([1.3,1])]],c)
    +(far?'':shine(hip,knee,6,3.9,c.shine,.25,.72,1.1)+shine(knee,hem,3.9,3.3,c.shine,.35,.8,.8)
    +line(`M${fold(-2.2)}Q${P(along(hip,knee,.99,0))} ${fold(1.900)}M${P(along(hip,knee,.86,-1.6))}Q${P(along(hip,knee,.9,0))} ${P(along(hip,knee,.86,1.2))}`,c.dark,.6))
    +line(`M${P(along(knee,ankle,.55,-3.2))}L${P(along(knee,ankle,.55,3.2))}`,trim,1.2)
}
function arm({shoulder,elbow,wrist,to,kind='out',side=1,bend=1},far) {
  const s=far?skinFar:skin,b=bend>0?[[.5,.1],[.3,0]]:[[.3,0],[.5,.1]]
  return form([[shoulder,elbow,3.200,2.300,[.5,.3],[.5,.3]],[elbow,wrist,2.300,1.500,...b]],s)+hand(wrist,to,kind,s,side)
    +(far?'':shine(shoulder,elbow,3.2,2.300,s.shine,.2,.75,.8)+shine(elbow,wrist,2.300,1.5,s.shine,.2,.6,.6)+line(`M${P(along(shoulder,elbow,.97,-1))}L${P(along(shoulder,elbow,1.02,1))}`,s.dark,.5))
}
/** The trunk is a curve from the hips to the base of the neck. `w` is half its width at the hips, waist, ribs and shoulders. */
function trunk({hips,mid,neck,w,straps='front'}) {
  const at=t=>[0,1].map(i=>(1-t)**2*hips[i]+2*t*(1-t)*mid[i]+t*t*neck[i]),dir=t=>unit([0,1].map(i=>2*(1-t)*(mid[i]-hips[i])+2*t*(neck[i]-mid[i])))
  const stops=[[0,w[0]*.55],[.16,w[0]*.96],[.42,w[1]],[.72,w[2]],[.9,w[3]],[.99,w[3]*(straps==='front'?.86:.8)],[1.08,w[3]*(straps==='front'?.32:.5)]]
  const edge=(s,k=1,shift=0,upto=9)=>stops.filter(([t])=>t<=upto).map(([t,r])=>add(add(at(t),turn(dir(t)),s*r*k),LIGHT,shift))
  const smooth=ps=>ps.map((p,i)=>i?`Q${P(ps[i-1])} ${P(mix(ps[i-1],p,.5))}`+(i===ps.length-1?`L${P(p)}`:''):'').join('')
  const body=(k,sh,upto=9)=>{ const a=edge(1,k,sh,upto),b=edge(-1,k,sh,upto).reverse(); return `M${P(a[0])}${smooth(a)}L${P(b[0])}${smooth(b)}z` }
  const o=(t,s)=>P(add(at(t),turn(dir(t)),s))
  const shirt=(k,sh)=>body(k,sh,straps==='front'?.75:.92)
  return fill(body(1,0),skin.dark)+fill(body(.8,1),skin.lit)+fill(shirt(1.03,0),top.dark)+fill(shirt(.8,1.100),top.lit)
    +(straps==='front'?line(`M${o(.74,w[2]*.62)}L${o(.98,w[3]*.6)}M${o(.74,-w[2]*.62)}L${o(.98,-w[3]*.6)}`,top.lit,2.200)+line(`M${o(.74,w[2]*.5)}Q${o(.66,0)} ${o(.74,-w[2]*.5)}`,top.dark,.8)+line(`M${o(.92,2.200)}L${o(.89,5)}M${o(.92,-2.200)}L${o(.89,-5)}`,skin.dark,.6)
      :'')
    +line(`M${o(.34,w[1]*.8)}Q${o(.38,w[1]*.3)} ${o(.35,0)}M${o(.45,-w[1]*.85)}Q${o(.49,-w[1]*.4)} ${o(.47,-w[1]*.05)}M${o(.56,w[2]*.8)}Q${o(.6,w[2]*.5)} ${o(.58,w[2]*.2)}`,top.dark,.7)
}
const band=({hips,mid,w,straps})=>{
  const u=unit(sub(mid,hips)),n=turn(u),o=(t,s)=>P(add(add(hips,u,t),n,s)),W=w[0]
  const seat=(k,d)=>`M${o(5,W*.93*k)}C${o(1,W*1.080*k)} ${o(-3,W*1.02*k)} ${o(-d,W*.5*k)}Q${o(-d-1,0)} ${o(-d,-W*.5*k)}C${o(-3,-W*1.02*k)} ${o(1,-W*1.080*k)} ${o(5,-W*.93*k)}Q${o(6,0)} ${o(5,W*.93*k)}z`
  return fill(seat(1,5),straps==='side'?cloth.dark:cloth.lit)+(straps==='side'?fill(seat(.76,3.500),cloth.lit):line(`M${o(3.500,.3)}Q${o(0,.8)} ${o(-4.500,.2)}M${o(2.500,W*.7)}Q${o(0,W*.6)} ${o(-1.500,W*.75)}M${o(2.500,-W*.7)}Q${o(0,-W*.6)} ${o(-1.500,-W*.75)}`,cloth.dark,.6))
    +line(`M${o(5,W*.9)}Q${o(6,0)} ${o(5,-W*.9)}`,trim,1.500)
}
/** `look`: -1 to the left, 1 to the right, 0 at the viewer. `tilt` turns the head, in degrees. The face stays calm and plain. */
function head({at:[x,y],look=0,tilt=0,closed},neck) {
  const s=skin,g=inside=>`<g transform="translate(${f(x)} ${f(y)})${tilt?` rotate(${f(tilt)})`:''}${look>0?' scale(-1 1)':''}">${inside}</g>`
  const throat=form([[neck,[x-(+look||0)*1.2,look==='back'?y:y+2],2.7,2.5]],{lit:skin.dark,dark:skin.dark})
  if(look==='back') return throat+g(fill('M-6.200-.5C-6.600-9 6.600-9 6.200-.5C6 4 3 5.600 0 5.600S-6 4-6.200-.5z',hair.dark)+fill('M-5.400-1C-5.400-7.800 4.400-7.800 4.400-1C4.300 3 2 4.400-.6 4.500S-5.300 3-5.400-1z',hair.lit)+line('M-3.400-4.600q1.600-1.700 3.600-1.800M-3.800-1.400q-.2 2 .8 3.600',hair.shine,.7)+dot([0,-3.200],3.300,hair.dark)+dot([-.5,-3.700],2.300,hair.lit)+line('M-1.700-4.400q1.200-1 2.400-.6',hair.shine,.6))
  const eyes=closed?line('M-3.300 .2q1.100.9 2.200 0M1.200.2q1.100.9 2.200 0',hair.dark,.6):dot([-2.200,.4],.72,hair.dark)+dot([2.200,.4],.72,hair.dark)+line('M-3.300 0q1-.9 2.100-.2M1.200-.2q1.100-.7 2.100.2',hair.dark,.45)
  if(!look) return throat+g(dot([0,-8.200],3.4,hair.dark)+dot([-.6,-8.700],2.300,hair.lit)+line('M-2 -9.500q1.400-1.200 2.800-.7',hair.shine,.6)
    +fill('M-6.200 0C-6.800-9.500 6.800-9.500 6.200 0L5.200 2.500L-5.200 2.500z',hair.dark)+dot([-5.500,.6],1.200,s.lit)+dot([5.500,.6],1.200,s.dark)
    +fill('M-5.200-1C-5.200-6 5.200-6 5.200-1C5.200 3.800 2.600 6.600 0 6.600S-5.200 3.800-5.200-1z',s.dark)+fill('M-5-1C-4.800-5.600 3.800-5.600 3.800-1C3.800 3.200 1.600 5.700-.4 5.900S-5 3.400-5-1z',s.lit)
    +fill('M-5.900-.4C-5.900-8 5.900-8 5.900-.4Q4.200-4 .2-4.900Q-4-4-5.900-.4z',hair.lit)+line('M-3.600-5q1.500-1.500 3.400-1.700',hair.shine,.7)
    +line('M-3.400-1.700q1.100-.8 2.200-.3M1.200-2q1.100-.5 2.200.3',hair.dark,.6)+eyes+line('M.2.6l-.6 1.900.9.200',s.dark,.6)+line('M-1.400 3.900q1.300.7 2.600 0','#8a3526',.8))
  // From the side, drawn looking left and mirrored for the right: brow, nose, lips and chin on the edge, the bun behind.
  return throat+g(dot([6.900,-3.600],3.300,hair.dark)+dot([6.500,-4.200],2.200,hair.lit)+line('M5.400-5q1-1.200 2.400-.9',hair.shine,.6)
    +fill('M-4.700-3.600C-4-7.400 5.600-7.400 5.600-.8C5.600 2.400 3.600 3.800 2.600 4.600L1.800 6.400Q-.6 6.900-3 6.100Q-4 5.600-3.900 4.500L-4.500 4.100Q-4.900 3.500-4.500 3.100Q-5 2.700-4.600 2L-6 1.700Q-6.300 1.200-5.800.6L-4.700-1.200z',s.dark)
    +fill('M-4.600-3.600C-4-7 4-7 4-1.200C4 2 1.600 3.600.6 5.400Q-1 6-2.900 5.500Q-3.700 5.200-3.700 4.400L-4.200 3.900L-4.200 3.200L-4.300 2L-5.700 1.400L-4.500-1.200z',s.lit)
    +fill('M-4.900-3.200C-4.600-9 6.600-8.900 6.200-.6C6.100 2 4.600 3.800 2.900 4Q3 1.400 2-.2Q1.600-2.800-.8-3.500Q-3-3.900-4.900-3.200z',hair.lit)+line('M-2.600-5.700q2.400-1.700 4.800-.5M3.800-3.200q1.200 1.600.9 3.600',hair.shine,.7)
    +dot([1.500,.7],1.300,s.lit)+line('M1.200.2q1 .2.500 1.300',s.dark,.5)+line('M-4.100-2.100q1-.7 2.100-.1',hair.dark,.6)+dot([-3.300,.1],.7,hair.dark)+line('M-4.100-.4q.9-.7 1.900.1',hair.dark,.45)+line('M-4.300 3.400q.8.300 1.600-.2','#8a3526',.6))
}
const parts={leg:(p,far)=>leg(p,far),wrap:p=>leg(p,false,true),foot:p=>foot(p.ankle,p.toe,p.kind??'side',skin,p.sole),arm:(p,far)=>arm(p,far),trunk:p=>trunk(p),band:p=>band(p),head:(p,far,all)=>head(p,all.trunk.neck)}
/** Draws a pose, back to front, in the order it gives. A name ending in * is on the far side of the body. `wrapL` lays that leg's thigh over the other, and `footL` its foot. */
export const figure=pose=>pose.order.map(o=>{ const far=o.endsWith('*'),name=o.replace('*',''),kind=name.replace(/[LR]$/,''); return parts[kind](kind==='band'?pose.trunk:pose[name.replace(/^(wrap|foot)/,'leg')],far,pose) }).join('')

/** The joint between two bones of set lengths, on the side it bends towards. */
function joint(a,c,l1,l2,side) {
  const d=Math.min(len(sub(c,a)),l1+l2-.01),u=unit(sub(c,a)),x=(l1*l1-l2*l2+d*d)/(2*d||1),h=Math.sqrt(Math.max(0,l1*l1-x*x))
  return add(add(a,u,x),turn(u),h*side)
}
const bends=(a,b,c)=>{ const u=sub(c,a),v=sub(b,a); return u[0]*v[1]-u[1]*v[0] }
/** A pose part of the way from one to another. Hands, feet and trunk travel straight; knees and elbows follow, so bones keep their length. */
export function between(a,b,t) {
  const limb=(p,q,[one,two,three])=>{
    const m={...(t<.5?p:q)}
    for(const k in q) if(Array.isArray(q[k])) m[k]=mix(p[k],q[k],t)
    const sp=bends(p[one],p[two],p[three]),sq=bends(q[one],q[two],q[three])
    // Arms swing round, and so does a straight leg that travels. Planted hands and feet stay put.
    const straight=l=>len(sub(l[three],l[one]))>.97*(len(sub(l[two],l[one]))+len(sub(l[three],l[two])))
    if(three==='wrist'?q.kind!=='floor':straight(p)&&straight(q)&&len(sub(p[three],q[three]))>12) {
      const round=(from,k)=>{ const a=sub(p[k],p[from]),b=sub(q[k],q[from]),s=Math.atan2(a[1],a[0]); let d=Math.atan2(b[1],b[0])-s; d-=2*Math.PI*Math.round(d/(2*Math.PI)); const g=s+d*t,l=mix(len(a),len(b),t); return [Math.cos(g)*l,Math.sin(g)*l] }
      m[two]=add(m[one],round(one,two)); m[three]=add(m[two],round(two,three)); const end=three==='wrist'?'to':'toe'; m[end]=add(m[three],round(three,end))
      return m
    }
    const lengths=[one,two].map((k,i)=>{ const n=[two,three][i]; return mix(len(sub(p[k],p[n])),len(sub(q[k],q[n])),t) })
    const s=Math.abs(sp)<12?sq:Math.abs(sq)<12?sp:t<.5?sp:sq
    m[two]=joint(m[one],m[three],...lengths,s>=0?1:-1)
    return m
  }
  const out={order:(t<.5?a:b).order}
  for(const k of ['legL','legR']) out[k]=limb(a[k],b[k],['hip','knee','ankle'])
  for(const k of ['armL','armR']) out[k]=limb(a[k],b[k],['shoulder','elbow','wrist'])
  out.trunk={...b.trunk,...Object.fromEntries(['hips','mid','neck','w'].map(k=>[k,mix(a.trunk[k],b.trunk[k],t)]))}
  out.head={at:mix(a.head.at,b.head.at,t),look:(t<.5?a:b).head.look,tilt:mix(a.head.tilt??0,b.head.tilt??0,t),closed:t>.8&&b.head.closed}
  return out
}
