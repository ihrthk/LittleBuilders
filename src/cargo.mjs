export const numbers=['one','two'],airportColors=['green','yellow']
const groups={Fruit:numbers,Case:numbers,Bag:numbers,Luggage:airportColors,Jet:airportColors,Carton:airportColors,Pack:['red','blue'],Parcel:['big','small'],Plane:['big','small']}
export const topics={
 rail:['Fruit','Fruit','Fruit','Fruit','Case','Case','Parcel','Pack','Bag'],
 air:['Luggage','Luggage','Luggage','Luggage','Jet','Jet','Bag','Plane','Carton']
}
export function cargoPlan(random=Math.random){
 const bit=()=>Number(random()<.5),a=bit(),b=bit()
 return [0,1,a,1-a,b,1-b,bit(),bit(),bit(),0]
}
export function cargoRestore(raw){
 let d
 try{d=JSON.parse(raw)}catch{}
 const p=d?.plan
 if(!Array.isArray(p)||p.length!==10||!p.every(x=>x===0||x===1)||p[0]||p[1]!==1||p[2]===p[3]||p[4]===p[5]||p[9]||!Number.isInteger(d.step)||d.step<0||d.step>10)
 return {plan:cargoPlan(),step:0,complete:false}
 return {plan:p,step:d.step,complete:d.complete===true||d.step===10}
}
export function cargoTask(mode,plan,n,random=Math.random){
 const vehicle=mode==='rail'?'train':'plane'
 if(n===9)return {intro:true,flower:false,color:vehicle,options:[vehicle],group:'drive',cue:vehicle+'Go',praise:vehicle+'Ride'}
 const group=topics[mode][n],pair=groups[group],color=pair[plan[n]],key=group+color[0].toUpperCase()+color.slice(1)
 return {intro:n<2,flower:false,color,group,options:n<2||random()<.5?[...pair]:[...pair].reverse(),cue:(n<2?'teach':'load')+key,praise:'ok'+key}
}
export const contexts=word=>Object.keys(groups).filter(k=>groups[k].includes(word))
