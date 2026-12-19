export const classroom=['book','ball'],fossils=['head','tail'],discoveryWords=[...classroom,...fossils]
export function discoveryTask(mode,plan,n,random=Math.random){
 const school=mode==='school'
 if(n===0||n===9){
 const [cue,praise]=school?n===0?['helloBear','myName']:['byeBear','myBye']:n===0?['digFossil','gotBones']:['hatchEgg','babyHatch']
 return {intro:true,flower:false,group:'story',color:'act',options:['act'],cue,praise}
 }
 const intro=n<3,action=n===5||n===6,review=n>=7
 const pair=review?school?n===7?['red','blue']:['big','small']:['green','yellow']:school?classroom:fossils
 const idx=intro?n-1:!school&&review?(plan[7]+n-7)%2:plan[n-1]
 const color=pair[idx],key=color[0].toUpperCase()+color.slice(1)
 return {intro:intro||(!school&&n===6),flower:false,group:review?school?'classReview':'egg':action?school?'share':'assemble':school?'classroom':'body',
 color,options:intro||(action&&!school?plan[8]===0:random()<.5)?[...pair]:[...pair].reverse(),
 cue:(intro?'show':review?'look':action?'action':'touch')+key,
 praise:review?'found'+key:action?'thank'+key:'word_'+color}
}
