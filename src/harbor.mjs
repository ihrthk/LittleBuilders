export const fill=['full','empty']
const pairs={Crate:fill,Bucket:fill,DockSize:['big','small'],DockRed:['red','blue'],DockGreen:['green','yellow'],Drum:['one','two']}
export const harborContexts=w=>Object.keys(pairs).filter(k=>pairs[k].includes(w))
const pick=r=>Number(r()<.5)
const row=(g,i,r,show=false)=>({g,i,reverse:!show&&!!pick(r),show})
export function manifest(r=Math.random){
 const a=pick(r),b=pick(r)
 return [row('Crate',0,r,true),row('Crate',1,r,true),row('Crate',a,r),row('Crate',1-a,r),
 row('Bucket',b,r),row('Bucket',1-b,r),row(pick(r)?'DockRed':'DockGreen',pick(r),r),
 row('DockSize',pick(r),r),row('Drum',pick(r),r)]
}
export function orderInfo(o){
 const pair=pairs[o.g],word=pair[o.i],suffix=(o.g==='DockGreen'||o.g==='DockRed'?'DockPaint':o.g)+word[0].toUpperCase()+word.slice(1)
 return {word,options:o.reverse?[...pair].reverse():[...pair],cue:(o.show?'teach':'load')+suffix,reward:'ok'+suffix,side:Number(o.reverse)!==o.i?1:0}
}
// Three distinct contrasts. Prefer overdue reviews, then previously assisted or unfamiliar words.
export function dispatch(book,stats,today,r=Math.random){
 const pool=[]
 for(const [g,pair] of Object.entries(pairs))pair.forEach((w,i)=>{
 const b=book[w]||{},s=stats[w]||{},due=b.due||0
 const priority=(due>0&&due<=today?8:!due?3:0)+
  (s.help||0)/((s.help||0)+(s.solo||0)+1)*3+(b.star?.5:0)+r()
 pool.push({g,i,w,priority})
 })
 pool.sort((a,b)=>b.priority-a.priority)
 const out=[],used=new Set()
 for(const p of pool){
 const type=fill.includes(p.w)?'fill':p.g.startsWith('DockR')||p.g==='DockGreen'?'paint':p.g
 if(used.has(type))continue
 used.add(type);out.push(row(p.g,p.i,r))
 if(out.length===3)break
 }
 return out
}
export function freshPort(plan=manifest(),voyages=0){
 return {plan,voyages,n:0,phase:'choose',hint:false,visual:false}
}
export function restorePort(raw){
 try{
 const {plan,n,phase,voyages,hint,visual}=JSON.parse(raw)
 if(!Number.isSafeInteger(voyages)||voyages<0||!Array.isArray(plan)||!(plan.length===9||plan.length===3&&voyages>0))throw Error()
 if(!plan.every((o,j)=>Object.hasOwn(pairs,o.g)&&[0,1].includes(o.i)&&typeof o.reverse==='boolean'&&o.show===(plan.length===9&&j<2)))throw Error()
 if(plan.length===9&&!plan.every((o,j)=>j<4?o.g==='Crate':j<6?o.g==='Bucket':j===6?['DockRed','DockGreen'].includes(o.g):j===7?o.g==='DockSize':o.g==='Drum'))throw Error()
 if(!Number.isInteger(n)||n<0||n>plan.length||!(n===plan.length?phase==='sail'||phase==='done'&&voyages>0:['choose','lift','landed'].includes(phase)))throw Error()
 return {plan,n,phase,voyages,hint:hint===true,visual:visual===true}
 }catch{return freshPort()}
}
export function advancePort(d){
 if(d.phase==='choose')return {...d,phase:'lift'}
 if(d.phase==='lift')return {...d,phase:'landed'}
 if(d.phase==='landed')return {...d,n:d.n+1,phase:d.n+1===d.plan.length?'sail':'choose',hint:false,visual:false}
 if(d.phase==='sail')return {...d,phase:'done',voyages:d.voyages+1}
 return d
}
export function trolley(side,f,n=0){
 const x=side===0?-355:-100
 const clamp=v=>Math.max(0,Math.min(v,1))
 const across=clamp((f-.19)/.61)
 const deck=226+n%3*58
 return {x:x+(deck-x)*across,y:-40+121*clamp(f/.19)-(135-45*Math.floor(n/3))*clamp((f-.8)/.2)}
}
