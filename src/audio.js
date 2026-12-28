const music={
  CINEMATIC:.35, GALLERY:.28, SURPRISE_READY:.28, RETURN_TRANSITION:.28,
  FOCUS_TRANSITION:.25, MEMORY_FOCUS:.25, ENVELOPE_TRANSITION:.25,
  ENVELOPE_FOCUS:.25, ENVELOPE_OPENING:.25, LETTER_READING:.18,
  ENDING_CINEMATIC:.40, ENDING_SCREEN:.30
}
const levels={wind:.06,fireplace:.12,memory:.12,surprise:.10,envelope:.20}
const beds=['background','ending','wind','fireplace']

export function createAudio(){
  const available=new Set(document.querySelector('meta[name="local-audio"]')?.content.split(' '))
  const button=document.getElementById('sound')
  const tracks=new Map()
  let muted=false,paused=false,scene='INTRO',outside=false,view=1,effect=null,last=null
  let endingFinished=false, surprisePlayed=false
  try{ muted=sessionStorage.getItem('winter-muted')==='1' }catch{}
  const suspended=()=>paused || document.hidden
  function label(){
    button.title=muted?'Unmute sound / 取消静音':'Mute sound / 静音'
    button.setAttribute('aria-label',button.title)
    button.setAttribute('aria-pressed',String(muted))
  }
  label()
  for(const name of [...beds,'memory','surprise','envelope']){
    if(!available.has(name+'.mp3')) continue
    const media=new Audio()
    media.preload=name==='envelope'?'auto':'none'
    media.loop=beds.includes(name) && name!=='ending'
    media.volume=0
    media.muted=muted
    const track={name,media,target:0,remaining:0,playing:false}
    tracks.set(name,track)
    function failed(){
      if(!tracks.delete(name)) return
      media.pause()
      if(name==='ending') mix()
    }
    media.addEventListener('error',failed,{once:true})
    media.addEventListener('playing',()=>{
      track.playing=true
      if(name==='ending') mix(4)
    })
    media.addEventListener('ended',()=>{
      if(effect===name) effect=null
      if(name!=='ending' || !media.ended) return
      endingFinished=true
      track.playing=false
      track.target=track.remaining=media.volume=0
      if(scene==='ENDING_CINEMATIC' || scene==='ENDING_SCREEN') mix()
    })
    media.src=import.meta.env.BASE_URL+'audio/'+name+'.mp3'
  }

  function play(track){
    if(!track.media.paused || suspended() || (track.name==='ending' && endingFinished)) return
    track.media.play().catch(error=>{
      // A pause during startup cancels the pending play request.
      if(error.name==='AbortError') return
      if(track===tracks.get('ending')){
        track.playing=false
        if(scene==='ENDING_CINEMATIC' || scene==='ENDING_SCREEN') fade('background',music[scene],1)
      }
      if(error.name!=='NotAllowedError') tracks.delete(track.name)
    })
  }
  function fade(name,target,duration){
    const track=tracks.get(name)
    if(!track) return
    if(track.target!==target){
      track.target=target
      track.remaining=duration
    }
    if(target>0) play(track)
  }
  function mix(duration=1.6){
    if(scene==='INTRO') return
    const level=music[scene]??(view<3 ? music.CINEMATIC : music.GALLERY)
    const finale=scene==='ENDING_CINEMATIC' || scene==='ENDING_SCREEN'
    const ending=tracks.get('ending')
    fade('ending',finale && !endingFinished?level:0,duration)
    // Keep the original score audible until the alternate track actually starts.
    fade('background',finale && (endingFinished || ending?.playing)?0:level,duration)
    fade('wind',outside?levels.wind:0,2.1)
    fade('fireplace',outside?0:levels.fireplace,2.1)
  }
  function stopEffect(){
    const media=tracks.get(effect)?.media
    if(media) media.pause()
    effect=null
  }
  function cue(name){
    const track=tracks.get(name)
    if(!track || muted || suspended() || effect===name) return
    stopEffect()
    effect=name
    track.media.volume=levels[name]
    track.media.currentTime=0
    play(track)
  }
  function enter(mode,preset){
    const wasEnding=scene==='ENDING_SCREEN' || scene==='ENDING_CINEMATIC'
    scene=mode
    paused=false
    last=null
    view=preset
    if(mode==='INTRO' || mode==='ENDING_CINEMATIC') endingFinished=false
    if(mode==='INTRO'){
      surprisePlayed=false
      stopEffect()
      for(const track of tracks.values()){
        track.media.pause()
        if(track.media.currentTime) track.media.currentTime=0
        track.target=track.remaining=track.media.volume=0
        track.playing=false
      }
      return
    }
    outside=mode==='CINEMATIC' || mode==='ENDING_SCREEN' || (mode==='INSPECTION' && view<3)
    mix(mode==='CINEMATIC'?3:mode==='ENDING_CINEMATIC' || wasEnding?4:1.6)
    if(mode==='FOCUS_TRANSITION') cue('memory')
    if(mode==='SURPRISE_READY' && !surprisePlayed){
      surprisePlayed=true
      cue('surprise')
    }
    if(mode==='ENVELOPE_OPENING') cue('envelope')
  }
  function sync(){
    last=null
    for(const [name,track] of tracks){
      if(suspended()) track.media.pause()
      else if(track.target || name===effect || (beds.includes(name) && track.media.volume>0)) play(track)
    }
  }
  document.addEventListener('visibilitychange',sync)
  function toggle(){
    muted=!muted
    try{ sessionStorage.setItem('winter-muted',muted?'1':'0') }catch{}
    if(muted) stopEffect()
    for(const track of tracks.values()) track.media.muted=muted
    label()
    if(!muted) sync()
  }
  button.addEventListener('click',event=>{
    event.stopPropagation()
    if(event.detail) button.blur()
    toggle()
  })

  function update(now,time){
    if(scene==='INTRO' || suspended()) return
    const dt=last===null?0:now-last
    last=now
    if((scene==='CINEMATIC' && outside && time>=17.35) ||
       (scene==='ENDING_CINEMATIC' && !outside && time>=5.35)){
      outside=!outside
      mix()
    }
    for(const name of beds){
      const track=tracks.get(name)
      if(!track?.remaining || !track.playing) continue
      const {media,target,remaining}=track
      const step=Math.min(dt,remaining)
      media.volume=step===remaining?target:media.volume+(target-media.volume)*step/remaining
      track.remaining-=step
      if(!track.remaining && !target){
        media.pause()
        track.playing=false
        if(name==='ending') media.currentTime=0
      }
    }
  }
  return {enter,update,toggle,pause(value){paused=value;sync()}}
}
