import type {Mission} from './world'
import {bay,rockPos} from './chapter.mjs'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {cycle} from './cycle.mjs'
type G=T.Object3D
const sun='#ffb400', gold='#ea8500', tire='#343340',iron='#555360',metal='#b3c6d0',windowBlue='#235066',rim='#202637',white='#fff3db',red='#ed3023',pi=Math.PI
const materials=new Map<string,T.MeshStandardMaterial>()
function mesh(p:G,geo:T.BufferGeometry,c:string,x:number,y:number,z:number){
 if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:c===windowBlue?.18:.32,metalness:c===metal?.36:.02}))
 const o=new T.Mesh(geo,materials.get(c));o.position.set(x,y,z);p.add(o);return o
}
function group(p:G,name:string,x=0,y=0,z=0){const a=new T.Group();a.name=name;a.position.set(x,y,z);p.add(a);return a}
function box(p:G,c:string,x:number,y:number,z:number,w:number,h:number,d:number,r=4){
 return mesh(p,new RoundedBoxGeometry(w,h,d,2,r),c,x,y,z)
}
function oval(p:G,c:string,x:number,y:number,z:number,w:number,h:number,d:number){
 const o=mesh(p,new T.SphereGeometry(1,20,14),c,x,y,z);o.scale.set(w,h,d);return o
}
function wheel(p:G,c:string,x:number,y:number,z:number,r:number,d:number){
 const o=mesh(p,new T.CylinderGeometry(r,r,d,32),c,x,y,z);o.rotation.x=pi/2;return o
}
function shape(p:G,c:string,points:number[][],z:number,d:number,r=3){
 const s=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
 return mesh(p,new T.ExtrudeGeometry(s,{depth:d,bevelThickness:r,bevelSize:r,bevelSegments:3}),c,0,0,z-d/2)
}
function strut(p:G,c:string,x:number,y:number,u:number,v:number,z:number,h:number,d:number){
 const o=box(p,c,(x+u)/2,(y+v)/2,z,Math.hypot(x-u,y-v)+4,h,d,5);o.rotation.z=Math.atan2(v-y,u-x);return o
}
function shadow(p:G,x:number,z:number,w:number,d:number){
 const o=oval(p,'#774125',x,1,z,w,1,d)
 o.material=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;void main(){gl_FragColor=vec4(.23,.10,.06,.48*smoothstep(0.,.92,v.y));}'}) as unknown as T.MeshStandardMaterial
}
function hydraulic(parent:G,from:G,x:number,y:number,to:G,u:number,v:number,z:number){
 const g=group(parent,'Hydraulic',0,0,z)
 const barrel=box(g,sun,0,0,0,1,15,16,.4),shaft=box(g,metal,0,0,0,1,9,10,.3)
 const sleeve=box(g,gold,0,0,0,8,18,18),end=wheel(g,gold,0,0,0,10,18)
 wheel(g,sun,0,0,0,10,18)
 return ()=>{
 const a=parent.worldToLocal(from.localToWorld(new T.Vector3(x,y,0))),b=parent.worldToLocal(to.localToWorld(new T.Vector3(u,v,0)))
 const l=Math.hypot(b.x-a.x,b.y-a.y),n=Math.min(85,l*.61)
 g.position.set(a.x,a.y,z);g.rotation.z=Math.atan2(b.y-a.y,b.x-a.x)
 barrel.scale.x=n;barrel.position.x=n/2;sleeve.position.x=n
 shaft.scale.x=l-n;shaft.position.x=(l+n)/2;end.position.x=l
 }
}
export function excavator(world:G){
 const body=group(world,'Excavator')
 for(const z of [-54,54]){
 const t=group(body,'Crawler',165,48,z)
 box(t,tire,0,0,0,280,89,47,22)
 for(const i of [-1,1]){
 for(let j=-5;j<=5;j++)box(t,iron,j*19,i*44,0,17,9,51,3)
 for(let j=-3;j<=3;j++){
 const a=j*pi/7
 box(t,iron,i*(99+44*Math.cos(a)),44*Math.sin(a),0,10,17,51,3).rotation.z=i*a
 }
 wheel(t,rim,i*94,0,25,36,7);wheel(t,iron,i*94,0,29,30,7)
 wheel(t,'#85818a',i*94,0,34,23,4);wheel(t,iron,i*94,0,38,9,4)
 }
 box(t,gold,0,0,26,123,37,8);box(t,sun,0,3,31,114,30,6)
 for(const j of [-41,41])wheel(t,gold,j,3,36,7,5)
 }
 box(body,tire,160,103,0,155,23,104)
 box(body,gold,153,125,0,255,39,140,14)
 box(body,sun,153,134,0,256,34,142,13)
 box(body,sun,87,175,0,124,71,133,16)
 for(let i=0;i<3;i++)box(body,rim,82,161+i*14,67,53,6,5)
 box(body,iron,68,212,-12,30,13,30)
 const cab=group(body,'Cab',204,149,38)
 box(cab,sun,0,56,0,117,122,81,15)
 box(cab,rim,3,57,3,114,105,82,12)
 box(cab,windowBlue,3,57,4,111,97,84,10)
 box(cab,windowBlue,57,57,2,11,93,71,5)
 box(cab,rim,18,56,47,6,99,5)
 box(cab,sun,0,116,0,123,18,90,8)
 box(cab,iron,31,108,48,34,14,10)
 box(cab,white,31,108,54,26,9,5)
 box(cab,'#92d4dc',-34,71,48,3,42,2).rotation.z=-.25
 box(cab,rim,-34,20,47,19,5,4)
 box(cab,'#417289',-18,79,47,3,34,2).rotation.z=-.25
 for(const j of [-1,1])box(body,white,255,132,j*64,25,10,12)
 box(cab,'#4e8092',-30,75,47,7,45,2).rotation.z=-.25
 const boom=group(body,'Boom',215,145)
 shape(boom,sun,[[0,-19],[134,14],[270,-15],[279,11],[138,62],[-11,20]],0,35,6)
 shape(boom,'#f9a400',[[35,0],[138,24],[246,0],[138,47]],20,2,1)
 const stick=group(boom,'Stick',275)
 shape(stick,sun,[[-31,-16],[-25,35],[45,24],[232,14],[239,-14],[30,-28]],0,31,5)
 box(stick,gold,120,0,19,168,24,3)
 box(stick,sun,120,0,21,158,18,3)
 const bucket=group(stick,'Bucket',235)
 const profile=[[-49,-63],[20,-63],[42,-49],[45,-20],[29,1],[3,2],[-16,-22],[-22,-45]]
 for(const z of [-36,36])shape(bucket,iron,profile,z,6,3)
 shape(bucket,tire,[[-49,-63],[20,-63],[42,-49],[45,-20],[29,1],[21,-2],[34,-24],[30,-44],[14,-54],[-43,-54]],0,69,2)
 for(let i=-3;i<=3;i+=2)box(bucket,iron,-51,-61,i*10,24,12,14,3).rotation.z=.2
 const load=oval(bucket,'#efaa44',-17,-40,0,36,20,35)
 for(const [g,z] of [[stick,30],[bucket,44]] as const){
 wheel(g,gold,0,0,0,21,z*2);wheel(g,iron,0,0,z,15,7);wheel(g,metal,0,0,z+5,7,4)
 }
 const update=[hydraulic(body,boom,94,75,stick,-25,22,28),hydraulic(body,stick,54,38,bucket,31,-18,49),hydraulic(body,body,255,128,boom,125,7,-23)]
 return {body,bucket,pose(a:number,b:number,c:number,full:boolean){
 boom.rotation.z=a;stick.rotation.z=b-a;bucket.rotation.z=c-b
 load.visible=full;update.forEach(f=>f())
 }}
}
export function yard(world:G){
 const mat=new T.ShadowMaterial({opacity:.26,color:'#65300b'})
 const groundShadow=new T.Mesh(new T.PlaneGeometry(3900,1650),mat)
 groundShadow.rotation.x=-pi/2;groundShadow.position.x=900;groundShadow.receiveShadow=true;world.add(groundShadow)
 const floorShade=group(world,'MachineShadows')
 shadow(floorShade,164,0,186,123);shadow(floorShade,454,30,150,130)
 const truck=group(world,'DumpTruck',782,0)
 shadow(truck,10,0,236,131)
 const rims:G[]=[]
 box(truck,tire,0,81,0,362,43,122)
 for(const x of [-135,-40,128])for(const z of [-63,63]){
 wheel(truck,tire,x,47,z,47,46);wheel(truck,iron,x,47,z+24,35,7);wheel(truck,gold,x,47,z+29,28,7);wheel(truck,sun,x,47,z+33,21,6)
 const hub=group(truck,'Hub',x,47,z+37);rims.push(hub)
 for(let i=0;i<5;i++)wheel(hub,gold,14*Math.cos(i*1.257),14*Math.sin(i*1.257),0,2.8,2)
 wheel(hub,'#ffda55',0,0,1,8,3)
 }
 box(truck,red,124,147,0,111,125,127,15)
 box(truck,windowBlue,129,173,0,107,60,131,12)
 box(truck,red,130,172,66,7,62,4)
 box(truck,'#56869b',156,177,66,6,41,3).rotation.z=-.25
 box(truck,iron,170,161,80,15,32,14,6)
 box(truck,iron,105,131,64,19,5,5)

 box(truck,'#ff7361',130,206,67,85,4,5)
 for(const x of [-132,-36,126])box(truck,red,x,100,65,78,12,29,6)
 box(truck,red,125,210,0,114,19,139,9)
 box(truck,white,185,78,0,28,27,150,9)
 for(let i=0;i<3;i++)box(truck,iron,182,100+i*12,0,7,7,81)
 for(const z of [-53,53])box(truck,white,183,109,z,9,20,18)
 const bed=group(truck,'Tipper',-167,106)
 box(bed,red,109,0,0,220,15,145)
 for(const z of [-70,70]){
 shape(bed,red,[[0,0],[-24,95],[170,95],[201,130],[223,130],[210,0]],z,10,5)
 for(let i=0;i<4;i++)box(bed,'#ff4830',21+i*44,48,z+8,11,86,9).rotation.z=-.27
 box(bed,'#ff4938',77,96,z,214,13,19)
 }
 const gate=group(bed,'RearGate',-24,95)
 box(gate,red,11,-47,0,11,95,145).rotation.z=.23
 box(bed,red,217,62,0,12,130,146)
 box(bed,red,226,130,0,56,13,155)
 const fill=oval(bed,'#eaa340',85,80,0,96,41,64)
 const pile=group(world,'Sand',458,0,36)
 const ground=new T.PlaneGeometry(300,290,48,40)
 ground.rotateX(-pi/2)
 const surface=mesh(pile,ground,'#ffb343',0,0,0)
 surface.material.side=T.DoubleSide
 const grains=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshStandardMaterial({roughness:1}),950)
 pile.add(grains)
 const matrix=new T.Matrix4()
 let last=-1
 function carve(depth:number,center:number){
 const val=Math.round(depth*24)
 if(last===val)return
 last=val
 const height=(x:number,z:number)=>{
 const r=Math.hypot(x,z)
 const dip=depth*70*Math.exp(-(((x-center)/46)**2+((z-12)/65)**2))
 return Math.max(-4,106-.73*Math.sqrt(160+r*r)+3*Math.sin(x*.1)*Math.sin(z*.07)+2*Math.sin(x*.22+z*.16)-dip)
 }
 const pos=ground.attributes.position
 for(let i=0;i<pos.count;i++)pos.setY(i,height(pos.getX(i),pos.getZ(i)))
 pos.needsUpdate=true;ground.computeVertexNormals()
 for(let i=0;i<950;i++){
 const a=i*2.4,r=139*Math.sqrt((i+.5)/950),x=r*Math.cos(a),z=r*Math.sin(a),d=.8+(i%7)*.24
 matrix.makeScale(d,d,d).setPosition(x,height(x,z),z)
 grains.setMatrixAt(i,matrix);grains.setColorAt(i,new T.Color(['#ffd179','#efa730','#ed9a26'][i%3]))
 }
 grains.instanceMatrix.needsUpdate=true
 }
 const flow=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshStandardMaterial({color:'#ffc356'}),100)
 flow.frustumCulled=false
 world.add(flow)
 function stream(t:number,src:T.Vector3,dest:T.Vector3,span:number){
 flow.visible=t>0&&t<span+.34
 if(!flow.visible)return
 for(let i=0;i<100;i++){
 const f=(t*3+i*.618)%1,a=i*2.4,off=f*span
 const d=t-f*.34>0&&t-f*.34<span?2.4+i%5:0
 matrix.makeScale(d,d,d).setPosition(src.x+(dest.x-src.x)*f+Math.cos(a)*(7+off*17),src.y+(dest.y-src.y)*f*f,src.z+(dest.z-src.z)*f+Math.sin(a)*(17+off*21))
 flow.setMatrixAt(i,matrix)
 }
 flow.instanceMatrix.needsUpdate=true
 }
 const sections=[0,1,2].map(i=>{
 const tile=group(world,'Road',1040+190*i,0,0)
 box(tile,'#575e69',0,2,0,189,12,230,5)
 for(const z of [-98,98])box(tile,white,0,9,z,189,2,6)
 for(const x of [-48,48])box(tile,'#ffdd61',x,9,0,50,2,9)
 return tile
 })
 const heap=oval(world,'#ffb343',1040,0,0,92,63,89)
 for(let i=0;i<8;i++){
 const x=990+i*143
 shadow(world,x,-286,75,50)
 box(world,'#895535',x,68,-286,12,136,12)
 box(world,'#fbcd61',x,74,-286,34,12,23)
 oval(world,'#fff6c4',x,139,-286,22,22,22)
 for(let j=0;j<4;j++)oval(world,j%2?'#6aaa56':'#9fce60',x+20*j-25,15,-270,29,24+j*5,33)
 }
 for(const x of [1050,1610]){
 box(world,'#a95826',x,44,-170,13,89,12)
 box(world,sun,x,87,-170,84,58,12,8)
 for(const u of [-1,1])box(world,iron,x,87+u*9,-161,27,9,6).rotation.z=-u*.64
 }
 for(let i=0;i<45;i++){
 const a=i*2.4,r=99+(i*7)%86
 oval(world,i%2?'#df9734':'#ffcb72',458+Math.cos(a)*r,2,36+Math.sin(a)*r,3+i%6,3+i%4,4)
 }
 const pip=group(world,'Pip',205,0,412)
 shadow(pip,0,0,88,64)
 const blue='#239ded'
 box(pip,blue,0,48,0,110,89,80,26)
 for(const x of [-40,40])for(const z of [-30,30]){
 wheel(pip,tire,x,21,z,22,32);wheel(pip,white,x,21,z+17,12,4)
 }
 box(pip,rim,0,58,39,85,46,16,8)
 box(pip,white,0,22,43,71,16,16,6)
 const dome=mesh(pip,new T.SphereGeometry(1,24,12,0,2*pi,0,pi/2),sun,0,86,0)
 dome.scale.set(53,32,42)
 const brim=oval(pip,sun,0,86,5,61,6,50)
 const stripe=box(pip,sun,0,113,0,13,12,39,5)
 const paint=dome.material.clone()
 dome.material=brim.material=stripe.material=paint
 oval(pip,white,0,101,37,8,8,3)
 const eyes=[-19,19].map(x=>oval(pip,'#fff4af',x,59,49,6,12,4))
 const smile=[-19,19].map(x=>mesh(pip,new T.TorusGeometry(8,2.8,8,18,pi), '#fff4af',x,55,52))
 const lift=hydraulic(truck,truck,-52,85,bed,186,9,80)
 fill.name='Cargo'
 const parking=group(world,'Parking')
 const cars=['red','blue','yellow','empty','full'].map((key,i)=>{
 const copy=truck.clone()
 copy.name=key
 copy.traverse(o=>{
 if(o instanceof T.Mesh && o.material.color){
 const c=o.material.color
 if(i===1||i===2){
 if(c.r>.65&&c.g<.14&&c.b<.13)o.material=new T.MeshStandardMaterial({color:i===1?'#0087f2':'#ffbc05'})
 }
 }
 })
 const cargo=copy.getObjectByName('Cargo')!
 cargo.visible=key==='full'
 cargo.scale.y=66
 for(const part of [copy,copy.getObjectByName('Tipper')!])batch(part,[cargo])
 parking.add(copy)
 return copy
 })
 const stones=[0,1,2].map(i=>mesh(world,new T.DodecahedronGeometry(1,0),['#6b768b','#75758a','#627487'][i],0,0,0))
 stones.forEach((stone,i)=>{stone.rotation.set(.23,i,.25*i);stone.scale.set(51,42,47)})
 for(const part of [truck,bed,world,...world.children.filter(o=>o.name==='Tree')])batch(part,[heap,flow,fill,gate,...stones])
 const lot=group(world,'Fleet')
 const vehicles:ReturnType<typeof machine>[]=[]
 const lane=group(lot,'Roadbed')
 const paving=Array.from({length:22},(_,i)=>{
 const slab=group(lane,'Paving',306+i*25,0)
 box(slab,'#61667b',0,2,0,25,10,211,1)
 for(const z of [-92,92])box(slab,white,0,8,z,25,2,5,0)
 if(i%4<2)box(slab,sun,0,8,0,25,2,9,0)
 const dirt=group(lane,'Gravel',306+i*25,0)
 for(let j=-3;j<=3;j++)oval(dirt,(i+j)%2?'#b77644':'#ce9150',0,0,j*31,18,15+7*Math.sin(i+j*15),24)
 batch(dirt);batch(slab)
 return {dirt,slab}
 })
 const finish=group(lot,'Finish',896,0,-119)
 box(finish,white,0,68,0,9,135,9)
 for(let i=0;i<4;i++)for(let j=0;j<3;j++)box(finish,(i+j)%2?white:rim,10+i*16,126-j*16,0,16,16,6,1)
 box(finish,'#ee6624',0,8,0,51,15,46)
 batch(finish)
 const setShadows=(root:G)=>root.traverse(o=>{if(o instanceof T.Mesh&&o.material.isMeshStandardMaterial&&!(o instanceof T.InstancedMesh)){o.castShadow=true;o.receiveShadow=true}})
 setShadows(world)
 return (state:string,t:number,index:number,depth:number,center:number,bucket:G,clock:number,review:number,drive:number,showing:string,cheer:boolean,m:Mission,v:ReturnType<typeof import("./fleet.mjs").vehicle>|null,hat:string)=>{
 paint.color.set(hat)
 const carsOnly=m.id>=6&&m.id<=8,rocks=m.id===4||m.id===9
 const digging=!rocks&&!carsOnly&&!v
 world.getObjectByName('Excavator')!.visible=digging
 floorShade.visible=digging;pile.visible=digging;truck.visible=!carsOnly;parking.visible=carsOnly
 if(carsOnly){
 const list=bay(m.id,m.flip)
 for(const car of cars){
 const j=list.indexOf(car.name)
 car.visible=j>=0
 car.position.set(500+((j+.5)*1000/list.length-500)/.984,0,-60)
 car.scale.setScalar(list.length===3?.756:1.04)
 }
 }
 stones.forEach((o,i)=>{
 o.visible=rocks&&i<(m.id===4?1:3)
 if(!o.visible)return
 const j=m.used.indexOf(i)
 if(j>=0){o.position.set(655+58*j,198,0);o.scale.set(34,35,30);return}
 const moving=m.moving===i
 const [x,y]=moving?[m.x,m.y]:rockPos(i)
 const z=moving?210:100
 const u=(x-500+.179*z)/.984
 o.position.set(u+500,(465-y+.228*(.179*u+.984*z))/.974,z)
 o.scale.set(51,42,47)
 })
 const active=t>=0,slot=Math.min(2,index),f=cycle(t,slot)
 world.position.x=-500-f.pan-review*722-drive*.72
 truck.position.x=782+f.distance+review*750+drive
 for(const hub of rims)hub.rotation.z=-(f.distance+drive)/47
 bed.rotation.z=f.angle;gate.rotation.z=-f.angle*1.9;lift()
 fill.visible=f.fill>0;fill.scale.y=41*f.fill;fill.position.y=12+68*f.fill
 fill.position.x=85-65*f.angle;fill.scale.x=96-66*f.angle
 carve(depth*(1-f.refill),center)
 const happy=cheer||state==='pave'||state==='returning'
 eyes.forEach(e=>{e.visible=!happy;e.scale.y=clock%3.2<.14?1:12})
 smile.forEach(e=>e.visible=happy)
 pip.position.y=happy?Math.abs(Math.sin(clock*7))*12:0
 pip.position.x=205+f.pan+review*722+drive*.72+(showing?32+25*Math.sin(clock*4):0)
 pip.rotation.z=showing?-.13+.09*Math.sin(clock*5):.035*Math.sin(clock*2)
 pip.rotation.y=showing?.46:0
 sections.forEach((sec,i)=>{
 const amount=i<index?1:i===index?f.paved:0
 sec.visible=amount>0;sec.scale.x=Math.max(.001,amount)
 })
 heap.position.x=1040+190*slot;heap.position.y=index===3?9:0
 heap.visible=active&&f.drop>0&&f.paved<1
 heap.scale.y=Math.max(.01,63*f.drop*(1-f.paved))
 if(t<3)stream(t-.23,world.worldToLocal(bucket.localToWorld(new T.Vector3(-53,-60,0))),new T.Vector3(680,148,0),.7)
 else stream(t-4.19,world.worldToLocal(bed.localToWorld(new T.Vector3(-9,17,0))),new T.Vector3(heap.position.x,27,0),1)
 lot.visible=!!v
 pile.position.x=458;pile.scale.set(1,1,1)
 if(v){
 const {i,x,stage,done,at}=v
 if(!vehicles[i]){
 vehicles[i]=machine(lot,i);setShadows(vehicles[i].frame)
 }
 vehicles.forEach(({frame},j)=>frame.visible=i===j)
 const elapsed=at<0?0:performance.now()/1000-at
 const ramp=(z:number)=>Math.max(0,Math.min(1,z))
 const dump=i===1&&done?ramp(elapsed*1.45):0
 const approach=i===1?128*ramp((v.lift-.7)/.3):0
 const vehicle=vehicles[i]
 vehicle.frame.position.x=188+x+approach
 vehicle.pose(x+approach,v.lift,dump,stage>0)
 finish.visible=i!==1
 lane.visible=i===2
 truck.visible=i===1
 pile.visible=i===0||i===1
 if(i===0){
 pile.position.x=Math.max(538,485+v.furthest)
 pile.scale.set(.72+v.furthest/2500,.93-v.furthest/1540,1)
 }else if(i===1){
 truck.position.x=821;pile.position.x=563
 pile.scale.set(.55,.58,.66)
 if(stage>0)pile.scale.multiplyScalar(.23)
 fill.visible=dump>.5
 fill.position.y=81;fill.scale.y=46*ramp((elapsed-.38)*1.6)
 if(done)stream(elapsed-.25,world.worldToLocal(vehicle.scoop.localToWorld(new T.Vector3(90,-20,0))),new T.Vector3(730,160,0),.72)
 }else{
 paving.forEach(({dirt,slab},j)=>{
 const flat=j*25<=v.furthest+17,paint=stage>0&&j*25>=x-18
 dirt.visible=!flat;slab.visible=flat
 slab.position.y=paint?0:-4
 slab.children.forEach(o=>{if(o instanceof T.Mesh&&o.geometry.attributes.color){
 if(o.userData.painted!==paint){
 o.userData.painted=paint
 const attr=o.geometry.attributes.color
 if(!o.userData.original)o.userData.original=attr.array.slice()
 if(paint)attr.array.set(o.userData.original)
 else for(let n=0;n<attr.count;n++)attr.setXYZ(n,.14,.155,.19)
 attr.needsUpdate=true
 }
 }})
 })
 }
 }

 }
}

