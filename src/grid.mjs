export function readGrid(){
 let old
 try{old=JSON.parse(localStorage.getItem('lb:grid')||'{}')}catch{}
 return ['wind','water'].map(name=>{
 const x=old?.[name]
 const stage=[0,1,2,3,4].includes(x?.stage)?Number(x.stage):0
 return {stage,speed:stage===4&&[0,1,2].includes(x?.speed)?Number(x.speed):1}
 })
}
export function instructionFor(site,stage){
 if(stage===0)return 'cementDrive'
 if(stage===1)return 'cementSilo'
 if(site===2)return 'cementReady'
 return [site?'raiseDam':'raiseTower',site?'waterStart':'windStart',site?'waterWin':'windWin'][stage-2]
}
export function travel(site,stage,p,dx,dy){
 const d=stage===0?dx/230:stage===2||stage===3&&site===1?-dy/158:stage===3?dx/195:0
 return Math.max(0,Math.min(1,p+d))
}
