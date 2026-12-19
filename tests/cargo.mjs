import test from 'node:test'
import assert from 'node:assert/strict'
import {cargoPlan,cargoRestore,cargoTask,contexts,numbers,airportColors} from '../src/cargo.mjs'
import {readStats,pictureSet} from '../src/lesson.mjs'
import prompts from '../content/prompts.json' with {type:'json'}
test('两个场景每轮各七次听辨，各组两个目标都可在左右出现',()=>{
 for(const mode of ['rail','air'])for(let i=0;i<70;i++){
 const p=cargoPlan()
 for(let n=0;n<=9;n++){
 const a=cargoTask(mode,p,n,()=>0),b=cargoTask(mode,p,n,()=>1)
 assert.ok(a.options.includes(a.color))
 assert.ok(prompts[a.cue]&&prompts[a.praise])
 assert.equal(a.intro,n<2||n===9)
 if(!a.intro){
 assert.notEqual(a.options.indexOf(a.color),b.options.indexOf(a.color))
 assert.ok(contexts(a.color).includes(a.group))
 for(const k of [a.cue,a.praise])assert.ok(prompts[k].toLowerCase().includes(a.color))
 }
 }
 for(const n of [2,4])assert.notEqual(p[n],p[n+1])
 }
})
test('数量卡、颜色卡不会混用，旧版数据保留',()=>{
 globalThis.localStorage={getItem:()=>JSON.stringify({blue:{ballsolo:2},one:{Casesolo:4}})}
 const stats=readStats()
 assert.equal(stats.blue.ballsolo,2)
 assert.equal(stats.one.Casesolo,4)
 for(const pair of [numbers,airportColors])for(const w of pair){
 assert.deepEqual(new Set(pictureSet(w)),new Set(pair))
 for(const k of contexts(w))assert.equal(stats[w][k+'help'],0)
 }
})
test('恢复货运章节题序并忽略错误数据',()=>{
 const d={plan:cargoPlan(),step:6,complete:false}
 assert.deepEqual(cargoRestore(JSON.stringify(d)),d)
 for(const r of ['{}','null','bad',JSON.stringify({...d,step:11}),JSON.stringify({...d,plan:Array(10).fill(1)})])assert.equal(cargoRestore(r).step,0)
})
