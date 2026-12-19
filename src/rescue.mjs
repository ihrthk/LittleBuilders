export const colors=['red','blue']
function pair(random){
 const a=[0,1,0,1]
 for(let i=3;i>0;i--){
 const j=Math.floor(random()*(i+1))
 ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
export function sequence(random=Math.random){
 return [0,1,...pair(random),...pair(random)]
}
export function restoreStation(raw){
 let d
 try{d=JSON.parse(raw)}catch{}
 const valid=a=>Array.isArray(a)&&a.length===10&&a[0]===0&&a[1]===1&&a.every(n=>n===0||n===1)&&[2,6].every(i=>a.slice(i,i+4).filter(Boolean).length===2)
 return valid(d?.plan)&&Number.isInteger(d?.step)&&d.step>=0&&d.step<=10?
 {plan:d.plan,step:d.step,complete:d.complete===true||d.step===10}:{plan:sequence(),step:0,complete:false}
}
export function task(plan,n,random=Math.random){
 const intro=n<2,flower=n>=6,color=colors[plan[n]]
 const name=color==='red'?'Red':'Blue'
 return {intro,flower,color,group:flower?'flower':'ball',
 options:intro?[color]:random()<.5?colors:[...colors].reverse(),
 cue:(intro?'show':flower?'flower':'ball')+name,
 praise:(flower?'sayFlower':'sayBall')+name}
}
