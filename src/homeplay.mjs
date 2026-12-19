export const topics=[
 {title:'Teddy 的书包',pair:['book','ball'],row:'第一排',prop:'一本书和一个球',index:6},
 {title:'恐龙探险队',pair:['head','tail'],row:'第二排',prop:'一只看得见头和尾巴的恐龙玩偶',index:7},
 {title:'工地运沙队',pair:['truck','sand'],row:'第三排',prop:'玩具卡车和沙堆图卡',index:0}
]
export const labels={book:'书',ball:'球',head:'头',tail:'尾巴',truck:'卡车',sand:'沙子'}
export const modes=['屏幕找一找','纸卡或玩具','听两步']
export function round(topic,mode,r=Math.random){
 const {pair,index}=topics[topic]
 const flip=()=>r()<.5?0:1
 const start=flip(),side=flip()
 return [start,flip(),1-start].map((j,k)=>{
 const target=pair[j],reverse=(side+k)%2
 const order=index===6?1-j:j
 const cue=mode===2?'pair'+index+'_'+order:(index===0?'ask':'touch')+target[0].toUpperCase()+target.slice(1)
 return {target,cue,answer:mode===2?[target,pair[1-j]]:[target],options:reverse?[pair[1],pair[0]]:[...pair]}
 })
}
export function historyOf(text){
 try{
 const rows=JSON.parse(text)
 if(rows?.version===1&&Array.isArray(rows.log))return rows.log.filter(e=>e&&Number.isInteger(e.day)&&e.day>0&&[0,1,2].includes(e.mode)&&Object.hasOwn(labels,e.target)&&['solo','help'].includes(e.result)).slice(-240)
 }catch{}
 return []
}
export function suggest(log,today){
 const weights=topics.map(({pair})=>pair.reduce((s,w)=>{
 const last=log.filter(e=>e.target===w&&e.mode!==2).at(-1)
 if(!last)return s+3
 return s+(last.day===today?0:last.result==='help'?5:last.mode===0?4:today-last.day>=3?2:1)
 },0))
 return weights.indexOf(Math.max(...weights))
}
