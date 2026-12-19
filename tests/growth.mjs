import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {discoveryTask} from '../src/discovery.mjs'
import {cargoPlan} from '../src/cargo.mjs'
import {readStats} from '../src/lesson.mjs'
import {words,restore} from '../src/memory.mjs'
import {bands,themes,pairs,sounds,stories,route,orderLine,normalize,recommend,academyData} from '../src/academy.mjs'
import {restoreSnapshot,snapshot,verify} from '../src/backup.mjs'
const prompts=JSON.parse(readFileSync('content/prompts.json'))
test('两章每个目标都有声音、选项和相应记录，最后一块骨头不作独立计分',()=>{
 const stats=readStats()
 for(const mode of ['school','park'])for(let k=0;k<32;k++){
 let bits=k
 const plan=cargoPlan(()=>{const bit=bits%2;bits>>=1;return bit})
 const tasks=Array.from({length:10},(_,i)=>discoveryTask(mode,plan,i))
 for(const t of tasks){
 assert.ok(t.options.includes(t.color))
 assert.ok(prompts[t.cue]&&prompts[t.praise],t.cue)
 if(!t.intro)assert.equal(stats[t.color][t.group+'solo'],0,t.group)
 }
 assert.equal(tasks.filter(t=>!t.intro).length,mode==='school'?6:5)
 for(const n of [3,5])assert.notEqual(tasks[n].color,tasks[n+1].color)
 if(mode==='park')assert.deepEqual(tasks[5].options,tasks[6].options)
 }
})
test('成长教室的指令、拼读、阅读、材料与路线均可解',()=>{
 assert.equal(themes.length*bands.length,72)
 for(let i=0;i<12;i++){
 const pair=pairs[i]
 assert.ok(pair.every(x=>words.includes(x)))
 assert.equal(new Set([...pair,pairs[(i+3)%12][0]]).size,3)
 for(let j=0;j<2;j++)assert.equal(prompts['pair'+i+'_'+j].toLowerCase(),'first, '+pair[j]+'. then, '+pair[1-j]+'.')
 assert.equal(new Set(sounds[i]).size,3)
 assert.equal(prompts['phon'+sounds[i]].toLowerCase(),sounds[i]+'.')
 const onset=k=>prompts['match'+k].toLowerCase()[0].replace('k','c')
 assert.equal(sounds[i][0],onset(i))
 assert.notEqual(onset(i),onset((i+3)%12))
 assert.ok(prompts['read'+i])
 assert.equal(new Set(stories[i].slice(5)).size,3)
 assert.equal(new Set(stories[i].slice(1,4)).size,3)
 const r=route(i),o=orderLine(i)
 assert.equal(r.winner,r.direct<r.a+r.b?'A':'B')
 assert.equal(normalize(o.answer.toUpperCase()+'.'),o.answer)
 assert.equal(parseInt(o.alternate),3+i%4-1-Math.floor(i/6))
 }
})
test('到期词优先，草稿只保留允许的课程编号',()=>{
 const book=restore();book.ball.due=2
 assert.equal(recommend(book,{},3,()=>0)[0].w,'ball')
 assert.deepEqual(Object.keys(academyData('{"5-11":{"solo":3},"6-12":{}}')),['5-11'])
})
test('备份只恢复游戏字段，错误文件不会清空已有存档',()=>{
 const m=new Map([['lb:road:1','3'],['other','42']])
 const storage={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}
 const saved=snapshot(storage)
 assert.deepEqual(verify(saved),{'lb:road:1':'3'})
 for(const corrupt of [saved.replace('lb:road:1','other'),saved.replace('lb:road:1','lb:park'),'{}'])assert.throws(()=>restoreSnapshot(storage,corrupt))
 m.set('lb:road:1','4')
 restoreSnapshot(storage,saved)
 assert.equal(m.get('lb:road:1'),'3')
 assert.equal(m.get('other'),'42')
})
