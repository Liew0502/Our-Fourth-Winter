import * as T from 'three'
import { installGallery } from './gallery.js'
import { createEnvelope } from './envelope.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const {sin,cos,PI}=Math
const tau=2*PI
const cream=0xf1e2c9, wine=0xa12831, pine=0x19503b, brass=0xcb913e

// Static parts join the chalet's material batches. Heights start at the finished floor.
export function furnish(group,{add,box,bulb,grainMap,beam,halo}){
  const floor=.51
  let seed=7519
  function random(){
    seed=seed*16807%2147483647
    return seed/2147483647
  }
  const oak=color=>new T.MeshLambertMaterial({color,map:grainMap,emissive:0x29160b})
  const boards=[0xc49a72,0xcda57e,0xb88c64,0xc59871].map(oak)
  const walnut=oak(0x915836)
  const gold=new T.MeshStandardMaterial({color:0xe8ad46,metalness:.35,roughness:.29,emissive:0x462304})
  const glow=new T.MeshBasicMaterial({color:new T.Color(4,2,.65)})
  function put(g,m,x,y,z,r=0){add(g,m,x,y+floor,z,r)}
  function block(m,x,y,z,w,h,d,r=0){
    if(r) put(new RoundedBoxGeometry(w,h,d,2,r),m,x,y,z)
    else box(m,x,y+floor,z,w,h,d)
  }
  function oval(m,x,y,z,w,h=w,d=w,r=0){
    put(new T.SphereGeometry(1,12,8).scale(w,h,d),m,x,y,z,r)
  }
  function round(m,x,y,z,r,h,base=r){
    put(new T.CylinderGeometry(r,base,h,20),m,x,y,z)
  }
  function spark(x,y,z,r){bulb(x,y+floor,z,r)}
  function light(color,intensity,range,x,y,z){
    const l=new T.PointLight(color,intensity,range)
    l.position.set(x,y+floor,z)
    group.add(l)
    return l
  }
  const shade=new T.MeshBasicMaterial({map:halo.map,color:0x24110a,transparent:true,
    opacity:.84,depthWrite:false})
  function shadow(x,z,w,d,y=.006){
    put(new T.PlaneGeometry(w,d).rotateX(-PI/2),shade,x,y,z)
  }
  for(let i=0;i<32;i++){
    let x=-4.85
    while(x<4.849){
      const length=Math.min(4.85-x,2.1+random()*2.2)
      block(boards[Math.floor(random()*4)],x+length/2,-.015,-3.875+i*.25,length-.006,.03,.246)
      x+=length
    }
  }
  block(walnut,0,.095,-3.93,9.68,.19,.12)
  for(const s of [-1,1]){
    block(walnut,s*4.76,.095,0,.11,.19,7.92)
    for(let i=0;i<26;i++){
      box(boards[i%4],s*2.42,5.27,-3.845+i*.308,5.27,.09,.303,-s*.39)
    }
    for(const z of [-3.84,-1.42,1.1,3.82]){
      box(walnut,s*2.42,5.13,z,5.29,.22,.19,-s*.39)
      block(walnut,s*4.72,1.8,z,.16,3.6,.19)
    }
    for(const x of [1,3,4.95]) block(walnut,x*s,1.75,3.96,.14,3.5,.12)
  }
  block(beam,0,5.56,0,.24,.24,8)
  block(walnut,0,3.48,3.95,9.7,.15,.14)

  // Fireplace on the west wall, with a recessed firebox and staggered masonry.
  const hearth=-1.15
  const stone=[0xb49a86,0x9d8676,0xc1a794,0x987562]
  block(0x635047,-4.5,1.01,hearth,.52,2.02,2.34)
  block(0x241715,-4.217,.68,hearth,.07,1.1,1.56)
  block(stone[0],-4.22,.08,hearth,1.14,.16,2.62,.04)
  for(let row=0;row<10;row++){
    const spans=row<5?[[-1.2,-.76],[.76,1.2]]:[[-1.2,1.2]]
    for(const [start,end] of spans){
      let z=start
      while(z<end-.001){
        const len=Math.min(end-z,z===start && row%2?.3:.6)
        block(stone[(row+Math.round(z*5)+8)%4],-4.34,.26+.2*row,hearth+z+len/2,.76,.19,len-.012,.022)
        z+=len
      }
    }
  }
  block(walnut,-4.26,2.22,hearth,.99,.16,2.65,.035)
  block(0xdbc1a3,-4.54,2.94,hearth,.48,1.28,1.54,.035)
  shadow(-4.03,hearth,2.45,4)
  for(let i=-1;i<=1;i++){
    const z=hearth+i*.7, m=i===0?pine:wine
    block(m,-3.84,1.87,z,.13,.5,.26,.064)
    oval(m,-3.84,1.65,z+.09,.079,.13,.218)
    block(cream,-3.83,2.075,z,.17,.145,.32,.044)
    oval(gold,-3.75,2.17,z,.033)
    oval(cream,-3.77,1.88,z,.013,.047,.047)
  }
  function candle(x,y,z,h){
    shadow(x,z,.31,.31,y+.002)
    round(cream,x,y+h/2,z,.066,h)
    oval(glow,x,y+h+.056,z,.025,.062,.025)
    spark(x,y+h+.036,z,.024)
  }
  for(const s of [-1,1]){
    candle(-4.09,2.3,hearth+s*.93,.27)
    candle(-4.01,2.3,hearth+s*1.12,.16)
  }
  for(let i=0;i<3;i++){
    put(new T.CylinderGeometry(.087,.09,1.12,10).rotateX(PI/2+i*.11),0x301d15,-4.07+i*.11,.26+i*.048,hearth)
  }
  const coal=new T.MeshBasicMaterial({color:new T.Color(2.8,.28,.025)})
  for(let i=0;i<38;i++) oval(coal,-3.82-random()*.31,.18+random()*.07,hearth+random()*1.18-.59,.042,.026,.061)
  const fire=light(0xff963f,4,4.7,-3.52,.63,hearth)
  shadow(-3.97,hearth,.81,1.83,.163)
  const flameTime={value:0}
  // Two depth-separated sheets of flowing heat, with sparks in the same draw.
  const flameMaterial=new T.ShaderMaterial({
    uniforms:{time:flameTime},transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`
      varying vec2 st;
      varying float layer;
      void main(){
        st=uv;
        layer=step(-3.94,position.x);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 st;
      varying float layer;
      uniform float time;
      void main(){
        float t=time+layer*7.3;
        float h=st.y;
        float x=st.x+.043*h*sin(12.*h-4.*t)+.024*sin(st.x*17.+h*9.-t*3.);
        float heat=0.;
        for(int i=0;i<7;i++){
          float k=float(i);
          float phase=t*(3.3+.23*k)+k*7.8;
          float reach=.52+.16*sin(phase)+.11*cos(phase*.57)-.065*abs(k-3.);
          float u=h/(reach*(1.-.23*layer));
          float dx=x-(.148+k*.117)+.034*sin(phase-6.*h)+.037*u*sin(k+t*2.);
          float w=.106*(1.-.72*clamp(u,0.,1.))*(1.+.21*sin(phase-h*21.));
          heat+=exp(-dx*dx/(w*w))*(1.-smoothstep(.05,1.09,u));
        }
        heat*=smoothstep(0.,.075,h)*(1.-smoothstep(.37,.49,abs(st.x-.5)));
        float fleck=0.;
        for(int i=0;i<4;i++){
          float k=float(i);
          float a=fract(t*(.36+.053*k)+k*.39);
          vec2 d=st-vec2(.24+.16*k+.046*sin(9.*a+k),.18+.74*a);
          fleck+=max(0.,1.-length(d*vec2(164.,91.)))*sin(3.14159*a);
        }
        vec3 col=mix(vec3(1.52,.115,.008),vec3(2.65,1.39,.22),smoothstep(.18,1.18,heat)+fleck*.25);
        gl_FragColor=vec4(col,min(.94,smoothstep(.015,.52,heat)*.86+fleck));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  for(const x of [-4.03,-3.86]){
    put(new T.PlaneGeometry(1.35,.87).rotateY(PI/2),flameMaterial,x,.715,hearth)
  }

  // Woven rug and upholstered seating facing the open aisle.
  block(0x852030,-2.83,.014,1.54,3.4,.028,3.76,.012)
  for(const s of [-1,1]){
    for(const inset of [.1,.21]){
      block(0xe5bc81,-2.83+s*(1.7-inset),.03,1.54,.027,.004,3.61)
      block(0xe5bc81,-2.83,.031,1.54+s*(1.88-inset),3.21,.004,.027)
    }
    for(let j=0;j<48;j++) block(cream,-4.48+j*.07,.012,1.54+s*1.935,.025,.013,.13)
  }
  for(let i=0;i<7;i++) for(let j=0;j<8;j++){
    const x=-4.04+i*.404,z=.17+j*.392
    put(new T.BoxGeometry(.18,.005,.18).rotateY(PI/4),(i+j)%2?0xb4423c:0xd29b68,x,.032,z)
    put(new T.BoxGeometry(.105,.006,.105).rotateY(PI/4),wine,x,.036,z)
  }
  const weave=new Uint8Array(64*64*4)
  for(let i=0;i<4096;i++){
    const yarn=225+((i%2)^(Math.floor(i/64)%2))*17+11*sin(i*217)
    weave.fill(yarn,4*i,4*i+3)
    weave[4*i+3]=255
  }
  const cloth=new T.DataTexture(weave,64,64)
  cloth.wrapS=cloth.wrapT=T.RepeatWrapping
  cloth.repeat.set(3,3)
  cloth.generateMipmaps=true
  cloth.magFilter=T.LinearFilter
  cloth.minFilter=T.LinearMipmapLinearFilter
  cloth.needsUpdate=true
  const fabric=color=>new T.MeshLambertMaterial({color,map:cloth})
  const linen=fabric(cream),sofa=-3.84
  shadow(sofa,1.65,2.55,4.8,.043)
  for(const s of [-1,1]){
    for(const x of [-4.24,-3.41]) round(walnut,x,.135,1.65+s*1.14,.068,.21,.053)
    block(linen,sofa,.52,1.65+s*1.29,1.26,.73,.25,.124)
    for(const x of [-4.24,-3.41]) shadow(x,1.65+s*1.14,.4,.4,.044)
  }
  block(0xc7ab8e,sofa,.3,1.65,1.26,.28,2.68,.12)
  block(linen,-4.31,.78,1.65,.32,1.05,2.63,.155)
  for(let i=0;i<3;i++){
    const z=.88+i*.77
    block(linen,-3.7,.525,z,.98,.25,.76,.12)
    put(new RoundedBoxGeometry(.29,.78,.76,3,.144),linen,-4.06,.91,z,.13)
    if(i!==1) put(new RoundedBoxGeometry(.27,.56,.56,4,.13).rotateX(i?.24:-.24),
      fabric(i?wine:pine),-3.79,.91,z,.27)
  }
  for(let i=0;i<3;i++) block(0xa0aa94,-3.58,.68+i*.058,1.65,.69,.058,.59,.025)
  for(let j=0;j<22;j++) oval(0xc7cfb4,-3.58,.859,1.38+j*.026,.346,.012,.014)
  function table(x,z,w,d,top,base){
    shadow(x,z,w*1.7,d*1.8,base+.01)
    for(const s of [-1,1]) for(const k of [-1,1])
      round(walnut,x+s*(w/2-.14),(top+base-.09)/2,z+k*(d/2-.14),.054,top-base-.09,.038)
    block(walnut,x,top-.045,z,w,.09,d,.042)
  }
  table(-2.18,1.6,1.03,1.72,.54,.04)
  shadow(-2.16,1.17,.94,.67,.542)
  const sideTable=new T.Vector3(2.21,.86,2.34)
  table(sideTable.x,sideTable.z,1.38,.87,sideTable.y,0)
  sideTable.y+=floor
  group.userData.envelope=createEnvelope(group,sideTable,halo.map)
  for(let i=0;i<3;i++){
    const z=1.17+i*.012
    block([pine,wine,brass][i],-2.16,.58+i*.08,z,.48,.079,.31,.012)
    block(cream,-2.14,.58+i*.08,z,.451,.055,.312)
  }
  for(const s of [-1,1]){
    const x=-2.18+s*.199, z=1.96+s*.094,m=s===1?cream:pine
    round(m,x,.65,z,.11,.22,.086)
    shadow(x,z,.44,.44,.543)
    round(0x43271e,x,.762,z,.093,.005)
    put(new T.TorusGeometry(.073,.017,7,20),m,x+s*.118,.65,z)
  }

  // Overlapping sprays grow out from the trunk, leaving pockets for ornaments.
  const tx=3.29,tz=.16
  const greens=[0x113e2b,0x1e5638,0x143526]
  shadow(tx,tz,4.2,4.2)
  round(walnut,tx,.5,tz,.085,1,.13)
  round(wine,tx,.026,tz,1.22,.052)
  function spray(x,y,z,a,length,width,tilt,m){
    const g=new T.ConeGeometry(width,length,6).translate(0,length*.5,0)
    g.rotateZ(-PI/2-tilt).rotateY(-a)
    put(g,m,x,y,z)
  }
  for(let i=0;i<18;i++){
    const t=i/18,y=.93+t*2.49
    const count=Math.round(18-t*10)
    for(let j=0;j<count;j++){
      const a=tau*(j+random()*.4)/count+i*2.4
      const len=(1.14-t*1.04)*(.87+.22*random())
      const tilt=.29+random()*.22-t*.56
      const m=greens[j%3]
      spray(tx,y,tz,a,len,.185-t*.1,tilt,m)
      for(const s of [-1,1]){
        const d=len*.48
        spray(tx+d*cos(a),y-d*sin(tilt),tz+d*sin(a),a+s*.45,
          len*.54,.085-t*.047,tilt-.09,greens[(i+j)%3])
      }
    }
  }
  const ruby=new T.MeshStandardMaterial({color:0xb31321,roughness:.23,emissive:0x310306})
  const fairy=new T.MeshBasicMaterial({color:new T.Color(3,1.75,.65)})
  const wire=[]
  for(let i=0;i<=168;i++){
    const t=i/168,a=tau*7*t,r=1.075-t*.93
    const x=tx+r*cos(a),y=.64+t*2.66+.045*sin(a*3),z=tz+r*sin(a)
    wire.push(new T.Vector3(x,y,z))
    if(i%3===0) spark(x,y,z,.023)
    else oval(i%2?fairy:glow,x,y,z,.023)
  }
  put(new T.TubeGeometry(new T.CatmullRomCurve3(wire),210,.008,4),pine,0,0,0)
  for(let i=0;i<49;i++){
    const t=i/49,a=i*2.4,r=1.046-.84*t
    const x=tx+r*cos(a),y=.65+2.45*t,z=tz+r*sin(a)
    oval(i%3?ruby:gold,x,y,z,.085)
    round(gold,x,y+.088,z,.025,.033)
  }
  const star=new T.Shape()
  for(let i=0;i<10;i++){
    const a=i*PI/5,r=i%2?.118:.254
    if(i===0) star.moveTo(0,r)
    else star.lineTo(r*sin(a),r*cos(a))
  }
  star.closePath()
  round(gold,tx,3.4,tz,.018,.37)
  put(new T.ExtrudeGeometry(star,{depth:.045,bevelThickness:.012,bevelSize:.012,bevelSegments:2}),
    gold,tx,3.59,tz-.022)
  spark(tx,3.59,tz+.05,.054)
  function gift(x,z,w,h,d,m,ribbon){
    shadow(x,z,w*1.95,d*1.95,.055)
    const y=.052+h*.5
    block(m,x,y,z,w,h,d,.016)
    block(ribbon,x,y,z,w+.008,h+.006,.068)
    block(ribbon,x,y,z,.066,h+.009,d+.008)
    for(const s of [-1,1]){
      const loop=new T.TorusGeometry(.084,.016,6,16).scale(1,.5,1)
      put(loop,ribbon,x+s*.078,y+h/2+.054,z,s*.35)
    }
  }
  gift(2.65,.72,.52,.35,.42,wine,gold)
  gift(3.29,.96,.54,.23,.43,cream,wine)
  gift(3.89,.71,.5,.43,.38,pine,gold)
  gift(2.44,.17,.34,.48,.36,gold,wine)
  const treeLight=light(0xffcd84,6.5,4.3,2.61,1.98,1.33)

  installGallery(group,{grainMap,halo})
  block(beam,0,.551,-3.74,8.65,.115,.49,.018)
  for(const s of [-1,1]){
    candle(3.74*s,.609,-3.69,.185)
    candle(3.96*s,.609,-3.78,.265)
    for(let i=0;i<3;i++) oval(i===1?gold:ruby,s*(3.21+i*.164),.688,-3.69,.08)
    for(let i=0;i<2;i++){
      const x=s*(2.79+i*.21)
      round(walnut,x,.68,-3.72,.028,.14)
      put(new T.ConeGeometry(.111,.26+.12*i,12),pine,x,.85+i*.06,-3.72)
    }
    light(0xffdeb1,14,5.8,s*2.13,2.22,-1.97).name='Gallery wash'
  }
  for(let i=0;i<=152;i++){
    const x=-4.51+9.02*i/152,y=3.81-.164*Math.abs(sin(i*PI/38))
    const a=i*2.4
    for(let j=-2;j<=2;j++){
      const tilt=j*.34+.19*sin(a+j)
      spray(x,y,-3.87,.32+.28*cos(a+j),.147+.035*sin(a+j*4),.027,tilt,greens[(i+j+3)%3])
      spray(x,y,-3.83,PI-.38,.113+.024*cos(a+j),.012,tilt+.1,greens[(i+j+4)%3])
    }
    if(i%3===0) spark(x,y,-3.717,.025)
    if(i%7===0) oval(i%14?gold:ruby,x,y-.056,-3.733,.047)
  }
  return t=>{
    fire.intensity=4.1+.29*sin(t*9)+.18*sin(t*16.3)
    treeLight.intensity=6.5+.28*sin(t*1.48)
    fairy.color.setRGB(3+.48*sin(t*2),1.75+.22*sin(t*2),.65)
    flameTime.value=t
  }
}
