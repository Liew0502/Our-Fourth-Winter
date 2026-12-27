import { furnish } from './interior.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const timber=0x905439, beam=0x77442b, white=0xe4efff
const grain=document.createElement('canvas')
grain.width=256
grain.height=64
const wood=grain.getContext('2d')
wood.fillStyle='#fff6eb'
wood.fillRect(0,0,256,64)
for(let i=0;i<94;i++){
  wood.strokeStyle='rgba(95,45,20,'+(.12+.09*Math.sin(i*34))+')'
  wood.beginPath()
  for(let x=0;x<=256;x+=4) wood.lineTo(x,i*.69+1.6*Math.sin(x*.045+i*.13)+.5*Math.sin(x*.1+i))
  wood.stroke()
}
const grainMap=new T.CanvasTexture(grain)
grainMap.colorSpace=T.SRGBColorSpace
const materials=new Map()
function matte(color){
  if(!materials.has(color)){
    const isWood=color===beam || color===timber
    materials.set(color,new T.MeshLambertMaterial({color,map:isWood?grainMap:null,
      emissive:isWood?0x301a0e:0}))
  }
  return materials.get(color)
}
const lamp=new T.MeshBasicMaterial({color:new T.Color(5,2.35,.78)})
const glass=new T.MeshPhongMaterial({color:0x8caacb,transparent:true,opacity:.12,
  depthWrite:false,combine:T.AddOperation,reflectivity:.85,shininess:85})

// Capture the static forest once, before the flakes and camera motion start.
export function reflectForest(renderer,scene){
  const target=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType})
  const probe=new T.CubeCamera(.15,130,target)
  probe.position.set(0,2.9,4.45)
  glass.visible=false
  probe.update(renderer,scene)
  glass.visible=true
  glass.envMap=target.texture
  glass.needsUpdate=true
}
const canvas=document.createElement('canvas')
canvas.width=canvas.height=64
const ctx=canvas.getContext('2d'), grad=ctx.createRadialGradient(32,32,0,32,32,32)
for(const [p,a] of [[0,1],[.15,.52],[.45,.13],[1,0]]) grad.addColorStop(p,'rgba(255,255,255,'+a+')')
ctx.fillStyle=grad
ctx.fillRect(0,0,64,64)
const halo=new T.SpriteMaterial({map:new T.CanvasTexture(canvas),color:0xff9e42,
  blending:T.AdditiveBlending,transparent:true,opacity:.55,depthWrite:false})

