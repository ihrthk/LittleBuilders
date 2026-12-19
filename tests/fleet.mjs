import test from 'node:test'
import assert from 'node:assert/strict'
import {vehicle,operate} from '../src/fleet.mjs'
test('推土机可倒车，已推出的沙子不会回退',()=>{
 const v=vehicle()
 operate(v,301,0,0);operate(v,-74,0,1)
 assert.equal(v.furthest,301);assert.equal(v.x,227)
 assert.equal(operate(v,300,0,2),'pushed');assert.equal(v.x,445)
 assert.equal(operate(v,-80,0,3),undefined);assert.equal(v.x,445)
})
test('装载机先铲沙才能举斗，允许分次拖动',()=>{
 const v=vehicle(1)
 operate(v,0,-200,0);assert.equal(v.lift,0)
 assert.equal(operate(v,171,0,1),'liftBucket')
 operate(v,0,-84,2);assert.equal(v.lift,.5)
 assert.equal(operate(v,0,-86,3),'dumped');assert.ok(v.done)
})
test('压路机完成前进和返回两个行程',()=>{
 const v=vehicle(2)
 operate(v,360,0,1);operate(v,-360,0,2);assert.equal(v.stage,0)
 assert.equal(operate(v,601,0,3),'rollBack')
 assert.equal(operate(v,-300,0,4),undefined)
 assert.equal(operate(v,-205,0,5),'flat')
})
