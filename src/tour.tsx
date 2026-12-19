import {useRef,useMemo,useEffect,useState} from 'react'
import {useFrame,useThree} from '@react-three/fiber'
import {type Land,island} from './island'
import {visits,residentPoint,jobs,cameraFit,generation,requestFor,residents,stops,times,townState,wrap} from './town.mjs'
import {play,stop,lines} from './sound'
import {words} from './memory.mjs'
import {WordArt} from './choice'
import {readPip} from './companion.mjs'
import './tour.css'
function read(){
 try{return townState(localStorage.getItem('lb:town'))}catch{return townState('')}
}
const initial={yaw:-.18,zoom:1,x:0,y:0}
type Props={land:Land,period:number,count:number,view:typeof initial,dest:number,arrive:()=>void}
function Village({land,period,count,view,dest,arrive}:Props){
 const model=useMemo(()=>island(land),[land])
 const {size,invalidate}=useThree()
 const turn=useRef(.18),elapsed=useRef(0),last=useRef(-1)
 const {k,x,y}=cameraFit(size.width,size.height,view.yaw,view.zoom,view.x,view.y)
 useEffect(()=>()=>model.root.traverse(o=>{
 if('geometry' in o)(o.geometry as {dispose:()=>void}).dispose()
 if('material' in o)(o.material as {dispose:()=>void}).dispose()
 if('isInstancedMesh' in o)(o as unknown as {dispose:()=>void}).dispose()
 }),[model])
 useEffect(()=>invalidate(),[period,view,count,dest,invalidate])
 useFrame((_,dt)=>{
 const driving=dest>=0
 if(last.current!==dest){last.current=dest;elapsed.current=0}
 dt=Math.min(.22,dt)
 if(driving){
 elapsed.current+=dt
 const u=Math.min(1,elapsed.current/(1.6+dest*.65))
 turn.current=stops[dest]*u*u*(3-2*u)
 if(u===1){last.current=-2;arrive()}
 }else turn.current=wrap(turn.current+dt*(land.road?.057:.034))
 model.update(dt,turn.current,period,driving,count)
 invalidate()
 })
 return <>
 <hemisphereLight args={[[0xfffcf3,0xffd7bc,0x8ea9ff][period],0xc0d4eb,[1.65,1.05,.86][period]]}/>
 <directionalLight position={[-300,500,370]} intensity={[2.1,1.55,.76][period]} color={['#fff9ec','#ffac66','#a9c4ff'][period]}/>
 <group position={[x,y+size.height*.015,0]} scale={k} rotation-x={.62}><primitive object={model.root} rotation-y={view.yaw}/></group>
 </>
}
export function useTour(page:string,go:(x:string)=>void,mute:boolean,toggle:()=>void,remember:(w:string,k:string)=>void,land:Omit<Land,'sign'>,build:(i:number)=>void){
 const [state,save]=useState(read),[view,look]=useState(initial),[job,ask]=useState(()=>requestFor(0))
 const [mode,set]=useState('browse'),[warn,warning]=useState(false),[busy,wait]=useState(false),[hint,help]=useState(false)
 const [speech,caption]=useState('townHi')
 const [failed,fail]=useState(false)
 const timer=useRef(0),lock=useRef(false),done=useRef(false)
 const finger=useRef<{x:number,y:number,id:number,who:number,start:typeof initial}|null>(null)
 const [size,resize]=useState([innerWidth,innerHeight])
 useEffect(()=>{
 function update(){resize([innerWidth,innerHeight])}
 window.addEventListener('resize',update);return ()=>window.removeEventListener('resize',update)
 },[])
 const active=page==='town',period=state.period,powered=generation(land.grid).some(Boolean)
 const savedLand=useMemo(()=>({...land,sign:readPip().sign}),[active,land.grid,land.garden,land.house,land.road,land.bridge,land.school,land.rides])
 function clear(){clearTimeout(timer.current);stop();lock.current=false;wait(false)}
 useEffect(()=>()=>{clearTimeout(timer.current)},[])
 function say(key:string,question=false,silent=mute){
 clear();caption(key)
 if(silent)return
 lock.current=true;wait(true)
 const release=()=>{lock.current=false;wait(false);clearTimeout(timer.current)}
 timer.current=window.setTimeout(()=>{stop();release();if(question){help(true);fail(true)}},12000)
 play(key,()=>{release();if(question)remember(String(jobs.find(row=>row[1]===key)?.[0]),'heard')})
 }
 function store(next:typeof state){
 save(next)
 try{localStorage.setItem('lb:town',JSON.stringify(next))}catch{warning(true)}
 }
 function change(i:number){
 store({...state,period:i});say(i===2?(powered?'townGlow':'townDark'):times[i])
 }
 function browse(){clear();set('browse');finger.current=null}
 function open(){go('town');browse();look(initial);say('townHi')}
 function prompt(person=state.count%3){
 const j=requestFor(person+3*(visits(state)[person]%2))
 ask(j);set('pick');help(mute);fail(false);say(j.cue,true)
 }
 function answer(w:string){
 if(lock.current||mode!=='pick')return
 if(w!==job.word){help(true);say(job.cue,true);return}
 done.current=false;look(initial);set('driving');say('townDrive')
 }
 function arrive(){
 if(done.current||mode!=='driving')return
 done.current=true
 remember(job.word,mute||failed?'visual':hint?'help':'solo')
 const v=visits(state).slice();v[job.who]++
 store({...state,count:state.count+1,visits:v})
 set('thanks');say(job.thanks)
 }
 function zoom(r:number){look(v=>({...v,zoom:Math.max(.75,Math.min(1.95,v.zoom*r))}))}
 const button=page==='city'&&<button className="enterTown" onClick={open}>3D　逛小镇 ›</button>
 if(!active)return {button,scene:null,ui:null}
 const driving=mode==='driving'
 const opts=['风力发电站','水力发电站','闪闪的家','闪闪大桥','游乐场','修公路']
 const progress=[land.grid[0].stage+' / 4',land.grid[1].stage+' / 4',land.house.count+' / 10',land.bridge+' / 10',land.rides+' / 10',land.road?'已铺好':'去施工']
 return {button,sky:['linear-gradient(#6bc6fa,#ccf3ff 50%,#55bed4)','linear-gradient(#8883dc,#ffc58e 50%,#ed9682)','radial-gradient(ellipse at center,#31588b,#0c193c)'][period],scene:<Village land={savedLand} period={period} count={state.count} view={view} dest={driving?job.who:-1} arrive={arrive}/>,
 ui:<section className="tour" data-time={period} data-mode={mode} data-power={Number(powered)} data-total={state.count}>
 <div className="orbit" onPointerDown={e=>{
 if(mode!=='browse'||finger.current)return
 finger.current={x:e.clientX,y:e.clientY,id:e.pointerId,who:Number((e.target as HTMLElement).closest<HTMLElement>("[data-resident]")?.dataset.resident??-1),start:view};e.currentTarget.setPointerCapture(e.pointerId)
 }} onPointerMove={e=>{
 const q=finger.current
 if(q?.id!==e.pointerId)return
 const dx=e.clientX-q.x,dy=e.clientY-q.y
 if(Math.hypot(dx,dy)<8)return
 q.who=-1
 if(q.start.zoom>1.02){
 const {x,y}=cameraFit(innerWidth,innerHeight,q.start.yaw,q.start.zoom,q.start.x+dx,q.start.y-dy)
 look({...q.start,x,y})
 }else look({...q.start,yaw:q.start.yaw+dx/185,y:Math.max(-100,Math.min(100,q.start.y-dy))})
 }} onPointerUp={e=>{
 const q=finger.current
 if(q?.id===e.pointerId&&q.who>=0&&Math.hypot(e.clientX-q.x,e.clientY-q.y)<8)prompt(q.who)
 }} onLostPointerCapture={()=>{finger.current=null}}>
 {mode==='browse'&&residents.map((name,i)=>{
 const [left,top]=residentPoint(i,view,size[0],size[1])
 return <button className="resident" data-resident={i} key={name} aria-label={'听取请求 '+name} onClick={e=>{if(e.detail===0)prompt(i)}} style={{left,top}}><span>•••</span></button>
 })}</div>
 <div className="tourHead">
 <button onClick={()=>{browse();go('city')}}>‹ 地图</button>
 <div className="clock">{['白天','黄昏','夜晚'].map((v,i)=><button key={v} disabled={mode!=='browse'} aria-pressed={i===period} onClick={()=>change(i)}>{v}</button>)}</div>
 <button aria-label="小镇声音" onClick={()=>{toggle();if(!mute){clear();if(mode==='pick')help(true)}else say(speech,mode==='pick',false)}}>{mute?'×':'♫'}</button></div>
 {mode==='browse'&&<>
 <div className="mapTools"><button aria-label="放大" onClick={()=>zoom(1.24)}>＋</button><button aria-label="缩小" onClick={()=>zoom(.806)}>−</button><button aria-label="复位" onClick={()=>look(initial)}>↺</button></div>
 <div className="powerBadge">{powered?'⚡ 供电中':'电站未供电'}　{land.road?'公路':'土路'}　★ {state.count}</div>
 <div className="tourFoot"><small>{warn?'记录仅本次有效':view.zoom>1.02?'拖动平移 · 复位后可旋转':'点居民听英语 · 拖动旋转'}</small>
 <div><button onClick={()=>{clear();set('build')}}>去建设</button><button className="deliver" onClick={()=>prompt()}>帮居民送货 ›</button></div></div></>}
 {mode==='build'&&<div className="tourDialog"><strong>闪闪的建设图</strong>
 <div className="lots">{opts.map((v,i)=><button data-site={i} key={v} onClick={()=>{browse();build(i)}}>{v}<small>{progress[i]}{i<2&&land.grid[i].stage===4?(land.grid[i].speed?' · 供电中':' · 停止'):''}</small></button>)}</div>
 <small>建好电站，打开慢速或快速，夜晚就能点灯。</small><button onClick={browse}>回小镇</button></div>}
 {mode==='pick'&&<div className="tourDialog"><strong>{residents[job.who]}</strong>
 <button className="townCue" disabled={busy||mute} onClick={()=>say(job.cue,true)}>▷　{lines[job.cue]}</button>
 <div className="parcels">{job.options.map(w=><button key={w} aria-label={w} data-goods={w} className={hint&&w===job.word?'focusGoods':''} disabled={busy} onClick={()=>answer(w)}><WordArt i={words.indexOf(w)}/></button>)}</div>
 <div><button onClick={browse}>回小镇</button><button onClick={()=>help(true)}>提示</button></div></div>}
 {driving&&<div className="tourFoot"><small>送往　{residents[job.who]}　›</small></div>}
 {mode==='thanks'&&<div className="tourFoot"><small>{lines[job.thanks]}　{state.count<=6?'小镇多了一棵树！':'★ '+state.count}</small>
 <div><button onClick={browse}>逛小镇</button><button className="deliver" onClick={()=>prompt()}>再送一单 ›</button></div></div>}
 </section>}
}
