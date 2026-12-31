// Turns the rendered drawings into the files the app serves, in public/art/mind.
// bun prototypes/learn-mind/export.ts <folder of rich renders> <folder of soft renders>
// Rich: whole scenes, what stands inside them (in/) and the question pictures. Soft: single things on cards.
import sharp from 'sharp'
import {mkdir} from 'node:fs/promises'
const [rich,soft]=process.argv.slice(2),to=import.meta.dir+'/../../public/art/mind/'
if(!rich||!soft) throw Error('give the folder of rich renders, then the folder of soft ones')
await mkdir(to+'in',{recursive:true})
const S=1400,inner={left:14,top:14,width:1372,height:1372}
const kept=new Map<string,Promise<Buffer>>()
/** A rich drawing on a 1400 px square, which every number below is measured in. */
const at1400=(n:string)=>{if(!kept.has(n)) kept.set(n,sharp(`${rich}/${n}.png`).resize(S,S).png().toBuffer());return kept.get(n)!}
const trimmed=async(n:string,from=rich)=>sharp(`${from}/${n}.png`).trim({threshold:8}).png().toBuffer()

const SCENES=['room','stall','platform','market','detective','stand','kitchen','stallblue','platformbare','found','wagon','snacka','snackb','snackc','snackd','carpetshop','puzzlebox','hotela','hotelb','cork','beacha','beachb','hilla','hillb','drawer','shopgate','forks','clubroom','bigboard','streeta','streetb','seatsun','seatshade','spill','aisle','mangoshirt','crowd','wetsteps','teacorner','sinkside','traintable','biscuits','steps6','filmcake','filmgoat','filmband','filmsea','filmrail','filmfield','bridge','meher']
await Promise.all(SCENES.map(async n=>{const k=1600/S;return sharp(await sharp(`${rich}/${n}.png`).flatten({background:'#7fd2f2'}).png().toBuffer()).extract({left:Math.round(14*k),top:Math.round(14*k),width:Math.floor(1372*k),height:Math.floor(1372*k)}).resize(1400,1400).webp({quality:82}).toFile(to+n+'.webp')}))
// These keep the whole square, so they lie on each other where they were drawn
const LAYERS=['thali','rice','roti','currya','curryb','pickle','spoon','trackbit','toytrain','cupdoor','cupbox','cuplid','planka','plankb','plankc']
await Promise.all(LAYERS.map(async n=>sharp(await sharp(await at1400(n)).extract(inner).png().toBuffer()).resize(1100).webp({quality:86}).toFile(`${to}in/${n}.webp`)))
const INSIDE=['clock','kite','plant','lamp','bat','batonly','books','pencils','umbrella','ballred','ballblue','broken','steam','bagyellow','sack','goat','pour','jar','casenavy','cover','emptybox','feather','wingblue','wingpink','winggreen','wingyellow','sugartin','salttin','teacup','spoonjar','kettlebig','spoonone','forkone','tulsiwell','tulsidry','biscuitone','tintop','booktop','jugtop','dashaway']
await Promise.all(INSIDE.map(async n=>sharp(await trimmed(n)).resize({width:n==='pour'?900:700,height:n==='pour'?undefined:700,fit:'inside',withoutEnlargement:true}).webp({quality:88}).toFile(`${to}in/${n}.webp`)))
// Shown large, so rich. The paper bag is only ever tiny.
const ON_CARDS=['coin','note','palm','pocket','scalepost','beam','pan','ticketmagic','ticketmusic','mangotray','paperbag','fanred','fanblue','fangreen','fanyellow']
await Promise.all(ON_CARDS.map(async n=>sharp(await trimmed(n,n==='paperbag'?soft:rich)).resize({width:n==='mangotray'||n==='beam'?1000:700,height:n==='mangotray'||n==='beam'?undefined:700,fit:'inside',withoutEnlargement:true}).webp({quality:88}).toFile(to+n+'.webp')))

