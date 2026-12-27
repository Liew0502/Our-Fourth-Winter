import * as T from 'three'
import { createDirector } from './cinematic.js'
import { landscape, snowfall } from './environment.js'
import { cabin, reflectForest } from './cabin.js'

const scene = new T.Scene()
scene.background = new T.Color(0x08142e)
scene.fog = new T.Fog(0x112344,26,106)
const camera = new T.PerspectiveCamera(35,1,.12,190)
camera.position.set(2,16,41)
const renderer = new T.WebGLRenderer({antialias:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFShadowMap
renderer.shadowMap.autoUpdate = false
renderer.shadowMap.needsUpdate = true
renderer.toneMapping = T.ACESFilmicToneMapping
document.body.append(renderer.domElement)
const moon=new T.DirectionalLight(0xb4cfff,1.32)
moon.position.set(-22,32,-12)
moon.castShadow=true
Object.assign(moon.shadow.camera,{left:-30,right:30,top:30,bottom:-30,far:100})
moon.shadow.mapSize.set(2048,2048)
moon.shadow.normalBias=.045
moon.shadow.radius=8
moon.shadow.intensity=.72
scene.add(moon,new T.HemisphereLight(0x99b6ef,0x796c79,1.31))

const houses=[[0,0,1,0],[-14,-11,.61,.32],[16,-9,.57,-.45],
 [-25,-22,.64,.12],[6,-26,.5,-.35],[28,-27,.65,-.6],[-6,-36,.48,.18]]
const height=landscape(scene,houses)
let animateInterior, openDoors
for(const [x,z,s,a] of houses){
  const home=cabin(s===1,x)
  if(s===1) ({animate:animateInterior,openDoors}=home.userData)
  home.position.set(x,height(x,z),z)
  home.rotation.y=a
  home.scale.setScalar(s)
  scene.add(home)
}
reflectForest(renderer,scene)
const snow=snowfall(scene)
const direct=createDirector(camera,renderer,openDoors,scene.getObjectByName('Memory gallery'))
renderer.setAnimationLoop(ms=>{
  const t=ms*.001
  direct(t)
  snow(t)
  animateInterior(t)
  renderer.render(scene,camera)
})
