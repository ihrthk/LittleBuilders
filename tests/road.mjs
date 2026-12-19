import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {jobs,promptFor,choices,loadRoad} from '../src/road.mjs'
const bank=JSON.parse(readFileSync('src/clips.json','utf8'))
test('第二章各施工阶段都有本地英语指令',()=>{
 assert.equal(jobs.length,10)
 for(const [i,[,seq]] of jobs.entries()){
  for(const [n,kind] of seq.entries()){
   assert.ok(bank[promptFor(11+i,n,0)])
   if(kind&&![14,17,18].includes(i+11))assert.ok(bank[promptFor(11+i,n,1)])
  }
 }
 assert.deepEqual(jobs[9][1],[0,1,2])
 assert.equal(promptFor(20,1,1),'liftBucket')
 assert.equal(promptFor(20,2,1),'rollBack')
})
test('每次选车恰好出现三种不同的车',()=>{
 for(let i=0;i<100;i++)assert.deepEqual(choices().sort(),[0,1,2])
})
test('错误存档和空存档不会解锁公路',()=>{
 for(const s of ['bad','null','[4,-1]','[0,0,0,0,0,0,0,0,0,"1"]']){
 globalThis.localStorage={getItem:key=>key==='lb:ch2'?s:null}
 assert.equal(loadRoad()[9],0)
 }
 delete globalThis.localStorage
})
