import test from 'node:test'
import assert from 'node:assert/strict'
import {readGrid,travel,instructionFor} from '../src/grid.mjs'
import clips from '../src/clips.json' with {type:'json'}
test('新电站、损坏存档、停机状态',()=>{
 assert.deepEqual(readGrid().map(s=>s.stage),[0,0])
 globalThis.localStorage={getItem:()=>JSON.stringify({wind:{stage:4,speed:0},water:{stage:10,speed:-2}})}
 assert.deepEqual(readGrid(),[{stage:4,speed:0},{stage:0,speed:1}])
 delete globalThis.localStorage
})
test('水泥罐车分段前进，风力和水力采用不同手势',()=>{
 const p=travel(0,0,0,118,0)
 assert.ok(p>0&&p<1)
 assert.equal(travel(0,0,p,120,0),1)
 assert.equal(travel(0,2,0,0,-170),1)
 assert.equal(travel(0,3,0,220,0),1)
 assert.equal(travel(1,3,0,220,0),0)
 assert.equal(travel(1,3,0,0,-180),1)
})
test('发电站指令和独立运输任务都有语音',()=>{
 for(let i=0;i<3;i++)for(let n=0;n<(i===2?3:5);n++)assert.ok(clips[instructionFor(i,n)])
})
