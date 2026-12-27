import * as T from 'three'

export function memoryInteraction(camera,canvas,gallery,overview,getState,setState){
  const byId=id=>document.getElementById(id)
  const detail=byId('detail'), prompt=byId('invitation')
  const entries=gallery.children.filter(group=>group.userData.memory).map(group=>{
    const rim=group.getObjectByName('walnut')
    const surface=group.getObjectByName('photo-'+group.userData.id)
    const bounds=new T.Box3().setFromObject(rim)
    return {
      memory:group.userData.memory, heart:group.getObjectByName('viewed'),
      center:surface.getWorldPosition(new T.Vector3()), size:bounds.getSize(new T.Vector3()),
      targets:[rim,group.getObjectByName('mat'),surface],
      material:rim.material, base:rim.material.emissive.clone(), intensity:0
    }
  })
  const hits=entries.flatMap(entry=>entry.targets)
  const ray=new T.Raycaster(), pointer=new T.Vector2()
  const gold=new T.Color(0xffb347)
  const viewed=new Set()
  gallery.userData.allMemoriesViewed=false
  const inGallery=()=>['GALLERY','SURPRISE_READY'].includes(getState())
  let current=-1, hover=-1, flight=null, lastTime=0, invited=false
  const home=new T.Vector3().fromArray(overview)
  const destination=new T.Vector3()
  const narrow=matchMedia('(max-aspect-ratio: 6/5)')

  function identify(event){
    const rect=canvas.getBoundingClientRect()
    pointer.set(2*(event.clientX-rect.left)/rect.width-1,1-2*(event.clientY-rect.top)/rect.height)
    ray.setFromCamera(pointer,camera)
    const hit=ray.intersectObjects(hits,false)[0]
    return hit?entries.findIndex(entry=>entry.targets.includes(hit.object)):-1
  }
  function highlight(i){
    hover=i
    canvas.style.cursor=i<0?'':'pointer'
  }
  canvas.addEventListener('pointermove',event=>{
    if(inGallery()) highlight(identify(event))
  })
  canvas.addEventListener('pointerleave',()=>highlight(-1))
  canvas.addEventListener('click',event=>{
    if(!inGallery()) return
    const index=identify(event)
    if(index>=0) move(index)
  })

  // The frames and gallery camera face each other squarely. Truck sideways
  // instead of rotating the photograph out of parallel with the viewport.
  function pose(index){
    if(index===-1) return destination.copy(home)
    const {center,size}=entries[index]
    const tan=Math.tan(T.MathUtils.degToRad(camera.fov/2))
    const side=!narrow.matches
    const visibleHeight=Math.max(size.y/(side ? .91 : .43),size.x/(camera.aspect*(side ? .415 : .8)))
    destination.copy(center)
    destination.z+=visibleHeight/(2*tan)+.04
    if(side) destination.x+=visibleHeight*camera.aspect*.238
    else destination.y-=visibleHeight*.205
    return destination
  }
  function hide(){
    detail.classList.remove('show')
    detail.inert=true
    prompt.classList.remove('show')
    highlight(-1)
  }
  function move(index){
    if(flight || index>=entries.length || index< -1) return
    hide()
    const distance=camera.position.distanceTo(pose(index))
    const between=index>=0 && current>=0
    flight={
      index, start:null, from:camera.position.clone(),
      duration:between?1.12+Math.min(.68,distance*.16):1.78,
      arc:between?Math.min(1.08,distance*.21):0
    }
    setState(index<0?'RETURN_TRANSITION':'FOCUS_TRANSITION')
  }
  function navigate(step){
    if(getState()!=='MEMORY_FOCUS') return
    const index=current+step
    if(index>=0 && index<entries.length) move(index)
  }
  function back(){
    if(getState()==='MEMORY_FOCUS') move(-1)
  }
  byId('prev').onclick=()=>navigate(-1)
  byId('next').onclick=()=>navigate(1)
  byId('back').onclick=back

  function pair(id,en,zh){
    const field=byId(id)
    field.textContent=en
    if(zh && zh!==en){
      const translation=document.createElement('span')
      translation.lang='zh-Hans'
      translation.textContent=zh
      if(id==='date') field.append(' · ')
      field.append(translation)
    }
  }
  function reveal(){
    const {memory,heart}=entries[current]
    const {chapter,title,date,description,closing}=memory
    pair('chapter','Chapter '+chapter.number+' — '+chapter.en,chapter.zh)
    pair('memory-title',title.en,title.zh)
    pair('date',date.en,date.zh)
    const message=byId('message')
    message.replaceChildren()
    function paragraph(text,lang,accent=false){
      const p=document.createElement('p')
      p.lang=lang
      p.textContent=text
      if(accent) p.className='closing'
      message.append(p)
    }
    for(const text of description.en) paragraph(text,'en')
    for(const text of description.zh) paragraph(text,'zh-Hans')
    if(closing){
      paragraph(closing.en,'en',true)
      paragraph(closing.zh,'zh-Hans',true)
    }
    message.scrollTop=0
    byId('copy').scrollTop=0
    byId('number').textContent=memory.id+' / '+entries.length
    byId('prev').disabled=current===0
    byId('next').disabled=current===entries.length-1
    detail.inert=false
    detail.classList.add('show')
    heart.visible=true
    viewed.add(memory.id)
    checkCompletion()
  }
  function checkCompletion(){
    if(viewed.size===entries.length && !gallery.userData.allMemoriesViewed){
      gallery.userData.allMemoriesViewed=true
      gallery.userData.onAllMemoriesViewed?.()
    }
  }
  function select(mode){
    hide()
    current=-1
    flight=null
    if(mode==='INTRO'){
      invited=false
      viewed.clear()
      gallery.userData.allMemoriesViewed=false
      for(const entry of entries) entry.heart.visible=false
    }
    if(mode==='GALLERY' && !invited){
      prompt.classList.add('show')
      invited=true
    }
  }
  function update(now){
    const dt=now-lastTime
    lastTime=now
    for(let i=0;i<entries.length;i++){
      const entry=entries[i]
      const goal=i===hover ? .32 : 0
      if(entry.intensity===goal) continue
      entry.intensity=T.MathUtils.damp(entry.intensity,goal,9,dt)
      if(Math.abs(goal-entry.intensity)<.001) entry.intensity=goal
      entry.material.emissive.copy(entry.base).lerp(gold,entry.intensity)
    }
    if(!flight) return
    flight.start??=now
    const t=T.MathUtils.smootherstep(now-flight.start,0,flight.duration)
    camera.position.lerpVectors(flight.from,pose(flight.index),t)
    const curve=4*t*(1-t)*flight.arc
    camera.position.z+=curve
    camera.position.y+=curve*.13
    if(t===1){
      current=flight.index
      flight=null
      setState(current<0?'GALLERY':'MEMORY_FOCUS')
      if(current>=0) reveal()
    }
  }
  function key(code){
    if(getState()==='MEMORY_FOCUS'){
      if(code==='ArrowLeft') navigate(-1)
      else if(code==='ArrowRight') navigate(1)
      else if(code==='Escape') back()
      else return false
      return true
    }
    if(flight && code==='Escape'){
      if(flight.index>=0){
        flight=null
        move(-1)
      }
      return true
    }
    return false
  }
  function resize(){
    if(getState()==='MEMORY_FOCUS') camera.position.copy(pose(current))
  }
  function complete(){
    for(const {memory,heart} of entries){
      viewed.add(memory.id)
      heart.visible=true
    }
    checkCompletion()
  }
  return {select,update,key,resize,complete:import.meta.env.DEV?complete:undefined}
}
