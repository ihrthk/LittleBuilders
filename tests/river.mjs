import test from 'node:test'
import assert from 'node:assert/strict'
import {pose,order,dragStep,readBridge} from '../src/river.mjs'
test('订单三选一，不连续派同一种货',()=>{
 let previous=-1
 for(let n=0;n<200;n++){
 const {target,choices}=order(previous)
 assert.notEqual(target,previous)
 assert.ok(choices.includes(target))
 assert.equal(new Set(choices).size,3)
 previous=target
 }
})
test('三段桥面连续升移降，反向拖动不前进，分次拖动有效',()=>{
 for(let n=0;n<9;n++){
 const start=pose(n,0),end=pose(n,1)
 const dx=end.x-start.x,dy=start.y-end.y
 assert.equal(dragStep(n,0,-dx,-dy),0)
 assert.equal(dragStep(n,dragStep(n,0,dx/2,dy/2),dx/2,dy/2),1)
 if(n%3===2){assert.equal(end.x,end.dest);assert.equal(end.y,-88)}
 else {assert.equal(end.x,pose(n+1,0).x);assert.equal(end.y,pose(n+1,0).y)}
 }
})
test('损坏存档不会跳关',()=>{
 for(const x of ['{}','null','{"step":12}','{"step":-1}','{"step":2.4}']){
 globalThis.localStorage={getItem:()=>x}
 assert.deepEqual(readBridge(),{step:0,runs:0})
 }
})
