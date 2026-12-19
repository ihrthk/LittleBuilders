import test from 'node:test'
import assert from 'node:assert/strict'
import {requestFor,roadPose,roadLength,stops,townState,generation,cameraFit,jobs} from '../src/town.mjs'
import {words} from '../src/memory.mjs'
import {snapshot,verify} from '../src/backup.mjs'
import {readFileSync} from 'node:fs'
const lines=JSON.parse(readFileSync('content/prompts.json'))
test('居民任务循环且不依赖货物位置，所有提示有语音',()=>{
 for(let i=0;i<24;i++){
 const a=requestFor(i,()=>0),b=requestFor(i,()=>1)
 assert.deepEqual(a.options,[...b.options].reverse())
 assert.equal(new Set(a.options).size,2)
 assert.ok(a.options.includes(a.word)&&words.includes(a.word))
 assert.ok(lines[a.cue].toLowerCase().includes(a.word)&&lines[a.thanks])
 assert.equal(a.word,jobs[i%6][0])
 }
})
test('道路闭合且车头朝向与车道相切，送货点位于居民门前',()=>{
 assert.deepEqual(roadPose(0),roadPose(1))
 for(let i=0;i<1000;i++){
 const {x,z,yaw}=roadPose(i/1000),b=roadPose(i/1000+.00001)
 assert.ok(Math.abs(Math.hypot(x-b.x,z-b.z)-roadLength*.00001)<.00001)
 assert.ok(Math.cos(yaw)*(b.x-x)-Math.sin(yaw)*(b.z-z)>0)
 }
 stops.forEach((t,i)=>assert.ok(Math.abs(roadPose(t).x-(i-1)*191)<1))
})
test('只有建成且未停止的电站可以供电',()=>{
 assert.deepEqual(generation([{stage:2,speed:1},{stage:4,speed:0}]),[0,0])
 assert.deepEqual(generation([{stage:4,speed:2},{stage:4,speed:1}]),[2,1])
})
test('本地备份保存时段与送货次数，非法数据回到初始状态',()=>{
 const data='{"period":2,"count":5}'
 assert.deepEqual(townState(verify(snapshot({getItem:k=>k==='lb:town'?data:null}))['lb:town']),JSON.parse(data))
 assert.deepEqual(townState('{"period":7,"count":-9}'),{period:0,count:0})
 const v=cameraFit(1000,750,0,1,3000,-4000)
 assert.ok(v.x<500&&v.y>-375)
})
import {visits,residentPoint} from '../src/town.mjs'
test('每位居民独立轮换两个请求，损坏的计数回退到总数',()=>{
 const saved={count:4,period:1,visits:[1,3,0]}
 assert.deepEqual(townState(JSON.stringify(saved)),saved)
 assert.deepEqual(visits({count:4,visits:[12,0,-8]}),[2,1,1])
 assert.deepEqual(visits({count:0}),[0,0,0])
 const request=i=>requestFor(i+3*(visits(saved)[i]%2)).word
 assert.deepEqual([0,1,2].map(request),['bread','ball','sand'])
})
test('不同屏幕初始视角下三位居民都在可点的画面区域',()=>{
 for(const [width,height] of [[1000,750],[1180,820],[768,1024]]){
 const pts=[0,1,2].map(i=>residentPoint(i,{yaw:-.18,zoom:1,x:0,y:0},width,height))
 assert.ok(pts.every(([x,y])=>x>50&&x<width-50&&y>90&&y<height-100))
 assert.ok(pts[1][0]-pts[0][0]>65)
 }
})
