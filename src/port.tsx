import {action} from './touch'
import {useState,useRef,useEffect,useMemo} from 'react'
import {useFrame,useThree} from '@react-three/fiber'
import {harborModel} from './toys'
import {freshPort,restorePort,orderInfo,trolley,advancePort,dispatch} from './harbor.mjs'
import {play,stop,lines} from './sound'
import {readStats} from './lesson.mjs'
import {readBook,day} from './memory.mjs'

type Session=ReturnType<typeof freshPort>
function read(){
 try{return restorePort(localStorage.getItem('lb:harbor')||'')}catch{return freshPort()}
}
function current(d:Session){
 const item=d.plan[Math.min(d.n,d.plan.length-1)]
 return {...orderInfo(item),kind:item.g,show:item.show}
}
function cue(d:Session){
 return d.phase==='done'?'portDone':d.phase==='sail'?'shipGo':d.phase==='landed'?(d.n+1===d.plan.length?'dockReady':'yes'):d.phase==='lift'?'dockLoad':current(d).cue
}
function Harbor({d,p}:{d:Session,p:number}){
 const {size,invalidate}=useThree(),k=Math.min(size.width/1000,size.height/600)
 const model=useMemo(harborModel,[]),q=current(d)
 useEffect(()=>()=>model.root.traverse(o=>{if('geometry' in o)(o.geometry as {dispose:()=>void}).dispose()}),[model])
 useEffect(()=>invalidate(),[p,d,invalidate])
 useFrame(()=>{
 const {x,y}=trolley(q.side,p,d.n)
 model.paint(q.kind,q.options,q.side,d.phase,x,y,p,d.n,d.plan.map(o=>({kind:o.g,word:orderInfo(o).word})))
 })
 return <group scale={k}><hemisphereLight args={['#fffaff','#ffe9cc',1.68]}/>
 <directionalLight position={[-475,820,530]} intensity={2.22}/>
 <primitive object={model.root} rotation-x={.21}/></group>
}
export function usePort(page:string,go:(s:string)=>void,mute:boolean,toggle:()=>void,remember:(w:string,k:string,c?:string)=>void){
 const [d,save]=useState<Session>(read),[p,move]=useState(0),[waiting,setWait]=useState(false),[warn,warning]=useState(false)
 const [spoken,setSpoken]=useState('')
 const timer=useRef(0),heard=useRef(false),locked=useRef(false)
 const drag=useRef<{id:number,x:number,p:number}|null>(null)
 function clear(){clearTimeout(timer.current);stop()}
 useEffect(()=>()=>clear(),[])
 function busy(on:boolean){locked.current=on;setWait(on)}
 function store(next:Session){
 save(next)
 try{localStorage.setItem('lb:harbor',JSON.stringify(next))}catch{warning(true)}
 }
 function speak(next:Session,silent=mute,prefix=''){
 clear()
 setSpoken('')
 if(silent){busy(false);return}
 busy(true)
 const say=()=>{setSpoken('');play(cue(next),()=>{
 clearTimeout(timer.current)
 if(next.phase==='choose'&&!current(next).show){
 heard.current=true
 remember(current(next).word,'heard')
 }
 busy(false)
 })}
 timer.current=window.setTimeout(()=>{
 stop();setSpoken('');busy(false)
 if(next.phase==='choose')store({...next,visual:true})
 },12500)
 if(prefix){setSpoken(prefix);play(prefix,say)}else say()
 }
 function enter(next:Session,prefix=''){
 drag.current=null;move(next.phase==='done'?1:0);heard.current=false
 const data=next.phase==='choose'&&mute?{...next,visual:true}:next
 store(data);speak(data,mute,prefix)
 }
 function open(){go('harbor');enter(d)}
 const entry=<button className="portEntry" onClick={open}>{page==='city'?(d.voyages?'★ 港口':'港口'):'10 · 港口'}</button>
 const common={entry,count:d.voyages?10:d.n}
 if(page!=='harbor')return {...common,scene:null,ui:null}
 const q=current(d),choose=d.phase==='choose',lift=d.phase==='lift',sail=d.phase==='sail',done=d.phase==='done',land=d.phase==='landed'
 const quick=d.plan.length===3,point=trolley(q.side,p,d.n)
 function pick(i:number){
 if(!choose||locked.current)return
 if(q.side!==i){
 const next={...d,hint:true}
 store(next);speak(next,mute,'fireAgain');return
 }
 if(!q.show)remember(q.word,d.visual||mute||!heard.current?'visual':d.hint?'help':'solo',q.kind)
 enter(advancePort(d),q.reward)
 }
 function sound(){
 toggle()
 const next=choose&& !mute?{...d,visual:true}:d
 store(next);speak(next,!mute)
 }
 function distance(e:React.PointerEvent<HTMLDivElement>){
 const r=drag.current
 if(!r)return p
 return Math.max(0,Math.min(1,r.p+(e.clientX-r.x)/e.currentTarget.getBoundingClientRect().width*(lift&&q.side===1?3:2)))
 }
 function restart(orders:boolean){
 enter(freshPort(orders?dispatch(readBook(),readStats(),day()):undefined,d.voyages))
 }
 const title=done?'闪闪的港口':quick?'小镇订单　'+Math.min(3,d.n+1)+' / 3':'港口　'+(91+d.n)+' / 100'
 return {...common,scene:<Harbor d={d} p={p}/>,ui:<section className="bridgeUI stationUI portUI" data-phase={d.phase} data-order={d.n}>
 <div className="riverTouch" onPointerDown={e=>{
 if(!(lift||sail)||drag.current||locked.current)return
 e.currentTarget.setPointerCapture(e.pointerId);drag.current={id:e.pointerId,p,x:e.clientX}
 }} onPointerMove={e=>{if(drag.current?.id===e.pointerId)move(distance(e))}}
 onPointerUp={e=>{
 if(drag.current?.id!==e.pointerId)return
 const v=distance(e);drag.current=null
 if(v>=.87)enter(advancePort(d),sail?'shipRide':'')
 else move(v)
 }} onLostPointerCapture={e=>{if(drag.current?.id===e.pointerId)drag.current=null}}>
 {choose&&q.options.map((w:string,i:number)=><button data-load={w} key={w} aria-label={w+' '+q.kind}
 disabled={waiting} onClick={()=>pick(i)} className={'aimSpot '+((q.show||d.hint||d.visual)&&q.side===i?'showSpot':'')} style={{left:i?'40%':'14.5%',top:'54%'}}/>)}
 {(lift||sail)&&!waiting&&<div className="guide" style={{left:sail?(30+p*58)+'%':(55+point.x/10)+'%',top:sail?'62%':(50-point.y/6)+'%'}}>→</div>}
 {done&&<div className="riverWin"><strong>★ 闪闪的货船到港啦</strong><span>已完成 {d.voyages} 次航行</span><div><button {...action(()=>restart(false))}>再玩一遍</button><button {...action(()=>restart(true))}>接三单 ›</button></div></div>}
 </div>
 <header><button {...action(()=>{clear();go('city')})}>‹ 小镇</button><b>{title}</b><button aria-label="港口声音" onClick={sound}>{mute?'×':'♫'}</button></header>
 <footer><div className="fireActions">
 {choose&&!q.show&&<button aria-label="港口提示" disabled={waiting} onClick={()=>store({...d,hint:true})}>💡</button>}
 <button aria-label="重听港口英语" disabled={mute||waiting} onClick={()=>speak(d)}>▷　{lines[spoken||cue(d)]}</button>
 {land&&<button disabled={waiting} className="fireNext" {...action(()=>{if(!locked.current)enter(advancePort(d))})}>{d.n+1===d.plan.length?'出发':'下一单'} ›</button>}</div>
 <small>{warn?'当前浏览器无法保存':done?'起重机小队 · 任务完成':waiting?'听一听…':sail?'向右拖动货船':land?'货物已经上船':lift?'向右拖动吊机，把货物放到船上':q.show?'点一点圈里的货物':d.visual?'看圈圈点一点 · 不计独立听辨':d.hint?'跟着圈圈再试一次':'听英语，选货物'}</small></footer></section>}
}
