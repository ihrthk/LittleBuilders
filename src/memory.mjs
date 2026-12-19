import {targets,pictureWords} from './lesson.mjs'
import {discoveryWords} from './discovery.mjs'
import {fill} from './harbor.mjs'
import {numbers,airportColors} from './cargo.mjs'
import {sizes} from './orchard.mjs'
import {colors} from './rescue.mjs'
export const fleetWords=['bulldozer','loader','roller']
export const words=[...targets,...fleetWords,...pictureWords,...colors,...sizes,...numbers,...airportColors,...fill,...discoveryWords,'slide','swing']
export const names=['truck','excavator','sand','up','down','bulldozer','wheel loader','road roller','cement tanker','wind','water','light','apple','bread','milk','shirt','red','blue','big','small','one','two','green','yellow','full','empty','book','ball','head','tail','slide','swing']
export const chinese=['卡车','挖掘机','沙子','向上','向下','推土机','装载机','压路机','水泥罐车','风','水','灯光','苹果','面包','牛奶','上衣','红色','蓝色','大的','小的','一','二','绿色','黄色','满的','空的','书','球','头','尾巴','滑梯','秋千']
export const stages=['初见','练习中','渐熟','熟悉','巩固中']
export const intervals=[0,1,3,7,14]
export function day(d=new Date()){
 return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000
}
export function restore(raw='{}'){
 let parsed
 try{parsed=JSON.parse(raw)}catch{}
 const count=n=>Number.isSafeInteger(n)&&n>=0?n:0
 return Object.fromEntries(words.map(w=>{
 const r=parsed?.[w]
 return [w,{star:r?.star===true,level:Math.min(4,count(r?.level)),due:Math.min(day()+14,count(r?.due)),last:count(r?.last),seen:count(r?.seen)}]
 }))
}
export function readBook(){
 try{return restore(localStorage.getItem('lb:book:1')||'{}')}catch{return restore()}
}
export function record(r,result,today=day()){
 if(result==='visual')return r
 const level=result==='help'?Math.max(0,r.level-1):
 Math.min(4,r.level+Number(r.due<=today&&r.last!==today))
 const due=result==='help'?today+1:r.due>today?r.due:today+intervals[level]
 return {...r,level,due,last:today}
}
export function queue(book,today=day()){
 return words.filter(w=>book[w].due<=today).sort((a,b)=>{
 const x=book[a],y=book[b]
 return Number(!x.due)-Number(!y.due)||Number(y.star)-Number(x.star)||x.due-y.due||y.seen-x.seen
 })
}
