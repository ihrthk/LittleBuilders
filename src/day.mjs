export const routines=['叫醒小熊','挑衣服','刷刷牙','选早餐','找牛奶','选工程车','出发上工','一起施工','开车回家','关灯睡觉']
export const shirts=['#f04742','#2f88e9','#ffbd17']
export const actions=['d38','dayLift','dayRoll']
export function dayState(){
 let s
 try{s=JSON.parse(localStorage.getItem('lb:routine')||'{}')}catch{}
 const read=(field,max)=>Number.isInteger(s?.[field])&&s[field]>=0&&s[field]<=max?s[field]:0
 return {count:read('count',10),shirt:read('shirt',2),food:read('food',1),vehicle:read('vehicle',2)}
}
export function advanceDay(s,id,option=0){
 if(!Number.isInteger(id)||id<31||id>40||id>31+s.count)return s
 const field=id===32?'shirt':id===34?'food':id===36?'vehicle':''
 if(field&&(!Number.isInteger(option)||option<0||option>(id===34?1:2)))return s
 return {...s,count:Math.max(s.count,id-30),...(field?{[field]:option}:{})}
}
export function swipe(id,vehicle,p,dx,dy){
 const delta=id===38&&vehicle===1?-dy/142:(id===39?-dx:dx)/344
 return Math.min(1,Math.max(0,p+delta))
}
export function scrub(state,dx){
 const x=Math.max(-1,Math.min(1,state.x+dx/80))
 const hit=state.side===0?Math.abs(x)>.73:state.side*x<-.73
 return hit?{x,side:Math.sign(x),passes:state.passes+1}:{...state,x}
}
