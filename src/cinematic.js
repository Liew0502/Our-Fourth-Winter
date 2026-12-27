import {config,format,dates,anniversary} from './config.js'
import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { memoryInteraction } from './interaction.js'
import { letter } from './letter.js'
import { createAudio } from './audio.js'

// Position, sight line target and horizontal half-width at unit distance.
const views={
  1:[[2,16,41],[0,2.65,0],.56],
  2:[[.45,4.25,15],[0,3,2],.68],
  3:[[0,2.28,3.87],[0,2.02,-2.8],1.39],
  4:[[0,2.67,1.85],[0,2.67,-4],.575]
}
const [start,focus,wide]=views[1]
const [finish,wall,framed]=views[4]

// Timed cubic Hermite splines. Share a velocity at each knot and limit
// tangents at reversals so the path stays inside the doorway clearance.
function path(keys){
  const slope=(i,k)=>(keys[i+1][k]-keys[i][k])/(keys[i+1][0]-keys[i][0])
  const tangents=keys.map((key,i)=>key.map((_,k)=>{
    if(!i || i===keys.length-1) return 0
    const a=slope(i-1,k), b=slope(i,k)
    return a*b<=0?0:2*a*b/(a+b)
  }))
  const result=[]
  return t=>{
    let i=0
    while(i<keys.length-2 && t>keys[i+1][0]) i++
    const a=keys[i],b=keys[i+1], dt=b[0]-a[0], u=(t-a[0])/dt
    const blend=u*u*(3-2*u)
    for(let k=1;k<a.length;k++){
      result[k-1]=a[k]+(b[k]-a[k])*blend+
        dt*u*(1-u)*((1-u)*tangents[i][k]-u*tangents[i+1][k])
    }
    return result
  }
}

const position=path([
  [0,...start],[4,.28,15.39,39.45],
  [7,-1.24,10.6,29.2],[10,-.34,5.74,18.65],
  [12.5,1.53,3.85,13.46],[15,.42,2.45,8.97],
  [17,.045,2.22,6.05],[18.5,0,2.2,4.12],
  [19,0,2.21,3.66],[20.6,-.19,2.31,3.06],
  [22,.09,2.48,2.68],[25,...finish]
])
const target=path([
  [0,...focus],[4,0,2.72,.32],[10,0,3,2],[13,0,2.91,2.64],
  [15,0,2.46,1.22],[18,0,2.12,-1.85],[19.7,-.48,2.01,-2.57],
  [21.5,.32,2.24,-3.18],[23,.07,2.56,-3.76],[25,...wall]
])
const lens=path([
  [0,wide],[4,.565],[10,.634],[13,.68],[15,.746],
  [17,.845],[19.6,1.24],[20.8,1.21],[22,1.01],[25,framed]
])

