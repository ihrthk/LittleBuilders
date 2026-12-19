import {words,day} from './memory.mjs'
import {request} from './lesson.mjs'
export const sets=[['slide','swing'],['book','ball'],['red','blue'],['apple','milk'],['big','small'],['head','tail'],['one','two'],['full','empty'],['green','yellow'],['up','down'],['truck','sand'],['wind','water'],['bread','shirt'],['roller','loader'],['tanker','bulldozer'],['light','excavator']]
export const themes=['游乐场','书和球','红和蓝','水果和牛奶','大小','恐龙','数量','满和空','绿和黄','上下','工地','风和水','早餐和穿衣','施工车','工程车队','车灯和挖机']
export function plan(raw,book,stats,d=day()){
 let a
 try{a=JSON.parse(raw)}catch{}
 const first=Number.isInteger(a?.first)&&a.first>0&&a.first<=d?a.first:d
 const unit=(d-first)%sets.length
 const valid=x=>Array.isArray(x)&&x.length===2&&new Set(x).size===2&&x.every(w=>words.includes(w))
 if(a?.date===d&&a.unit===unit&&valid(a.review)&&valid(a.order)&&a.order.every(w=>sets[unit].includes(w))&&a.review.every(w=>!a.order.includes(w))&&Number.isInteger(a.step)&&a.step>=0&&a.step<=6)return a
 const rank=w=>{
 const b=book[w],s=stats[w]||{}
 const due=b.due>0&&b.due<=d,known=b.seen||s.heard||s.solo||s.help
 return (due?50:known&&!b.due?25:b.due>d?-10:0)+(s.help||0)/(1+(s.solo||0)+(s.help||0))*8+Number(b.star)*3+(['truck','sand'].includes(w)?1:0)
 }
 const review=words.filter(w=>!sets[unit].includes(w)).sort((x,y)=>rank(y)-rank(x)).slice(0,2)
 return {first,date:d,unit,review,order:d%2?[...sets[unit]].reverse():sets[unit],step:0}
}
export function prompt(p,n){
 const demo=n===2||n===3
 const w=n<2?p.review[n]:demo?sets[p.unit][n-2]:p.order[n-4]
 const pair=sets.find(a=>a.includes(w))||sets[0]
 const cue=demo?'word_'+w:w==='up'?'cardUp':w==='down'?'cardDown':request(w)
 return {w,demo,cue,options:demo?[w]:(p.date+n+(n<2?0:p.unit))%3===0?[...pair].reverse():pair}
}
export function restorePlay(raw){
 let a
 try{a=JSON.parse(raw)}catch{}
 return {step:Number.isInteger(a?.step)&&a.step>=0&&a.step<=10?a.step:0,complete:a?.complete===true||a?.step===10,seed:Number.isInteger(a?.seed)&&a.seed>=0&&a.seed<64?a.seed:Math.floor(Math.random()*64)}
}
export function ride(n,seed){
 const pair=sets[0],drag=n>=4&&n<=6,test=n===2||n===3||n===7||n===8
 const idx=n<2?n:n<4?(seed%2+n)%2:n<7?n-5:n<9?((seed>>1)+n)%2:0
 const w=n===4?'truck':pair[idx],key=w==='slide'?'Slide':'Swing'
 const cue=n<2?'demo'+key:n<4?'ask'+key:n===4?'moveParts':n<7?'fit'+key:n<9?'ride'+key:'rideChoice'
 const options=(seed>>(n===2||n===3?n+1:2))%2?[...pair].reverse():pair
 return {w,cue,options,drag,test}
}
