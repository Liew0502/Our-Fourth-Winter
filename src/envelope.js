import {config,format} from './config.js'
import * as T from 'three'

export function createEnvelope(home,table,softMap){
  // Paper coordinates: +Y toward the hinge, +Z above the tabletop.
  const root=new T.Group()
  root.position.copy(table)
  root.rotation.x=-Math.PI/2
  home.add(root)
  function part(parent,geometry,material,x=0,y=0,z=0){
    const mesh=new T.Mesh(geometry,material)
    mesh.position.set(x,y,z)
    parent.add(mesh)
    return mesh
  }
  const canvas=document.createElement('canvas')
  canvas.width=1024
  canvas.height=640
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#fff4d8'
  ctx.fillRect(0,0,1024,640)
  ctx.fillStyle='#92663517'
  for(let i=0;i<23000;i++) ctx.fillRect(Math.random()*1024,Math.random()*640,2,1)
  ctx.strokeStyle='#bc944d'
  ctx.lineWidth=3
  ctx.strokeRect(19,19,986,602)
  for(const x of [0,1024]){
    ctx.beginPath()
    ctx.moveTo(x,0)
    ctx.lineTo(512,398)
    ctx.lineTo(x,640)
    ctx.stroke()
  }
  ctx.fillStyle='#623528'
  ctx.font='italic 48px "Segoe Script","Brush Script MT",Georgia,serif'
  ctx.textAlign='center'
  ctx.fillText(format(config.envelope),512,521,340)
  ctx.fillStyle='#402119'
  ctx.font='48px KaiTi,STKaiti,"Kaiti SC",serif'
  ctx.fillText(format(config.envelopeZh),512,582,420)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  const paper=new T.MeshStandardMaterial({color:0xffefd4,emissive:0x826e51,side:T.DoubleSide})
  const face=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xa38d70})
  const gold=new T.MeshStandardMaterial({color:0xffca68,emissive:0x85501d,metalness:.28})
  const wax=new T.MeshStandardMaterial({color:0x8c1024,emissive:0x450511,roughness:.39})
  const shade=new T.MeshBasicMaterial({color:0x220c07,transparent:true,opacity:.44,depthWrite:false})
  part(root,new T.PlaneGeometry(.668,.42),shade,.005,-.006,.001)
  part(root,new T.BoxGeometry(.65,.406,.005),paper,0,0,.004)
  part(root,new T.PlaneGeometry(.65,.406),face,0,0,.017)
  const flap=new T.Group()
  root.add(flap)
  flap.position.set(0,.203,.019)
  function triangle(material,w,h,z){
    const shape=new T.Shape()
    shape.moveTo(-w,0);shape.lineTo(0,-h);shape.lineTo(w,0);shape.closePath()
    part(flap,new T.ShapeGeometry(shape),material,0,0,z)
  }
  triangle(gold,.325,.256,0)
  triangle(paper,.319,.25,.001)
  const seal=new T.Group()
  root.add(seal)
  part(seal,new T.CylinderGeometry(.056,.059,.014,40).rotateX(Math.PI/2),wax)
  part(seal,new T.TorusGeometry(.048,.005,8,40),wax,0,0,.008)
  const heart=new T.Shape()
  heart.moveTo(0,-.031)
  for(const s of [1,-1]){
    if(s===1) heart.bezierCurveTo(.067,.012,.016,.046,0,.016)
    else heart.bezierCurveTo(-.016,.046,-.067,.012,0,-.031)
  }
  part(seal,new T.ExtrudeGeometry(heart,{depth:.002,bevelSize:.001,bevelThickness:.001}),gold,0,0,.009)

  const sheet=new T.Group(), fold=new T.Group()
  root.add(sheet)
  sheet.add(fold)
  const page=new T.PlaneGeometry(.594,.31)
  part(sheet,page,paper)
  fold.position.y=.155
  part(fold,page,paper,0,.155)
  part(sheet,new T.PlaneGeometry(.57,.002),gold,0,.154,.001)
  const glow=new T.MeshBasicMaterial({color:0xffbd54,map:softMap,transparent:true,
    depthWrite:false,blending:T.AdditiveBlending})
  const aura=part(root,new T.PlaneGeometry(1.38,.96),glow,0,0,.002)
  const dust=new T.BufferGeometry()
  const points=new T.BufferAttribute(new Float32Array(24*3),3)
  dust.setAttribute('position',points)
  const motes=new T.Points(dust,new T.PointsMaterial({color:0xffdc87,map:softMap,
    size:.026,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  motes.frustumCulled=false
  root.add(motes)
  const smooth=T.MathUtils.smootherstep
  function animate(t){
    const lift=smooth(t,0,.84)
    seal.position.set(.38*lift,-.028-.045*lift,.03+.14*lift)
    seal.rotation.y=.58*lift
    seal.scale.setScalar(1-smooth(t,.56,1.06))
    flap.rotation.x=-3.08*smooth(t,.46,1.66)
    const slide=smooth(t,1.4,2.55), rise=smooth(t,2.08,3.35)
    sheet.position.set(0,slide*.391-rise*.35,.009+rise*.31)
    sheet.rotation.x=rise*.45
    fold.rotation.x=Math.PI-.014-3.12*smooth(t,2.49,3.65)
  }
  function shimmer(t,unlocked){
    aura.visible=motes.visible=unlocked
    if(!unlocked) return
    glow.opacity=.46+.08*Math.sin(t*2)
    for(let i=0;i<points.count;i++){
      const f=(i*.618+t*.17)%1
      points.setXYZ(i,.39*Math.cos(i*7.2+t*.38),.24*Math.sin(i*8.4+t*.3),.03+.34*f)
    }
    points.needsUpdate=true
  }
  animate(0)
  return {center:root.getWorldPosition(new T.Vector3()),targets:root.children.filter(o=>o!==aura && o!==motes),
    animate,shimmer}
}
