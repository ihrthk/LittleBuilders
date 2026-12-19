import test from 'node:test'
import assert from 'node:assert/strict'
import {finishHouse,slide,loadHouse,cues,roofs} from '../src/house.mjs'
import clips from '../src/clips.json' with {type:'json'}
test('建房须按顺序推进，重玩不退回，屋顶颜色单独保存',()=>{
 let a=loadHouse()
 assert.equal(finishHouse(a,30,1).count,0)
 for(let i=21;i<=30;i++){
 a=finishHouse(a,i,1)
 assert.equal(a.count,i-20)
 assert.equal(a.roof,i>=29?1:0)
 }
 assert.deepEqual(finishHouse(a,21,0),a)
 assert.deepEqual(finishHouse(a,29,2),{count:10,roof:2})
})
test('拖动支持松手后继续，反向和越界不误判',()=>{
 for(const id of [21,22,25,26,27,28]){
 const x=[21,25].includes(id)?0:125,y=id===21?60:id===25?-60:0
 let p=slide(id,0,-x,-y)
 assert.equal(p,0)
 p=slide(id,p,x,y)
 assert.ok(p>0&&p<1)
 assert.equal(slide(id,p,x*3,y*3),1)
 }
})
test('第三章的题目和回应都有本地语音',()=>{
 assert.equal(roofs.length,3)
 for(const key of [...cues,...cues.map((_,i)=>'h'+(21+i)),'roofGreen','roofBlue','lampOn','lampOff','bear','bed'])assert.ok(clips[key])
})