export function cabin(main,variant=0){
  const warmth=.74+.26*Math.sin(variant*4)
  const tint=Math.sin(variant*1.7)
  const windowLight=new T.MeshBasicMaterial({color:new T.Color(2.17,.81+.14*tint,.225+.089*tint).multiplyScalar(warmth)})
  const group=new T.Group(), batches=new Map()
  function add(geo,m,x,y,z,r=0){
    if(geo.index) geo=geo.toNonIndexed()
    const mat=typeof m==='number'?matte(m):m
    if(!batches.has(mat)) batches.set(mat,[])
    batches.get(mat).push(geo.rotateZ(r).translate(x,y,z))
  }
  function box(m,x,y,z,w,h,d,r=0){
    const geo=new T.BoxGeometry(w,h,d)
    if((m===beam || m===timber) && h>w){
      const uv=geo.attributes.uv
      for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getY(i),uv.getX(i))
    }
    add(geo,m,x,y,z,r)
  }
  function bulb(x,y,z,size=.046){
    add(new T.SphereGeometry(size,8,6).toNonIndexed(),lamp,x,y,z)
    const glow=new T.Sprite(halo)
    glow.position.set(x,y,z+.06)
    glow.scale.setScalar(size*15)
    group.add(glow)
  }
  const pitch=.39
  const ridge=6.4
  box(timber,0,.08,.55,11.4,.66,9.6)
  box(0xaa7147,0,.43,0,10,.1,8)
  for(let i=0;i<3;i++) box(timber,0,.32-i*.13,5.5+i*.32,3.2,.18,.42)
  if(main) for(let i=0;i<38;i++) box(i%3?0x926045:0x825139,-5.55+i*.3,.43,4.65,.29,.06,1.38)
  const end=new T.Shape()
  end.moveTo(-5,0);end.lineTo(5,0);end.lineTo(5,4.4);end.lineTo(0,ridge);end.lineTo(-5,4.4)
  add(new T.ShapeGeometry(end),main?0xffead0:timber,0,0,-4)
  if(main){
    // Cut the opening out of the fixed glass and hinge the two leaves at the jambs.
    const opening=new T.Path()
    opening.moveTo(-.91,.51); opening.lineTo(-.91,4)
    opening.lineTo(.91,4); opening.lineTo(.91,.51); opening.closePath()
    end.holes.push(opening)
    const hinges=[]
    for(const side of [-1,1]){
      const hinge=new T.Group()
      hinge.position.set(side*.91,2.25,4.1)
      group.add(hinge)
      hinges.push(hinge)
      function part(geometry,material,x,z){
        const mesh=new T.Mesh(geometry,material)
        mesh.position.set(-side*x,0,z)
        hinge.add(mesh)
        return mesh
      }
      part(new T.PlaneGeometry(.91,3.48),glass,.455,0)
      part(new T.BoxGeometry(.038,3.48,.15),matte(beam),.891,0)
      part(new T.BoxGeometry(.04,.54,.05),matte(0xc38b49),.79,.07).position.y=-.5
    }
    group.userData.openDoors=amount=>{
      hinges[0].rotation.y=-amount*1.55
      hinges[1].rotation.y=amount*1.55
    }
  }
  const facade=new T.ShapeGeometry(end)
  if(!main){
    const panes=document.createElement('canvas')
    panes.width=128
    panes.height=80
    const paint=panes.getContext('2d')
    const light=paint.createRadialGradient(64+variant,47,3,64,43,69)
    light.addColorStop(0,'#fffdf5')
    light.addColorStop(.58,'#edcaa0')
    light.addColorStop(1,'#976c58')
    paint.fillStyle=light
    paint.fillRect(0,0,128,80)
    if(variant%3!==0){
      paint.fillStyle='#361e1999'
      paint.fillRect(variant<0?0:77,30,51,50)
    }
    const map=new T.CanvasTexture(panes)
    map.colorSpace=T.SRGBColorSpace
    const uv=facade.attributes.uv
    for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)/10+.5,uv.getY(i)/ridge)
    add(facade,new T.MeshBasicMaterial({map,color:windowLight.color}),0,0,2.7)
  }else add(facade,glass,0,0,4)
  if(!main){
    const fabric=new T.MeshBasicMaterial({color:new T.Color(.68,.21,.067).multiplyScalar(warmth)})
    const sill=variant%3===0?1.22:.84
    box(timber,0,sill/2,4.11,10,sill,.23)
    box(beam,0,3.2,4.1,9.8,.105,.18)
    box(beam,0,sill,4.21,10,.14,.43)
    box(beam,0,1.29,3.45,2.45,.24,.6)
    const lampX=variant>0?1.7:-1.7
    box(beam,lampX,1.68,3.34,.08,1.7,.1)
    add(new T.CylinderGeometry(.26,.48,.48,8),lamp,lampX,2.56,3.34)
    bulb(lampX,2.33,3.36,.16)
    for(const side of [-1,1]){
      for(let j=0;j<4;j++) box(fabric,side*(3.64-j*.18),2.38,3.8+.055*(j%2),
        .21,3.2,.1,side*(.042+j*.024))
      if(variant%3===0) box(beam,side*3.52,2.54,4.22,.76,2.72,.13)
    }
  }
  for(const side of [-1,1]){
    box(timber,side*4.95,2.2,0,.2,4.4,8)
    if(main) for(let i=0;i<16;i++) box(timber,side*4.84,.59+i*.24,0,.05,.226,8)
    const angle=-side*pitch
    box(beam,side*2.9,5.2,0,6.36,.32,9.65,angle)
    add(new RoundedBoxGeometry(6.58,.55,9.9,3,.24),white,side*2.93,5.56,0,angle)
    if(main){
      const lip=[]
      for(let i=0;i<=30;i++){
        const x=i*.196
        lip.push(new T.Vector3(side*x,6.77-x*.411+.036*Math.sin(x*4+side),
          4.81+.026*Math.sin(x*2.7+side)))
      }
      add(new T.TubeGeometry(new T.CatmullRomCurve3(lip),48,.154,10),white,0,0,0)
    }
    box(beam,side*2.88,5.12,4.81,6.26,.28,.22,angle)
    for(const x of [1,3,4.96]){
      const h=ridge-x*Math.tan(pitch)
      box(main?beam:0x40271c,side*x,h/2,4.08,.17,h,.21)
    }
    if(main){
      for(let i=0;i<23;i++){
        const x=.13+i*.245
        bulb(side*x,ridge-x*.41-.33-.14*Math.sin(i*Math.PI/11),4.94)
      }
    }else{
      box(timber,side*4.37,2.08,4.1,1.28,4.16,.18)
      box(timber,side*4.32,2.1,0,1.6,4.2,8)
      box(windowLight,side*5.15,2.3,0,.1,2.2,3)
      box(beam,side*5.23,2.3,0,.1,2.2,.15)
    }
  }
  box(beam,0,4,4.12,10,.19,.24)
  box(beam,0,.51,4.12,10,.14,.24)
  if(!main) box(beam,0,2.25,4.1,.076,3.5,.15)
  const chimney=variant>0?3:-3
  // Keep the cap height while clearing the underside of the pitched ceiling.
  box(0x563635,chimney,main?5.81:5.58,-1,.72,main?1.19:1.65,.76)
  box(beam,chimney,6.4,-1,.93,.16,.94)
  box(white,chimney,6.53,-1,.95,.13,.96)
  if(main){
    add(new T.TorusGeometry(.59,.134,9,40).toNonIndexed(),0x244826,0,5,4.37)
    const berry=new T.MeshLambertMaterial({color:0xca1d12,emissive:0x650703})
    for(let i=0;i<72;i++){
      const a=i*Math.PI/36, r=.59+.065*Math.sin(i*5)
      const x=r*Math.cos(a),y=5+r*Math.sin(a)
      add(new T.ConeGeometry(.092,.34,6),i%2?0x286440:0x17432a,x,y,4.48,a-.52)
      if(i%6===0) add(new T.SphereGeometry(.057,8,6),berry,x,y,4.58)
      if(i%4===1) bulb(x,y,4.59,.022)
    }
    box(0xb52c19,0,4.44,4.54,.36,.19,.1)
    group.userData.animate=furnish(group,{add,box,bulb,grainMap,beam,halo})
  }
  for(const [material,parts] of batches){
    const mesh=new T.Mesh(mergeGeometries(parts),material)
    mesh.castShadow=material.isMeshLambertMaterial
    mesh.receiveShadow=mesh.castShadow
    group.add(mesh)
  }
  return group
}
