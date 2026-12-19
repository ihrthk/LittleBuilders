import test from 'node:test'
import assert from 'node:assert/strict'
import {day,queue,words,record,restore} from '../src/memory.mjs'
import {request} from '../src/lesson.mjs'
import clips from '../src/clips.json' with {type:'json'}
test('各单词均有发音及题目语音',()=>{
 for(const w of words)for(const key of [request(w),'word_'+w])assert.ok(clips[key]?.length>1500)
})
test('按本地自然日计算间隔，提前练习不跳级',()=>{
 let r=restore().up,t=day(new Date(2026,11,31,23,59))
 assert.equal(day(new Date(2027,0,1)),t+1)
 for(const days of [1,3,7,14,14]){
 r=record(r,'solo',t)
 assert.equal(r.due,t+days)
 assert.deepEqual(record(r,'solo',t),r)
 assert.equal(record(r,'solo',t+days-1).level,r.level)
 t=r.due
 }
 assert.equal(r.level,4)
})
test('静音不改进度，辅助次日复习',()=>{
 const r={...restore().truck,level:2}
 assert.deepEqual(record(r,'visual',10),r)
 const a=record(r,'help',10)
 assert.equal(a.level,1);assert.equal(a.due,11)
 assert.equal(record(a,'solo',10).level,1)
})
test('到期词优先，新词按收藏、互动次数排列',()=>{
 const b=restore('not valid')
 b.up.star=true;b.roller.due=8;b.sand.seen=20;b.loader.due=12
 assert.deepEqual(queue(b,10).slice(0,3),['roller','up','sand'])
 assert.ok(!queue(b,10).includes('loader'))
 assert.equal(restore('{"truck":{"star":"false","level":-1}}').truck.star,false)
})
