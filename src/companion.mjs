// Offline companion adapter. Only return approved, prerecorded prompts and bounded delays.
export function coach({solo=0,help=0,mistakes=0,drag=false}={}){
 const practiced=solo>=2&&solo>help
 return {waitMs:drag?10000:practiced?16000:help>solo?8000:12000,
 show:mistakes>=(practiced?2:1),retry:'pipListen'}
}
export function hello(resume=false,hour=new Date().getHours()){
 return resume?'pipBack':hour>=5&&hour<12?'pipMorning':'pipHi'
}
export function readPip(){
 let d
 try{d=JSON.parse(localStorage.getItem('lb:pip')||'{}')}catch{}
 const sign=d?.sign
 return {automatic:d?.automatic!==false,sign:sign&&['Blue','Yellow','Pink'].includes(sign.color)&&['Star','Heart'].includes(sign.shape)?{color:String(sign.color),shape:String(sign.shape)}:null}
}
export function writePip(delta){
 try{localStorage.setItem('lb:pip',JSON.stringify({...readPip(),...delta}));return true}catch{return false}
}