// Bake only fixed direct children. Moving joints and per-frame particle meshes stay separate.
export function batch(parent:G,exclude:G[]=[]){
 const parts=parent.children.filter((x):x is T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>=>x instanceof T.Mesh && !(x instanceof T.InstancedMesh) && x.material.isMeshStandardMaterial && !exclude.includes(x))
 if(parts.length<4)return
 const geos=parts.map(m=>{
 m.updateMatrix()
 const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
 g.applyMatrix4(m.matrix)
 const attr=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
 for(let i=0;i<attr.count;i++){
 const k=.94+.11*Math.max(-.85,g.attributes.normal.getY(i))+.07*Math.sin(g.attributes.position.getY(i)*.022)
 attr.setXYZ(i,k*m.material.color.r,k*m.material.color.g,k*m.material.color.b)
 }
 g.setAttribute('color',attr)
 g.deleteAttribute('uv')
 return g
 })
 const merged=mergeGeometries(geos)
 if(!merged)return
 parent.remove(...parts)
 parent.add(new T.Mesh(merged,new T.MeshStandardMaterial({vertexColors:true,roughness:.39})))
 geos.forEach(g=>g.dispose())
}

// Local axes: +x is the road direction, +y is up, +z faces the driver.
export function machine(parent:G,kind:number){
 const frame=group(parent,['Bulldozer','WheelLoader','RoadRoller'][kind])
 const paint=['#ff750f','#ffc000','#2caf86'][kind]
 const dark=['#bd4010','#d98300','#097064'][kind]
 const glass='#20465b',black='#232b36',steel='#9aabb6'
 const cab=group(frame,'Cabin',-35,kind===0?124:141)
 box(cab,paint,0,71,0,129,149,135,17)
 box(cab,black,0,82,0,116,108,139,14)
 box(cab,glass,0,83,0,104,94,142,10)
 box(cab,black,62,83,0,9,107,114)
 box(cab,glass,67,83,0,6,93,103)
 for(const side of [-1,1]){
 box(cab,black,12,83,72*side,7,98,4)
 box(cab,'#41738a',-30,94,72*side,10,56,2).rotation.z=-.32
 box(cab,'#92b8bc',-17,108,72*side,3,27,3).rotation.z=-.32
 box(cab,black,-24,20,side*69,24,6,5)
 box(cab,black,55,144,side*47,27,19,30)
 box(cab,'#fff3ae',69,144,side*47,5,13,24)
 }
 box(cab,paint,0,151,0,151,22,155,10)
 wheel(cab,black,0,164,0,17,10).rotation.x=0
 oval(cab,'#ff940b',0,173,0,14,16,14)
 box(frame,black,-18,107,0,282,42,143,13)
 box(frame,paint,-54,137,0,232,61,155,14)
 box(frame,paint,-132,173,0,83,69,140,11)
 for(let j=0;j<4;j++)box(frame,black,-132,152+j*13,71,46,7,5)
 box(frame,black,-126,224,-27,17,55,19)
 box(frame,iron,-126,255,-27,23,18,23)
 box(frame,white,-170,162,42,10,16,28)
 box(frame,dark,-174,125,0,16,22,137)
 const spinning:{o:T.Group,r:number}[]=[]
 function tireAt(x:number,y:number,z:number,r:number){
 const g=group(frame,'Wheel',x,y,z)
 spinning.push({o:g,r})
 wheel(g,black,0,0,0,r,44)
 for(let i=0;i<18;i++){
 const a=i*pi/9
 box(g,tire,r*Math.cos(a),r*Math.sin(a),0,11,14,47,3).rotation.z=a
 }
 wheel(g,iron,0,0,22,r*.71,6)
 wheel(g,dark,0,0,27,r*.61,7)
 wheel(g,paint,0,0,31,r*.49,7)
 wheel(g,metal,0,0,36,r*.2,6)
 for(let j=0;j<6;j++)wheel(g,black,r*.35*Math.cos(j*pi/3),r*.35*Math.sin(j*pi/3),36,3.4,4)
 batch(g)
 }
 const treads:T.Object3D[]=[]
 if(kind===0){
 for(const z of [-69,69]){
 const track=group(frame,'Track',0,55,z)
 box(track,black,0,0,0,280,105,55,25)
 for(const x of [-94,-48,0,48,94]){
 const r=Math.abs(x)===94?37:21
 wheel(track,iron,x,0,28,r,5);wheel(track,steel,x,0,32,r*.74,5);wheel(track,tire,x,0,36,r*.44,5)
 }
 box(track,paint,0,21,35,142,17,7)
 batch(track)
 for(let i=0;i<32;i++)treads.push(box(track,iron,0,0,0,18,10,59,2))
 }
 const push=group(frame,'Curved blade',213,4)
 for(const z of [-70,70]){
 strut(frame,dark,70,44,202,40,z,23,16)
 strut(frame,steel,64,136,199,78,z,12,13)
 strut(frame,paint,64,136,142,103,z,20,18)
 wheel(frame,iron,67,133,z,13,24)
 }
 shape(push,paint,[[6,3],[-9,48],[-11,84],[3,122],[15,120],[2,83],[5,45],[20,4]],0,218,4)
 box(push,iron,16,7,0,17,13,228)
 for(const z of [-105,105])shape(push,dark,[[-10,10],[-12,100],[4,118],[29,2]],z,7)
 for(let i=-4;i<=4;i++)box(push,metal,25,7,i*23,4,5,6,1)
 batch(push)
 }else{
 for(const z of [-68,68]){
 tireAt(-103,68,z,62)
 if(kind===1)tireAt(90,68,z,62)
 }
 }
 if(kind===2){
 const drum=group(frame,'Steel drum',132,79)
 spinning.push({o:drum,r:79})
 wheel(drum,steel,0,0,0,79,184)
 for(const z of [-88,88])wheel(drum,'#d0d7d8',0,0,z,80,8)
 wheel(drum,iron,0,0,94,65,7);wheel(drum,'#607888',0,0,99,48,6)
 for(let i=0;i<10;i++)wheel(drum,metal,56*Math.cos(i*pi/5),56*Math.sin(i*pi/5),100,4,6)
 for(const z of [-109,109]){
 strut(frame,paint,9,101,133,78,z,33,13)
 wheel(frame,dark,133,78,z,29,17)
 wheel(frame,paint,133,78,z+10,21,9)
 wheel(frame,metal,133,78,z+17,9,5)
 }
 box(frame,paint,74,166,0,133,20,163,9)
 for(let j=0;j<4;j++)box(frame,black,43+j*23,165,82,9,18,4).rotation.z=-.45
 batch(drum)
 }
 const boom=group(frame,'Lift boom',28,158)
 const scoop=group(boom,'Bucket',237,0)
 const sand=oval(scoop,'#ffb541',40,34,0,63,34,68)
 if(kind===1){
 for(const z of [-79,79]){
 strut(boom,paint,0,0,120,16,z,32,22);strut(boom,paint,117,16,237,0,z,29,19)
 wheel(boom,iron,0,0,z,21,32);wheel(boom,metal,0,0,z+16,11,5)
 wheel(boom,iron,237,0,z,17,30)
 shape(scoop,iron,[[-14,-21],[-14,64],[18,64],[93,-14],[94,-24]],z,9)
 box(scoop,steel,34,10,z+6,37,7,5).rotation.z=-.44
 }
 box(scoop,tire,38,-19,0,117,14,164)
 box(scoop,tire,-10,20,0,15,83,156)
 for(let j=-3;j<=3;j++)box(scoop,iron,98,-22,22*j,26,12,14)
 batch(boom);batch(scoop,[sand])
 }
 boom.visible=kind===1
 const ram=kind===1?hydraulic(frame,frame,54,97,boom,140,7,100):null
 shadow(frame,24,0,229,148)
 batch(frame)
 function pose(x:number,lift:number,dump:number,full:boolean){
 for(const w of spinning)w.o.rotation.z=-x/w.r
 const len=372+2*pi*52
 treads.forEach((o,i)=>{
 let d=(i%32*len/32+x)%len
 let sign=1
 if(d>=len/2){d-=len/2;sign=-1}
 if(d<186){o.position.x=sign*(d-93);o.position.y=52*sign;o.rotation.z=0}
 else{const a=(d-186)/52;o.position.x=sign*(93+52*Math.sin(a));o.position.y=sign*52*Math.cos(a);o.rotation.z=-a}
 })
 boom.rotation.z=-.56+1.16*lift
 scoop.rotation.z=-boom.rotation.z+.18*Number(full)-1.28*dump
 sand.visible=full&&dump<.62
 ram?.()
 }
 pose(0,0,0,false)
 return {frame,pose,scoop}
}

