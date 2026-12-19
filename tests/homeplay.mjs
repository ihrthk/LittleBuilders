import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {topics,round,historyOf,suggest} from '../src/homeplay.mjs'
import {snapshot,verify} from '../src/backup.mjs'
const prompts=JSON.parse(readFileSync('content/prompts.json'))
test('亲子模式的三组词都有示范，单步和两步音频与答案一致',()=>{
 for(const [i,{pair}] of topics.entries())for(const mode of [0,1,2])for(let n=0;n<8;n++){
 let bits=n
 const list=round(i,mode,()=>{const x=bits%2;bits>>=1;return x})
 assert.equal(list.length,3)
 assert.equal(new Set(list.map(t=>t.target)).size,2)
 assert.notDeepEqual(list[0].options,list[1].options)
 for(const {target,options,answer,cue} of list){
 assert.ok(prompts['word_'+target])
 assert.deepEqual([...options].sort(),[...pair].sort())
 const line=prompts[cue].toLowerCase()
 if(mode===2)assert.equal(line,'first, '+answer[0]+'. then, '+answer[1]+'.')
 else assert.ok(line.endsWith(' '+target+'.'))
 }
 }
})
test('家庭观察与单词本分开导出，乱码与无效行被过滤',()=>{
 const e={target:'book',day:100,mode:1,result:'solo'}
 const value=JSON.stringify({version:1,log:[null,{...e,result:'skip'},e]})
 const data=verify(snapshot({getItem:k=>k==='lb:family'?value:null}))
 assert.deepEqual(historyOf(data['lb:family']),[e])
 assert.deepEqual(historyOf('bad'),[])
 assert.equal(historyOf(JSON.stringify({version:1,log:Array(300).fill(e)})).length,240)
})
test('练过一组后优先换场景，次日优先重温用过提示的词',()=>{
 const rows=topics[1].pair.map(target=>({day:5,target,mode:0,result:'help'}))
 assert.equal(suggest(rows,5),0)
 assert.equal(suggest(rows,6),1)
})
