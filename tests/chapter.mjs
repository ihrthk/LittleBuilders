import test from 'node:test'
import assert from 'node:assert/strict'
import {levels,advance,loadWins,bay,instruction,pickRock} from '../src/chapter.mjs'
import voice from '../src/clips.json' with {type:'json'}
test('每关目标必须依次完成，错误不跳关',()=>{
 assert.equal(levels.length,10)
 for(const [i,row] of levels.entries()){
  row.slice(3).forEach((choice,n)=>{
   assert.ok(voice[instruction(i+1,n)])
   assert.deepEqual(advance(i+1,n,'wrong'),{n,correct:false,done:false})
   assert.deepEqual(advance(i+1,n,choice),{n:n+1,correct:true,done:n===row.length-4})
  })
 }
})
test('点过的石头不可重复计数',()=>{
 assert.equal(pickRock(260,441,[],3),0)
 assert.equal(pickRock(260,441,[0],3),-1)
 assert.equal(pickRock(399,456,[0],3),1)
})
test('车位切换，空满状态与颜色不变',()=>{
 for(const id of [6,7,8]){
 const a=bay(id,true),b=bay(id,false)
 assert.notDeepEqual(a,b)
 assert.deepEqual(a.sort(),b.sort())
 }
})
test('旧记录缺失可恢复',()=>assert.deepEqual(loadWins(),Array(10).fill(0)))
