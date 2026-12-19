import test from 'node:test'
import assert from 'node:assert/strict'
import {coach,hello,readPip,writePip} from '../src/companion.mjs'
import {snapshot,verify} from '../src/backup.mjs'
test('熟词多给思考时间，错两次才展示；新词先示范',()=>{
 assert.equal(coach({solo:5,mistakes:1}).show,false)
 assert.equal(coach({solo:5,mistakes:2}).show,true)
 assert.equal(coach({help:3,mistakes:1}).show,true)
 assert.equal(coach({}).show,false)
 assert.ok(coach({solo:3}).waitMs>coach().waitMs)
 assert.ok(coach({help:2}).waitMs<coach().waitMs)
 assert.equal(coach({drag:true}).waitMs,10000)
})
test('问候不误用时间段，继续进度优先',()=>{
 assert.equal(hello(true,7),'pipBack')
 assert.equal(hello(false,7),'pipMorning')
 assert.equal(hello(false,18),'pipHi')
})
test('路牌和偏好共存并包含在备份中',()=>{
 const store=new Map()
 globalThis.localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}
 assert.deepEqual(readPip(),{automatic:true,sign:null})
 writePip({automatic:false});writePip({sign:{color:'Yellow',shape:'Star'}})
 assert.deepEqual(readPip(),{automatic:false,sign:{color:'Yellow',shape:'Star'}})
 assert.ok(verify(snapshot(localStorage))['lb:pip'])
 writePip({sign:{color:'unknown',shape:'Star'}})
 assert.equal(readPip().sign,null)
 delete globalThis.localStorage
})
