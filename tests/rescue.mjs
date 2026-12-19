import test from 'node:test'
import assert from 'node:assert/strict'
import {sequence,restoreStation,task} from '../src/rescue.mjs'
import {pictureSet,score,readStats} from '../src/lesson.mjs'
import prompts from '../content/prompts.json' with {type:'json'}
test('先示范，两种颜色在两种情境里各练两次，目标在左右均可出现',()=>{
 for(let i=0;i<80;i++){
 const plan=sequence()
 assert.deepEqual(plan.slice(0,2),[0,1])
 for(const start of [2,6])assert.deepEqual(plan.slice(start,start+4).sort(),[0,0,1,1])
 for(let n=0;n<10;n++){
 const a=task(plan,n,()=>.1),b=task(plan,n,()=>.95)
 assert.ok(a.options.includes(a.color))
 assert.equal(a.options.length,n<2?1:2)
 if(n>=2)assert.notEqual(a.options.indexOf(a.color),b.options.indexOf(a.color))
 for(const id of [a.cue,a.praise]){
 const text=prompts[id].toLowerCase()
 assert.ok(text.includes(a.color)&&text.includes(n<6?'ball':'flower'))
 }
 }
 }
})
test('旧版成绩保留，颜色从零开始，色卡只出现本章两种颜色',()=>{
 globalThis.localStorage={getItem:()=>'{"water":{"solo":12}}'}
 const s=readStats()
 assert.equal(s.water.solo,12)
 for(const c of ['red','blue']){
 assert.equal(s[c].solo,0)
 assert.deepEqual(pictureSet(c).sort(),['blue','red'])
 }
})
test('消防站存档保留出题顺序，损坏的存档回到示范',()=>{
 const s={step:4,plan:sequence(),complete:false}
 assert.deepEqual(restoreStation(JSON.stringify(s)),s)
 for(const raw of ['null','{"step":4,"plan":[]}',JSON.stringify({...s,step:11}),JSON.stringify({...s,plan:Array(10).fill(1)})])assert.equal(restoreStation(raw).step,0)
})
test('有提示、猜错、没有听完或静音时不计独立',()=>{
 for(const obj of [{heard:true,hint:true},{heard:true,errors:1},{heard:false},{heard:true,silent:true}])assert.notEqual(score(obj),'solo')
})