export function createDirector(camera,renderer,openDoors,gallery){
  const opening=document.getElementById('opening')
  const controls=import.meta.env.DEV?new OrbitControls(camera,renderer.domElement):null
  if(controls){
    controls.maxDistance=78
    controls.enableDamping=true
  }
  const aim=new T.Vector3()
  let state,paused,elapsed,previous,halfWidth=wide
  const byId=id=>document.getElementById(id)
  const canvas=renderer.domElement
  const envelope=gallery.parent.userData.envelope
  const wash=gallery.parent.children.filter(child=>child.name==='Gallery wash')
  const {x,y,z}=envelope.center
  const close=[x,y+.96,z+.78], address=[x,y+.03,z]
  const approach=path([[0,...finish],[2.4,.26,2.64,3.23],[3.6,.97,2.59,3.51],
    [4.8,1.85,2.46,3.39],[6,...close]])
  const turn=path([[0,...wall],[1.25,.35,2.55,-3.36],[2.6,1.81,2.18,-.23],
    [3.8,2.49,1.78,1.59],[5,x+.05,y+.13,z-.12],[6,...address]])
  const depart=path([[0,...close],[.65,...close],[2.6,1.32,2.52,3.46],
    [4.4,.31,2.48,3.57],[5.9,0,2.38,3.82],[7.2,0,2.33,4.91],
    [9,.23,2.59,8.21],[11.5,1.53,4.4,14.8],[14,-.48,9.65,25.2],[18,-2.35,17.5,44]])
  const farewell=path([[0,...address],[.65,...address],[2.2,2.13,1.88,1.02],
    [3.8,.83,2.23,-1.92],[5.6,0,2.34,-3.35],[8,0,2.36,-1.14],
    [11,0,2.95,2],[18,0,2.74,0]])
  const exitLens=path([[0,.51],[.65,.51],[3,.96],[4.8,1.22],[7,1.01],[11,.69],[18,.565]])
  const paper=byId('paper')
  function bilingual(element,pair){
    const translation=document.createElement('span')
    translation.lang='zh-Hans'
    translation.textContent=pair.zh
    element.replaceChildren(pair.en,translation)
  }
  let order=0
  function line(value,style=''){
    if(!value) return
    const p=document.createElement('p')
    if(typeof value==='string') p.textContent=value
    else bilingual(p,value)
    p.style.setProperty('--wait',Math.min(order++*.17,1.5)+'s')
    p.className=style
    paper.insertBefore(p,byId('finish'))
  }
  line('♥','seal')
  line(letter.greeting,'script')
  letter.paragraphs.forEach(text=>line(text))
  line(letter.closing)
  line(letter.sender,'script')
  document.title=format(config.title)
  opening.querySelector('.english').textContent=document.title
  opening.querySelector('.chinese').textContent=format(config.titleZh)
  opening.querySelector('.dates').textContent=dates
  bilingual(byId('begin-message'),{en:format(config.opening),zh:format(config.openingZh)})
  bilingual(byId('duration'),{en:format('{days} days together.'),zh:format('我们一起走过了 {days} 个日夜。')})
  bilingual(byId('narrative'),{en:format(config.ending),zh:format(config.endingZh)})
  bilingual(byId('wish'),{en:format(config.wish),zh:format(config.wishZh)})
  bilingual(byId('anniversary'),anniversary)
  paper.addEventListener('click',()=>paper.classList.add('revealed'))
  let unlocked=false
  const audio=createAudio()
  gallery.userData.onAllMemoriesViewed=()=>{
    unlocked=true
  }
  const interaction=memoryInteraction(camera,canvas,gallery,finish,()=>state,change)

  function change(mode,preset){
    state=mode==='GALLERY' && unlocked?'SURPRISE_READY':mode
    audio.enter(state,preset)
    elapsed=0
    previous=null
    canvas.style.cursor=''
    byId('extra').inert=state!=='SURPRISE_READY'
    byId('unseal').inert=state!=='ENVELOPE_FOCUS'
    byId('reading').inert=state!=='LETTER_READING'
    byId('final').inert=state!=='ENDING_SCREEN'
    if(state==='LETTER_READING'){
      paper.classList.remove('revealed')
      paper.scrollTop=0
      paper.focus({preventScroll:true})
    }
  }
  const ray=new T.Raycaster(), pointer=new T.Vector2()
  function onEnvelope(event){
    const rect=canvas.getBoundingClientRect()
    pointer.set(2*(event.clientX-rect.left)/rect.width-1,1-2*(event.clientY-rect.top)/rect.height)
    ray.setFromCamera(pointer,camera)
    return ray.intersectObjects(envelope.targets,true).length>0
  }
  canvas.addEventListener('pointermove',event=>{
    if(state==='ENVELOPE_FOCUS') canvas.style.cursor=onEnvelope(event)?'pointer':''
  })
  canvas.addEventListener('click',event=>{
    if(state==='ENVELOPE_FOCUS' && onEnvelope(event)) change('ENVELOPE_OPENING')
  })
  byId('approach').onclick=()=>{if(state==='SURPRISE_READY') change('ENVELOPE_TRANSITION')}
  byId('finish').onclick=()=>{if(state==='LETTER_READING') change('ENDING_CINEMATIC')}
  byId('revisit').onclick=()=>{if(state==='ENDING_SCREEN') select('GALLERY',4)}
  byId('again').onclick=()=>{if(state==='ENDING_SCREEN') select('INTRO',1)}

  function project(width){
    halfWidth=width
    camera.fov=T.MathUtils.radToDeg(2*Math.atan(width/Math.min(camera.aspect,1.78)))
    camera.updateProjectionMatrix()
  }
  function resize(){
    renderer.setSize(innerWidth,innerHeight)
    camera.aspect=innerWidth/innerHeight
    project(halfWidth)
    interaction.resize()
  }
  function select(mode,view){
    if(mode==='INTRO') unlocked=false
    change(mode,view)
    interaction.select(state)
    envelope.animate(0)
    for(const lamp of wash) lamp.intensity=14
    paused=false
    opening.disabled=mode!=='INTRO'
    opening.style.opacity=mode==='INTRO'?'1':'0'
    openDoors(0)
    const [eye,look,width]=views[view]
    if(controls){
      controls.enabled=mode==='INSPECTION'
      // Drain residual orbit damping before replacing the pose.
      controls.enableDamping=false
      controls.update()
      controls.enableDamping=true
      controls.maxPolarAngle=Math.PI*(view===4?.5:.49)
      controls.target.fromArray(look)
    }
    camera.position.fromArray(eye)
    camera.lookAt(aim.fromArray(look))
    project(width)
  }
  function begin(){
    if(state!=='INTRO') return
    change('CINEMATIC')
    opening.disabled=true
  }
  function keys(e){
    if(e.repeat || e.ctrlKey || e.altKey || e.metaKey) return
    if(e.key.toLowerCase()==='m'){
      audio.toggle()
      return e.preventDefault()
    }
    if(e.target===byId('sound') && (e.key==='Enter' || e.code==='Space')) return
    if(interaction.key(e.key)) return e.preventDefault()
    if(import.meta.env.DEV && /^[1-4]$/.test(e.key)) select('INSPECTION',Number(e.key))
    else if(import.meta.env.DEV && e.key==='5'){
      interaction.complete()
      select('GALLERY',4)
    }
    else if(e.key==='Enter' && state==='INTRO') begin()
    else if(e.key==='Escape') select('GALLERY',4)
    else if(e.key.toLowerCase()==='r') select('INTRO',1)
    else if(e.code==='Space' && (state==='CINEMATIC' || state==='ENDING_CINEMATIC')){
      paused=!paused
      audio.pause(paused)
      previous=null
    }else return
    e.preventDefault()
  }
  resize()
  select('INTRO',1)
  window.addEventListener('resize',resize)
  window.addEventListener('keydown',keys)
  document.addEventListener('visibilitychange',()=>{previous=null})
  opening.addEventListener('click',begin)

  const timedStates=new Set(['CINEMATIC','ENVELOPE_TRANSITION','ENVELOPE_OPENING','ENDING_CINEMATIC'])
  return now=>{
    audio.update(now,elapsed)
    interaction.update(now)
    envelope.shimmer(now,unlocked)
    if(import.meta.env.DEV && state==='INSPECTION') return controls.update()
    if(paused || !timedStates.has(state)) return
    if(previous!==null) elapsed+=now-previous
    previous=now
    const ease=T.MathUtils.smootherstep
    if(state==='ENVELOPE_TRANSITION'){
      const t=Math.min(6,elapsed)
      camera.position.fromArray(approach(t))
      camera.lookAt(aim.fromArray(turn(t)))
      project(framed+.19*ease(t,0,2.8)-.255*ease(t,3,6))
      for(const lamp of wash) lamp.intensity=14-6*ease(t,0,5)
      if(t===6) change('ENVELOPE_FOCUS')
      return
    }
    if(state==='ENVELOPE_OPENING'){
      envelope.animate(elapsed)
      camera.lookAt(aim.set(x,y+.03+.19*ease(elapsed,1.36,3.55),z-.13*ease(elapsed,1.36,3.55)))
      if(elapsed>=3.7) change('LETTER_READING')
      return
    }
    if(state==='ENDING_CINEMATIC'){
      const t=Math.min(18,elapsed)
      camera.position.fromArray(depart(t))
      aim.fromArray(farewell(t))
      aim.y+=.19*(1-ease(t,0,1.55))
      aim.z-=.13*(1-ease(t,0,1.55))
      camera.lookAt(aim)
      project(exitLens(t)[0])
      openDoors(ease(t,3.65,5.8)-ease(t,7.95,10.15))
      for(const lamp of wash) lamp.intensity=8+6*ease(t,0,4)
      if(t===18) change('ENDING_SCREEN')
      return
    }
    if(elapsed>=25) return select('GALLERY',4)
    const t=elapsed
    if(t<2 || opening.style.opacity!=='0') opening.style.opacity=1-T.MathUtils.smoothstep(t,0,1.85)
    openDoors(T.MathUtils.smootherstep(t,15,17.45)-T.MathUtils.smootherstep(t,19.2,21.7))
    camera.position.fromArray(position(t))
    camera.lookAt(aim.fromArray(target(t)))
    project(lens(t)[0])
  }
}
