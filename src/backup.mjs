export const keys=['lb:book:1','lb:bridge','lb:builder','lb:ch1','lb:ch2','lb:english:1','lb:fleet','lb:grid','lb:harbor','lb:house','lb:orchard','lb:road:1','lb:routine','lb:station','lb:voice','lb:air','lb:rail','lb:school','lb:park','lb:academy','lb:family','lb:today','lb:rides','lb:pip','lb:town']
export function snapshot(storage){
 const data={}
 for(const k of keys){const v=storage.getItem(k);if(v!=null)data[k]=v}
 return JSON.stringify({format:'little-builders/1',date:new Date().toISOString(),data},null,2)
}
export function verify(text){
 if(text.length>1500000)throw Error()
 const {data,format}=JSON.parse(text)
 if(format!=='little-builders/1'||!data||Array.isArray(data)||typeof data!=='object'||!Object.keys(data).length)throw Error()
 for(const [k,v] of Object.entries(data)){
 if(!keys.includes(k)||typeof v!=='string'||v.length>250000)throw Error()
 const j=JSON.parse(v)
 if(["lb:fleet","lb:road:1"].includes(k)){if(!Number.isSafeInteger(j)||j<0)throw Error()}
 else if(["lb:ch1","lb:ch2"].includes(k)){if(!Array.isArray(j)||j.length!==10||!j.every(n=>Number.isSafeInteger(n)&&n>=0))throw Error()}
 else if(!j||Array.isArray(j)||typeof j!=="object")throw Error()
 }
 return data
}
export function restoreSnapshot(storage,text){
 const data=verify(text),prev=JSON.parse(snapshot(storage)).data
 const write=d=>{for(const k of keys)if(d[k]!=null)storage.setItem(k,d[k]);else storage.removeItem(k)}
 try{write(data)}catch(e){write(prev);throw e}
}
