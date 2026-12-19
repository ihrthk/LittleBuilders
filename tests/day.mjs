import test from 'node:test'
import assert from 'node:assert/strict'
import {dayState,advanceDay,swipe,scrub,routines,actions} from '../src/day.mjs'
import clips from '../src/clips.json' with {type:'json'}
test('日程顺序与三次选择独立存档，重玩不丢进度',()=>{
 let s=dayState()
 assert.equal(advanceDay(s,40).count,0)
 for(let i=31;i<=40;i++)s=advanceDay(s,i,i===34?1:2)
 assert.deepEqual(s,{count:10,shirt:2,food:1,vehicle:2})
 assert.deepEqual(advanceDay(s,32,0),{...s,shirt:0})
 assert.deepEqual(advanceDay(s,34,2),s)
})
test('刷牙需左右交替，单向反复划动不能完成',()=>{
 let a={x:0,side:0,passes:0}
 for(let i=0;i<5;i++)a=scrub(a,130)
 assert.equal(a.passes,1)
 a=scrub(a,-180);a=scrub(a,180)
 assert.equal(a.passes,3)
})
test('上工、三种施工动作和回程',()=>{
 for(const i of [0,1,2]){
 assert.equal(swipe(37,i,0,350,0),1)
 assert.equal(swipe(39,i,0,350,0),0)
 assert.equal(swipe(39,i,0,-350,0),1)
 assert.equal(swipe(38,i,0,350,0),i===1?0:1)
 assert.equal(swipe(38,i,0,0,-160),i===1?1:0)
 }
})
test('第四章全部任务指令有离线音频',()=>{
 for(const k of [...routines.map((_,i)=>'d'+(31+i)),...actions,'dayHi','dayYellow','dayBlue','dayRed','cleanTeeth','dayMilk','dayNight'])assert.ok(clips[k])
})
