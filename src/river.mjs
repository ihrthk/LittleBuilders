export const goods=['Apple','Milk','Bread','Shirt','Water','Sand']
export function readBridge(){
 try{
 const {step,runs}=JSON.parse(localStorage.getItem('lb:bridge'))
 if(Number.isInteger(step)&&step>=0&&step<=10)return {step,runs:step===10&&Number.isSafeInteger(runs)&&runs>0?runs:0}
 }catch{}
 return {step:0,runs:0}
}
export function order(previous=-1,random=Math.random){
 const pool=goods.map((_,i)=>i).filter(i=>i!==previous)
 const pick=()=>pool.splice(Math.floor(random()*pool.length),1)[0]
 const target=pick(),choices=[pick(),pick()]
 choices.splice(Math.floor(random()*3),0,target)
 return {target,choices}
}
export function pose(step,p){
 const drive=step>=9,n=Math.floor(step/3),axis=drive?1:step%3
 const dest=-140+140*n
 const x=drive?-324+p*662:axis===0?-310:axis===1?-310+(dest+310)*p:dest
 const y=drive?-20:-88+165*(axis===0?p:axis===1?1:1-p)
 return {axis,x,y,dest}
}
export function dragStep(step,p,dx,dy){
 const {axis,dest}=pose(step,0)
 const d=axis===0?-dy/165:axis===2?dy/165:dx/(step>=9?662:dest+310)
 return Math.min(1,Math.max(0,p+d*1.35))
}
