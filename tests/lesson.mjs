import test from 'node:test'
import assert from 'node:assert/strict'
import {score,questions,targets,request,objectAt} from '../src/lesson.mjs'
import prompts from '../content/prompts.json' with {type:'json'}
import clips from '../src/clips.json' with {type:'json'}
test('每轮均有三个指认和两个方向任务',()=>{
 for(let i=0;i<100;i++){const q=questions()
 assert.deepEqual(q.slice(0,3).sort(),targets.slice(0,3).sort())
 assert.deepEqual(q.slice(3).sort(),['down','up'])
 q.forEach(w=>assert.ok(prompts[request(w)]))}
})
test('完整播放、独立首次完成和辅助分开',()=>{
 const q={heard:true,hint:false,errors:0}
 assert.equal(score(q),'solo')
 assert.equal(score({...q,silent:true}),'visual')
 assert.equal(score({...q,heard:false}),'visual')
 assert.equal(score({...q,hint:true}),'help')
 assert.equal(score({...q,errors:1}),'help')
})
test('物体中心与背景',()=>{
 assert.equal(objectAt(175,280),'excavator')
 assert.equal(objectAt(685,360),'truck')
 assert.equal(objectAt(450,410),'sand')
 assert.equal(objectAt(500,60),'')
})
test('每条语音有本地片段',()=>Object.keys(prompts).forEach(k=>assert.ok(clips[k].length>1500)))
