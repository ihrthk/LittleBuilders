import {action} from './touch'
import {useState,useMemo,useRef,useEffect} from 'react'
import {useThree} from '@react-three/fiber'
import {readBridge,pose,dragStep,order,goods} from './river.mjs'
import {riverModel} from './toys'
import {play,stop,lines,narrate} from './sound'
import {WordArt} from './choice'
function River({step,x,y}:{step:number,x:number,y:number}){
 const size=useThree(s=>s.size),model=useMemo(riverModel,[])
 const k=Math.min(size.width/1000,size.height/600)
 useEffect(()=>()=>model.root.traverse(o=>{if('geometry' in o)(o.geometry as {dispose:()=>void}).dispose()}),[model])
 model.update(step,x,y)
 const invalidate=useThree(s=>s.invalidate)
 useEffect(()=>invalidate(),[x,y,step,invalidate])
 return <group scale={k}>
 <hemisphereLight args={['#fffaff','#ffead5',1.65]}/>
 <directionalLight position={[-380,810,635]} intensity={2.35}/>
 <primitive object={model.root} rotation-x={.21}/>
 </group>
}
const icons=[12,14,13,15,10,2]
export function useBridge(page:string,go:(p:string)=>void,mute:boolean,toggle:()=>void){
 const [saved,save]=useState(readBridge),[step,set]=useState(saved.step),[p,move]=useState(0)
 const [job,assign]=useState(()=>order()),[hint,help]=useState(false),[warn,warning]=useState(false)
 const drag=useRef<{id:number,x:number,y:number,p:number}|null>(null)
 const {axis,x,y,dest}=pose(step,p)
 const prompt=(s:number)=>s<9?['craneUp','craneMove','craneDown'][s%3]:s===10?'bridgeDone':s===11?'ship'+goods[job.target]:s===13?'shipDone':'crossNow'
 function write(step:number,runs=saved.runs){
 const data={step:Math.max(saved.step,Math.min(10,step)),runs}
 save(data)
 try{localStorage.setItem('lb:bridge',JSON.stringify(data))}catch{warning(true)}
 }
 function begin(s:number){
 drag.current=null;move(0);set(s);help(false)
 if(!mute)play(prompt(s))
 }
 function finish(){
 const s=step+1
 if(s<=10)write(s)
 if(s===13)write(10,saved.runs+1)
 drag.current=null;move(0);set(s)
 if(!mute)narrate(prompt(s))
 }
 function send(){
 const j=order(step===13?job.target:-1)
 assign(j);set(11);move(0);help(false)
 if(!mute)play('ship'+goods[j.target])
 }
 const done=step===10||step===13,load=step===11
 const entry=(city:boolean)=><>{city&&saved.step===10&&<button className="riverMap" aria-label="闪闪大桥送货" onClick={()=>{go('bridge');send()}}>
 <svg viewBox="0 0 190 90"><ellipse cx="95" cy="63" rx="92" ry="22" fill="#46cbee" stroke="#fff1c2" strokeWidth="4"/>
 <path d="M56 67V19M134 67V19" stroke="#af4429" strokeWidth="14"/>
 <path d="M16 49L56 17Q95 63 134 17L174 49" stroke="#fff4c7" fill="none" strokeWidth="6"/>
 <rect x="10" y="45" width="170" height="15" rx="7" fill="#203953"/>
 <path d="M17 52H172" stroke="white" strokeDasharray="12 7" strokeWidth="3"/>
 <g><animateMotion dur="5s" path="M16 0H141" repeatCount="indefinite"/><rect y="24" width="31" height="20" rx="5" fill="#ffc62b"/><circle cx="6" cy="43" r="5"/><circle cx="25" cy="43" r="5"/></g></svg>
 </button>}<button className="bridgeEntry" onClick={()=>{go('bridge');begin(saved.step)}}>{city?(saved.step===10?'🌉 闪闪大桥':'造大桥'):'第五章　造大桥'}</button></>
 if(page!=='bridge')return {openBridge:()=>{go('bridge');begin(saved.step)},entry,count:saved.step}
 const loc=(x:number,y:number)=>({left:(50+x/10)+'%',top:(50-y/6)+'%'})
 const line=prompt(step)
 return {openBridge:()=>{go('bridge');begin(saved.step)},entry,count:saved.step,scene:<River step={step} x={done?338:x} y={y}/>,ui:<section className="bridgeUI" data-stage={step}>
 <div className="riverTouch" onPointerDown={e=>{
 if(done||load||drag.current)return
 e.currentTarget.setPointerCapture(e.pointerId)
 drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,p}
 }} onPointerMove={e=>{
 const d=drag.current
 if(!d||d.id!==e.pointerId)return
 const k=e.currentTarget.getBoundingClientRect().width/1000
 move(dragStep(step,d.p,(e.clientX-d.x)/k,(e.clientY-d.y)/k))
 }} onPointerUp={e=>{
 const d=drag.current
 if(!d||d.id!==e.pointerId)return
 drag.current=null
 const k=e.currentTarget.getBoundingClientRect().width/1000
 const q=dragStep(step,d.p,(e.clientX-d.x)/k,(e.clientY-d.y)/k)
 if(q>=.82)finish();else move(q)
 }} onLostPointerCapture={e=>{if(drag.current?.id===e.pointerId)drag.current=null}}>
 {step<9&&<div className="socket" style={loc(dest,-88)}/>}
 {!done&&!load&&<div className="guide" style={loc(step>=9?x+55:x,y)}>{['↑','→','↓'][axis]}</div>}
 {(step===12||step===13)&&<div className="parcel" style={loc((done?338:x)-43,-4)}><WordArt i={icons[job.target]}/></div>}
 {load&&<div className="orders">{job.choices.map(i=><button key={i} data-cargo={goods[i]} className={hint&&i===job.target?'correct':''} onClick={()=>{
 if(i===job.target)begin(12)
 else{help(true);if(!mute){play('tryCargo');narrate(line)}}
 }}><WordArt i={icons[i]}/></button>)}</div>}
 {done&&<div className="riverWin"><strong>{step===10?'★ 闪闪大桥通车啦！':'★ 谢谢闪闪！'}</strong>
 <span>小镇已收到 {saved.runs} 份货物</span>
 <div><button {...action(()=>begin(0))}>再造一次</button><button {...action(send)}>接新订单　›</button></div></div>}
 </div>
 <header><button onClick={()=>go('city')}>‹ 小镇</button><b>{step<10?'第五章 · 造大桥　'+(41+step)+' / 50':'闪闪大桥 · 小镇配送'}</b><button aria-label="大桥声音" onClick={()=>{toggle();if(mute)play(line);else stop()}}>{mute?'×':'♫'}</button></header>
 <footer><button onClick={()=>{if(!mute)play(line)}}>{mute?'':'▷　'}{lines[line]}</button>
 <small>{warn?'当前浏览器无法保存':done?'闪闪的小镇':load?'帮小镇找一找':step>=9?'向右拖动卡车过桥':['向上吊起桥面','向右移到虚线框上方','向下放好桥面'][axis]}</small></footer>
 </section>}
}
