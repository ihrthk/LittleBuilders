import {jobs,choices,promptFor} from './road.mjs'
import {Toy} from './choice'
import {useState,useRef} from 'react'
import {vehicle,operate,phrases} from './fleet.mjs'
import {feedback,lines,startSound,stop} from './sound'
const title=['推土机','装载机','压路机']
const english=['Bulldozer','Wheel loader','Road roller']
export function useGarage(mute:boolean,invalidate:()=>void,complete:(id:number)=>void){
 const [id,setId]=useState(0),[step,setStep]=useState(0)
 const [order,shuffle]=useState<number[]>([]),[bad,miss]=useState(0)
 const job=jobs[id-11],quiz=!!job?.[2]&&id!==18
 const machine=useRef(vehicle())
 const pointer=useRef<{id:number,x:number,y:number}|null>(null)
 const [,refresh]=useState(0)
 const v=machine.current
 const [finished,save]=useState(()=>{try{return Number(localStorage.getItem('lb:fleet'))&7}catch{return 0}})
 const [hint,setHint]=useState(true)
 function say(id:string,auto=false){startSound();feedback(id,mute,auto)}
 function begin(level:number,n=0){
 setId(level);setStep(n);shuffle(choices());miss(0)
 select(jobs[level-11][1][n],level,n)
 }
 function select(i:number,level=0,n=0){
 setId(level)
 stop();pointer.current=null;machine.current=vehicle(i);say(level?promptFor(level,n,0):phrases[i][0]);setHint(true);refresh(n=>n+1)
 }
 const last=!!id&&step===job[1].length-1
 function finish(){
 pointer.current=null
 if(last)complete(id)
 }
 function pick(i:number){
 if(v.done)return
 if(i!==v.i){miss(bad+1);say('again');return}
 v.done=true;finish();say('shanWin');refresh(n=>n+1)
 }
 function move(e:React.PointerEvent){
 const p=pointer.current
 if(!p||e.pointerId!==p.id)return
 const k=Math.min(innerWidth/1000,innerHeight/600)
 const cue=operate(v,(e.clientX-p.x)/k,(e.clientY-p.y)/k,performance.now()/1000)
 p.x=e.clientX;p.y=e.clientY;invalidate()
 if(cue){
 if(id===18&&v.stage===1)v.done=true
 if(id&&v.done)finish()
 say(id===18?'yes':id===20&&last&&v.done?'shanRoad':cue,true);refresh(n=>n+1);setHint(true)
 if(v.done&&!id){
 const mask=finished|(1<<v.i);save(mask)
 try{localStorage.setItem('lb:fleet',String(mask))}catch{}
 }
 }
 }
 function release(e:React.PointerEvent){if(pointer.current?.id===e.pointerId){pointer.current=null;setHint(true)}}
 function ui(go:(name:string)=>void,volatile:boolean,deliver:()=>void){
 const key=id&&v.done?(id===20&&last?"shanRoad":quiz||id===18?"yes":phrases[v.i][v.stage]):id?promptFor(id,step,v.stage):phrases[v.i][v.stage],lift=v.i===1&&v.stage===1,back=v.i===2&&v.stage===1
 return <>
 {quiz?<div className="pick" data-complete={v.done}>{order.map(i=>
 <button key={i} data-pick={i} className={bad>=2&&i===v.i?'suggest':''} onClick={()=>pick(i)}><Toy i={i}/>{english[i]}</button>)}</div>:
 <div className="work"  data-machine={v.i} data-stage={v.stage} data-complete={v.done} onPointerDown={e=>{
 if(pointer.current||v.done)return
 e.currentTarget.setPointerCapture(e.pointerId);pointer.current={id:e.pointerId,x:e.clientX,y:e.clientY}
 setHint(false)
 }} onPointerMove={move} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
 {hint&&!v.done&&<div className={'guide '+(lift?'rise':back?'left':'right')}>{lift?'↑':back?'←':'→'}</div>}
 </div>}
 <button onClick={()=>go(id?'map':'home')} aria-label={id?"返回地图":"车队返回首页"}>{id?"‹":"⌂"}</button>
 {id?<div className="sign task" data-job={id} data-round={step}><small>{id}　{job[0]}</small><strong>{step+1} / {job[1].length}</strong></div>:<nav className="switcher">{title.map((t,i)=><button key={t} aria-pressed={v.i===i} onClick={()=>select(i)}>
 <span>{finished&(1<<i)?'✓ ':''}{t}</span><small>{english[i]}</small></button>)}<button onClick={deliver}><span>水泥罐车</span><small>Cement tanker</small></button></nav>}
 <button className="again" aria-label="重玩" onClick={()=>id?begin(id):select(v.i)}>↺</button>
 <button className={'phrase '+(v.done?'good':'')} onClick={()=>say(key)}>{v.done?'✓ ':'♫ '}{lines[key]}</button>
 {id&&v.done?<aside className={'veil roadWin'+(quiz?' immediate':'')}><section className="win">
 <strong>{last?'★ ★ ★':'★'}</strong>
 <header>{last?(id===20?'Shanshan, you built a road!':'Well done, Shanshan!'):'Keep going!'}</header>
 <div className="note">{last?(id===20?'新公路通车啦！':job[0]+' · 已完成'):'接下来 · '+(id===20?title[job[1][step+1]]:'再来一次')}{volatile&&'（仅本次有效）'}</div>
 <div className="choices"><button onClick={()=>go('map')}>地图</button><button onClick={()=>begin(id)}>重玩</button>
 <button className="continue" onClick={()=>!last?begin(id,step+1):id===20?go('city'):begin(id+1)}>{!last?'继续 ›':id===20?'看城市':'下一关 ›'}</button></div>
 </section></aside>:v.done&&<button className="forward"  aria-label="下一辆" onClick={()=>v.i===2?deliver():select(v.i+1)}>›</button>}
 </>
 }
 return {v,ui,select,begin}
}
