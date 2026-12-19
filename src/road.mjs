// Each sequence lists the machines that must finish in order.
/** @type {Array<[string, number[], string?]>} */
export const jobs=[
 ['找推土机',[0],'findBlade'],
 ['推沙到旗子',[0]],
 ['推两堆沙',[0,0]],
 ['找装载机',[1],'findLoader'],
 ['铲沙装车',[1]],
 ['装两斗沙',[1,1]],
 ['找压路机',[2],'findRoller'],
 ['向前压路',[2],'forwardOnly'],
 ['来回压路',[2]],
 ['一起修公路',[0,1,2]]
]
export function promptFor(id,step,stage){
 const [,seq,ask]=jobs[id-11]
 if(ask)return ask
 if(stage===1)return seq[step]===1?'liftBucket':'rollBack'
 if(step===1&&id===13)return 'moreSand'
 if(step===1&&id===16)return 'moreLoad'
 return ['dozer','loader','roller'][seq[step]]
}
export function loadRoad(){
 let a
 try{a=JSON.parse(localStorage.getItem('lb:ch2')||'[]')}catch{}
 return jobs.map((_,i)=>Number.isSafeInteger(a?.[i])&&a[i]>0?a[i]:0)
}
export function choices(){
 const a=[0,1,2]
 for(let i=2;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
