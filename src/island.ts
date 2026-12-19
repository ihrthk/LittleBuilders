import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {roadPose,generation} from './town.mjs'
import {roofs} from './house.mjs'
export type Land={grid:{stage:number,speed:number}[],house:{count:number,roof:number},road:boolean,bridge:number,rides:number,garden:number,school:number,sign:{color:string,shape:string}|null}
export function island(s:Land){
 const root=new T.Group(),lit=new T.MeshBasicMaterial({color:'#ffda65'}),paint=new T.MeshStandardMaterial({roughness:.68})
 const cube=new RoundedBoxGeometry(1,1,1,1,.085),sphere=new T.SphereGeometry(1,12,9),cylinder=new T.CylinderGeometry(1,1,1,18)
 const batches=new Map<T.Object3D,Map<T.BufferGeometry,{matrix:T.Matrix4,c:string}[]>>()
 const group=(x=0,y=0,z=0)=>{const g=new T.Group();root.add(g);g.position.set(x,y,z);return g}
 function put(geo:T.BufferGeometry,c:string,x:number,y:number,z:number,w:number,h:number,d:number,rz=0,ry=0,g:T.Object3D=root,rx=0){
 const by=batches.get(g)||new Map();batches.set(g,by)
 const list=by.get(geo)||[];by.set(geo,list)
 const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).scale(new T.Vector3(w,h,d)).setPosition(x,y,z)
 list.push({matrix:m,c})
 }
 const box=(c:string,x:number,y:number,z:number,w:number,h:number,d:number,rz=0,ry=0,g:T.Object3D=root)=>put(cube,c,x,y,z,w,h,d,rz,ry,g)
 const ball=(c:string,x:number,y:number,z:number,w:number,h:number,d:number,g:T.Object3D=root)=>put(sphere,c,x,y,z,w,h,d,0,0,g)
 const pole=(c:string,x:number,y:number,z:number,r:number,h:number)=>put(cylinder,c,x,y,z,r,h,r)
 const bulb=(x:number,y:number,z:number,w:number,h:number,d:number)=>{
 const b=new T.Mesh(cube,lit);b.position.set(x,y,z);b.scale.set(w,h,d);root.add(b)
 }
 const dark='#21445c',cream='#fff1c7',snow='#fffcf2',orange='#ff7737',sun='#ffc637',teal='#16ab9d',red='#ef5050',wood='#ad6431'
 const [wind,water]=generation(s.grid)
 box('#337a88',0,-54,0,968,68,658)
 box('#edb568',0,-30,0,966,44,654)
 box('#90cf67',0,-13,0,960,26,650)
 box('#38b8e0',0,1,-209,958,5,109)
 for(let i=0;i<19;i++)box('#94e7ef',-426+i*48,4,-244+(i*49)%78,18+i%3*7,2,4)
 // Seamless track from the same curve that drives the vehicle.
 const pts:number[]=[],idx:number[]=[]
 for(let i=0;i<=192;i++){
 const {x,z,yaw}=roadPose(i/192)
 for(const off of [-1,1])pts.push(x+off*32*Math.sin(yaw),2,z+off*32*Math.cos(yaw))
 const j=i*2;if(i)idx.push(j-2,j-1,j,j,j-1,j+1)
 if(i%4===0&&i<192)box(s.road?snow:'#ffd791',x,3,z,18,1.4,3,0,yaw)
 }
 const track=new T.BufferGeometry()
 track.setAttribute('position',new T.Float32BufferAttribute(pts,3));track.setIndex(idx);track.computeVertexNormals()
 const asphalt=new T.MeshStandardMaterial({color:s.road?'#52708a':'#cd9359',side:T.DoubleSide})
 root.add(new T.Mesh(track,asphalt))
 function tree(x:number,z:number,h:number,i:number){
 ball('#69ae56',x+4,1,z,21,2,15);pole(wood,x,h*.3,z,5,h*.64)
 const c=['#27a979','#53b653','#138f71','#98bd29'][i%4]
 ball(c,x,h*.72,z,h*.33,h*.46,h*.33)
 ball(c,x-9,h*.57,z,h*.24,h*.28,h*.26)
 }
 for(let j=0;j<2;j++)for(let i=0;i<9;i++)tree((j?1:-1)*(400+i%2*37),-117+i*49,48+i%3*11,i+j)
 for(let i=0;i<11;i++)tree(-424+i*83,-290,55+(i*29)%60,i)
 for(const x of [-351,-255,-108,100,265,353]){
 pole(dark,x,31,225,3,60);box(dark,x,71,225,20,6,20);bulb(x,61,225,15,15,15)
 }
 function cottage(x:number,z:number,c:string,roof:string,stage=10){
 box('#e7c790',x,4,z,142,8,106)
 if(stage<5){
 box(stage<2?'#b27e4b':'#cec2ab',x,9,z,115,4,86)
 for(const dx of [-56,56])for(const dz of [-40,40])box(wood,x+dx,23,z+dz,8,36,8)
 for(let i=0;i<4;i++)box(orange,x-27+i%2*25,16+Math.floor(i/2)*11,z,24,10,15)
 return
 }
 box(c,x,44,z,112,73,84)
 for(const dx of [-36,36]){
 box(cream,x+dx,50,z+44,28,33,6)
 bulb(x+dx,50,z+48,21,25,4)
 box(c,x+dx,50,z+51,3,26,3)
 }
 box(wood,x,32,z+44,26,50,7)
 ball(sun,x+8,31,z+49,3,3,3)
 if(stage<9)return
 for(const j of [-1,1])box(roof,x+j*32,96,z,81,15,104,-j*.55)
 box(c,x,83,z,47,23,82)
 box(cream,x+39,103,z-25,17,39,18)
 box(roof,x+39,123,z-25,23,7,23)
 }
 cottage(-190,20,'#ffbe54',red)
 for(let i=0;i<7;i++)box(i%2?cream:red,-235+i*15,65,74,15,10,28)
 cottage(0,17,s.school===10?'#8ddbe9':'#ffe3a3',s.school===10?'#635bc1':'#248caa')
 for(let i=0;i<5;i++)box([red,sun,teal,orange,'#6577d9'][i],-42+i*21,13,95,14,24,8)
 cottage(188,-24,cream,roofs[s.house.roof],s.house.count)
 // The playground opens in stages.
 ball('#f8d893',194,3,96,93,4,51)
 if(s.rides>=6){
 box(teal,145,30,92,8,52,31);box(orange,172,34,92,78,9,32,-.69)
 box(sun,144,63,92,22,8,35)
 }else for(let i=0;i<3;i++)box(orange,143+i*10,13,94,8,18,23)
 if(s.rides>=7){
 for(const j of [-1,1])box(teal,240+25*j,37,95,7,65,9,j*.18)
 box(sun,240,68,95,61,9,13)
 for(const j of [-1,1])box(wood,240+13*j,46,95,3,38,4)
 box(red,240,24,95,35,6,16)
 }
 if(s.sign){
 const color=({Blue:'#369cee',Pink:'#ff87b1',Yellow:sun} as Record<string,string>)[s.sign.color]
 pole(wood,293,30,127,4,60);box(color,293,62,127,49,33,6)
 const outline=new T.Shape()
 if(s.sign.shape==='Heart'){
 outline.moveTo(0,-11);outline.bezierCurveTo(-26,6,-7,17,0,7);outline.bezierCurveTo(7,17,26,6,0,-11)
 }else for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?5:13;outline[i?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a))}
 const badge=new T.Mesh(new T.ShapeGeometry(outline),new T.MeshBasicMaterial({color:cream,side:T.DoubleSide}));badge.position.set(293,62,131);root.add(badge)
 }
 // River crossing and power plants.
 for(let i=0;i<Math.min(3,Math.floor(s.bridge/3));i++)box(wood,0,10,-171-i*37,80,15,36)
 if(s.bridge>=9)for(const x of [-39,39])box(red,x,22,-208,6,11,114)
 const rotor=group(-300,160,-247),mill=group(267,49,-175)
 for(const [i,x] of [-300,267].entries()){
 const stage=s.grid[i].stage
 box(stage>=2?'#c5d4ce':'#bea77a',x,7,-210,127,14,100)
 if(stage<3)for(let j=-1;j<=1;j++){
 pole(orange,x+33*j,23,-207,8,20);pole(snow,x+33*j,24,-207,9,6)
 }
 }
 if(s.grid[0].stage>=3){
 pole(snow,-300,85,-227,12,154);box(teal,-300,160,-228,34,27,53)
 rotor.position.z=-196
 ball(orange,0,0,6,13,13,13,rotor)
 for(let i=0;i<3;i++){
 const a=i*Math.PI*2/3
 box(snow,-40*Math.sin(a),40*Math.cos(a),0,14,84,8,a,0,rotor)
 box(red,-77*Math.sin(a),77*Math.cos(a),0,14,14,9,a,0,rotor)
 }
 }
 if(s.grid[1].stage>=3){
 box('#7296ad',267,37,-223,126,73,72)
 for(let i=-1;i<=1;i++)box('#54cde9',267+36*i,36,-184,22,62,10)
 box('#d6e8ec',267,76,-220,135,9,80)
 for(let i=0;i<8;i++){const a=i*Math.PI/4
 box(wood,0,0,0,7,76,8,a,0,mill);box(orange,-37*Math.sin(a),37*Math.cos(a),0,22,9,18,a,0,mill)}
 ball(sun,0,0,10,10,10,9,mill)
 }
 for(const x of [-358,358,-124,124])tree(x,267,61,1)
 for(let i=0;i<7;i++){
 const x=-82+i*27
 if(!s.garden)tree(x,275,32+i%2*15,i)
 else{pole('#207a50',x,14,276,3,26);ball(s.garden===1?red:sun,x,32,276,12,12,9)}
 }
 // Three toy residents stand back from the lane.
 for(let i=0;i<3;i++){
 const x=(i-1)*191,z=127,f=i===0?'#fff2e8':'#bd7436'
 ball('#87aa57',x,4,z,24,2,13)
 ball([red,teal,'#3b94fc'][i],x,21,z,15,17,13)
 for(const j of [-1,1]){
 ball(dark,x+j*9,9,z+5,8,5,9)
 ball(i===2?sun:f,x+j*16,22,z,6,7,6)
 }
 if(i===2){
 box(sun,x,43,z,42,31,32);box(dark,x,42,z+15,36,22,8)
 box(sun,x,57,z+6,48,6,35)
 for(const j of [-1,1])ball('#9cffff',x+j*9,43,z+19,3,6,3)
 }else{
 for(const j of [-1,1]){
 ball(f,x+j*(i===0?10:15),i===0?63:54,z,8,i===0?18:9,7)
 ball('#f6a58b',x+j*(i===0?10:15),i===0?63:54,z+5,4,i===0?12:5,3)
 }
 ball(f,x,42,z,22,20,19)
 for(const j of [-1,1])ball(dark,x+j*9,45,z+17,3,4,3)
 ball(cream,x,37,z+17,9,6,6);ball(dark,x,40,z+23,4,3,3)
 }
 }
 const rewards=[-290,74,312,-105,-74,98].map((x,i)=>{
 const g=group(x,0,i<3?116:58);box(wood,0,17,0,5,31,6,0,0,g);ball(i%2?orange:'#3cbb56',0,41,0,17,24,17,g);return g
 })
 const truck=group()
 box(dark,0,14,0,76,9,36,0,0,truck)
 box(orange,23,28,0,29,31,37,0,0,truck);box('#8ce3f9',26,33,0,24,12,39,0,0,truck)
 box(sun,-15,25,0,45,18,38,0,0,truck)
 for(const x of [-23,24])for(const z of [-20,20]){
 put(cylinder,dark,x,10,z,10,6,10,0,0,truck,Math.PI/2)
 put(cylinder,snow,x,10,z*1.18,4,2,4,0,0,truck,Math.PI/2)
 }
 const cargo=group()
 truck.add(cargo);box('#c18044',-15,42,0,32,20,26,0,0,cargo);box(cream,-15,43,0,5,20,27,0,0,cargo)
 for(const [g,items] of batches)for(const [geo,list] of items){
 const mesh=new T.InstancedMesh(geo,paint,list.length)
 list.forEach(({matrix,c},i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(c))})
 g.add(mesh)
 }
 return {root,update(dt:number,turn:number,period:number,delivering:boolean,count:number){
 rotor.rotation.z-=dt*wind*1.25;mill.rotation.z+=dt*water*.88
 lit.color.set(period&&(wind+water)?'#fff074':period?'#43557e':'#92dbec')
 const v=roadPose(turn)
 truck.position.set(v.x,4,v.z);truck.rotation.y=v.yaw;cargo.visible=delivering
 rewards.forEach((g,i)=>{g.visible=count>i})
 }}
}
