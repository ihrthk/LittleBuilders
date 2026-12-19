export const machines=['dozer','loader','roller']
export const travel=[445,120,505]
export const phrases=[['dozer','pushed'],['loader','liftBucket','dumped'],['roller','rollBack','flat']]
export function vehicle(i=0){return {i,x:0,lift:0,furthest:0,stage:0,done:false,at:-1}}
export function operate(v,dx,dy,time){
 if(v.done)return
 const before=v.stage
 const max=travel[v.i]
 if(v.i===1&&v.stage===1){
 v.lift=Math.min(1,Math.max(0,v.lift-dy/168))
 if(v.lift===1){v.done=true;v.stage=2}
 }else{
 v.x=Math.min(max,Math.max(0,v.x+dx))
 v.furthest=Math.max(v.x,v.furthest)
 if(v.stage===0&&v.x===max){v.stage=1;v.done=v.i===0}
 else if(v.i===2&&v.stage===1&&v.x<16){v.x=0;v.done=true;v.stage=2}
 }
 if(v.stage!==before){v.at=time;return phrases[v.i][v.stage]}
}
