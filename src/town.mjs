export const jobs=[
 ['apple','shipApple','townApple',0],['book','townAskBook','townBook',1],['sand','shipSand','townSand',2],
 ['bread','shipBread','townBread',0],['ball','townAskBall','townBall',1],['water','shipWater','townWaterOk',2]
]
export const residents=['早餐店 · 米米','幼儿园 · Teddy','游乐场 · Pip']
export const times=['townDay','townDusk','townNight']
export function townState(raw){
 let a
 try{a=JSON.parse(raw)}catch{}
 const count=Number.isSafeInteger(a?.count)&&a.count>=0?a.count:0
 return {count,...(Array.isArray(a?.visits)?{visits:visits({count,visits:a.visits})}:{}),period:[0,1,2].includes(a?.period)?Number(a.period):0}
}
export function requestFor(count,random=Math.random){
 const [word,cue,thanks,who]=jobs[count%jobs.length]
 const choices=jobs.filter(j=>j[3]===who).map(j=>String(j[0]))
 return {word:String(word),cue:String(cue),thanks:String(thanks),who:Number(who),options:random()<.5?choices:choices.reverse()}
}
export function generation(grid){
 return grid.map(s=>s.stage===4?s.speed:0)
}
export function wrap(turn){return ((turn%1)+1)%1}
// Clockwise rounded road, truck starts at the west side of the front straight.
export function roadPose(turn){
 const r=76,a=526,b=128,q=r*Math.PI/2,len=2*a+2*b+4*q
 let d=wrap(turn)*len
 const arc=(x,z,u)=>({x:x+r*Math.sin(u),z:z+r*Math.cos(u),yaw:u})
 if(d<a)return {x:-263+d,z:180,yaw:0}
 d-=a;if(d<q)return arc(263,104,d/r)
 d-=q;if(d<b)return {x:339,z:104-d,yaw:Math.PI/2}
 d-=b;if(d<q)return arc(263,-24,Math.PI/2+d/r)
 d-=q;if(d<a)return {x:263-d,z:-100,yaw:Math.PI}
 d-=a;if(d<q)return arc(-263,-24,Math.PI+d/r)
 d-=q;if(d<b)return {x:-339,z:-24+d,yaw:1.5*Math.PI}
 return arc(-263,104,1.5*Math.PI+(d-b)/r)
}
export const roadLength=2*(526+128)+152*Math.PI
export const stops=[72,263,454].map(x=>x/roadLength)
export function cameraFit(width,height,yaw,zoom,dx,dy){
 const k=Math.min(width/1110,height/810)*zoom
 const limitX=Math.max(0,550*k-width*.32),limitY=Math.max(0,370*k-height*.24)
 return {k,yaw,x:Math.max(-limitX,Math.min(limitX,dx)),y:Math.max(-limitY,Math.min(limitY,dy))}
}
export function visits(state){
 const by=state.visits
 return Array.isArray(by)&&by.length===3&&by.every(x=>Number.isSafeInteger(x)&&x>=0)&&by.reduce((a,b)=>a+b,0)===state.count?by:[0,1,2].map(i=>Math.floor((state.count+2-i)/3))
}
export function residentPoint(i,view,width,height){
 const x=(i-1)*191,z=127,c=Math.cos(view.yaw),s=Math.sin(view.yaw)
 const fit=cameraFit(width,height,view.yaw,view.zoom,view.x,view.y)
 return [width/2+fit.x+fit.k*(x*c+z*s),height*.485-fit.y+fit.k*((z*c-x*s)*Math.sin(.62)-39*Math.cos(.62))]
}