// Chapter 3. All parts use the same world units as the excavator.
export function cottage(id:number,roof:string,flip:boolean){
 const root=new T.Group()
 const green='#58ad60',cream='#fff3ce',sky='#79dbf2',oak='#b16a37',teal='#16898e'
 const lot=group(root,'Garden',id<=22?625:id<=28?704:501)
 lot.rotation.y=-.17
 box(lot,green,0,-16,0,535,31,325,15)
 box(lot,'#a8d96f',0,0,0,510,12,310,6)
 const pit=oval(lot,'#774229',0,8,0,187,6,96)
 const base=box(lot,'#bbc2cc',0,17,0,400,24,225,9)
 pit.visible=id<23;base.visible=id>=22
 for(const x of [-222,210]){
 for(let j=0;j<3;j++)oval(lot,['#298b57','#72bb42','#359d56'][j],x+j*13-13,19+j*5,50+j*16,26,28,29)
 }
 const wall=group(lot,'Wall')
 wall.visible=id>=25
 box(wall,'#ffd27a',0,114,0,352,215,178,9)
 for(const x of [-164,164])box(wall,cream,x,116,90,22,210,15,5)
 for(let j=0;j<3;j++)for(let k=0;k<3;k++)box(wall,'#ec9449',70+k*30+(j%2)*12,27+j*14,91,28,12,4,2)
 box(wall,'#79432f',-78,93,91,99,158,10,4)
 box(wall,teal,70,132,92,121,102,9,6)
 const door=group(lot,'Door',-128,15,101)
 door.visible=id>=27
 box(door,'#159592',50,76,0,100,154,12,6)
 box(door,cream,50,108,8,67,56,6,5)
 box(door,sky,50,108,12,56,44,5)
 oval(door,sun,81,65,13,10,10,8)
 const windowPane=group(lot,'Window',70,132,101)
 windowPane.visible=id>=28
 box(windowPane,cream,0,0,0,126,107,13,7)
 box(windowPane,sky,0,0,8,108,90,6)
 box(windowPane,white,0,0,13,8,92,6);box(windowPane,white,0,0,13,109,8,6)
 box(windowPane,cream,0,-53,10,144,13,33)
 if(id>=29){
 shape(lot,cream,[[-175,219],[0,326],[175,219]],0,174,3)
 for(const i of [-1,1]){
 const side=group(lot,'Eaves',i*102,275)
 side.rotation.z=-i*.54
 box(side,roof,0,0,0,255,25,240,9)
 for(let j=-4;j<=4;j++)box(side,roof,0,12,j*26,251,14,19,6)
 }
 wheel(lot,oak,0,256,90,29,12);wheel(lot,sky,0,256,98,21,10)
 box(lot,cream,0,256,106,6,44,6);box(lot,cream,0,256,106,44,6,6)
 box(lot,'#c16039',111,287,-35,46,99,48);box(lot,cream,111,339,-35,56,14,56)
 }
 const arm=id===21?excavator(root):null
 if(arm){arm.body.scale.setScalar(.83);arm.body.position.x=35}
 const rig=group(root,'Truck',205)
 const drum=group(rig,'Drum',65,154)
 if(id===22||id===25||id===26){
 shadow(rig,0,0,205,82)
 box(rig,sun,0,66,0,336,51,125,15)
 box(rig,sun,-111,123,0,104,123,113,13)
 box(rig,windowBlue,-115,140,0,98,66,118,8)
 box(rig,cream,-163,88,47,12,25,23)
 for(const x of [-113,45,122])for(const z of [-68,68]){
 wheel(rig,tire,x,41,z,43,28);wheel(rig,metal,x,41,z+15,25,6);wheel(rig,iron,x,41,z+20,12,6)
 }
 }
 if(id===22){
 drum.rotation.z=-.23
 for(let j=-4;j<=4;j++){
 const r=79-j*j*2.6
 const band=mesh(drum,new T.CylinderGeometry(r,r,25,32),j%3===0?teal:cream,j*23,0,0)
 band.rotation.z=pi/2
 }
 for(const y of [-1,1])box(drum,sun,0,78*y,0,66,6,22)
 strut(rig,iron,158,104,272,40,0,19,53)
 }
 const falling=group(rig,'Concrete')
 if(id===22)for(let j=0;j<22;j++)oval(falling,'#aaaebe',276+Math.sin(j)*11,0,10*Math.cos(j),10,10,10)
 const trolley=group(root,'Hoist')
 const line=box(trolley,iron,0,0,0,6,1,6)
 trolley.visible=id===25||id===26
 if(trolley.visible){
 box(rig,iron,39,228,0,38,307,45)
 box(rig,sun,256,372,0,637,33,52,8)
 for(let j=0;j<18;j++)box(rig,gold,-33+j*34,371,27,9,34,3,1).rotation.z=.52
 box(trolley,teal,0,367,0,55,44,62)
 }
 const stacks=group(root,'Supplies')
 if(id===23||id===24){
 for(const wood of [true,false]){
 const stack=group(stacks,wood?'Wood':'Bricks',(wood!==flip)?744:255,0,248)
 stack.rotation.y=-.25
 shadow(stack,0,0,180,98)
 for(let j=0;j<4;j++){
 if(wood){
 box(stack,'#d49242',0,25+j*44,0,307,42,115,7)
 for(let s=0;s<3;s++)box(stack,'#9c5724',s*78-84,24+j*44+s*5,58,57,3,3,1)
 }else for(let k=-1;k<=1;k++){
 const x=k*91+(j%2)*28
 box(stack,'#e85732',x,26+j*49,0,88,47,108,6)
 if(j===3)for(let a=-1;a<=1;a++)oval(stack,'#783224',x+a*24,198,0,9,2,31)
 }
 }
 }
 }
 if(id===31){
 wall.visible=door.visible=windowPane.visible=false
 lot.children.forEach(o=>o.visible=false)
 const room=group(root,'Bedroom',500)
 box(room,'#ffcc85',0,0,0,775,29,330,12)
 box(room,'#89d3d7',0,168,-133,770,330,25,12)
 for(let i=-1;i<=1;i++)box(room,cream,i*375,168,-113,19,330,25)
 box(room,cream,177,224,-111,175,144,20)
 box(room,sky,177,224,-98,155,127,8)
 box(room,white,177,224,-91,10,128,8);box(room,white,177,224,-91,156,10,8)
 oval(room,'#ed955b',-40,15,57,220,5,84)
 box(room,oak,198,55,0,324,67,180,15)
 box(room,cream,198,99,0,322,49,180,18)
 box(room,'#e96251',146,119,0,211,53,190,20)
 box(room,cream,302,137,0,83,38,145,18)
 box(room,oak,-253,75,0,149,122,110)
 box(room,cream,-253,142,0,175,17,130)
 box(room,iron,-253,198,0,14,116,14)
 mesh(room,new T.CylinderGeometry(42,76,86,32),sun,-253,246,0)
 const teddy=group(room,'Teddy',-59,20,83)
 oval(teddy,oak,0,49,0,54,60,45)
 for(const a of [-1,1]){
 oval(teddy,oak,a*49,158,0,26,26,22)
 oval(teddy,oak,a*42,18,34,29,22,28)
 oval(teddy,oak,a*53,65,0,24,34,22)
 }
 oval(teddy,'#c7803c',0,121,0,68,60,55)
 oval(teddy,cream,0,103,52,33,21,10)
 for(const a of [-1,1])oval(teddy,tire,a*25,130,51,7,8,7).name='TeddyEye'
 oval(teddy,tire,0,110,63,11,7,5)
 }
 root.traverse(o=>{if(o instanceof T.Mesh&&!o.material.isShaderMaterial){o.castShadow=true;o.receiveShadow=true}})
 function pose(p:number){
 if(arm)arm.pose(.93-.5*p,-.87-.25*p,.1-.52*p,p>.88)
 if(id===21)pit.scale.x=65+125*p
 if(id===22){
 drum.rotation.x=p*pi*4;base.scale.x=Math.max(.01,p)
 falling.visible=p>0&&p<1
 falling.children.forEach((o,j)=>o.position.y=42-((p*260+j*13)%35))
 }
 if(trolley.visible){
 wall.position.x=-274+(id===26?p*274:0)
 wall.position.y=id===25?96*p:96*(1-p)
 trolley.position.x=lot.position.x+wall.position.x
 line.scale.y=133-wall.position.y;line.position.y=218+line.scale.y/2
 }
 if(id===27)door.position.x=-128-350*(1-p)
 if(id===28)windowPane.position.x=70-547*(1-p)
 if(id===30)door.rotation.y=-1.45*p
 }
 return {root,pose}
}

