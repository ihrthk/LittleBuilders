import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {words} from '../src/memory.mjs'
import {request,pictureWords,pictureSet} from '../src/lesson.mjs'
const load=name=>JSON.parse(readFileSync(new URL('../'+name+'.json',import.meta.url)))
test('两档语音覆盖所有文本、单词与指令',()=>{
 const prompts=load('content/prompts')
 for(const w of words)assert.ok(prompts['word_'+w]&&prompts[request(w)],w)
 for(const bank of ['src/gentle','src/clips']){
 const clips=load(bank)
 assert.deepEqual(Object.keys(clips).sort(),Object.keys(prompts).sort())
 for(const id of Object.keys(prompts))assert.ok(Buffer.from(clips[id],'base64').length>4500,id)
 }
})
test('听图题有三个不同选项并含有目标词',()=>{
 for(const w of pictureWords)for(let i=0;i<30;i++){
 const choices=pictureSet(w)
 assert.equal(choices.length,3)
 assert.equal(new Set(choices).size,3)
 assert.ok(choices.includes(w))
 }
})
