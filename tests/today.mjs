import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {words,restore} from '../src/memory.mjs'
import {readStats,pictureSet} from '../src/lesson.mjs'
import {plan,prompt,ride,restorePlay,sets} from '../src/today.mjs'
import {verify,snapshot} from '../src/backup.mjs'
const lines=JSON.parse(readFileSync('content/prompts.json'))
test('16 组覆盖单词本，每日六题两次示范，主题和热身不重叠',()=>{
 assert.deepEqual(sets.flat().sort(),[...words].sort())
 const init=plan('',restore(),{},500)
 assert.deepEqual(init.review,['truck','sand'])
 for(let i=0;i<16;i++){
 const d=plan(JSON.stringify(init),restore(),{},500+i)
 assert.equal(d.unit,i)
 assert.equal(new Set([...d.review,...d.order]).size,4)
 for(let n=0;n<6;n++){
 const r=prompt(d,n)
 assert.equal(r.demo,n===2||n===3)
 assert.ok(lines[r.cue]&&r.options.includes(r.w))
 assert.equal(r.options.length,r.demo?1:2)
 }
 }
})
test('先复习到期词，已生成任务不因答题而变化，隔日更新',()=>{
 const b=restore(),s=readStats()
 b.ball.due=503;b.book.due=501;b.sand.due=506;s.ball.help=3
 const d=plan('bad',b,s,503)
 assert.deepEqual(d.review,['ball','book'])
 d.step=3
 assert.deepEqual(plan(JSON.stringify(d),restore(),{},503),d)
 assert.equal(plan(JSON.stringify(d),b,s,504).step,0)
 assert.equal(plan(JSON.stringify({...d,review:['a','b']}),b,s,503).step,0)
})
test('游乐场有四次双选听辨，安装前后位置固定，目标语音完整',()=>{
 for(let seed=0;seed<64;seed++){
 const tasks=Array.from({length:10},(_,n)=>ride(n,seed))
 assert.equal(tasks.filter(t=>t.test).length,4)
 for(let i=0;i<10;i++){
 const r=tasks[i]
 assert.ok(lines[r.cue],r.cue)
 if(!r.drag)assert.ok(r.options.includes(r.w))
 if(i>=6)assert.deepEqual(r.options,tasks[5].options)
 if(r.test)assert.ok(lines[r.cue].toLowerCase().includes(r.w))
 }
 for(const n of [2,7])assert.notEqual(tasks[n].w,tasks[n+1].w)
 }
 for(const w of sets[0])assert.ok(pictureSet(w).includes(w)&&readStats()[w].solo===0)
})
test('备份包含今日任务、游乐场和重玩状态',()=>{
 const state={'lb:today':JSON.stringify(plan('',restore(),{},123)),'lb:rides':JSON.stringify({step:4,complete:true,seed:5})}
 assert.deepEqual(verify(snapshot({getItem:k=>state[k]})),state)
 assert.equal(restorePlay(state['lb:rides']).complete,true)
 assert.equal(restorePlay('{"step":16}').step,0)
})
