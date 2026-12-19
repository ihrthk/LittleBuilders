import test from 'node:test'
import assert from 'node:assert/strict'
import {farmTask,farmPlan,farmRestore,sizes} from '../src/orchard.mjs'
import {readStats,pictureSet} from '../src/lesson.mjs'
import prompts from '../content/prompts.json' with {type:'json'}
test('农场只在七个听辨任务计入成绩，各组大、小和红、蓝都出现',()=>{
 for(let i=0;i<128;i++){
 const p=farmPlan()
 assert.deepEqual(p.slice(0,3),[0,0,1])
 for(const j of [3,5,7])assert.deepEqual(p.slice(j,j+2).sort(),[0,1])
 for(let n=0;n<10;n++){
 const t=farmTask(p,n,()=>0),u=farmTask(p,n,()=>1)
 assert.equal(t.intro,n<3)
 assert.ok(t.options.includes(t.color))
 if(!t.intro)assert.notEqual(t.options.indexOf(t.color),u.options.indexOf(t.color))
 if(n>0)for(const key of [t.cue,t.praise])assert.ok(prompts[key].toLowerCase().includes(t.color))
 }
 }
})
test('农场中途退出保留本轮大小顺序，异常数据回到驾驶',()=>{
 const data={step:8,complete:false,plan:farmPlan()}
 assert.deepEqual(farmRestore(JSON.stringify(data)),data)
 assert.equal(farmRestore(JSON.stringify({...data,step:10})).complete,true)
 for(const raw of ['null','bad','{}',JSON.stringify({...data,plan:Array(10).fill(0)}),JSON.stringify({...data,step:-1})])assert.equal(farmRestore(raw).step,0)
})
test('大小卡只出现两个尺寸，消防站旧记录不会变成农场记录',()=>{
 for(const w of sizes)assert.deepEqual(pictureSet(w).sort(),sizes)
 globalThis.localStorage={getItem:()=>JSON.stringify({red:{solo:4,ballsolo:3,flowersolo:1}})}
 const stats=readStats()
 assert.equal(stats.red.ballsolo,3)
 assert.equal(stats.red.flowersolo,1)
 assert.equal(stats.red.cansolo,0)
 assert.equal(stats.small.pickhelp,0)
})
