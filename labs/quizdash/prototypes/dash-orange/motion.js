// Y-up. Local transforms for the face. A damped spring follows each channel independently.
// open, curve, round, upper/lower lid angles, lift, brow slopes, crest response
const poses={
  cool:   [.91,.94,0,1.23,.77,0,.24,-.07,0],
  neutral:[0,0,0,1.08,.86,.003,-.106,-.106,0],
  proud:  [.19,1,0,.62,.32,.018,.32,.26,.24],
  oops:   [.38,-.76,.58,.98,.77,.035,-.46,-.35,-.105],
  wry:    [.055,.62,0,.93,.62,.012,-.36,.16,.025],
  grin:   [.49,1,0,1,.62,.03,.21,-.08,.04],
  happy:  [.99,1,0,1.24,.61,.037,.21,-.09,.07],
  wink:   [.75,1,0,1.26,.65,.03,.28,-.16,.08],
  laugh:  [1,1,0,-.12,-.16,.023,.15,-.04,.1],
  think:  [.03,-.3,0,.9,.74,.004,.35,-.26,.015],
  wow:    [.92,0,1,1.45,1.19,.081,.04,-.11,.18],
  sad:    [.04,-.97,0,.87,.87,-.046,-.46,-.49,-.23],
  angry:  [.12,-.89,0,.36,.71,-.093,.62,.58,.15],
  sleepy: [.085,0,0,.08,.44,-.075,-.11,-.19,-.18]
}
export const moods=Object.keys(poses)
export function features(){
  const state=new Map()
  return (mood,gaze,up,blink,lag,dt,override={})=>{
    const target=poses[mood]??poses.cool
    const n=Math.max(1,Math.ceil(dt*120)),h=dt/n
    function follow(key,value,w=25,d=.82){
      let pair=state.get(key)
      if(!pair){pair=[value,0];state.set(key,pair)}
      for(let i=0;i<n;i++){
        pair[1]+=(w*w*(value-pair[0])-2*d*w*pair[1])*h
        pair[0]+=pair[1]*h
      }
      return pair[0]
    }
    const angle=follow('crest',target[8]+lag,17,.43)
    const pose={face:[follow('open',override.open??target[0]),follow('curve',override.curve??target[1]),follow('round',override.round??target[2])],
      Crown:[[angle*.12,0,angle*.19]],Forelock:[[0,0,follow('lock',angle*.13,20,.48)]]}
    const opening=pose.face[0]=Math.max(0,Math.min(1,pose.face[0]))
    pose.Maxilla=[[-.12*opening,0,0]]
    pose.Mandible=[[.505*opening,0,0]]
    const bias=follow('bias',mood==='angry'?.36:mood==='sad'?-.24:0)
    for(const [k,s] of [['L',1],['R',-1]]){
      const squint=follow('squint'+k,mood==='oops'&&s>0?.74:mood==='wry'&&s<0?.41:0,31)
      const wink=follow('wink'+k,mood==='wink'&&s<0?1:0,33)
      const shut=Math.min(1,Math.max(blink,wink,squint,override['lid'+k]??0))
      const y=follow('lift'+k,.43+(override['brow'+k]??target[5])-.038*s*follow('arch'+k,mood==='neutral'?0:1)-.05*wink)
      const tilt=follow('slope'+k,target[s>0?6:7])
      pose['Brow'+k]=[[0,0,s*tilt],[s*.303,y,.773-(y-.425)*.58]]
      pose['Look'+k]=[[-(override.up??up),(override.gaze??gaze)-s*.044,0]]
      pose['Upper'+k]=[[-follow('high'+k,target[3],32)*(1-shut)-.112*shut,0,s*bias]]
      pose['Lower'+k]=[[follow('low'+k,target[4],32)*(1-shut)-.15*shut,0,s*bias]]
    }
    return pose
  }
}
