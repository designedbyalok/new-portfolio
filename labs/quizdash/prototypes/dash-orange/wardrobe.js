// Fittings are parented to the head, in the same local space as the eyes.
import * as T from 'three'
import {normals} from '../blender-bird/normals.js'
import {looks} from '../../public/looks.js'
const pi=Math.PI,black='#231d30',white='#fffaf0',blue='#204ac6',pink='#fa2e62',yellow='#ffc121'
function fitting(id){
  const group=new T.Group()
  group.name=id
  function piece(geometry,c,x,y,z,opacity=1){
    const m=new T.MeshStandardMaterial({color:c,roughness:.36,metalness:c===yellow?.36:.05,
      transparent:opacity<1,opacity,depthWrite:opacity===1,side:T.DoubleSide})
    const o=new T.Mesh(geometry,m)
    o.position.set(x,y,z);o.castShadow=o.receiveShadow=opacity===1
    group.add(o);return o
  }
  function ball(c,x,y,z,w,h,d,alpha){
    const o=piece(new T.SphereGeometry(1,36,24),c,x,y,z,alpha)
    o.scale.set(w,h,d);return o
  }
  function band(c,y,r,h,r2=r){return piece(new T.CylinderGeometry(r2,r,h,64),c,0,y,0)}
  function pipe(c,pts,r,loop=false){
    const path=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)),loop)
    return piece(new T.TubeGeometry(path,72,r,10,loop),c,0,0,0)
  }
  const sides=[-1,1]
  switch(id){
    case 'straw-hat':
      ball('#edac4d',0,.655,0,1.14,.073,1.06);band('#ffd06e',.83,.689,.37,.587)
      band('#e74736',.769,.692,.103,.667);break
    case 'bow':
      for(const s of sides)ball(pink,.65+s*.151,.738,.59,.186,.146,.089).rotation.z=s*.26
      ball('#d31947',.65,.738,.68,.083,.112,.069);break
    case 'cricket-cap':case 'propeller':case 'helmet':{
      const c=id==='helmet'?'#7949dc':id==='propeller'?'#e43543':blue
      ball(c,0,.53,0,.948,.568,.912)
      ball(c,0,.597,.688,.757,.065,.524)
      ball(yellow,0,1.104,0,.083,.046,.083)
      if(id==='propeller'){
        band(yellow,1.17,.032,.13)
        ball('#32d6ca',0,1.244,0,.5,.031,.098).name='Rotor'
      }else if(id==='helmet'){
        for(const s of sides)ball(c,.89*s,.283,.05,.14,.355,.355)
        band(yellow,.748,.881,.069,.84)
      }else ball(white,0,.805,.794,.115,.106,.037)
      break
    }
    case 'headphones':
      pipe(black,Array.from({length:19},(_,i)=>[1.035*Math.cos(i*pi/18),.05+1.02*Math.sin(i*pi/18),-.132]),.071)
      for(const s of sides){
        ball(black,s*1.03,.029,0,.158,.35,.292)
        ball('#465378',s*1.139,.029,0,.119,.294,.245)
        ball(yellow,s*1.248,.029,0,.018,.12,.106)
      }break
    case 'hibiscus':
      for(let i=0;i<5;i++){
        const a=2*pi*i/5
        ball(pink,.69+.14*Math.cos(a),.551+.14*Math.sin(a),.596,.16,.109,.067).rotation.z=a
      }
      ball(yellow,.69,.551,.677,.084,.084,.058);break
    case 'top-hat':
      band(black,.687,.916,.092);band(black,.954,.608,.55,.669);band(pink,.817,.643,.116,.657);break
    case 'graduation-cap':
      band(black,.776,.681,.271)
      piece(new T.BoxGeometry(1.45,.103,1.45),black,0,.954,0).rotation.y=pi/4
      pipe(yellow,[[0,1.032,0],[.99,.997,0],[1.024,.748,.06],[1.02,.453,.093]],.023)
      ball(yellow,1.02,.433,.093,.061,.13,.06);break
    case 'crown':{
      band(yellow,.811,.727,.21,.715)
      const geo=new T.CylinderGeometry(.792,.721,.3,16,1,true)
      const p=geo.attributes.position
      for(let i=0;i<=16;i++)if(i%2)p.setY(i,-.116)
      normals(geo)
      piece(geo,yellow,0,1.035,0)
      for(let i=0;i<8;i++){
        const a=i*pi/4
        ball(yellow,.792*Math.sin(a),1.189,.792*Math.cos(a),.06,.06,.06)
        ball(i%2?blue:pink,.723*Math.sin(a),.836,.723*Math.cos(a),.076,.09,.076)
      }break
    }
    case 'party-hat':
      band('#7941ec',1.078,.566,.677,.026);ball(yellow,0,1.45,0,.102,.102,.102)
      for(let j=0;j<3;j++)band(pink,.854+j*.163,.512-j*.13,.065,.46-j*.13)
      break
    case 'beanie':
      ball('#ed335d',0,.616,0,.87,.505,.843);band('#c11941',.647,.908,.186,.877)
      ball(white,0,1.178,0,.168,.168,.168);break
    case 'chef-hat':
      band(white,.852,.654,.314,.721)
      for(let i=-1;i<=1;i++)ball(white,i*.443,1.07-.064*Math.abs(i),0,.442,.31,.719)
      break
    default:{
      const heart=id==='heart-glasses',star=id==='star-glasses',lab=id==='goggles',dive=id==='dive-mask',sun=id==='sunglasses'
      const c=star||lab?yellow:heart||dive?pink:black
      pipe(c,[[-.082,.103,1.076],[0,.142,1.096],[.082,.103,1.076]],.035)
      for(const s of sides){
        const x=s*.333
        const points=Array.from({length:star?10:48},(_,i)=>{
          const a=2*pi*i/(star?10:48),r=star?(i%2?.222:.348):.289
          if(heart)return [x+.282*Math.sin(a)**3,.119+.018*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)),1.086]
          return [x+r*Math.sin(a),.083+r*Math.cos(a)*(star?1:.865),1.085]
        })
        pipe(c,points,star?.046:.039,true)
        if(!star&&!heart)ball(sun?'#191329':lab||dive?'#62dafa':'#e6fbff',x,.083,1.077,.284,.237,.041,sun?.91:.21)
        pipe(c,[[.59*s,.112,1.058],[.795*s,.125,.789],[1.004*s,.094,.25],[.993*s,.017,-.277]],.035)
      }
      if(dive||lab)pipe(c,[[-.661,.021,1.07],[-.615,.337,1.064],[0,.385,1.064],[.615,.337,1.064],[.661,.021,1.07]],.045)
    }
  }
  return group
}
export function wardrobe(head,frames){
  const hats=looks.head.map(item=>{
    if(!item)return null
    const obj=fitting(item.id)
    obj.visible=false
    head.add(obj)
    return obj
  })
  for(const item of looks.eyes.slice(1)){
    const obj=fitting(item.id)
    obj.visible=false
    head.add(obj)
    frames.push({name:item.name,parts:[obj]})
  }
  let selected=0
  return {
    hat(index){selected=index},
    step(dt,hood){
      hats.forEach((h,i)=>{if(h)h.visible=i===selected&&hood<.34})
      const rotor=hats[selected]?.getObjectByName('Rotor')
      if(rotor)rotor.rotation.y+=dt*5
      const cover=looks.head[selected]?.hat&&hood<.34
      head.getObjectByName('Crown').visible=!cover
      head.getObjectByName('Forelock').visible=!cover
    }
  }
}
