// Short synthesised cues. Exponential envelopes keep fast sequences click-free.
let ctx
const sounds=new Map()
function prepare(){
  for(const id of ['level','ready','win'])if(!sounds.has(id)){
    sounds.set(id,null)
    fetch('/sounds/'+id+'.mp3').then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b))
      .then(buffer=>sounds.set(id,buffer)).catch(()=>sounds.delete(id))
  }
}
const notes = {
  tap: [[430,.045,0,.04],[680,.04,.022,.022]],
  queue: [[392,.2],[587,.3,.09]],
  ready: [[440,.2],[659,.2,.12],[880,.28,.24]],
  react: [[880,.07,0,.05],[1320,.1,.05,.05]],
  tick: [[620,.08,0,.045]],
  go: [[784,.12],[1175,.22,.06]],
  lock: [[490,.09],[735,.14,.045]],
  right: [[660,.18],[990,.26,.08],[1320,.34,.15,.04]],
  close: [[494,.16],[659,.25,.08]],
  wrong: [[220,.17],[165,.25,.085]],
  win: [[523,.25],[659,.25,.09],[784,.25,.18],[1047,.55,.28],[1319,.6,.38,.04]],
  level: [[659,.24],[880,.25,.09],[1109,.25,.18],[1319,.44,.27],[1760,.5,.36,.035]],
  end: [[440,.25],[392,.25,.14],[523,.48,.28]]
}
export function unlock() {
  if (!window.AudioContext) return
  ctx ??= new AudioContext()
  prepare()
  if (ctx.state === 'suspended') ctx.resume().catch(()=>{})
}
export function chime(id) {
  if (!ctx || document.hidden) return
  if(sounds.get(id)){
    const src=ctx.createBufferSource(), gain=ctx.createGain()
    src.buffer=sounds.get(id)
    gain.gain.value=id==='ready'?.24:.44
    src.connect(gain).connect(ctx.destination)
    src.start()
    return
  }
  for (const [hz,length,delay=0,volume=.075] of notes[id]) {
    const t = ctx.currentTime + delay
    const tone = ctx.createOscillator(), gain = ctx.createGain()
    tone.type = id === 'wrong' ? 'triangle' : 'sine'
    tone.frequency.value = hz
    gain.gain.setValueAtTime(.0001,t)
    gain.gain.exponentialRampToValueAtTime(volume,t+.008)
    gain.gain.exponentialRampToValueAtTime(.0001,t+length)
    tone.connect(gain).connect(ctx.destination)
    tone.start(t)
    tone.stop(t+length+.01)
  }
}
