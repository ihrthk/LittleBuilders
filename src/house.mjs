export const tasks=['挖地坑','浇地基','找砖块','找木料','吊起墙板','向右移墙','安装门','安装窗','选屋顶','开门回家']
export const roofs=['#ed493a','#2485de','#119f80']
export const cues=['deepHole','baseReady','bricks','timber','wallUp','wallReady','myDoor','myWindow','roofRed','myHouse']
export function loadHouse(){
 let a
 try{a=JSON.parse(localStorage.getItem('lb:house')||'{}')}catch{}
 return {count:Number.isInteger(a?.count)&&a.count>=0&&a.count<=10?a.count:0,roof:[0,1,2].includes(a?.roof)?Number(a.roof):0}
}
export function finishHouse(a,id,roof){
 if(id<21||id>30||id>21+a.count)return a
 return {count:Math.max(a.count,id-20),roof:id===29?roof:a.roof}
}
export function slide(id,progress,dx,dy){
 const shift=id===21?dy/128:id===25?-dy/145:dx/(id===22?165:315)
 return Math.max(0,Math.min(1,progress+shift))
}
