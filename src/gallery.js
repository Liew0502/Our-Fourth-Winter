import * as T from 'three'
import { memories } from './memories.js'

const files=document.querySelector('meta[name="local-photos"]')?.content.split(' ') ?? []
function photoFile(memory){
  const configured=encodeURIComponent(memory.image)
  if(files.includes(configured)) return configured
  return files.find(file=>/^\d+\.(jpe?g|png|webp)$/i.test(file) &&
    Number(file.split('.')[0])===Number(memory.id))
}
const columns=6, gap=.15, rail=.035, border=.052
// Shelf ornaments reach 1.52. The lowest foliage starts at 4.01.
const bottom=1.56, top=3.77
const height=(top-bottom-gap)/2
const photoH=height-2*(rail+border), photoW=photoH*.75
const width=photoW+2*(rail+border)

function canvasMap(w,h,paint){
  const canvas=document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  paint(canvas.getContext('2d'),w,h)
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=4
  return texture
}

function winterCard(index){
  return canvasMap(384,512,(ctx,w,h)=>{
    const sky=ctx.createLinearGradient(0,0,0,410)
    sky.addColorStop(0,['#39536a','#4b6265','#68657b','#495469'][Math.floor(index/3)])
    sky.addColorStop(1,['#efc7a7','#bcd7dc','#e5c1bc'][index%3])
    ctx.fillStyle=sky
    ctx.fillRect(0,0,w,h)
    let state=19+index
    const rnd=()=> (state=state*16807%2147483647)/2147483647
    ctx.fillStyle='#fff1cf'
    ctx.beginPath()
    ctx.arc(80+rnd()*222,72+rnd()*80,22+rnd()*22,0,Math.PI*2)
    ctx.fill()
    for(let i=0;i<100;i++){
      const size=1+rnd()*2
      ctx.fillRect(rnd()*w,rnd()*320,size,size)
    }
    for(let layer=0;layer<4;layer++){
      const drift=x=>257+layer*55+Math.sin(x*.014+index+layer)*28
      ctx.fillStyle=['#8193a4','#a7b9c2','#d6dfe1','#f4eee4'][layer]
      ctx.beginPath()
      ctx.moveTo(0,h)
      for(let x=0;x<=w;x+=4) ctx.lineTo(x,drift(x))
      ctx.lineTo(w,h)
      ctx.fill()
      if(layer===3) break
      ctx.fillStyle=['#627989','#486472','#273f4a'][layer]
      for(let j=0;j<18-layer*7;j++){
        const x=rnd()*w,y=drift(x)+6,length=(35+layer*60)*(.44+rnd()*.68)
        for(let k=0;k<5;k++){
          const spread=length*(.064+k*.026),tip=y-length*(1-k*.155)
          ctx.beginPath()
          ctx.moveTo(x,tip)
          ctx.lineTo(x-spread,tip+length*.38)
          ctx.lineTo(x+spread,tip+length*.38)
          ctx.fill()
        }
      }
    }
    ctx.fillStyle='#66584a'
    ctx.font='26px Georgia, serif'
    ctx.textAlign='center'
    ctx.fillText(memories[index].id,w/2,480)
  })
}

async function photograph(file){
  const img=new Image()
  img.src='/photos/'+file
  await img.decode()
  const iw=img.naturalWidth, ih=img.naturalHeight
  const resolution=Math.min(1536,Math.max(384,iw/.75,ih))
  const size=4*Math.ceil(resolution/4)
  return canvasMap(size*.75,size,(ctx,w,h)=>{
    ctx.fillStyle='#f4eee3'
    ctx.fillRect(0,0,w,h)
    ctx.imageSmoothingQuality='high'
    const scale=Math.min(w/iw,h/ih)
    ctx.drawImage(img,(w-iw*scale)/2,(h-ih*scale)/2,iw*scale,ih*scale)
  })
}

function walnutRing(){
  const outline=new T.Shape(), hole=new T.Path()
  const x=width/2,y=height/2,a=x-rail,b=y-rail
  outline.moveTo(-x,-y); outline.lineTo(x,-y); outline.lineTo(x,y); outline.lineTo(-x,y)
  outline.closePath()
  hole.moveTo(-a,-b); hole.lineTo(-a,b); hole.lineTo(a,b); hole.lineTo(a,-b)
  hole.closePath()
  outline.holes.push(hole)
  return new T.ExtrudeGeometry(outline,{depth:.055,bevelThickness:.005,bevelSize:.005,bevelSegments:3})
}