// Morning play table and the journey to the building site.
export function dayToys(id:number,shirt:string,food:number,vehicle:number,milkLeft:boolean){
 const root=new T.Group()
 const cream='#fff1cd',oak='#b9682c',mint='#20b6a8'
 if(id>=37){
 const car=machine(root,vehicle)
 car.frame.scale.setScalar(.79)
 car.frame.rotation.y=-.14
 if(id===39)car.frame.scale.x*=-1
 box(root,'#5f6772',500,-20,0,1120,32,330)
 for(let i=0;i<10;i++)box(root,cream,i*114,0,133,65,3,9)
 const sand=group(root,'Mound',570)
 sand.visible=id===38
 if(sand.visible){
 for(let i=0;i<7;i++)oval(sand,'#edaa4e',0,i*9,0,104-i*12,22,90-i*10)
 if(vehicle===2)for(let i=0;i<14;i++)oval(sand,'#bd8550',i*28-80,8,0,27,23,84)
 }
 if(id!==38){
 const marker=group(root,'Flag',id===39?58:942)
 box(marker,iron,0,110,0,9,221,9)
 for(let i=0;i<4;i++)for(let j=0;j<3;j++)box(marker,(i+j)%2?tire:white,(i*20+11)*(id===39?1:-1),210-j*20,0,20,20,8,1)
 }
 return {root,pose(p:number){
 const lift=id===38&&vehicle===1
 const x=lift?120*Math.min(1,p*3):p*477
 car.frame.position.x=id===39?828-x:170+x
 car.pose(x/.79,lift?Math.max(0,(p-.25)/.75):0,0,lift&&p>.25)
 if(vehicle===0)sand.position.x=530+x*.72
 else sand.scale.y=Math.max(.06,1-p*(lift?3:1))
 }}
 }
 const bear=group(root,'Buddy',500,id===33?14:48,-20)
 const size=id===33?1.81:1.52
 bear.scale.setScalar(size)
 oval(bear,oak,0,46,0,58,61,44)
 for(const a of [-1,1]){
 oval(bear,oak,a*52,163,0,27,28,22)
 oval(bear,'#ffb082',a*52,163,17,16,17,7)
 oval(bear,oak,a*68,65,0,26,29,25)
 oval(bear,oak,a*41,8,32,32,24,29)
 }
 oval(bear,'#c77d39',0,121,0,74,65,56)
 oval(bear,cream,0,102,51,39,27,11)
 for(const a of [-1,1]){
 oval(bear,tire,a*28,135,51,7,9,6)
 oval(bear,white,a*28-2,139,57,2.5,2.5,2)
 oval(bear,'#f78d65',a*46,109,44,10,5,4)
 }
 oval(bear,tire,0,115,63,12,8,6)
 box(bear,id===33?white:'#713916',0,92,63,id===33?60:24,id===33?20:5,6,3)
 if(id===33)for(let j=-2;j<=2;j++)box(bear,'#c3e6e6',j*10,92,67,1,18,1)
 const top=group(bear,'Shirt')
 oval(top,shirt,0,48,1,61,58,49)
 for(const a of [-1,1])oval(top,shirt,a*53,74,3,24,21,32)
 oval(top,cream,0,53,50,14,14,3)
 const brush=group(root,'Brush',500,170,148)
 brush.visible=id===33
 box(brush,mint,103,0,0,292,22,22,9)
 box(brush,cream,-5,17,0,76,22,18)
 for(let i=0;i<7;i++)box(brush,'#82deef',-37+i*11,30,0,9,16,12)
 const bubbles=group(root,'Foam')
 bubbles.visible=id===33
 for(let i=0;i<16;i++)oval(bubbles,white,425+((i*37)%157),172+((i*17)%47),150,6+i%8,6+i%8,6)
 box(root,'#75bfaf',500,-5,0,797,33,326,14)
 if(id===34||id===35){
 box(root,'#ffc573',500,57,135,825,110,192,18)
 box(root,cream,500,116,135,854,19,222,9)
 const snack=(apple:boolean,x:number)=>{
 oval(root,'#61bcee',x,134,125,121,12,94)
 if(apple){
 for(const a of [-1,1])oval(root,'#f04031',x+a*22,201,129,54,67,62)
 box(root,oak,x,273,128,11,48,12).rotation.z=-.32
 oval(root,'#49ad46',x+25,281,130,30,13,10).rotation.z=.48
 oval(root,'#ffbf86',x-39,232,178,11,17,6)
 }else{
 box(root,'#c26d25',x,197,125,153,115,91,17)
 oval(root,'#d28934',x,243,125,93,47,48)
 box(root,cream,x,202,173,126,95,8,4)
 oval(root,cream,x,243,170,77,32,7)
 }
 }
 if(id===34){snack(true,243);snack(false,757)}
 else{
 snack(food===0,milkLeft?757:243)
 const x=milkLeft?243:757
 box(root,white,x,205,125,114,149,95,9)
 shape(root,'#2981ca',[[-56,0],[0,53],[56,0]],0,85,3).position.set(x,278,126)
 box(root,'#2c9ace',x,158,125,115,40,97)
 oval(root,'#2981ca',x,226,175,24,31,4)
 }
 }
 return {root,pose(p:number,offset=0){
 top.visible=id!==32||p>0
 brush.position.x=500+offset*68
 bubbles.scale.y=1+p*.16
 bubbles.children.forEach((o,i)=>o.visible=i<p*16)
 }}
}

// Bulk cement delivery, distinct from the rotating concrete mixer in chapter 3.
export function tanker(parent:G){
 const frame=group(parent,'CementTanker')
 const tires:G[]=[]
 const blue='#0876bc',aqua='#04a7ac',chalk='#fffbed'
 shadow(frame,0,0,279,124)
 box(frame,rim,0,73,0,498,35,136,10)
 box(frame,blue,172,153,0,145,166,147,21)
 box(frame,windowBlue,180,178,0,136,86,152,15)
 box(frame,blue,153,229,0,144,25,159,10)
 box(frame,blue,180,109,0,155,59,150,12)
 box(frame,iron,248,106,0,22,45,154,7)
 box(frame,white,247,146,0,12,14,131)
 oval(frame,sun,148,248,0,16,14,16)
 for(const side of [-1,1]){
 box(frame,blue,161,177,77*side,12,85,6)
 box(frame,'#72c3db',189,180,78*side,8,64,4).rotation.z=-.35
 box(frame,white,159,120,75*side,55,9,6)
 box(frame,iron,-95,254,52*side,308,6,5)
 for(let j=0;j<4;j++)box(frame,iron,-241+j*97,236,52*side,5,41,6)
 }
 for(const x of [-201,-109,176]){
 for(const side of [-1,1]){
 const w=group(frame,'Wheel',x,48,side*65)
 wheel(w,tire,0,0,0,47,31)
 wheel(w,metal,0,0,17*side,31,6)
 wheel(w,blue,0,0,22*side,18,7)
 for(let i=0;i<6;i++)wheel(w,rim,23*Math.cos(i*pi/3),23*Math.sin(i*pi/3),22*side,3,5)
 tires.push(w)
 }
 }
 const barrel=group(frame,'CementTank',-84,170)
 mesh(barrel,new T.CylinderGeometry(75,75,262,40),chalk,0,0,0).rotation.z=pi/2
 for(const i of [-1,1]){
 oval(barrel,chalk,i*131,0,0,40,75,75)
 mesh(barrel,new T.CylinderGeometry(76,76,21,40),aqua,i*103,0,0).rotation.z=pi/2
 wheel(barrel,blue,i*70,0,76,13,6)
 box(barrel,iron,i*76,78,0,56,12,53,5)
 }
 box(barrel,blue,0,2,75,90,43,6,3)
 for(const x of [-25,0,25])box(barrel,white,x,1,80,13,30,4).rotation.z=-.4
 for(let j=0;j<6;j++)box(frame,metal,-251,108+j*25,46,46,5,6)
 for(const x of [-272,-230])box(frame,metal,x,171,46,5,152,6)
 mesh(frame,new T.CylinderGeometry(9,38,44,20),metal,-23,95,0)
 box(frame,aqua,8,70,71,91,15,15)
 batch(frame);batch(barrel)
 return {frame,pose(distance:number){for(const w of tires)w.rotation.z=-distance/47}}
}

export function powerSite(water:boolean,delivery:boolean){
 const root=new T.Group()
 const teal='#138a83',sea='#139fdb',ice='#b9f7fe',pine='#21945f',stone='#8fa9b6',milk='#fffcee'
 const spin:G[]=[],stream:G[]=[],lights:T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>[]=[]
 const base=group(root,'Island',500)
 box(base,'#af6e42',0,-26,0,950,63,345,30)
 box(base,'#96d961',0,1,0,953,43,350,18)
 for(const x of [-402,-340,385,425]){
 const h=x%3?90:124
 box(base,'#a66135',x,48,-95,20,62,22)
 for(let k=0;k<3;k++)mesh(base,new T.ConeGeometry(53-k*8,h*.68,15),k===1?'#38b974':pine,x,h*.58+26*k,-95)
 }
 const truck=delivery?tanker(root):null
 const fill=group(root,'Level')
 const works=group(root,'Plant')
 const gate=group(works,'Gate')
 const wire=group(root,'Wire')
 if(truck){
 box(base,'#596177',0,19,49,962,14,215,6)
 for(let j=-5;j<=5;j++)box(base,milk,j*87,28,127,50,3,8)
 const silo=group(root,'Silo',823,23,-18)
 const c=water?sea:teal
 for(const s of [-1,1])box(silo,iron,s*63,75,0,14,153,14)
 mesh(silo,new T.CylinderGeometry(90,90,207,36),milk,0,220,0)
 mesh(silo,new T.CylinderGeometry(90,24,66,36),c,0,84,0)
 mesh(silo,new T.CylinderGeometry(45,94,35,36),c,0,341,0)
 for(const j of [126,312])mesh(silo,new T.CylinderGeometry(92,92,16,36),c,0,j,0)
 box(silo,rim,0,220,90,47,158,12,6)
 fill.position.set(823,171,82)
 box(fill,sun,0,70,0,29,140,7)
 const hose=new T.CatmullRomCurve3([new T.Vector3(515,88,108),new T.Vector3(566,40,148),new T.Vector3(704,51,124),new T.Vector3(735,172,17),new T.Vector3(745,290,0)])
 mesh(wire,new T.TubeGeometry(hose,32,9,10,false),teal,0,0,0)
 }else{
 const hut=group(base,'PowerHouse',287,25,16)
 hut.rotation.y=-.24
 box(hut,'#ffd684',0,68,0,196,135,145,8)
 shape(hut,milk,[[-98,132],[0,194],[98,132]],0,136,2)
 for(const s of [-1,1])box(hut,'#ea5334',s*53,164,0,137,18,174,6).rotation.z=-.54*s
 box(hut,teal,0,45,76,49,88,9)
 for(const x of [-59,59]){
 box(hut,milk,x,82,75,50,65,9)
 const light=box(hut,windowBlue,x,82,83,40,55,7)
 light.material=light.material.clone();lights.push(light)
 box(hut,white,x,82,90,4,56,4)
 }
 for(const x of [524,621]){
 box(root,iron,x,88,45,9,135,8)
 box(root,iron,x,157,45,43,7,6)
 }
 const cable=new T.CatmullRomCurve3([new T.Vector3(419,178,40),new T.Vector3(470,144,44),new T.Vector3(524,160,45),new T.Vector3(573,144,44),new T.Vector3(621,160,45),new T.Vector3(701,125,36)])
 mesh(root,new T.TubeGeometry(cable,27,3,8,false),rim,0,0,0)
 for(let i=0;i<5;i++)oval(wire,sun,0,0,0,8,8,8)
 if(!water){
 for(const [x,h,z] of [[149,192,-66],[469,213,-90],[310,272,83]]){
 const turbine=group(works,'WindTurbine',x,22,z)
 mesh(turbine,new T.CylinderGeometry(9,21,h,28),milk,0,h/2,0)
 mesh(turbine,new T.CylinderGeometry(24,34,41,28),teal,0,21,0)
 box(turbine,teal,0,h,0,48,41,67,14)
 const rotor=group(turbine,'Rotor',0,h,42)
 spin.push(rotor)
 for(let j=0;j<3;j++){
 const blade=group(rotor,'Blade')
 blade.rotation.z=j*2*pi/3
 shape(blade,milk,[[-5,0],[-16,h*.18],[-5,h*.48],[4,h*.48],[8,h*.17],[5,0]],0,8,2)
 box(blade,'#f8902d',0,h*.438,6,13,14,4)
 }
 oval(rotor,teal,0,0,8,22,22,20);oval(rotor,sun,0,0,23,11,11,8)
 }
 }else{
 box(base,sea,-210,24,97,432,17,158,7)
 box(works,stone,294,131,-48,438,223,106,13)
 box(works,sea,295,243,-80,380,17,106,6)
 for(const x of [98,214,380,491])box(works,'#bfd0da',x,147,5,33,259,87,8)
 box(works,iron,295,262,0,470,21,73,6)
 for(let j=0;j<11;j++)box(works,sun,81+43*j,290,4,6,49,7)
 box(works,sun,295,312,4,445,7,7)
 box(works,rim,297,157,10,124,176,18)
 for(let i=0;i<6;i++)box(gate,teal,296,85+i*29,35,127,27,14)
 for(let i=0;i<16;i++){
 const drop=oval(works,i%3?sea:ice,242+(i*37)%106,102,69,13,31,15)
 stream.push(drop)
 }
 const rotor=group(works,'WaterTurbine',296,112,120)
 spin.push(rotor)
 for(let i=0;i<8;i++){
 const blade=group(rotor,'Paddle')
 blade.rotation.z=i*pi/4
 box(blade,'#e89022',0,41,0,14,79,18)
 box(blade,sun,0,72,0,36,19,46)
 }
 mesh(rotor,new T.TorusGeometry(61,7,12,40),iron,0,0,26)
 wheel(rotor,teal,0,0,27,23,23)
 }
 }
 root.traverse(o=>{if(o instanceof T.Mesh&&!o.material.isShaderMaterial){o.castShadow=true;o.receiveShadow=true}})
 function pose(stage:number,p:number,speed:number,angle:number){
 if(truck){
 const travel=stage?1:p
 truck.frame.scale.setScalar(.8)
 truck.frame.position.set(260+travel*228,28,50)
 truck.pose(285*travel)
 wire.visible=stage>0
 fill.scale.y=stage>1?1:stage===1?Math.max(.01,p):.01
 return
 }
 works.scale.y=stage===2?.12+.88*p:1
 const active=stage===4&&speed>0
 gate.position.y=stage===3?p*75:active?speed*40:0
 spin.forEach((r,i)=>r.rotation.z=-angle*(1+.07*i)-(stage===3&&!water?p*2:0))
 stream.forEach((o,i)=>{o.visible=active;o.position.y=193-((i*39+angle*105)%160)})
 wire.visible=active
 wire.children.forEach((o,i)=>{
 const t=((i/5+angle*.29)%1)
 o.position.set(425+t*275,150+12*Math.cos(t*5*pi),62)
 })
 for(const l of lights){
 l.material.color.set(active?'#ffdf4a':windowBlue)
 l.material.emissive.set(active?'#ffb700':'#000000')
 }
 }
 return {root,pose}
}

