import {coach,hello,readPip} from './companion.mjs'
import {Pip} from './pip'
import {Sign} from './sign'
import {action} from "./touch"
import {useState,useEffect,useMemo,useRef} from 'react'
import {useThree,useFrame} from '@react-three/fiber'
import {day,words,readBook} from './memory.mjs'
import {readStats} from './lesson.mjs'
import {plan,prompt,restorePlay,ride,themes,sets} from './today.mjs'
import {WordArt} from './choice'
import {funPark} from './toys'
import {lines,play,stop,startSound} from './sound'
import './outings.css'

function Park({n,first,p,selected}:{n:number,first:string,p:number,selected:string}){
 const {size,invalidate}=useThree(),model=useMemo(funPark,[]),t=useRef(0)
 const k=Math.min(size.width/1000,size.height/600)
 useEffect(()=>()=>model.root.traverse(o=>{if('geometry' in o)(o.geometry as {dispose:()=>void}).dispose()}),[model])
 useEffect(()=>{t.current=0;invalidate()},[n,selected,invalidate])
 useEffect(()=>invalidate(),[p,invalidate])
 useFrame((_,dt)=>{
 t.current+=Math.min(.08,dt)
 model.paint(n,first,p,selected,t.current)
 if(selected&&t.current<4.2)invalidate()
 })
 return <group scale={k}><hemisphereLight args={['#fffaff','#fff4df',1.75]}/><directionalLight position={[-460,720,670]} intensity={2.05}/><primitive object={model.root} rotation-x={.14}/></group>
}
function raw(k:string){try{return localStorage.getItem('lb:'+k)||''}catch{return ''}}
function today(){return plan(raw('today'),readBook(),readStats())}
export function TodayReport(){
 const d=today(),a=restorePlay(raw('rides'))
 return <div className="stationReport"><b>今日任务 · {themes[d.unit]}　{d.step} / 6</b>
 <small>热身　{d.review.join(' · ')}　　主题　{sets[d.unit].join(' · ')}</small>
 <small>游乐场　{a.complete?'已建成':a.step+' / 10'}　　示范和施工不计入独立听辨。退出后可从已完成的下一步继续。</small></div>
}
export function useOutings(page:string,go:(x:string)=>void,mute:boolean,toggle:()=>void,remember:(w:string,k:string)=>void,hat:string){
 const [speech,bubble]=useState(''),[mistakes,miss]=useState(0),[reminded,remind]=useState(false)
 const [d,saveDay]=useState(today),[a,savePlay]=useState(()=>restorePlay(raw('rides')))
 const [n,index]=useState(0),[busy,wait]=useState(false),[hint,help]=useState(false),[hit,win]=useState(''),[p,move]=useState(0)
 const [warn,warning]=useState(false),[failed,fail]=useState(false)
 const lock=useRef(false),timer=useRef(0),drag=useRef<{id:number,x:number,y:number,p:number}|null>(null)
 const park=page==='rides',daily=page==='today',end=n===(park?10:6)
 const r=ride(Math.min(n,9),a.seed),task=prompt(d,Math.min(n,5))
 const cue=park?r.cue:task.cue,w=park?r.w:task.w,scored=park?r.test:!task.demo
 function store(key:string,data:object){
 try{localStorage.setItem('lb:'+key,JSON.stringify(data))}catch{warning(true)}
 }
 function clear(){clearTimeout(timer.current);stop();lock.current=false;drag.current=null}
 useEffect(()=>()=>clear(),[])
 function say(id:string,muted:boolean,heard='',prefix=''){
 bubble('')
 clear();wait(false);fail(false)
 if(muted)return
 lock.current=true;wait(true)
 function release(){bubble('');lock.current=false;wait(false);clearTimeout(timer.current)}
 timer.current=window.setTimeout(()=>{stop();release();if(heard){help(true);fail(true)}},prefix?22000:13500)
 function speak(){bubble(id);play(id,()=>{release();if(heard)remember(heard,'heard')})}
 if(prefix){bubble(prefix);play(prefix,speak)}else speak()
 }
 function begin(i:number,isPark=park,data=d,site=a,welcome=false){
 miss(0);remind(false)
 index(i);win('');move(0);help(mute)
 if(i===(isPark?10:6)){say(isPark?'rideDone':'dayGood',mute);return}
 const task=isPark?ride(i,site.seed):prompt(data,i)
 say(task.cue,mute,(isPark?ride(i,site.seed).test:!prompt(data,i).demo)?task.w:'',welcome?(isPark&&i===0?'buildStart':hello(i>0)):'')
 }
 function start(isPark:boolean,replay=false){
 startSound();go(isPark?'rides':'today')
 if(isPark){
 const next=a.step===10?{...restorePlay(''),complete:true}:a
 savePlay(next);store('rides',next);begin(next.step,true,d,next,true)
 }else{
 const next=d.date===day()&&d.step?d:today()
 saveDay(next);store('today',next);begin(replay?0:next.step,false,next,a,true)
 }
 }
 function leave(dest:string){clear();go(dest)}
 function answer(value:string){
 if(lock.current||hit||end)return
 if(value!==w&&!(park&&n===9)){
 const policy=coach({...readStats()[w],mistakes:mistakes+1})
 miss(mistakes+1);remind(true)
 if(policy.show||!scored)help(true)
 say(cue,mute,scored?w:'',policy.retry);return
 }
 if(scored)remember(w,mute||failed?'visual':hint||mistakes>0?'help':'solo')
 win(value)
 if(park){
 const next={...a,step:n+1,complete:a.complete||n===9}
 savePlay(next);store('rides',next)
 }else{
 const next={...d,step:Math.max(d.step,n+1)}
 saveDay(next);store('today',next)
 }
 const praise=park?n===4?'arriveParts':n===5?'slideReady':n===6?'swingReady':n>=7?value+'Talk':'word_'+value:task.demo?'dailyPlay':'word_'+value
 say(praise,mute)
 }
 function sound(){
 toggle()
 if(mute)say(end?park?'rideDone':'dayGood':hit?'smallWin':cue,false,!end&&!hit&&scored?w:'')
 else{clear();bubble('');wait(false);help(true)}
 }
 const carrying=park&&r.drag
 useEffect(()=>{
 if(!(park||daily)||busy||hit||mute||end||reminded||hint||(!scored&&!carrying)||!readPip().automatic)return
 const policy=coach({...readStats()[w],drag:carrying})
 const id=window.setTimeout(()=>{
 if(document.hidden||lock.current||drag.current)return
 remind(true)
 if(carrying)say(n===4?'pipDrive':'pipDown',false)
 else say(cue,false,w)
 },policy.waitMs)
 return ()=>clearTimeout(id)
 },[page,n,busy,hit,mute,reminded,hint,p])
 const count=a.complete?10:a.step
 const entry=(page==='city'||page==='map')&&<button className="rideEntry" onClick={()=>start(true)}>{a.complete?'★':'13 ·'} 游乐场</button>
 const home=page==='home'&&<button className="todayEntry" onClick={()=>start(false)}>{d.date===day()&&d.step===6?'✓ 今日任务':'☀ 今日任务'}　›</button>
 if(!park&&!daily)return {openPark:()=>start(true),count,entry,home,scene:null,ui:null}
 const active=park&&r.drag&&!end,haul=n===4
 const selected=end?'':hit||(park&&n<2?w:'')
 const message=end?park?'rideDone':'dayGood':cue
 const point=hint&&scored&&!hit
 const pose=hit||end?'yay':point?((park?r.options:task.options)[0]===w?'left':'right'):['pipHi','pipMorning','pipBack','buildStart'].includes(speech)?'wave':mistakes||busy||reminded?'think':'idle'
 const sign=readPip().sign
 const ui=<section className={'outing '+(park?'atPark':'atDesk')} data-round={n}>
 <header><button onClick={()=>leave(park?'city':'home')}>‹ {park?'小镇':'首页'}</button>
 <b>{park?'游乐场':themes[d.unit]}　{end?'完成':park?(121+n)+' / 130':(n<2?'热身':n<4?'听一听':'找一找')+'　'+(n+1)+' / 6'}</b>
 <button aria-label="任务声音" onClick={sound}>{mute?'×':'♫'}</button></header>
 {!end&&(!park||!selected)&&<button aria-label="Pip 重听" className={'coachBtn '+pose} disabled={busy||mute||!!hit} onClick={()=>{remind(true);say(cue,mute,scored?w:'')}}>
 <Pip pose={pose} hat={hat}/>{speech&&speech!==cue&&<span>{lines[speech]}</span>}</button>}
 {park&&sign&&!end&&<div className="parkSign"><Sign {...sign}/></div>}
 {end?<div className="dayFinish"><Pip pose="yay" hat={hat}/><strong>{park?'闪闪的游乐场建好啦！':'今天的英语任务完成啦！'}</strong>
 {!park&&<div>{sets[d.unit].join('　·　')}</div>}
 <small>{park?'去公园时试着说一次 “Find the slide.”':'换个地方，用玩具或动作再试一次。'}</small>
 <div><button onClick={()=>leave('home')}>回首页</button>
 <button onClick={()=>start(park,true)}>再玩一次</button>
 <button onClick={()=>leave('sign')}>和 Pip 做路牌</button>
 <button onClick={()=>park?leave('city'):start(true)}>{park?'回小镇':a.complete?'去游乐场':'建游乐场'}</button></div></div>:
 park?<div className="rideField">
 {active?<button className={'haulHandle '+(haul?'drive':'lower')} disabled={busy||!!hit} aria-label={haul?'向右运送':'向下安装'}
 style={{left:haul?(20.8+57*p)+'%':(r.options[0]===w?29:71)+'%',top:haul?'60%':(28+22*p)+'%'}}
 onPointerDown={e=>{if(lock.current||drag.current||hit||!e.isPrimary)return
 remind(true)
 e.currentTarget.setPointerCapture(e.pointerId);drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,p}}}
 onPointerMove={e=>{const q=drag.current;if(!q||q.id!==e.pointerId)return
 const rect=e.currentTarget.parentElement!.getBoundingClientRect()
 const v=q.p+(haul?(e.clientX-q.x)/(.57*rect.width):(e.clientY-q.y)/(.22*rect.height))
 if(v>=.82){move(1);drag.current=null;answer(w)}else move(Math.max(0,v))
 }} onLostPointerCapture={()=>{drag.current=null}} onClick={e=>{if(e.detail===0){move(1);answer(w)}}}><span>{haul?'→':'↓'}</span></button>:
 r.options.map((x,i)=><button key={x} data-ride={x} aria-label={x} style={{left:(i?71:29)+'%'}} disabled={busy||!!hit}
 className={'rideZone '+((hit===x||!hit&&n!==9&&(hint||n<2)&&x===w)?'lit':'')} onClick={()=>answer(x)}/>)}
 </div>:<div className="dayCards">{task.options.map(x=><button disabled={busy||!!hit} key={x} data-card={x} className={(hint||hit||task.demo)&&x===w?'lit':''} onClick={()=>answer(x)}>
 <WordArt i={words.indexOf(x)}/>{(task.demo||hit===x)&&<span>{x}</span>}</button>)}</div>}
 {!end&&<footer><div>{!hit&&scored&&<button disabled={busy} onClick={()=>{help(true);remind(true);say(cue,mute,w,'pipPoint')}}>提示</button>}
 <button className="rehear" disabled={busy||mute} onClick={()=>{remind(true);say(cue,mute,!hit&&scored?w:'')}}>▷　{lines[message]}</button>
 {hit&&<button className="advance" disabled={busy} {...action(()=>{if(!lock.current)begin(n+1)})}>下一步 ›</button>}</div>
 <small>{warn?'本次进度可能无法保存':failed?'语音未完成，请点重听':busy?'听一听…':mistakes&&!hint&&!hit?'再听一次，试试看':hit?'跟着说一遍，或继续':active?haul?'拖着卡车往右开':'把设施往下拖到地面':park&&n===9?'选一个，让 Pip 玩一玩':!scored?'点一点亮起来的图':'听英语，找一找'}</small></footer>}
 </section>
 return {openPark:()=>start(true),home,count,entry,ui,scene:park?<Park n={Math.min(n,9)} first={r.options[0]} p={p} selected={selected}/>:null}
}
