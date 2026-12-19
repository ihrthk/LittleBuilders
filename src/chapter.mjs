export const levels=[
 ['认识挖掘机','askExcavator','车库','excavator'],
 ['寻找卡车','askTruck','运输站','truck'],
 ['挖沙子','digSand','沙坑','dig'],
 ['搬石头','rock','石料场','rock'],
 ['升降铲斗','askUp','修理铺','up','down'],
 ['空车和满车','askEmpty','装车站','empty','full'],
 ['找红车','red','红色小屋','red'],
 ['找黄车','yellow','黄色小屋','yellow'],
 ['数石头','threeRocks','小公园','rock','rock','rock'],
 ['修建道路','build','通车大道','dig','pour','road']
]
export function instruction(id,n){
 if(id===5&&n)return 'askDown'
 if(id===6&&n)return 'askFull'
 if(id===10&&n)return n===1?'transfer':'drive'
 return levels[id-1][1]
}
export function advance(id,n,choice){
 const row=levels[id-1]
 if(!row||!choice||row[n+3]!==choice)return {correct:false,n,done:false}
 return {correct:true,n:n+1,done:n+4===row.length}
}
export function loadWins(){
 try{const a=JSON.parse(localStorage.getItem('lb:ch1')||'[]')
 return levels.map((_,i)=>Number.isSafeInteger(a[i])&&a[i]>0?a[i]:0)}catch{return levels.map(()=>0)}
}
export function bay(id,flip){
 if(id===6)return flip?['full','empty']:['empty','full']
 return flip?['blue','yellow','red']:['red','blue','yellow']
}
export function rockPos(i){return [[260,441],[399,456],[520,427]][i]}
export function pickRock(x,y,used,total){
 return Array.from({length:total},(_,i)=>i).findIndex(i=>{
 const [a,b]=rockPos(i)
 return !used.includes(i)&&Math.hypot(a-x,b-y)<61
 })
}
