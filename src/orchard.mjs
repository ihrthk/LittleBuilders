export const sizes=['big','small']
const flip=random=>Number(random()<.5)
export function farmPlan(random=Math.random){
 const a=flip(random),b=flip(random),c=flip(random)
 return [0,0,1,a,1-a,b,1-b,c,1-c,flip(random)]
}
export function farmRestore(raw){
 let d
 try{d=JSON.parse(raw)}catch{}
 const p=d?.plan
 if(!Array.isArray(p)||p.length!==10||!p.every(x=>x===0||x===1)||p[0]||p[1]||p[2]!==1||![3,5,7].every(i=>p[i]!==p[i+1])||!Number.isInteger(d.step)||d.step<0||d.step>10)
 return {plan:farmPlan(),step:0,complete:false}
 return {plan:p,step:d.step,complete:d.step===10||d.complete===true}
}
export function farmTask(plan,n,random=Math.random){
 const group=n===0?'drive':n<5?'pot':n<7?'can':n<9?'pick':'basket'
 const words=group==='drive'?['tractor']:group==='can'||group==='basket'?['red','blue']:sizes
 const color=words[plan[n]]
 const name=color[0].toUpperCase()+color.slice(1)
 const options=n<=2||random()<.5?[...words]:[...words].reverse()
 return {intro:n<3,flower:false,group,options,color,
 cue:n===0?'farmDrive':(n<3?'potShow':group)+name,
 praise:n===0?'farmArrive':'say'+group[0].toUpperCase()+group.slice(1)+name}
}