export function installGallery(home,{grainMap,halo}){
  const gallery=new T.Group()
  gallery.name='Memory gallery'
  gallery.position.z=-4
  home.add(gallery)
  const ring=walnutRing()
  const woods=[0x643b28,0x70442d,0x593627].map(color=>new T.MeshStandardMaterial({
    color,map:grainMap,roughness:.62,emissive:0x180b05
  }))
  const mat=new T.MeshLambertMaterial({color:0xfff6e5,emissive:0x554c41})
  const mount=new T.BoxGeometry(width-rail,height-rail,.026)
  const opening=new T.PlaneGeometry(photoW,photoH)
  const shadowMap=canvasMap(256,320,ctx=>{
    ctx.shadowBlur=12
    ctx.shadowColor='#201209'
    ctx.fillStyle='#201209'
    ctx.fillRect(18,18,220,284)
  })
  const shadow=new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false,opacity:.74})
  const backing=new T.PlaneGeometry(width+.14,height+.14)
  function mesh(parent,geometry,material,x,y,z){
    const item=new T.Mesh(geometry,material)
    item.position.set(x,y,z)
    parent.add(item)
    return item
  }
  const brass=new T.MeshStandardMaterial({color:0xc59a59,metalness:.42,roughness:.32,emissive:0x39230f})
  const diffuser=new T.MeshBasicMaterial({color:new T.Color(2.7,1.84,.93)})
  const bar=new T.CylinderGeometry(.034,.034,.53,16).rotateZ(Math.PI/2)
  const arm=new T.CylinderGeometry(.014,.014,.21,10).rotateX(Math.PI/2)
  const base=new T.CylinderGeometry(.059,.059,.024,20).rotateX(Math.PI/2)
  const strip=new T.BoxGeometry(.46,.012,.038)
  const pool=new T.MeshBasicMaterial({map:halo.map,color:0xffdc9f,transparent:true,
    opacity:.34,blending:T.AdditiveBlending,depthWrite:false})
  const wash=new T.PlaneGeometry(1.37,3.55)
  for(let i=0;i<columns;i++){
    const x=(i-2.5)*(width+gap)
    mesh(gallery,base,brass,x,3.91,.015)
    mesh(gallery,arm,brass,x,3.91,.12)
    mesh(gallery,bar,brass,x,3.91,.225)
    mesh(gallery,strip,diffuser,x,3.879,.225)
    mesh(gallery,wash,pool,x,3.29,.003)
  }
  const heartMap=canvasMap(96,96,ctx=>{
    ctx.fillStyle='#ffce70'
    ctx.beginPath()
    ctx.moveTo(48,88)
    ctx.bezierCurveTo(-45,24,29,-16,48,22)
    ctx.bezierCurveTo(67,-16,141,24,48,88)
    ctx.fill()
  })
  const heartMaterial=new T.MeshBasicMaterial({map:heartMap,alphaTest:.45,toneMapped:false})
  const heartShape=new T.PlaneGeometry(.058,.058)
  memories.forEach((memory,i)=>{
    const frame=new T.Group()
    frame.name='memory-'+memory.id
    frame.userData={id:memory.id,memory}
    frame.position.set((i%columns-2.5)*(width+gap),top-height/2-Math.floor(i/columns)*(height+gap),0)
    gallery.add(frame)
    mesh(frame,backing,shadow,.009,-.023,.005)
    const rim=mesh(frame,ring,woods[i%3].clone(),0,0,.009)
    rim.name='walnut'
    mesh(frame,mount,mat,0,0,.024).name='mat'
    const heart=mesh(frame,heartShape,heartMaterial,width/2-.061,-height/2+.061,.041)
    heart.name='viewed'
    heart.visible=false
    const image=new T.MeshBasicMaterial({map:winterCard(i),toneMapped:false,fog:false})
    const surface=mesh(frame,opening,image,0,0,.039)
    // World position and local +Z normal provide the camera focus point and outward axis.
    surface.name='photo-'+memory.id
    surface.userData.memory=memory
    const file=photoFile(memory)
    if(file){
      photograph(file).then(texture=>{
        image.map.dispose()
        image.map=texture
      }).catch(()=>{ /* Retain the illustrated card for an unreadable image. */ })
    }
  })
}
