import * as T from 'three'

const rand=T.MathUtils.seededRandom
const {sin,cos,exp,hypot}=Math
const path=z=>1.55*sin((z-5)*.39)+.46*sin((z-5)*.83)
function height(x,z){
  const hills=.55*sin(x*.24+z*.15)+.38*cos(z*.33)+.22*sin(x*.61-z*.21)
  return T.MathUtils.smoothstep(hypot(x,z),6,17)*hills+
    Math.max(0,-z-8)*.114+.049*sin(x*1.4)*cos(z*1.13)
}

// Each bough has a swept, tapered cross section with snow along its crest.
function fir(levels){
  const pos=[],colors=[],indices=[]
  const green=new T.Color(0x103e35),snow=new T.Color(0xd4e5fa)
  for(let l=0;l<levels;l++){
    const f=l/levels
    const count=Math.floor(9+rand()*4-5*f)
    const offset=rand()*6
    for(let j=0;j<count;j++){
      const a=offset+(j+rand()*.58)*6.283/count
      const length=(.214-.173*f)*(.65+rand()*.54)
      const base=.264+f*.75+rand()*.052
      const slope=.42+rand()*.48, bend=rand()*.26-.13
      const cap=rand()>.18?snow:green
      const width=.72+rand()*.45
      const start=pos.length/3
      for(let k=0;k<4;k++){
        const d=[0,.42,.78,1][k]
        const w=length*width*[.14,.245,.135,.004][k]
        const y=base-length*(slope*d+.12*sin(d*3.5))
        const crest=k===3?green:cap
        for(const [u,v,c] of [[0,-.63,green],[-1,-.16,green],[-.62,.17,crest],[0,.51,crest],[.62,.17,crest],[1,-.16,green]]){
          const lateral=u*w+bend*d*d*length
          pos.push(length*d*cos(a)-lateral*sin(a),y+v*w,length*d*sin(a)+lateral*cos(a))
          colors.push(c.r,c.g,c.b)
        }
        if(k) for(let i=0;i<6;i++){
          const b=start+6*k+i,n=start+6*k+(i+1)%6
          indices.push(b-6,n-6,b,b,n-6,n)
        }
      }
      // Forked sprays on nearby boughs share the crown's index buffer.
      if(levels>6) for(const side of [-1,1]){
        const i=pos.length/3
        for(const [d,u,v] of [[.31,0,0],[.61,.12,.044],[.87,.34,-.065],[.7,.02,-.08]]){
          const lateral=side*u+bend*d*d
          pos.push(length*(d*cos(a)-lateral*sin(a)),base+length*(v-slope*d-.1),
            length*(d*sin(a)+lateral*cos(a)))
          const tint=v>0?cap:green
          colors.push(tint.r,tint.g,tint.b)
        }
        indices.push(i,i+1,i+3,i+1,i+2,i+3)
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

export function landscape(scene,houses){
  rand(731903)
  const trees=[[-10,9,12],[11,10,11],[-8,2,7],[8,-2,9],[-9,-6,10],
    [10,-9,12],[-6.7,12,3.2],[6,13,2.2],[-12,14,7],[14,6,9]]
  for(let i=0;i<1700;i++){
    const x=rand()*126-63,z=rand()*92-71
    if(z>-6 && Math.abs(x)<13) continue
    if(houses.some(([a,b,s])=>hypot(x-a,z-b)<s*8+1.5 || (z>b && z<b+9 && Math.abs(x-a*.85)<4))) continue
    if(trees.some(([a,b])=>hypot(x-a,z-b)<3.1)) continue
    trees.push([x,z,(4+rand()*7+sin(x*.31)*1.6)*(z<-35?.79:1)])
  }
  const foliage=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const dummy=new T.Object3D()
  for(let v=0;v<5;v++){
    const list=trees.filter(([x,z],i)=> (hypot(x,z)>35?4:i%4)===v)
    const crowns=new T.InstancedMesh(fir(v===4?6:10+v),foliage,list.length)
    const trunks=new T.InstancedMesh(new T.CylinderGeometry(.008,.022,.8,7),new T.MeshLambertMaterial({color:0x49291e}),list.length)
    list.forEach(([x,z,h],i)=>{
      const width=h*(.82+rand()*.41)
      dummy.position.set(x,height(x,z)-.15,z)
      dummy.rotation.y=rand()*6.28
      dummy.scale.set(width,h,width)
      dummy.updateMatrix()
      crowns.setMatrixAt(i,dummy.matrix)
      dummy.position.y+=h*.36
      dummy.updateMatrix()
      trunks.setMatrixAt(i,dummy.matrix)
    })
    crowns.castShadow=trunks.castShadow=v!==4
    crowns.receiveShadow=true
    scene.add(crowns,trunks)
  }

  const ground=new T.PlaneGeometry(160,160,640,640).rotateX(-Math.PI/2)
  const p=ground.attributes.position, colors=new Float32Array(p.count*3)
  const ice=new T.Color(0xc4d4ee),track=new T.Color(0x839aba),c=new T.Color()
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i)
    const edge=Math.abs(x-path(z))-.13*sin(z*1.7)-.08*cos(z*3+x)
    const road=T.MathUtils.smoothstep(z,5,7)*(1-T.MathUtils.smoothstep(edge,.76,1.65+rand()*.12))
    const bank=z>6?exp(-5*(edge-1.56)**2)*(.075+.046*sin(x+z)):0
    let y=height(x,z)-road*.078+bank+rand()*.009+.023*sin(x*2.5+z)*cos(z*2)
    c.copy(ice).lerp(track,road).multiplyScalar(.95+.08*rand())
    for(const [a,b,s,angle] of houses){
      if(Math.abs(x-a)>16 || Math.abs(z-b)>18) continue
      const u=((x-a)*cos(angle)-(z-b)*sin(angle))/s
      const v=((z-b)*cos(angle)+(x-a)*sin(angle))/s
      const rim=Math.max(Math.abs(u)-5.7,Math.abs(v-.55)-4.8)
      if(Math.abs(u)>1.9) y+=s*(.21+.055*sin(x*2+z)+.036*cos(3*z-x))*exp(-rim*rim*1.22)
      const d=u*u*.46+(v-4.8)**2
      if(d<150){
        const glow=exp(-d/(s===1?20:15))*(.91+.09*cos(u*2))*(s===1?1:.76+.2*sin(a*4))
        c.r+=glow*2.9
        c.g+=glow*.92
        c.b-=glow*.21
      }
    }
    p.setY(i,y)
    c.toArray(colors,i*3)
  }
  ground.setAttribute('color',new T.BufferAttribute(colors,3))
  const surface=new T.Mesh(ground,new T.MeshLambertMaterial({vertexColors:true}))
  surface.receiveShadow=true
  scene.add(surface)
  // Sculpt the existing grid so each bank shares normals and colour with the ground.
  const {width,widthSegments}=ground.parameters
  const step=width/widthSegments
  function mound(x,z,w){
    const angle=rand()*3, a=sin(angle), b=cos(angle)
    const col=Math.round((x+width/2)/step), row=Math.round((z+width/2)/step)
    const radius=Math.ceil(1.8*w/step)
    for(let j=Math.max(0,row-radius);j<=Math.min(widthSegments,row+radius);j++){
      for(let k=Math.max(0,col-radius);k<=Math.min(widthSegments,col+radius);k++){
        const i=j*(widthSegments+1)+k
        const dx=(p.getX(i)-x)/w,dz=(p.getZ(i)-z)/w
        const u=b*dx+a*dz,v=b*dz-a*dx
        const falloff=1-u*u*(u<0 ? .97 : .39)-(v+.12*sin(u*3))**2*1.35
        if(falloff>0) p.setY(i,p.getY(i)+.135*w*falloff**2*(1+.11*sin(k*.62+j*.4)))
      }
    }
  }
  trees.forEach(([x,z,h])=>{
    mound(x,z,h*.174)
    mound(x+.085*h,z-.045*h,h*.12)
  })
  for(let i=0;i<110;i++){
    const x=rand()*50-25,z=rand()*42-22
    if(Math.abs(x-path(z))>3 && hypot(x,z)>7) mound(x,z,.5+rand()*1.28)
  }
  ground.computeVertexNormals()
  return height
}

export function snowfall(scene){
  const geo=new T.BufferGeometry(),points=[]
  for(let i=0;i<9200;i++) points.push(rand()*84-42,rand()*32,rand()*84-48)
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  const time={value:0}
  const flakes=new T.Points(geo,new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{time},
    vertexShader:`
      uniform float time;
      varying float opacity;
      void main(){
        float seed=fract(position.x*73.23);
        vec3 p=position;
        p.y=mod(p.y-time*(.54+seed*.89),32.)-2.;
        p.x+=sin(time*.51+p.z)*.47+sin(time*.19)*1.1;
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp((24.+seed*63.)/max(1.,-mv.z),1.,8.);
        opacity=(.32+.54*fract(p.z*3.7))*smoothstep(1.,7.,-mv.z);
        if(abs(p.x)<5.1 && abs(p.z)<4.1 && p.y<6.5-.41*abs(p.x)) opacity=0.;
      }`,
    fragmentShader:`
      varying float opacity;
      void main(){
        gl_FragColor=vec4(.87,.93,1.,opacity*(1.-smoothstep(.12,.5,length(gl_PointCoord-.5))));
      }`
  }))
  scene.add(flakes)
  return t=>time.value=t
}