// The pictures for the questions: the middle of the square, with other drawings and labels laid on. Places are in the drawing's own 400 units.
const u=3.43,q=(x:number,y:number)=>({left:Math.round(14+x*u),top:Math.round(14+y*u)}),font='font-family="Geist, Avenir Next"'
const svg=(w:number,h:number,inside:string,x:number,y:number)=>({input:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w*u)}" height="${Math.round(h*u)}" viewBox="0 0 ${w} ${h}">${inside}</svg>`),...q(x,y)})
const fit=async(n:string,x:number,y:number,w:number,h:number,flip=false)=>({input:await sharp(await trimmed(n)).flop(flip).resize(Math.round(w*u),Math.round(h*u),{fit:'contain',background:'#0000'}).png().toBuffer(),...q(x,y)})
const label=(t:string,x:number,y:number,w:number)=>svg(w,22,`<rect width="${w}" height="22" rx="9" fill="#fffdf8" fill-opacity=".94"/><text x="${w/2}" y="15.6" text-anchor="middle" ${font} font-weight="700" font-size="13" fill="#37232f">${t}</text>`,x,y)
const line=(t:string,i:number)=>svg(300,44,`<text y="31" ${font} font-weight="700" font-size="28" letter-spacing="1.2" fill="#fffaf0">${t}</text>`,78,84+i*65)
/** Writing on a blank card or tag, centred in its box unless `left`. */
const write=(lines:string[],x:number,y:number,w:number,h:number,size:number,left=false)=>svg(w,h,lines.map((t,i)=>`<text x="${left?0:w/2}" y="${h/2+(i-(lines.length-1)/2)*size*1.22+size*.35}" text-anchor="${left?'start':'middle'}" ${font} font-weight="700" font-size="${size}" fill="#37232f">${t}</text>`).join(''),x,y)
const tick=(x:number,y:number)=>svg(26,26,'<path d="M5 14l6 6L22 5" fill="none" stroke="#1d1a22" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>',x,y)
const row=(t:string,price:string,y:number)=>[write([t],101,y-13,150,26,17,true),write([price],233,y-13,90,26,17)]
const shots:Record<string,[string,any[]]>={
  'mind1.1.2':['q112',[]],'mind1.6.2':['q162',[label('4:20 pm',324,58,66)]],
  'mind1.2.3':['q123',[label('A',14,58,24),label('B',362,58,24),label('C',14,320,24),label('D',362,320,24)]],
  'mind1.3.3':['q133',[await fit('radio',42,90,84,80),await fit('phone',158,88,84,84),await fit('newspaper',274,90,84,80)]],
  'mind1.4.3':['q143',[await fit('clocklines',31,98,148,148),await fit('clocknumbers',221,98,148,148),label('The clock',50,264,110),label('Dash’s drawing',232,264,126)]],
  'mind1.5.4':['q154',[label('Photo at the time',32,268,144),label('Drawn later',232,268,128)]],
  'mind2.1.2':['platformbare',[await fit('stairs',2,206,84,92,true),await fit('bagyellow',86,274,30,25),await fit('bench',240,236,70,56),await fit('bagyellow',312,270,28,24),await fit('bagyellow',360,272,30,25),
    await fit('sack',122,250,40,46),await fit('sack',206,252,40,46),await fit('sack',162,246,40,46),await fit('goat',142,254,76,76),await fit('sack',112,290,44,50),await fit('sack',204,290,44,50),
    await fit('trolley',262,268,84,76),await fit('bagyellow',290,298,34,29)]],
  'mind2.2.4':['q224',[]],'mind2.3.2':['q237',[]],'mind2.4.2':['q242',[label('A',14,60,24),label('B',210,60,24),label('C',14,210,24),label('D',210,210,24)]],
  'mind2.5.2':['q252',['WAITING ROOM','PLATFROM 4','TICKET OFFICE','DRINKING WATER'].map(line)],
  'mind2.6.2':['q262',[label('1',28,72,24),label('2',209,72,24),label('3',28,210,24),label('4',209,210,24)]],
  'mind3.1.2':['q312',[write(['Heavier or lighter','than 1 kg?'],22,262,164,74,17),write(['Heavier or lighter','than 12 kg?'],214,262,164,74,17)]],
  'mind3.2.3':['q323',[]],
  'mind3.3.2':['q332',[write(['Mine'],218,244,72,33,17),write(['For sale'],314,163,79,31,16)]],
  'mind3.5.2':['qform',[...row('Gift wrap','₹40',130),...row('Home delivery','₹60',181),...row('Greeting card','₹20',233),tick(63,117)]],
  'mind3.6.3':['qform',[...row('Carpet','₹14,000',130),...row('Yearly polish','₹600',181),...row('Home delivery','₹300',233),await fit('bluetick',61,114,32,32),tick(63,168)]],
}
Object.assign(shots,{
  'mind4.1.2':['q412',[write(['My rule: ONLY','red things ring it'],152,72,224,54,20)]],
  'mind4.2.3':['q423',[write(['THE CAT DID IT'],30,72,242,30,21),write(['Ginger cat,','stayed here','Monday night'],38,282,118,50,14,true),write(['Mon'],306,108,38,16,12)]],
  'mind4.3.7':['q437',[svg(170,60,'<text x="85" y="44" text-anchor="middle" '+font+' font-weight="850" font-size="44" fill="#fffaf0">LATE!!!</text>',121,142),...[[26,64],[114,62],[214,62],[306,64],[22,152],[24,226],[314,190],[24,300],[314,270]].map(([x,y])=>write(['on time'],x+20,y+8,44,24,10))]],
  'mind4.4.2':['q442',[]],
  'mind4.5.3':['q453',[write(['Monday'],62,78,140,28,19,true),write(['Will Zoya','get the job?','My guess:','4 out of 10.'],62,124,146,108,20,true),write(['Zoya'],298,80,70,22,15,true),write(['Friday'],274,113,94,18,12),write(['Zoya got it!','I was sure','all along.'],280,144,84,92,14.5,true)]],
  'mind4.6.3':['q463',[write(['Key register'],24,72,240,36,21),...[['Cleaner','5:00','5:20'],['Dev','6:00','6:10'],['Secretary','7:00','7:15'],['Coach','8:00','8:25']].flatMap(([n,o,b],i)=>[write([n],26,130+i*51,100,28,17,true),write([`out ${o}, back ${b}`],118,130+i*51,150,28,14.5,true)]),write(['7:30 pm'],288,238,90,28,18)]],
})
/** A square piece of a drawing, in a white frame. x, y and size are in the drawing's own 400 units. */
const framed=async(n:string,[x,y,size]:number[],[X,Y,W]:number[])=>[svg(W+12,W+12,`<rect width="${W+12}" height="${W+12}" rx="7" fill="#fff"/>`,X-6,Y-6),{input:await sharp(await at1400(n)).extract({left:Math.round(14+x*u),top:Math.round(14+y*u),width:Math.round(size*u),height:Math.round(size*u)}).resize(Math.round(W*u)).png().toBuffer(),...q(X,Y)}]
Object.assign(shots,{
  'mind5.1.4':['q514',[6,6,6,4,6,6].map((n,i)=>write([String(n)],40+i*64-27,222+(i%2)*7,54,54,42))],
  'mind5.2.4':['q524',[]],'mind5.3.4':['q534',[]],'mind5.5.4':['q554',[]],
  'mind5.4.3':['cork',[...await framed('barrier',[6,196,152],[24,84,166]),...await framed('barrier',[0,0,400],[210,84,166]),label('Close up',62,268,90),label('Wider view',242,268,102)]],
  'mind5.6.3':['q563',[4,5,6].flatMap((n,i)=>[svg(96,40,`<text x="0" y="28" ${font} font-weight="800" font-size="24" fill="#fffaf0">Gate ${n}</text>`,82,90+i*66),write(['GOPAL'],184,103+i*66,84,28,19)])],
})
Object.assign(shots,{
  'mind6.1.4':['q614',[...['Mon','Tue','Wed','Thu','Fri'].map((t,i)=>svg(62,24,`<text x="31" y="17" text-anchor="middle" ${font} font-weight="750" font-size="15" fill="#fff">${t}</text>`,50+i*67,58)),...['A','B','C','D'].map((t,i)=>write([t],15,88+i*64,34,59,22))]],
  'mind6.2.5':['q625',[...['A','B','C','D'].flatMap((t,i)=>{const x=[32,206][i%2],y=[74,206][i>>1];return [label(t,x+126,y+48,24),...['day 1','day 90'].map((d,k)=>svg(60,18,`<text x="${k?58:0}" y="13" text-anchor="${k?'end':'start'}" ${font} font-weight="650" font-size="12.5" fill="#f3f8ef">${d}</text>`,x+(k?96:12),y+97))]})]],
  'mind6.3.2':['q632',[label('A',322,266,22),label('B',187,60,22),label('C',118,192,22),label('D',232,296,22)]],
  'mind6.4.2':['q642',[]],
  'mind6.5.5':['q655',['This week','Next week'].map((t,i)=>svg(180,30,`<text x="90" y="21" text-anchor="middle" ${font} font-weight="800" font-size="18" fill="#fff">${t}</text>`,[12,202][i],60))],
  'mind6.6.1':['meher',[write(['TRY','HARDER'],215,55,82,34,13)]],
})
const ticket=async(n:string,y:number,lines:string[])=>[await fit(n,70,y,240,112),write([lines[0]],174,y+30,128,24,17),write(lines.slice(1),174,y+54,128,36,12.5)]
shots['mind3.4.3']=['q343',[...await ticket('ticketpuppet',72,['Puppet show','₹600, 7 pm','no refund']),...await ticket('ticketmusic',196,['Folk music','₹200, 7 pm','no refund']),svg(128,24,'<path d="M12 19C3 12 4 5 8 5q3 0 4 3q1 -3 4 -3c4 0 5 7 -4 14Z" fill="#e2362f"/><text x="24" y="16" '+font+' font-weight="700" font-size="13" fill="#37232f">the one I want!</text>',180,314)]]
await Promise.all(Object.entries(shots).map(async([id,[n,on]])=>{
  const whole=await sharp(await at1400(n)).flatten({background:'#7fd2f2'}).composite(on).png().toBuffer()
  await sharp(whole).extract({left:14,top:14+Math.round(50*u),width:1372,height:Math.round(300*u)}).resize(1200).webp({quality:84}).toFile(`${to}q/${id}.webp`)
}))
console.log(`${SCENES.length} scenes, ${LAYERS.length+INSIDE.length} things inside them, ${ON_CARDS.length} on cards, ${Object.keys(shots).length} question pictures`)