export function riverModel(){
 const root=new T.Group(),land=group(root,'River'),crane=group(root,'Tower crane'),truck=group(root,'Delivery truck'),hook=group(crane,'Trolley')
 const blue='#1970b1',cream='#fff6d9',teal='#078b89',pine='#48ab56'
 // Far bank and cloud banks sit behind the playable silhouette.
 for(let i=0;i<15;i++){
 const x=(i-7)*139
 oval(land,i%2?'#7bc9b1':'#91d9c7',x,-176-(i*53%74),-500,145,131+i*13%55,35)
 oval(land,i%2?'#74be78':'#94d96b',x-30,-138-(i*41%45),-314,125,92,32)
 }
 oval(land,'#ffdb4a',356,138,-394,46,46,46)
 for(const [x,y] of [[-255,160],[54,91],[420,68],[-513,70]]){
 for(const [u,v,r] of [[-52,0,28],[0,11,46],[43,0,32],[76,-6,18]])
 oval(land,'#fffcf1',x+u,y+v,-270,r,r*.66,r*.83)
 }
 for(const x of [228,268]){
 strut(land,blue,x-11,114,x,107,-219,4,5)
 strut(land,blue,x,107,x+11,114,-219,4,5)
 }
 box(land,'#34c8e5',0,-215,0,2800,110,2200,12)
 for(let i=0;i<34;i++)box(land,'#a1f5ff',i*137%440-220,-159,(i*53)%690-280,18+i%4*12,3,5)
 for(const j of [-1,1]){
 box(land,'#c77d4b',j*810,-210,0,1200,244,410,26)
 box(land,'#8dcc47',j*810,-94,0,1200,37,410,16)
 box(land,'#525e79',j*810,-84,0,1200,32,132)
 for(let i=0;i<9;i++)box(land,white,j*(240+64*i),-67,0,34,3,6)
 for(let i=0;i<4;i++){
 const x=j*(248+102*i)
 box(land,'#875236',x,-50,-151,18,78,16)
 oval(land,i%2?pine:'#91c835',x,-2+i%2*22,-151,38,57+i%2*16,35)
 for(let a=0;a<4;a++)oval(land,i%2?'#218e64':pine,x+a*18-24,-67,128,20,12+a%2*10,21)
 }
 }
 for(const x of [-70,70]){
 box(land,'#9baec4',x,-135,0,36,78,109)
 box(land,cream,x,-116,0,68,23,158)
 box(land,teal,x,-158,0,63,21,140)
 }
 // Little depot across the river
 box(land,cream,393,-24,-124,143,110,87,9)
 box(land,teal,394,-41,-76,68,75,10)
 box(land,red,393,36,-124,164,21,116,9)
 for(let i=0;i<7;i++)box(land,i%2?white:red,327+i*22,14,-64,22,27,24,7)
 wheel(land,blue,393,56,-65,26,12)
 box(land,white,393,56,-57,29,8,6);box(land,white,393,56,-57,8,29,6)
 for(const x of [-445,-395])box(crane,sun,x,58,0,14,261,38)
 for(let i=0;i<5;i++)strut(crane,gold,-445,-61+i*48,-395,-13+i*48,0,10,20)
 box(crane,iron,-420,-51,0,110,42,103,10)
 box(crane,sun,-140,190,0,716,12,50)
 box(crane,sun,-140,157,0,716,12,50)
 for(let i=0;i<17;i++)strut(crane,i%2?gold:sun,-494+i*41,i%2?190:157,-453+i*41,i%2?157:190,0,8,17)
 box(crane,iron,-478,145,0,53,70,72)
 box(crane,sun,-398,127,0,95,87,84,10)
 box(crane,windowBlue,-391,130,44,68,53,5,7)
 box(crane,cream,-395,170,0,108,12,98)
 box(hook,iron,0,153,18,66,26,57)
 for(const x of [-20,20])wheel(hook,sun,x,157,51,12,8)
 const cable=box(hook,rim,0,0,0,6,1,7,0)
 const magnet=group(hook,'Magnet')
 box(magnet,gold,0,0,0,66,25,55)
 for(let i=-1;i<2;i++)strut(magnet,rim,i*19-6,-9,i*19+6,9,29,7,4)
 const flags=group(root,'Opening flags')
 for(const x of [-199,199]){
 box(flags,cream,x,-28,-73,6,106,6)
 oval(flags,sun,x,25,-73,7,7,7)
 box(flags,red,x+23,6,-73,44,26,6,3)
 wheel(flags,white,x+22,7,-69,7,5)
 }
 const pieces=[blue,teal,'#ed6742'].map(c=>{
 const b=group(root,'Span')
 box(b,c,0,-4,0,139,34,140,7)
 box(b,iron,0,14,0,139,12,132)
 for(const j of [-1,1]){
 box(b,white,34*j,21,0,35,2,6)
 wheel(b,metal,j*49,-4,71,7,4)
 }
 batch(b);return b
 })
 box(truck,rim,0,32,0,189,20,83)
 box(truck,sun,54,70,0,76,79,79,11)
 box(truck,windowBlue,59,84,0,64,41,82,8)
 box(truck,white,54,111,0,83,11,87)
 box(truck,red,-43,73,0,116,89,84,10)
 box(truck,cream,-43,74,43,99,71,5,6)
 box(truck,metal,94,37,0,16,14,85)
 wheel(truck,white,83,54,41,7,6)
 const tires=[-65,61].map(x=>{
 const t=group(truck,'Axle',x,24,0)
 wheel(t,tire,0,0,0,25,101);wheel(t,metal,0,0,51,15,8);wheel(t,blue,0,0,56,7,5)
 box(t,white,0,10,57,4,6,3);return t
 })
 batch(land);batch(crane);batch(truck)
 return {root,update(step:number,x:number,y:number){
 flags.visible=step>=9;crane.visible=step<9;truck.visible=step>=9
 truck.position.set(x,-67,0);tires.forEach(t=>t.rotation.z=-x/25)
 hook.position.x=x
 if(step<9){magnet.position.y=y+33;cable.scale.y=110-y;cable.position.y=(y+177)/2}
 pieces.forEach((b,i)=>{const past=step>=3*i+3;b.visible=step>=3*i;b.position.set(past?-140+i*140:x,past?-88:y,0)})
 }}
}

// Fire station practice garden. All targets share one silhouette per round.
export function stationGarden(){
 const root=new T.Group(),park=group(root,'Garden'),car=group(root,'Fire engine',-292,-145,0)
 const ruby='#e7232b',sky='#0064e7',grass='#57b750',ivory='#fff4d2'
 box(park,'#95d44d',0,-195,-30,2600,110,1000)
 box(park,'#828ba1',-535,-139,0,980,9,225)
 for(let i=0;i<10;i++)box(park,white,-84-i*66,-133,94,41,3,7)
 for(let i=0;i<16;i++){
 const x=-900+i*120
 oval(park,'#7ec9af',x,-123,-330,149,120+38*(i%3),40)
 oval(park,i%2?'#5aa96a':'#84c959',x,-100,-233,98,62+i%3*25,33)
 }
 for(const x of [-365,75,465]){
 for(const [u,v,r] of [[0,0,53],[-47,-9,32],[45,-11,39]])oval(park,'#fffef1',x+u,138+v,-215,r,r*.57,r*.5)
 }
 for(let i=0;i<22;i++){
 const x=-680+i*70
 box(park,ivory,x,-95,-133,50,98,16,10)
 oval(park,grass,x,-119,-103,46,29,22)
 }
 for(const y of [-100,-68])box(park,white,0,y,-151,2000,13,10)
 box(park,'#ffe0a6',-389,-14,-182,314,240,120,15)
 box(park,'#bb5735',-389,111,-182,349,32,154,11)
 box(park,'#335472',-380,-58,-112,227,166,15,12)
 for(let i=0;i<4;i++)box(park,'#597c91',-380,14-i*30,-102,219,24,12)
 wheel(park,ivory,-380,69,-109,37,20)
 shape(park,ruby,[[-404,65],[-395,86],[-389,76],[-377,98],[-357,68],[-360,56],[-370,46],[-390,46],[-401,54]],-93,7,1)
 shape(park,sun,[[-390,57],[-380,77],[-369,57],[-374,49],[-385,49]],-87,6,1)
 // Vehicle wheels, equipment lockers, rolled hose, ladder and cab
 box(car,rim,0,50,0,350,36,105,11)
 box(car,ruby,-61,101,0,228,94,106,12)
 box(car,ruby,111,109,0,124,120,108,16)
 box(car,windowBlue,123,134,0,105,57,111,11)
 box(car,white,111,169,0,132,14,119,7)
 box(car,metal,171,51,0,31,24,116)
 box(car,sun,176,77,0,13,17,97)
 box(car,white,0,78,54,346,14,4)
 box(car,metal,-118,114,55,86,63,10)
 for(let i=0;i<5;i++)box(car,iron,-118,93+10*i,62,71,4,4)
 for(const [r,z,c] of [[45,58,rim],[38,62,ivory],[30,66,gold],[24,70,white],[15,74,ruby]] as const)wheel(car,c,-15,104,z,r,9)
 for(const x of [-116,113]){
 wheel(car,tire,x,40,0,42,125);wheel(car,metal,x,40,66,26,9);wheel(car,ruby,x,40,72,15,9)
 for(let j=0;j<6;j++)wheel(car,white,x+20*Math.cos(j*pi/3),40+20*Math.sin(j*pi/3),73,3,4)
 }
 for(const y of [163,185])box(car,metal,-72,y,21,209,7,33)
 for(let i=0;i<8;i++)box(car,white,-162+i*26,174,21,6,25,16)
 box(car,ruby,127,186,1,38,23,52,9)
 box(car,white,116,106,60,34,8,5);box(car,white,116,106,60,8,34,5)
 const cannon=group(root,'Water pipe',-241,53,15)
 wheel(car,iron,51,196,15,20,42)
 box(cannon,iron,44,0,0,99,19,24)
 box(cannon,sun,91,0,0,27,28,31)
 const toys=[ruby,sky].map(c=>{
 const base=group(root,'Target'),ball=group(base,'Ball'),flower=group(base,'Flower')
 oval(base,'#73b83e',0,-138,0,89,3,64)
 box(base,'#a05733',0,-116,0,125,49,76,16)
 box(base,'#ed954a',0,-95,0,147,19,91,8)
 oval(ball,c,0,0,0,81,81,81)
 oval(ball,'#fff3ec',-27,40,62,13,8,6)
 box(flower,'#27844d',0,-70,0,13,77,12)
 for(const j of [-1,1])oval(flower,'#39a351',25*j,-66,8,30,13,13).rotation.z=j*.35
 for(let i=0;i<8;i++)oval(flower,c,50*Math.cos(i*pi/4),50*Math.sin(i*pi/4),0,34,34,21)
 wheel(flower,sun,0,0,22,32,14)
 for(const j of [-1,1])wheel(flower,rim,12*j,4,32,4,5)
 for(let i=-2;i<=2;i++)wheel(flower,rim,4*i,-12+i*i,32,2.6,5)
 batch(base);batch(flower)
 return {base,ball,flower}
 })
 const drops=Array.from({length:38},(_,i)=>oval(root,i%4?'#13b6ff':'#d4fcff',0,0,110,8,6,6))
 batch(park);batch(car)
 return {root,paint(options:string[],flowers:boolean,hit:number,time:number){
 const dest=options.length===1?224:hit===0?90:360
 const angle=Math.atan2(58,dest+241)
 cannon.rotation.z=hit<0?.34:angle
 const start=-241+99*Math.cos(angle),h=53+99*Math.sin(angle)+14
 drops.forEach((o,i)=>{
 const u=(i/38+time*1.24)%1
 o.visible=hit>=0&&time<1.45&&u<=time*2.2
 o.position.set(start+(dest-start)*u,h*(1-u)+4*105*u*(1-u)+Math.sin(i*43)*6,110)
 })
 toys.forEach(({base,ball,flower},j)=>{
 const i=options.indexOf(j?'blue':'red')
 base.visible=i>=0;ball.visible=!flowers;flower.visible=flowers
 base.position.x=options.length===1?224:i===0?90:360
 const active=hit===i&&i>=0
 ball.position.y=active?Math.abs(Math.sin(Math.max(0,time-.44)*6))*Math.max(0,1.7-time)*62:0
 flower.scale.setScalar(active?1+Math.min(.22,Math.max(0,time-.44)*.32):1)
 flower.rotation.z=active?.16*Math.sin(time*8)*Math.max(0,1.6-time):0
 })
 }}
}

