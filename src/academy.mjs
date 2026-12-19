import {day} from './memory.mjs'
export const bands=['听两步','听绘本','拼读与拼写','读故事','写工单','比较与表达']
export const themes=['挖掘工地','小镇公路','闪闪的家','早餐时间','河上大桥','消防花园','苹果农场','火车站','机场','小港口','幼儿园','恐龙公园']
export const pairs=[['truck','sand'],['red','blue'],['bread','milk'],['apple','water'],['full','empty'],['green','yellow'],['ball','book'],['head','tail'],['one','two'],['big','small'],['up','down'],['wind','water']]
export const sounds=['sun','map','bus','pen','cat','fox','hen','log','bed','cup','dig','van']
export const pictures=['☀️','🗺️','🚌','🖊️','🐈','🦊','🐔','🪵','🛏️','🥤','⛏️','🚐']
// scene, listen-for image, distractors, independent reading task, answer and alternatives
export const stories=[
 ['🧸 🛻 🏖️','🏖️','🍎','🥛','What does Teddy put in his truck?','Sand','Milk','An apple'],
 ['🛤️ 🚜 ✨','🚜','✈️','⛵','Why does the road need a roller?','It is bumpy.','It is smooth.','It is blue.'],
 ['🏡 🚪 🪟','🔵','🟢','🟡','What is red?','The door','The roof','The truck'],
 ['🧸 🍞 🥛','🥛','🍎','💧','What does Teddy do first?','He eats bread.','He drinks milk.','He goes to bed.'],
 ['🌉 🚚 🌊','🚚','🚁','🛶','Where does the truck go?','Across the river','Under the water','Into the garden'],
 ['🌱 💦 🌺','🌺','🪵','🚚','What helps the flower grow?','Water','A truck','A ball'],
 ['🌳 🍎 🧸','🍎','🍞','⚽','How many apples are left on the ground?','One','Two','Three'],
 ['🚂 📦 🛤️','📦','🧸','🌺','What is in the box?','Nothing','Milk','A book'],
 ['🛩️ 🧳 ☁️','🟡','🔴','🔵','Which thing is green?','The plane','The bag','The sun'],
 ['🚢 📦 📦','📦','🍎','🚌','How many boxes are on the ship?','Two','One','Four'],
 ['🧸 ⚽ 📖','📖','🥛','🌳','What did Teddy have before I came?','A ball','A book','An apple'],
 ['🥚 🐣 🦕','🦕','🐇','🐈','What happens first?','The egg cracks.','The baby comes out.','The baby flies away.']
]
export const materials=['rocks','cones','doors','cups','boards','buckets','apples','bags','planes','boxes','books','eggs']
const nums=['zero','one','two','three','four','five','six']
export const orderLine=i=>{
 const need=3+i%4,have=1+Math.floor(i/6),left=need-have,noun=materials[i]
 const item=(n)=>n===1?(noun==='boxes'?'box':noun.slice(0,-1)):noun
 return {request:'We need '+nums[need]+' '+noun+'. We have '+nums[have]+' '+item(have)+'.',answer:nums[left]+' '+item(left),alternate:left+' '+item(left)}
}
export const normalize=s=>s.trim().toLowerCase().replace(/[.!?]$/,'').replace(/\s+/g,' ')
export function route(i){
 const a=5+i%5,b=3+i%4,via=a+b,direct=via+(i%2===0?2:-2)
 const criterion=i%3===0?'shorter':'faster',unit=criterion==='shorter'?'km':'min'
 const winner=direct<via?'A':'B'
 const diff=Math.abs(via-direct)
 return {a,b,direct,via,winner,criterion,unit,example:'Route '+winner+' is '+criterion+' because it takes '+(winner==='A'?direct:via)+' minutes instead of '+(winner==='A'?via:direct)+'.',diff}
}
export function shuffle(items,r=Math.random){
 const a=[...items]
 for(let n=a.length-1;n>0;n--){const j=Math.floor(r()*(n+1));[a[n],a[j]]=[a[j],a[n]]}
 return a
}
export function academyData(s){
 let raw
 try{raw=JSON.parse(s)}catch{}
 const out={}
 for(const [k,r] of Object.entries(raw||{})){
 if(!/^[0-5]-([0-9]|10|11)$/.test(k)||!r)continue
 const count=v=>Number.isSafeInteger(v)&&v>=0?v:0
 out[k]={solo:count(r.solo),help:count(r.help),last:count(r.last),draft:typeof r.draft==='string'?r.draft.slice(0,300):'',spoken:r.spoken===true}
 }
 return out
}
// Beta(1,1) posterior over unaided recall, recalculated from local attempts.
export function recommend(book,stats,today=day(),r=Math.random){
 const pool=Object.keys(book).map((w,index)=>{
 const b=book[w],s=stats[w]||{},a=s.solo||0,h=s.help||0
 const miss=(h+1)/(h+a+2),due=b.due&&b.due<=today,first=!a&&!h
 return {w,reason:due?'到期复习':first?'新词探索':h?'巩固练习':'换个场景',rank:(due?5:b.due>today?0:2)+miss+Number(b.star)*.45+(first?1/(1+index):0)+r()*.12}
 })
 return pool.sort((a,b)=>b.rank-a.rank).slice(0,3)
}
