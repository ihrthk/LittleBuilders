import {solve,step} from '../src/arm.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
test('关节长度和边界',()=>{for(const [x,y] of [[0,0],[900,0],[315,100],[450,-60]]){
 const p=solve(x,y)
 assert.ok(Math.abs(Math.hypot(p.ex,p.ey)-275)<1e-6)
 assert.ok(Math.abs(Math.hypot(p.x-p.ex,p.y-p.ey)-235)<1e-6)
}})
test('从沙堆经过提升点到车厢均可达',()=>{let s='empty'
for(const [x,y] of [[480,405],[510,263],[665,275]]){
 const p=solve(x-215,y-320)
 assert.ok(Math.hypot(p.x+215-x,p.y+320-y)<1e-6)
 s=step(s,x,y)
}
assert.equal(s,'done')})
test('空斗与低于车厢的动作不会完成任务',()=>{
assert.equal(step('empty',665,275),'empty')
assert.equal(step('loaded',665,360),'loaded')})
import {cycle} from '../src/cycle.mjs'
test('分段运沙、卸载和返程',()=>{
 for(let i=0;i<3;i++){
 assert.equal(cycle(0,i).fill,0)
 assert.equal(cycle(2,i).fill,1)
 assert.equal(cycle(4,i).distance,530+190*i)
 assert.equal(cycle(5.6,i).fill,0)
 assert.equal(cycle(6.4,i).paved,1)
 assert.equal(cycle(9,i).distance,0)
 assert.equal(cycle(9,i).ready,true)
 }
})