export function orchardModel(){
 const root=new T.Group(),land=group(root,'Orchard'),tractor=group(root,'Orchard tractor'),axles:T.Group[]=[]
 const leaf='#38a453',lime='#93ce37',cream='#fff4ce',wood='#a05124',blue='#0969de',ruby='#ec2533'
 box(land,'#9dd344',0,-190,0,2600,96,1300)
 box(land,'#dfaa67',-573,-143,0,1130,7,207)
 for(let i=0;i<24;i++){
 const x=i*89-930
 oval(land,'#8ac6a0',x,-132,-470,180,122+i%4*31,56)
 oval(land,'#69b355',x,-118,-310,95,65+i%3*28,41)
 box(land,cream,x,-95,-212,21,104,16)
 oval(land,leaf,x,-133,-163,60,32,28)
 }
 for(const y of [-113,-71])box(land,cream,0,y,-220,2200,15,10)
 for(const x of [-120,466,-548]){
 for(const [u,v,r] of [[0,0,59],[-51,-11,31],[50,-13,44]])oval(land,'#fffcf4',x+u,111+v,-370,r,r*.55,r*.65)
 }
 oval(land,'#ffdb63',286,108,-395,46,46,46)
 box(land,'#d34932',-394,-30,-280,245,186,120,8)
 shape(land,'#b53728',[[-516,59],[-394,144],[-272,59]],-274,107)
 for(const j of [-1,1])strut(land,cream,-394,150,-394+j*140,50,-270,18,158)
 box(land,cream,-394,-46,-209,123,146,11)
 box(land,wood,-394,-47,-200,106,131,9)
 for(const j of [-1,1])strut(land,cream,-394-j*47,8,-394+j*47,-106,-192,10,9)
 wheel(land,cream,-394,83,-213,29,12);wheel(land,windowBlue,-394,83,-204,21,10)
 // Cab, exhaust, steering wheel and deep tread.
 box(tractor,iron,0,60,0,294,44,97)
 box(tractor,leaf,22,95,0,258,61,111,14)
 box(tractor,windowBlue,-64,168,0,119,100,101,16)
 for(const x of [-117,-69,-11])box(tractor,leaf,x,170,52,9,110,9)
 box(tractor,leaf,-66,222,0,154,20,128,10)
 box(tractor,gold,-104,240,0,27,18,30,7)
 box(tractor,iron,89,142,-25,15,94,16)
 box(tractor,rim,92,186,-25,21,17,21)
 box(tractor,sun,75,101,56,143,15,5)
 box(tractor,rim,149,91,0,15,55,93)
 box(tractor,metal,158,59,0,36,20,118)
 wheel(tractor,cream,132,110,56,12,9)
 for(const [x,r] of [[-88,72],[97,48]]){
 const a=group(tractor,'Tread',x,r,0);axles.push(a)
 wheel(a,tire,0,0,0,r-4,131);wheel(a,sun,0,0,67,r*.62,10);wheel(a,gold,0,0,75,r*.38,10);wheel(a,metal,0,0,83,r*.19,8)
 for(let i=0;i<16;i++){
 const t=i*pi/8
 box(a,rim,(r-4)*Math.cos(t),(r-4)*Math.sin(t),0,11,r*.24,138,3).rotation.z=t
 }
 batch(a)
 }
 const tree=group(root,'Tree')
 box(tree,wood,212,-36,-93,49,207,55,18)
 for(const j of [-1,1])strut(tree,wood,212,-56,212+122*j,72,-91,22,31)
 for(const [x,y,r] of [[76,45,113],[340,45,113],[214,96,120],[205,28,78]]){
 oval(tree,leaf,x,y,-104,r,r*.87,44)
 oval(tree,'#67b747',x-10,y+26,-115,r*.96,r*.86,43)
 }
 function apple(p:G,x:number,y:number,z:number,r:number){
 const g=group(p,'Apple',x,y,z)
 for(const j of [-1,1])oval(g,ruby,j*17,0,0,54,64,57)
 strut(g,wood,0,48,-9,86,0,10,10)
 oval(g,leaf,20,77,1,27,11,9).rotation.z=.43
 oval(g,'#ffb59e',-33,29,47,8,14,6).rotation.z=-.4
 batch(g);g.scale.setScalar(r);return g
 }
 const crate=group(root,'Picking tray',-225,3,96)
 box(crate,wood,0,9,-28,166,51,58,7)
 for(const y of [0,22])box(crate,'#ffac3c',0,y,55,170,17,12,4)
 for(const x of [-70,70])box(crate,wood,x,12,61,13,47,11)
 const harvest=[apple(root,-265,52,105,.53),apple(root,-189,40,105,.32)]
 const items=[73,350].map(x=>{
 const slot=group(root,'Plot',x,0,0)
 oval(slot,'#80b837',0,-139,0,110,4,72)
 const pot=group(slot,'Pot',0,-137,0)
 mesh(pot,new T.CylinderGeometry(80,55,111,32),'#db6e36',0,56,0)
 mesh(pot,new T.CylinderGeometry(90,90,24,32),'#ff9956',0,113,0)
 mesh(pot,new T.CylinderGeometry(84,84,6,32),'#70351e',0,126,0)
 const shoot=group(pot,'Shoot',0,128,0)
 box(shoot,leaf,0,24,0,8,51,9)
 for(const j of [-1,1])oval(shoot,j===1?lime:leaf,j*21,40,0,29,13,15).rotation.z=j*.55
 const seed=oval(slot,cream,0,0,0,12,18,12)
 const fruit=apple(slot,0,0,0,1)
 const cans=[ruby,blue].map(c=>{
 const can=group(slot,'Can')
 box(can,c,0,0,0,110,112,87,17)
 strut(can,c,-44,-25,-104,41,0,20,31)
 wheel(can,c,-105,42,0,19,39)
 for(let i=0;i<10;i++)wheel(can,c,54+33*Math.sin(i*pi/9),35*Math.cos(i*pi/9),0,10,18)
 wheel(can,cream,0,1,44,25,6)
 oval(can,'#20bfee',0,0,49,12,17,4)
 batch(can);return can
 })
 const baskets=[ruby,blue].map(c=>{
 const b=group(slot,'Basket',0,-78,0)
 box(b,c,0,0,0,183,103,109,18)
 box(b,c,0,49,0,201,23,120,9)
 for(let i=-2;i<=2;i++)box(b,cream,i*32,-3,56,13,51,5)
 batch(b);return b
 })

 return {slot,pot,shoot,fruit,seed,cans,baskets}
 })
 const drops=Array.from({length:22},()=>oval(root,'#0fafff',0,0,60,5,9,6))
 batch(tree);batch(land);batch(tractor)
 return {root,paint(n:number,options:string[],hit:number,t:number,travel:number,firstBig:boolean){
 const drive=n===0,plant=n>=1&&n<=4,water=n===5||n===6,pick=n===7||n===8
 const a=Math.min(1,t*1.45)
 tree.visible=pick
 crate.visible=n>=7
 const first=firstBig?0:1
 harvest.forEach((m,j)=>{
 m.visible=(n===8&&j===first)||n===9
 const startX=j?-189:-265,startY=j?40:52
 const f=n===9&&hit>=0?a:0
 const endX=(hit===0?73:350)+(j?41:-36)
 m.position.set(startX+(endX-startX)*f,startY+(-14-startY)*f+126*Math.sin(pi*f),105-101*f)
 })
 tree.position.x=n===8?-17:0
 tractor.position.set(drive?-320+travel*635:-296,-137,0)
 axles.forEach((g,i)=>g.rotation.z=drive?-travel*635/(i?48:72):0)
 drops.forEach((d,i)=>{
 const u=(t*1.7+i/22)%1
 d.visible=water&&hit>=0&&t>.22&&t<1.45
 d.position.set((hit===0?73:350)-44+u*48+Math.sin(i*4)*10,53-134*u,70)
 })
 items.forEach(({pot,shoot,fruit,seed,cans,baskets},i)=>{
 const big=options[i]==='big',active=hit===i
 pot.visible=plant||water
 const size=water?.53:big?1.3:.76
 pot.scale.setScalar(size)
 shoot.visible=water
 shoot.scale.setScalar(active?.46+Math.min(1,t*.68):.46)
 seed.visible=plant&&n>=3&&active&&t<.68
 seed.position.y=150+(-137+size*126-150)*a
 const startSize=big?1.18:.62
 fruit.visible=pick;fruit.scale.setScalar(startSize+(active?a:0)*((big?.53:.32)-startSize))
 fruit.position.set(active?((big?-265:-189)-(i?350:73))*a:0,active?(big?52:40)*a+130*Math.sin(pi*a):0,105)
 for(const j of [0,1]){
 const show=options[i]===(j?'blue':'red')
 const c=cans[j]
 c.visible=water&&show;c.position.set(42,61,0);c.rotation.z=active&&water?.64*Math.sin(Math.min(pi,t*2)):0
 baskets[j].visible=n===9&&show

 }
 })
 }}
}

// Side-on toy railway and airfield, sharing the loading platform.
export function cargoWorld(air:boolean){
 const root=new T.Group(),yard=group(root,'Terminal'),car=group(root,air?'Airplane':'Locomotive')
 const navy='#17436c',sky='#2693d3',green='#0d9d55',yellow='#ffd219',cream='#fff8df',ruby='#f13832'
 const axles:T.Group[]=[],fans:T.Group[]=[]
 box(yard,'#8bcf56',0,-205,0,3000,100,1700)
 for(let i=0;i<16;i++){
 const x=i*155-1000
 oval(yard,'#85c9b4',x,-155,-440,166,145+i%4*29,71)
 oval(yard,'#68b565',x,-112,-290,124,72+18*(i%3),43)
 }
 for(const x of [-490,-135,295,590])for(const [u,v,r] of [[-33,0,37],[4,11,51],[49,0,31]])oval(yard,cream,x+u,109,-330,r,r*.55,36)
 oval(yard,'#ffda51',122,132,-343,42,42,42)
 for(const x of [-520,455]){
 box(yard,cream,x,-47,-193,65,248,63)
 box(yard,navy,x,80,-192,122,18,92)
 box(yard,sky,x,107,-190,108,45,83)
 for(let j=-1;j<2;j++)box(yard,navy,x+j*37,107,-146,7,43,8)
 box(yard,cream,x,137,-189,139,20,103)
 box(yard,ruby,x,153,-189,18,17,22)
 }
 if(air){
 box(yard,'#536378',0,-154,0,2600,9,290)
 for(let i=-11;i<=11;i++)box(yard,cream,92*i,-148,97,52,3,15)
 }else{
 for(let i=-16;i<=16;i++)box(yard,'#85523c',i*48,-151,0,32,15,168)
 for(const z of [-54,54])box(yard,metal,0,-140,z,2300,13,14)
 box(yard,'#ffe2a2',-295,-33,-170,316,195,93)
 box(yard,ruby,-295,73,-170,365,26,143,10)
 for(const x of [-377,-212])box(yard,navy,x,-58,-121,87,127,12)
 wheel(yard,navy,-295,83,-100,48,12);wheel(yard,cream,-295,83,-92,40,8)
 strut(yard,navy,-295,83,-295,110,-85,5,4);strut(yard,navy,-295,83,-277,70,-85,5,4)
 }
 const base=group(yard,'Bays')
 for(const x of [68,343]){
 box(base,'#d3a467',x,-119,0,238,65,122,16)
 box(base,cream,x,-83,0,249,20,134,8)
 for(let j=-2;j<=2;j++)box(base,'#a87042',x+j*40,-118,62,17,29,8)
 }
 function axle(x:number,y:number,r:number,z=54){
 const a=group(car,'Wheel',x,y,z);axles.push(a)
 wheel(a,rim,0,0,0,r,25);wheel(a,metal,0,0,15,.76*r,9)
 wheel(a,air?navy:ruby,0,0,20,.58*r,6)
 for(let j=0;j<6;j++)wheel(a,cream,r*.4*Math.sin(j*pi/3),r*.4*Math.cos(j*pi/3),25,r*.072,4)
 batch(a)
 }
 function aircraft(p:G,c:string){
 oval(p,cream,5,0,0,194,62,62)
 oval(p,c,0,-23,0,175,45,59)
 shape(p,c,[[-180,5],[-205,97],[-170,98],[-98,12]],0,21,7)
 strut(p,c,-175,7,-216,-5,37,14,85)
 for(const x of [-84,-42,0,42,84])wheel(p,navy,x,15,59-Math.abs(x)*.08,13,8)
 box(p,navy,129,23,41,44,27,17,8)
 box(p,c,-18,-22,90,133,18,119,8).rotation.z=.13
 oval(p,c,-2,-35,133,53,23,25)
 box(p,iron,-7,-77,0,11,48,14)
 box(p,iron,123,-63,0,10,55,13)
 const fan=group(p,'Propeller',197,-1,0)
 for(const j of [-1,1])oval(fan,navy,0,j*33,0,10,39,9)
 wheel(fan,gold,0,0,10,14,28)
 batch(p);return fan
 }
 if(air){
 fans.push(aircraft(car,sky));axle(-7,-92,22,0);axle(123,-96,18,0)
 }else{
 box(car,navy,6,42,0,389,31,98)
 box(car,ruby,47,111,0,194,94,99,31)
 box(car,sky,-87,126,0,128,140,117,16)
 box(car,navy,-90,147,60,79,65,8,11)
 box(car,cream,-90,147,67,7,65,5)
 box(car,navy,-91,204,0,158,22,142,10)
 box(car,navy,92,177,0,32,67,39)
 box(car,gold,92,212,0,55,19,55,7)
 box(car,gold,3,166,0,34,28,33)
 box(car,cream,58,110,51,159,12,6)
 wheel(car,yellow,144,116,0,18,86)
 box(car,ruby,180,58,0,38,16,121)
 for(const x of [-115,-20,75])axle(x,40,41)
 axle(149,24,24)
 batch(car)
 }
 const rack=group(car,'Freight')
 box(rack,navy,0,0,0,176,45,26,9)
 for(let i=0;i<9;i++)box(rack,i%2?gold:yellow,(i-4)*18,2,16,12,21,7)
 rack.position.set(air?-43:-2,air?-12:72,air?163:91)
 function cargo(kind:string,w:string,slot:T.Group){
 const count=w==='two'?2:1
 const c=w==='red'?ruby:w==='blue'?sky:w==='green'?green:w==='yellow'?yellow:'#e99031'
 if(kind==='Jet'||kind==='Plane'){
 const body=group(slot,'Plane')
 const f=aircraft(body,c);f.rotation.z=.45
 body.scale.setScalar(w==='small'?.28:.49)
 return
 }
 for(let i=0;i<count;i++){
 const x=count===1?0:i?55:-55
 if(kind==='Fruit'){
 for(const j of [-1,1])oval(slot,ruby,x+j*11,0,0,35,43,37)
 strut(slot,'#714322',x,31,x-5,60,0,7,9)
 oval(slot,green,x+12,51,1,19,9,6).rotation.z=.42
 oval(slot,cream,x-20,20,34,5,8,3)
 }else if(['Pack','Bag','Luggage'].includes(kind)){
 box(slot,navy,x,42,0,43,35,14)
 box(slot,c,x,-1,0,83,87,46,13)
 for(const j of [-1,1]){
 box(slot,cream,x+j*21,0,25,8,84,5)
 wheel(slot,navy,x+j*26,-48,0,9,24)
 }
 }else{
 box(slot,c,x,0,0,89,84,66,6)
 box(slot,cream,x,0,0,18,86,69)
 box(slot,cream,x,0,0,92,15,69)
 }
 }
 batch(slot)
 }
 const slots=[group(root,'Left'),group(root,'Right')]
 let last=''
 batch(yard);batch(base)
 return {root,paint(kind:string,options:string[],hit:number,time:number,travel:number,n:number){
 const driving=kind==='drive',compare=kind==='Jet'||kind==='Plane'
 car.visible=!compare
 base.position.x=compare?-205.5:0
 const key=kind+options.join()
 if(last!==key){
 for(let i=0;i<2;i++){
 const s=slots[i]
 s.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose()});s.clear()
 if(!driving)cargo(kind,options[i],s)
 }
 last=key
 }
 base.visible=!driving
 const f=driving?travel:0
 car.position.set(-276+f*550,air?-34+Math.max(0,f-.22)*178:-132,0)
 car.rotation.z=air?.17*Math.sin(f*pi):0
 fans.forEach(a=>a.rotation.x=f*51)
 axles.forEach(a=>a.rotation.z=-f*15)
 const u=Math.min(1,time*1.25)
 rack.visible=driving||n>0||hit>=0&&u>.7
 rack.children.forEach((o,i)=>o.visible=i===0||i<=n+Number(hit>=0&&u>.7))
 slots.forEach((s,i)=>{
 s.visible=!driving
 const x=(i===0?68:343)+base.position.x,v=hit===i?u:0
 const flying=compare
 const scale=kind==='Parcel'?(options[i]==='small'?.76:1.52):1
 s.scale.setScalar(scale*(1-v*(flying?.2:.91)))
 const floor=-73+scale*(kind==='Fruit'?43:kind==='Parcel'||kind==='Case'||kind==='Carton'?42:57)
 s.position.set(x+v*((flying?770:-277)-x),flying?4+v*250+145*Math.sin(pi*v):floor+v*(-40-floor)+134*Math.sin(pi*v),180*v)
 if(v===1)s.visible=false
 })
 }}
}

