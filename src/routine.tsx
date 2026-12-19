import {useEffect,useMemo,useRef,useState} from 'react'
import {useThree} from '@react-three/fiber'
import {dayToys} from './toys'
import {actions,routines,dayState,shirts,scrub,swipe} from './day.mjs'
import {HouseScene} from './houseView'
import {lines,play,startSound,stop} from './sound'
import {Toy} from './choice'

type Diary=ReturnType<typeof dayState>
type Props={s:Diary,id:number,visit:number,mute:boolean,toggle:()=>void,go:(id:number)=>void,save:(option:number)=>void,warn:boolean}
function Morning({s,id,p,x,flip}:{s:Diary,id:number,p:number,x:number,flip:boolean}){
 const {size,invalidate}=useThree(),k=Math.min(size.width/1000,size.height/600)
 const model=useMemo(()=>dayToys(id,shirts[s.shirt],s.food,s.vehicle,flip),[id,s.shirt,s.food,s.vehicle,flip])
 useEffect(()=>()=>{model.root.traverse(o=>{if('geometry' in o)(o.geometry as {dispose:()=>void}).dispose()})},[model])
 useEffect(()=>{model.pose(p,x);invalidate()},[model,p,x,invalidate])
 return <group scale={k}>
 <hemisphereLight args={['#fff9ea','#fff2e0',1.7]}/>
 <directionalLight position={[-400,770,640]} color={id===39?'#ffc179':'#fffcec'} intensity={2.55}/>
 <group rotation-x={.15} position={[0,-155,0]}><primitive object={model.root} position-x={-500}/></group>
 </group>
}
const blank=()=>({p:0,x:0,side:0,passes:0,wrong:0,reply:'',flip:Math.random()<.5})
export function useRoutine({s,id,visit,mute,toggle,go,save,warn}:Props){
 const [session,change]=useState(visit)
 const [a,set]=useState(blank)
 const ref=useRef(a)
 const pointer=useRef<{id:number,x:number,y:number}|null>(null)
 if(session!==visit){change(visit);pointer.current=null;set(ref.current=blank())}
 function update(part:Partial<typeof a>){set(ref.current={...ref.current,...part})}
 const cue=id===38?actions[s.vehicle]:'d'+id
 const done=a.p===1
 const back=id===39,lift=id===38&&s.vehicle===1
 function say(k:string){if(!mute){startSound();play(k)}}
 function finish(key:string,option=0){
 if(ref.current.p===1)return
 pointer.current=null;update({p:1,reply:key});save(option);say(key)
 }
 function move(e:React.PointerEvent){
 const old=pointer.current
 if(!old||old.id!==e.pointerId||done)return
 const k=Math.min(innerWidth/1000,innerHeight/600)
 const dx=(e.clientX-old.x)/k,dy=(e.clientY-old.y)/k
 old.x=e.clientX;old.y=e.clientY
 if(id===33){
 const result=scrub(ref.current,dx)
 if(result.passes>=3){finish('cleanTeeth');return}
 update({...result,p:result.passes/3})
 }else{
 const p=swipe(id,s.vehicle,ref.current.p,dx,dy)
 if(p===1)finish(id===37?'dayGo':back?'dayHome':'dayJob')
 else update({p})
 }
 }
 function release(e:React.PointerEvent){if(pointer.current?.id===e.pointerId)pointer.current=null}
 function spot(label:string,left:number,top:number,width:number,height:number,show:boolean,click:()=>void){
 return <button key={label} className="spot" aria-label={label} style={{left:left+'%',top:top+'%',width:width+'%',height:height+'%'}} onClick={click}>{show&&<span>☝</span>}</button>
 }
 // A tap must end on the result screen before revealing the next choice.
 const dragTask=id===33||(id>=37&&id<=39)
 // Finish touch gestures before revealing another set of clickable controls.
 const pending=useRef(0)
 useEffect(()=>()=>{clearTimeout(pending.current);pending.current=0},[visit])
 function navigation(target:number){
 return {
 onPointerUp:(e:React.PointerEvent<HTMLButtonElement>)=>{
 if(!dragTask||!e.isPrimary||e.button!==0||pending.current)return
 const rect=e.currentTarget.getBoundingClientRect()
 if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)return
 pending.current=window.setTimeout(()=>{pending.current=0;go(target)},120)
 },
 onClick:(e:React.MouseEvent)=>{if(!dragTask||e.detail===0)go(target)}
 }
 }
 const message=a.reply||cue
 const isDark=(id===31&&!done)||(id===40&&done)
 const scene=id===31||id===40?<HouseScene id={31} flip={false} p={0} color="#ed493a" dark={isDark}/>:id===36?null:<Morning id={id} s={s} p={a.p} x={a.x} flip={a.flip}/>
 return {scene,ui:<>
 <div className={'houseStage dailyPlay'+(isDark?' night':'')} data-day={id} data-done={done} data-progress={a.p}>
 {id===31?spot('叫醒小熊',32,39,24,43,true,()=>finish('dayHi')):
 id===32?<div className="shirtRack">{shirts.map((color,i)=><button key={i} aria-label={['红上衣','蓝上衣','黄上衣'][i]} onClick={()=>finish(['dayRed','dayBlue','dayYellow'][i],i)}>
 <svg viewBox="0 0 110 90"><path fill={color} stroke="#243f56" strokeWidth="4" strokeLinejoin="round" d="M35 8Q55 32 75 8L105 26L92 48L82 42V82H28V42L18 48L5 26Z"/><circle cx="55" cy="50" r="10" fill="#fff6d4"/></svg></button>)}</div>:
 id===34||id===35?[0,1].map(i=>{
 const milk=id===35&&i===Number(!a.flip),food=id===34?i:s.food
 return spot(milk?'牛奶':food?'面包':'苹果',7+i*51,32,35,45,milk&&a.wrong>=2,()=>{
 if(id===34)finish(i?'dayBread':'dayApple',i)
 else if(milk)finish('dayMilk')
 else{update({wrong:a.wrong+1});say('again')}
 })
 }):id===36?<div className="pick dayPick">{['推土机','装载机','压路机'].map((label,i)=><button key={i} onClick={()=>finish(['word_bulldozer','word_loader','word_roller'][i],i)}><Toy i={i}/>{label}</button>)}</div>:
 id===40?spot('关灯',12,21,26,49,true,()=>finish('dayNight')):
 <div className="work" onPointerDown={e=>{
 if(done||pointer.current)return
 e.currentTarget.setPointerCapture(e.pointerId);pointer.current={x:e.clientX,y:e.clientY,id:e.pointerId}
 }} onPointerMove={move} onPointerCancel={release} onPointerUp={release} onLostPointerCapture={release}>
 {id===33?<div className="brushCue"><b>{a.side===1?'←':a.side===-1?'→':'↔'}</b>{[1,2,3].map(n=><i key={n} className={a.passes>=n?'clean':''}/>)}</div>:<div className={'guide '+(back?'left':lift?'rise':'right')}>{back?'←':lift?'↑':'→'}</div>}
 </div>}
 </div>
 <button aria-label="返回一天地图" onClick={()=>go(0)}>‹</button>
 <div className="sign task"><small>{id}　{routines[id-31]}</small><strong>{id<=36?'早晨':id<=38?'白天':'晚上'}</strong></div>
 <button className="voice" aria-label="声音" onClick={()=>{toggle();stop();if(mute){startSound();play(message)}}}>{mute?'×':'♫'}</button>
 <button className="phrase" onClick={()=>say(message)}>♫　{lines[message]}</button>
 {done&&<aside className="veil roadWin houseWin"><section className="win">
 <strong>{id===40?'☾ ★ ★':'★ ★ ★'}</strong>
 <header>{lines[message]}</header>
  {id===40&&<div className="recap" aria-label="闪闪今天的选择">
 <button aria-label="听上衣颜色" onClick={()=>say(['dayRed','dayBlue','dayYellow'][s.shirt])}><svg viewBox="0 0 110 90"><path fill={shirts[s.shirt]} stroke="#243f56" strokeWidth="4" strokeLinejoin="round" d="M35 8Q55 32 75 8L105 26L92 48L82 42V82H28V42L18 48L5 26Z"/><circle cx="55" cy="50" r="10" fill="#fff6d4"/></svg></button>
 <button aria-label="听早餐" onClick={()=>say(s.food?'dayBread':'dayApple')}>{s.food?'🍞':'🍎'}</button>
 <button aria-label="听工程车" onClick={()=>say(['word_bulldozer','word_loader','word_roller'][s.vehicle])}><Toy i={s.vehicle}/></button></div>}
 <div className="note">{id===40?'闪闪的一天 · 完成啦':routines[id-31]+' · 已完成'}{warn&&'（仅本次有效）'}</div>
 <div className="choices"><button {...navigation(0)}>地图</button><button {...navigation(id)}>重玩</button>
 <button className="continue" {...navigation(id===40?-1:id+1)}>{id===40?'回小镇':'下一关 ›'}</button></div>
 </section></aside>}
 </>}
}
