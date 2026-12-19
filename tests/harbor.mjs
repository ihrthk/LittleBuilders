import test from 'node:test'
import assert from 'node:assert/strict'
import {fill,manifest,dispatch,freshPort,advancePort,restorePort,orderInfo,trolley,harborContexts} from '../src/harbor.mjs'
import {pictureSet,request} from '../src/lesson.mjs'
import prompts from '../content/prompts.json' with {type:'json'}
test('港口两次示范，七次听辨，每组目标和提示一致',()=>{
 for(let k=0;k<60;k++){
 const a=manifest()
 assert.equal(a.length,9)
 assert.deepEqual(a.filter(o=>o.show).map(o=>orderInfo(o).word),fill)
 for(const n of [2,4])assert.notEqual(a[n].i,a[n+1].i)
 for(const o of a){
 const t=orderInfo(o)
 assert.equal(t.options[t.side],t.word)
 assert.ok(harborContexts(t.word).includes(o.g))
 for(const id of [t.cue,t.reward])assert.ok(prompts[id].toLowerCase().includes(t.word),id)
 }
 }
})
test('装货后刷新不重答，航行只计一次',()=>{
 let s=freshPort()
 for(let n=0;n<9;n++){
 for(const phase of ['choose','lift','landed']){
 assert.equal(s.phase,phase)
 assert.equal(s.n,n)
 assert.deepEqual(restorePort(JSON.stringify(s)),s)
 s=advancePort(s)
 }
 }
 assert.equal(s.phase,'sail')
 s=advancePort(s);assert.equal(s.voyages,1)
 assert.deepEqual(advancePort(s),s)
 assert.deepEqual(restorePort(JSON.stringify(s)),s)
})
test('调度选三类不同对比，优先已到期的词',()=>{
 for(let j=0;j<100;j++){
 const a=dispatch({empty:{due:8}},{},9)
 assert.equal(a.length,3)
 assert.equal(orderInfo(a[0]).word,'empty')
 assert.equal(new Set(a.map(o=>orderInfo(o).options.sort().join())).size,3)
 const s=freshPort(a,1)
 assert.deepEqual(restorePort(JSON.stringify(s)),s)
 }
})
test('损坏进度不能跳过港口',()=>{
 for(const x of ['null','{}',JSON.stringify({...freshPort(),phase:'done'}),JSON.stringify({...freshPort(),n:93})])assert.equal(restorePort(x).phase,'choose')
})
test('满空图卡使用杯子，保留原有卡车指令',()=>{
 for(const w of fill){
 assert.deepEqual(new Set(pictureSet(w)),new Set(fill))
 assert.ok(prompts[request(w)].includes('cup'))
 }
 assert.equal(prompts.askFull,'Find the full truck.')
})
test('吊机两侧起吊、落在三个不同舱位',()=>{
 for(const side of [0,1]){
 assert.equal(trolley(side,0).x,side?-100:-355)
 for(let n=0;n<9;n++)assert.equal(trolley(side,1,n).x,226+n%3*58)
 }
})