// Harbor diorama. Cargo is moved by the same trolley transform as the hook.
export function harborModel(){
 const root=new T.Group(),coast=group(root,'Breakwater'),pier=group(root,'Pier'),ship=group(root,'Shanshan Express'),hoist=group(pier,'Gantry')
 const cream='#fff5ce',navy='#155077',teal='#09a995',orange='#ff702c',ruby='#ed333b',pine='#24a156',blue='#2182ea'
 box(coast,'#2dc4dc',0,-221,0,2700,110,1800)
 for(let i=0;i<46;i++)box(coast,'#acf5fc',-720+i*291%1570,-165,-410+i*71%983,20+i%5*11,3,5)
 for(let i=0;i<18;i++){
 const x=-1130+i*134
 oval(coast,'#70baba',x,-168,-530,176,64+28*(i%4),50)
 oval(coast,'#49aa81',x,-158,-436,106,48+15*(i%3),33)
 }
 for(const x of [-476,-71,388]){
 for(const [dx,y,r] of [[-42,6,29],[0,16,46],[49,0,35]])oval(coast,'#fffdf1',x+dx,110+y,-360,r,r*.53,r*.55)
 }
 oval(coast,'#ffdb48',485,115,-305,51,51,51)
 // Lighthouse
 oval(coast,'#73949f',428,-153,-367,110,45,75)
 mesh(coast,new T.CylinderGeometry(22,37,150,24),cream,428,-46,-367)
 mesh(coast,new T.CylinderGeometry(27,31,40,24),ruby,428,-32,-367)
 box(coast,navy,428,32,-367,70,11,60)
 box(coast,sun,428,54,-367,37,37,39)
 mesh(coast,new T.ConeGeometry(39,32,16),ruby,428,85,-367)
 box(pier,'#866347',-634,-141,0,1320,90,165)
 box(pier,'#e9be82',-634,-90,0,1320,22,173)
 for(let i=-6;i<6;i++){
 const x=-475+i*89
 box(pier,'#a17d54',x,-141,82,39,92,24)
 wheel(pier,rim,x,-135,106,23,15);wheel(pier,'#a17d54',x,-135,115,11,7)
 }
 for(const x of [-473,30]){
 box(pier,navy,x,35,-83,23,264,31)
 box(pier,sun,x,-70,-83,67,33,63)
 for(let j=0;j<7;j++)strut(pier,sun,x-10,-45+j*30,x+10,-26+j*30,-66,7,5)
 }
 for(const y of [159,191])box(pier,sun,-61,y,0,885,10,60)
 for(let i=0;i<24;i++)strut(pier,gold,-505+i*37,i%2?158:191,-468+i*37,i%2?191:158,-5,8,20)
 box(pier,orange,28,114,-58,80,78,71)
 box(pier,windowBlue,28,118,-21,62,48,8)
 box(pier,cream,28,150,-58,97,10,85)
 box(hoist,navy,0,165,20,76,28,49)
 for(const x of [-23,23])wheel(hoist,orange,x,166,49,11,9)
 const cable=box(hoist,rim,0,0,0,5,1,8,0)
 const lock=group(hoist,'Spreader')
 box(lock,sun,0,0,0,74,18,58)
 for(const x of [-23,0,23])strut(lock,rim,x-5,-7,x+5,7,31,6,4)
 // Tugboat
 shape(ship,navy,[[-181,0],[179,0],[135,-77],[-143,-77]],0,125,7)
 box(ship,orange,-2,-2,0,381,22,141,8)
 box(ship,cream,-110,43,-25,92,83,93,12)
 box(ship,navy,-110,61,24,76,31,6)
 box(ship,cream,-110,61,30,8,33,6)
 box(ship,orange,-110,89,-25,110,15,109)
 box(ship,navy,-137,116,-32,23,42,35)
 box(ship,cream,-137,137,-32,26,11,37)
 for(const x of [-114,111]){
 wheel(ship,cream,x,-35,71,22,10)
 wheel(ship,ruby,x,-35,79,17,8)
 wheel(ship,navy,x,-35,85,11,7)
 }
 box(ship,cream,0,-37,69,148,13,5)
 const shelves=[1,2].map(level=>{
 const shelf=group(ship,'Shelf',44,9+45*level,0)
 box(shelf,navy,0,0,0,180,6,54)
 for(const x of [-87,87])box(shelf,metal,x,-23,0,5,47,40)
 return shelf
 })
 const stacks=Array.from({length:9},(_,i)=>group(ship,'Cargo '+i,-14+58*(i%3),12+Math.floor(i/3)*45,0))
 batch(ship);batch(coast);batch(pier)
 function makeLoad(p:G,kind:string,w:string){
 if(kind==='Crate'||kind==='Bucket'){
 const bucket=kind==='Bucket'
 if(bucket){
 mesh(p,new T.CylinderGeometry(61,44,95,36,1,true),'#2488aa',0,48,0)
 mesh(p,new T.CylinderGeometry(59,59,4,36),navy,0,93,0)
 mesh(p,new T.TorusGeometry(61,5,8,40),cream,0,96,0).rotation.x=pi/2
 box(p,cream,0,30,51,68,11,4)
 }else{
 box(p,'#b56b37',0,49,0,155,98,99,8)
 box(p,'#53362c',0,98,0,147,5,86,6)
 for(const x of [-64,64])box(p,cream,x,49,51,11,96,6)
 for(const y of [10,87])box(p,'#f3b558',0,y,53,155,14,9)
 box(p,cream,0,49,53,115,12,6)
 }
 if(w==='full'){
 for(const z of [-20,18])for(const x of [-1,0,1])oval(p,bucket?'#f5d07a':ruby,x*(bucket?30:43),104,z,bucket?19:23,20,21)
 for(const x of [-1,1])oval(p,bucket?'#ffe4a1':ruby,x*20,126,0,21,18,20)
 }
 }else if(kind==='Drum'){
 for(const x of (w==='two'?[-47,47]:[0])){
 mesh(p,new T.CylinderGeometry(38,38,96,30),teal,x,48,0)
 for(const y of [12,82])mesh(p,new T.CylinderGeometry(40,40,9,30),cream,x,y,0)
 }
 }else{
 const c=({red:ruby,blue,green:pine,yellow:'#ffda22'} as Record<string,string>)[w]||'#9a63cf'
 box(p,c,0,50,0,118,100,91,8)
 for(const x of [-39,-13,13,39])box(p,c,x,50,46,12,81,12,4)
 for(const y of [8,92])box(p,cream,0,y,50,118,11,6)
 }
 batch(p)
 }
 const loads=[group(root,'Left cargo'),group(root,'Right cargo')]
 let last=''
 return {root,paint(kind:string,words:string[],side:number,phase:string,x:number,y:number,p:number,n:number,manifest:{kind:string,word:string}[]){
 const sail=phase==='sail'||phase==='done',moving=phase==='lift',key=kind+words.join()
 if(last!==key){
 loads.forEach((s,i)=>{
 s.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose()});s.clear();makeLoad(s,kind,words[i])
 })
 last=key
 }
 pier.position.x=sail?-590:0
 pier.visible=!sail
 ship.position.set(sail?-294+p*588:240,-106,0)
 shelves.forEach((o,i)=>o.visible=n+Number(phase==='landed')>3*(i+1))
 stacks.forEach((o,i)=>{
 o.visible=i<n+Number(phase==='landed')
 if(!o.visible)return
 const {kind,word}=manifest[i]
 if(o.userData.code===kind+word)return
 o.traverse(m=>{if(m instanceof T.Mesh)m.geometry.dispose()});o.clear()
 makeLoad(o,kind,word)
 const size=word==='small'?.72:word==='big'?1.31:1
 o.scale.setScalar(.29*size)
 o.userData.code=kind+word
 })
 hoist.position.x=moving?x:-175
 const w=words[side],height=(w==='full'?143:w==='small'?72:w==='big'?131:100)
 const factor=1-.71*p
 const bottom=moving?Math.min(140,y-40+height*factor+9):125
 hoist.position.z=moving?74*(1-p):0
 lock.position.y=bottom
 cable.scale.y=Math.max(1,151-bottom);cable.position.y=(151+bottom)/2
 loads.forEach((s,i)=>{
 s.visible=phase==='choose'||moving&&side===i
 const scale=words[i]==='big'?1.31:words[i]==='small'?.72:1
 s.scale.setScalar(scale*(moving?factor:1))
 if(moving)s.position.set(x,y-40,74*(1-p))
 else s.position.set(i===0?-355:-100,-79,0)
 })
 }}
}

