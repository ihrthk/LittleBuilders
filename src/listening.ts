import {useEffect,useState,useRef} from 'react'
import {sequence,task,restoreStation} from './rescue.mjs'
import {farmPlan,farmTask,farmRestore} from './orchard.mjs'
import {score} from './lesson.mjs'
import {play,stop} from './sound'
import {cargoRestore,cargoPlan,cargoTask} from './cargo.mjs'
import {discoveryTask} from './discovery.mjs'
type Mode='station'|'orchard'|'rail'|'air'|'school'|'park'
function read(screen:Mode){
 if(screen==='rail'||screen==='air'||screen==='school'||screen==='park'){try{return cargoRestore(localStorage.getItem('lb:'+screen))}catch{return cargoRestore('')}}
 const farm=screen==='orchard'
 if(farm){try{return farmRestore(localStorage.getItem('lb:orchard'))}catch{return farmRestore('')}}
 try{return restoreStation(localStorage.getItem('lb:station'))}catch{return restoreStation('')}
}
const clean={heard:false,hint:false,silent:false,errors:0,hit:-1,waiting:false}
export function useListening(screen:Mode,go:(p:string)=>void,mute:boolean,toggle:()=>void,remember:(w:string,k:string,context?:string)=>void){
 const farm=screen==='orchard',cargo=screen==='rail'||screen==='air'||screen==='school'||screen==='park'
 const key='lb:'+screen,win=screen==='school'?'schoolDone':screen==='park'?'parkDone':cargo?(screen==='air'?'planeDone':'trainDone'):farm?'farmWin':'fireWin'
 const makeTask=screen==='school'||screen==='park'?(p:number[],n:number)=>discoveryTask(screen,p,n):cargo?(p:number[],n:number)=>cargoTask(screen,p,n):farm?farmTask:task
 const [data,save]=useState(()=>read(screen)),[n,index]=useState(0)
 const [t,choose]=useState(()=>makeTask(data.plan,0)),[warn,warning]=useState(false)
 const [state,render]=useState(clean),ref=useRef(clean),timer=useRef(0)
 const patch=(delta:Partial<typeof clean>)=>render(ref.current={...ref.current,...delta})
 function store(next:typeof data){
 save(next)
 try{localStorage.setItem(key,JSON.stringify(next))}catch{warning(true)}
 }
 function clear(){clearTimeout(timer.current);stop()}
 useEffect(()=>()=>clear(),[])
 function listen(q=t,retry=false){
 clear()
 patch({waiting:true})
 const complete=()=>{
 clearTimeout(timer.current)
 if(!q.intro)remember(q.color,'heard')
 patch({heard:true,waiting:false})
 }
 timer.current=window.setTimeout(()=>{stop();patch({waiting:false,hint:true,silent:true})},10500)
 if(retry)play('fireAgain',()=>play(q.cue,complete))
 else play(q.cue,complete)
 }
 function begin(i:number,plan=data.plan){
 clear();index(i)
 const next=makeTask(plan,Math.min(i,9))
 choose(next);patch({...clean,silent:mute})
 if(!mute){if(i===10)play(win);else listen(next)}
 }
 function enter(){
 go(screen)
 if(data.step===10){const plan=cargo?cargoPlan():farm?farmPlan():sequence();store({step:0,complete:true,plan});begin(0,plan)}
 else begin(data.step)
 }
 function answer(i:number){
 const r=ref.current
 if(r.waiting||r.hit>=0||n>=10)return
 if(t.options[i]!==t.color){
 patch({errors:r.errors+1,hint:true})
 if(!mute)listen(t,true)
 return
 }
 if(!t.intro)remember(t.color,score(r),t.group)
 store({...data,step:n+1,complete:data.complete||n===9})
 patch({hit:i,waiting:true})
 const ready=()=>{clearTimeout(timer.current);patch({waiting:false})}
 timer.current=window.setTimeout(ready,mute?1550:6000)
 if(!mute)play(t.praise,ready)
 }
 function sound(){
 toggle();clear()
 if(!mute)patch({silent:true,waiting:false})
 else if(n===10)play(win)
 else if(state.hit>=0)play(t.praise)
 else listen()
 }
 return {enter,begin,n,t,data,answer,state,warn,patch,sound,clear,listen}
}