// Two playrooms share an object coordinate system for tap, hand-over and assembly.
export function playroom(school:boolean){
 const root=new T.Group(),back=group(root,'Stage')
 const cream='#fff2c4',wood='#bd713b',green='#31ba77',pine='#138261',blue='#2789e9',honey='#e39949',ink='#193848',rose='#ee4757'
 if(school){
 box(back,'#ffe4ac',0,100,-305,2600,1300,50)
 box(back,'#8ccec5',0,-104,-263,2400,170,68)
 box(back,'#e4ae6a',0,-205,0,2400,97,1460)
 box(back,'#177668',0,66,-207,533,238,46,20)
 for(const j of [-1,1]){
 box(back,wood,0,66+j*122,-178,560,17,30)
 box(back,wood,271*j,66,-178,17,253,30)
 box(back,cream,j*428,81,-202,198,224,39)
 box(back,'#78d4fa',j*428,81,-178,175,201,24)
 for(let i=0;i<3;i++)oval(back,white,j*428+34*(i-1),119+i%2*10,-157,27,17,11)
 box(back,white,j*428,81,-150,9,210,14);box(back,white,j*428,63,-150,184,9,14)
 mesh(back,new T.TorusGeometry(26,4,8,32),cream,179*j,105,-177)
 for(let i=0;i<3;i++)box(back,[rose,sun,blue][i],j*230,-124+i*26,-85,42,26,38)
 }
 oval(back,'#70afcd',0,-155,15,462,7,192)
 }else{
 box(back,'#f5bb67',0,-211,0,2600,117,1700)
 for(let i=0;i<17;i++){
 const x=-1030+i*134
 oval(back,'#81c8ad',x,-145,-441,138,102+i%4*26,47)
 oval(back,'#6ab861',x,-122,-320,94,65+i%3*27,60)
 }
 for(const j of [-1,1]){
 strut(back,wood,j*429,-147,j*453,100,-130,36,46)
 for(let i=0;i<5;i++)oval(back,i%2?pine:green,j*458+35*(i-2),103-Math.abs(i-2)*18,-121,60,21,19).rotation.z=(2-i)*.36
 for(let i=0;i<5;i++)oval(back,i%2?'#af8764':'#cb9f7a',j*(382+i*34),-141,-62,42,21+i%3*22,36)
 for(let i=0;i<3;i++)oval(back,cream,j*264+(i-1)*42,130+18*(i%2),-290,46,23,24)
 }
 }
 batch(back)
 const bear=group(root,'Teddy'),arm=group(bear,'Wave',95,8,0)
 if(school){
 oval(bear,honey,0,-45,0,99,110,72)
 oval(bear,blue,0,-38,6,103,84,75)
 oval(bear,cream,0,-42,79,32,32,6)
 for(const j of [-1,1]){
 oval(bear,honey,j*79,137,0,44,47,26);oval(bear,'#f9c47f',j*79,137,20,27,27,12)
 oval(bear,honey,j*71,-125,39,54,44,47)
 oval(bear,cream,j*71,-125,77,31,24,9)
 }
 oval(bear,honey,0,74,0,111,96,86)
 for(const j of [-1,1]){
 oval(bear,ink,j*43,95,77,11,15,9);oval(bear,white,j*43-3,100,85,4,4,4)
 oval(bear,'#fa926b',65*j,61,70,17,9,6)
 }
 oval(bear,cream,0,51,80,44,34,17)
 oval(bear,ink,0,63,96,15,11,7)
 for(let i=-4;i<=4;i++)oval(bear,ink,i*4,40+i*i*.67,98,3,3,2)
 oval(bear,honey,-110,-33,13,31,59,32).rotation.z=-.57
 oval(arm,honey,30,34,6,32,64,35).rotation.z=-.65
 batch(bear)
 }
 function dinosaur(p:G,bone=false){
 const body=group(p,'Torso'),head=group(p,'Head',194,58,0),tail=group(p,'Tail',-192,0,0)
 const c=bone?cream:green
 if(bone){
 for(let i=-4;i<=4;i++){
 wheel(body,cream,i*28,42-i*i*.67,0,14,23)
 if(Math.abs(i)<4)oval(body,cream,i*28,-1,0,9,48-i*i*2,11)
 }
 }else{
 for(let i=-2;i<=2;i++)oval(body,sun,i*48,72-i*i*8,0,23,33,21)
 oval(body,c,0,0,0,143,90,65);oval(body,'#afe387',0,-24,42,110,62,30)
 }
 for(const j of [-1,1]){
 strut(body,c,j*76,-31,j*82,-119,0,bone?22:47,40)
 oval(body,c,j*82,-117,0,34,20,30)
 }
 strut(body,c,90,10,151,69,0,bone?20:55,48)
 oval(head,c,6,12,0,79,65,57);oval(head,c,58,-9,12,55,39,46)
 oval(head,ink,24,34,52,14,17,10);oval(head,white,20,39,61,5,5,3)
 oval(head,ink,88,3,46,6,5,4)
 for(let i=-4;i<=4;i++)oval(head,ink,54+i*6,-24+i*i*.53,58,4,4,3)
 if(bone){
 for(let i=0;i<8;i++)oval(tail,cream,80-i*25,14-i*3+i*i*1.4,0,15,24-i*2,15)
 }else{
 shape(tail,c,[[96,49],[8,13],[-62,14],[-111,64],[-99,3],[-55,-33],[0,-49],[96,-39]],0,30,6)
 for(const x of [-60,-20,20])oval(tail,sun,x,17,7,13,18,13)
 }
 for(const g of [body,head,tail])batch(g)
 return {body,head,tail}
 }
 const live=group(root,'Dinosaur'),skeleton=group(root,'Skeleton'),baby=group(root,'Hatchling')
 const dino=dinosaur(live),bones=dinosaur(skeleton,true)
 dinosaur(baby)
 const sand=group(root,'Excavation')
 const stones=Array.from({length:32},(_,i)=>oval(sand,i%2?'#edac54':'#ffd083',-292+i%8*84,116-Math.floor(i/8)*70,134,79,65,31))
 const egg=group(root,'Egg')
 function makeEgg(p:G,c:string){
 oval(p,c,0,0,0,69,90,62)
 for(const [x,y] of [[-25,29],[18,7],[-18,-39],[32,-37]])oval(p,white,x,y,54,12,15,9)
 }
 makeEgg(egg,cream);batch(egg)
 const toys=[-286,286].map(x=>{
 const slot=group(root,'Choice',x,-26,90)
 const books=[1,.6].map(k=>{
 const book=group(slot,'Book')
 for(const j of [-1,1]){
 const page=group(book,'Page',39*j,0,0)
 box(page,blue,0,-1,0,84,118,17,6)
 box(page,cream,0,5,12,75,107,15,6)
 for(let i=0;i<4;i++)box(page,'#c98643',0,31-i*18,21,48,5,3)
 page.rotation.y=j*.22;batch(page)
 }
 book.scale.setScalar(k);return book
 })
 const balls=[rose,blue].map(c=>{
 const ball=group(slot,'Ball')
 oval(ball,c,0,0,0,66,66,66)
 for(const y of [0,pi/2])mesh(ball,new T.TorusGeometry(66,3,8,40),white,0,0,0).rotation.y=y+.42
 mesh(ball,new T.TorusGeometry(66,3,8,40),white,0,0,0).rotation.x=pi/2-.18
 batch(ball);return ball
 })
 const eggs=[green,'#ffcf22'].map(c=>{const e=group(slot,'Egg');makeEgg(e,c);batch(e);return e})
 return {slot,books,balls,eggs}
 })
 return {root,paint(n:number,opts:string[],hit:number,progress:number,time:number,held:number,first:string){
 const act=n===0||n===9,assembly=!school&&(n===5||n===6),review=n===7||n===8
 const a=Math.min(1,time*1.5)
 bear.visible=school
 arm.rotation.z=hit>=0&&act?.57*Math.sin(time*10):.18
 live.visible=!school&&n>=1&&n<=4
 live.scale.x=opts[0]==='head'?-1:1
 dino.head.rotation.z=hit>=0&&opts[hit]==='head'?.18*Math.sin(time*9):0
 dino.tail.rotation.z=hit>=0&&opts[hit]==='tail'?.2*Math.sin(time*9):0
 skeleton.visible=!school&&(n===0||assembly)
 skeleton.scale.x=assembly&&opts[0]==='head'?-1:1
 skeleton.position.y=0
 const anchor=(i:number,word:string)=>n===0||n===6&&first===word?1:hit===i?1:held===i?progress:0
 if(assembly||n===0){
 for(const [part,word] of [[bones.head,'head'],[bones.tail,'tail']] as const){
 const j=opts.indexOf(word),f=anchor(j,word)
 part.position.x=(word==='head'?1:-1)*(343-149*f)
 part.position.y=(word==='head'?58:0)*f
 }
 }
 sand.visible=!school&&n===0
 stones.forEach((s,i)=>{s.visible=i%8>=Math.round(8*progress)})
 baby.visible=!school&&n===9&&hit>=0
 baby.scale.setScalar(.28+.48*a)
 egg.visible=!school&&n===9&&hit<0
 egg.scale.setScalar(1.48)
 toys.forEach(({slot,books,balls,eggs},i)=>{
 const w=opts[i]
 slot.visible=school?!act:review
 const f=hit===i&&school?(n===5||n===6?1:0):held===i?progress:0
 slot.position.x=(i===0?-286:286)*(1-f)
 slot.position.y=-15+(hit===i&&!f?42*Math.sin(pi*a):0)
 slot.scale.setScalar(1-.26*f)
 books[0].visible=w==='book'||w==='big';books[1].visible=w==='small'
 balls[0].visible=w==='ball'||w==='red';balls[1].visible=w==='blue'
 eggs[0].visible=w==='green';eggs[1].visible=w==='yellow'
 })
 }}
}

// Playground model, measured in the same 1000 × 600 orthographic units as the touch layer.
export function funPark(){
 const root=new T.Group(),land=group(root,'Park')
 const mint='#139c89',apricot='#ff6435',sky='#399ce5',wood='#c37d3f'
 box(land,'#9bd860',0,-192,0,2800,80,2400)
 oval(land,'#f7cc7d',0,-152,20,515,6,300)
 for(let i=-6;i<=6;i++){
 const x=i*132
 oval(land,i%2?'#53bb89':'#72caa2',x,-93,-470,136,90+(i%3+2)*18,48)
 box(land,wood,x,-83,-260,14,144,14,6)
 box(land,white,x,-64,-262,135,18,10)
 box(land,white,x,-104,-262,135,18,10)
 if(i%3===0){
 box(land,wood,x,-40,-336,30,220,28)
 for(let j=-1;j<=1;j++)oval(land,j?'#47ad65':'#6ec84b',x+j*43,58-Math.abs(j)*22,-325,54,70,54)
 }
 if(i%3===1)for(let k=-1;k<=1;k++)oval(land,white,x+k*40,150-10*k*k,-420,45,24-4*k*k,24)
 }
 for(let i=0;i<24;i++)oval(land,i%2?white:sun,-545+i*48,-146,246+20*Math.sin(i),10,7,10)
 batch(land)
 const slide=group(root,'Slide'),swing=group(root,'Swing'),truck=group(root,'Delivery')
 const rail=(obj:G,c:string,x:number,y:number,z:number,u:number,v:number,size:number,depth=size)=>{
 const m=box(obj,c,(x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y)+size*.5,size,depth,size*.35)
 m.rotation.z=Math.atan2(v-y,u-x)
 }
 for(const z of [-42,42]){
 rail(slide,mint,-139,-143,z,-95,69,16)
 rail(slide,mint,-47,-143,z,-47,82,14)
 box(slide,sun,-92,96,z,18,81,17,7)
 box(slide,sun,-48,96,z,18,81,17,7)
 box(slide,sun,-70,134,z,59,15,18,6)
 }
 for(let i=0;i<6;i++)box(slide,'#ffae29',-133+i*7,-118+i*34,0,30,11,93)
 box(slide,sky,-71,61,0,70,18,108)
 const path=(t:number)=>[-44+200*t,70-201*(3*t*t-2*t*t*t)]
 for(let i=0;i<18;i++){
 const [x,y]=path(i/18),[u,v]=path((i+1)/18)
 rail(slide,'#ffc62e',x,y,0,u,v,15,106)
 for(const z of [-49,49])rail(slide,apricot,x,y+11,z,u,v+11,24,13)
 }
 batch(slide)
 for(const s of [-1,1]){
 for(const z of [-36,36])rail(swing,mint,s*144,-143,z,s*96,128,20)
 box(swing,apricot,s*98,125,0,29,39,100,12)
 }
 box(swing,sun,0,129,0,264,27,37,12)
 batch(swing)
 const seat=group(swing,'Seat',0,117,0)
 for(const x of [-55,55])box(seat,white,x,-100,0,7,205,9)
 box(seat,apricot,0,-205,0,136,18,72,9)
 box(seat,apricot,0,-185,-33,135,38,13,6)
 batch(seat)
 const pip=group(root,'Pip')
 box(pip,sky,0,18,0,42,41,37,14)
 box(pip,sun,0,56,0,71,54,53,21)
 box(pip,'#204355',0,54,23,59,32,17,8)
 box(pip,sun,0,77,10,83,10,59)
 for(const x of [-1,1]){
 oval(pip,'#6efffa',13*x,56,32,5,9,4)
 oval(pip,sun,26*x,26,4,10,11,10)
 oval(pip,tire,13*x,5,15,12,8,14)
 }
 batch(pip)
 box(truck,tire,0,43,0,250,30,108)
 box(truck,apricot,87,92,0,80,100,104,16)
 box(truck,'#a8e9ff',90,111,0,74,44,109,9)
 box(truck,sun,-43,80,0,163,54,109,10)
 for(let j=0;j<3;j++)box(truck,[mint,sky,sun][j],-43,114+j*18,0,145-j*18,18,90,7)
 const wheels=[-84,-14,86].map(x=>{
 const g=group(truck,'Wheel',x,31,52)
 wheel(g,tire,0,0,0,32,22);wheel(g,metal,0,0,13,19,9);box(g,white,0,0,20,24,5,3)
 return g
 })
 batch(truck)
 return {root,paint(n:number,first:string,p:number,selected:string,t:number){
 const haul=n===4,install=n===5||n===6
 truck.visible=haul;truck.position.set(-292+570*p,-148,20)
 wheels.forEach(w=>w.rotation.z=-570*p/32)
 slide.visible=!haul;swing.visible=!haul&&n!==5
 slide.position.set(first==='slide'?-209:209,n===5?132*(1-p):0,0)
 swing.position.set(-slide.position.x,n===6?132*(1-p):0,0)
 slide.rotation.y=-.24;swing.rotation.y=.23
 const show=!!selected&&!haul&&!install
 pip.visible=show
 const u=Math.min(1,t/1.75)
 seat.rotation.z=show&&selected==='swing'?.47*Math.sin(2*pi*t/2.1)*Math.min(1,t*3):0
 if(show&&selected==='swing'){
 pip.position.set(0,-195,6).applyAxisAngle(new T.Vector3(0,0,1),seat.rotation.z)
 pip.position.y+=117;pip.position.applyAxisAngle(new T.Vector3(0,1,0),.23).add(swing.position)
 pip.rotation.z=seat.rotation.z
 }else{
 const [x,y]=path(u)
 pip.position.set(x,y+9,0).applyAxisAngle(new T.Vector3(0,1,0),-.24).add(slide.position)
 pip.rotation.z=-.32*Math.sin(pi*u)
 }
 }}
}
