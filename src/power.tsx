import {useEffect,useMemo,useRef,useState} from 'react'
import {useFrame,useThree} from '@react-three/fiber'
import {powerSite} from './toys'
import {readGrid,travel,instructionFor} from './grid.mjs'
import {play,stop,lines,startSound} from './sound'
const names=['风力发电站','水力发电站','水泥罐车']
function Station({site,stage,p,speed}:{site:number,stage:number,p:number,speed:number}){
 const {size,invalidate}=useThree(),k=Math.min(size.width/1000,size.height/600)
 const delivery=site===2||stage<2
 const model=useMemo(()=>powerSite(site===1,delivery),[site,delivery])
 const angle=useRef(0)
 useEffect(()=>()=>{model.root.traverse(o=>{if('geometry' in o)(o.geometry as {dispose:()=>void}).dispose()})},[model])
 useEffect(()=>{invalidate()},[stage,p,speed,model,invalidate])
 useFrame((_,dt)=>{
 if(stage===4&&speed){angle.current+=Math.min(.06,dt)*speed*1.48;invalidate()}
 model.pose(stage,p,speed,angle.current)
 })
 return <group scale={k}>
 <hemisphereLight args={['#fffefb','#fce4cc',1.62]}/>
 <directionalLight castShadow position={[-380,810,635]} intensity={2.5} shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-left={-700*k} shadow-camera-right={700*k} shadow-camera-top={600*k} shadow-camera-bottom={-600*k} shadow-bias={-.0005}/>
 <group rotation-x={.2} position={[0,-156,0]}><primitive object={model.root} position-x={-500}/></group>
 </group>
}
function Landmark({water,on}:{water:boolean,on:boolean}){
 return <svg viewBox="0 0 130 105" stroke="#21485d" strokeWidth="3" strokeLinejoin="round">
 <ellipse cx="65" cy="88" rx="58" ry="13" fill={water?'#44cdf3':'#97d351'}/>
 {water?<><path d="M13 82L20 26H109L120 82Z" fill="#bccfda"/><path d="M12 25H117V36H12Z" fill="#ffbc32"/>
 <path d="M45 38H86L98 90H32Z" fill={on?'#26b4eb':'#496778'}/>
 <path d="M24 36L17 82M103 36L112 82" strokeWidth="10"/>
 <g className={on?'mapRotor':''} style={{transformOrigin:'65px 69px'}}>
 <circle cx="65" cy="69" r="22" fill="#e68c23"/>{[0,45,90,135].map(n=><path key={n} d="M65 45V93" transform={'rotate('+n+' 65 69)'} stroke="#fff4b5" strokeWidth="5"/>)}</g></>:
 [[45,37,1],[94,54,.65]].map(([x,y,k])=><g key={x} transform={'translate('+x+' '+y+') scale('+k+')'}>
 <path d="M-3 0L-7 53H7L3 0Z" fill="#fff8dd"/>
 <g className={on?'mapRotor':''} style={{transformOrigin:'0px 0px'}}>
 {[0,120,240].map(n=><path key={n} d="M0 0L-6 -18L0 -35L4 -30Z" transform={'rotate('+n+')'} fill="#fff"/>)}<circle r="7" fill="#ffbf26"/></g></g>)}
 </svg>
}
export function usePower(page:string,go:(page:string)=>void,mute:boolean,toggle:()=>void,garage:()=>void){
 const [grid,record]=useState(readGrid),[site,select]=useState(0),[stage,advance]=useState(0)
 const [p,set]=useState(0),[busy,fill]=useState(false),[warn,warning]=useState(false)
 const timer=useRef(0),travelled=useRef(0)
 const finger=useRef<{id:number,x:number,y:number}|null>(null)
 const active=page==='energy',speed=grid[site]?.speed??1
 const [text,label]=useState('')
 function say(key:string){label(key);if(!mute){startSound();play(key)}}
 function cancel(){cancelAnimationFrame(timer.current);fill(false);finger.current=null;set(0);travelled.current=0}
 useEffect(()=>()=>cancelAnimationFrame(timer.current),[])
 function start(i:number){
 cancel();go('energy');select(i)
 const a=grid[i]?.stage||0
 advance(a);say(a===4&&!grid[i].speed?'powerOff':instructionFor(i,a))
 }
 function leave(){cancel();if(site===2)garage();else go('city')}
 function save(next:number,value:number){
 if(site===2)return
 const copy=grid.slice()
 copy[site]={stage:next,speed:value}
 record(copy)
 try{localStorage.setItem('lb:grid',JSON.stringify({wind:copy[0],water:copy[1]}))}catch{warning(true)}
 }
 function finish(){
 const next=stage+1
 cancel();advance(next);save(next,1);say(instructionFor(site,next))
 }
 function unload(){
 if(busy||stage!==1)return
 fill(true)
 const start=performance.now()
 function tick(t:number){
 const pct=Math.min(1,(t-start)/1400)
 if(pct>=1)finish()
 else{set(pct);timer.current=requestAnimationFrame(tick)}
 }
 timer.current=requestAnimationFrame(tick)
 }
 function move(e:React.PointerEvent){
 const a=finger.current
 if(!a||a.id!==e.pointerId)return
 const k=Math.min(innerWidth/1000,innerHeight/600)
 const value=travel(site,stage,travelled.current,(e.clientX-a.x)/k,(e.clientY-a.y)/k)
 a.x=e.clientX;a.y=e.clientY
 travelled.current=value
 if(value>=1)finish()
 else set(value)
 }
 function release(e:React.PointerEvent){if(finger.current?.id===e.pointerId)finger.current=null}
 const solo=site===2,up=stage===2||stage===3&&site===1
 const finished=stage===4||solo&&stage===2
 const map=page==='city'&&grid.map(({stage,speed},i)=><button key={i} className={'powerPin '+(i?'hydro':'wind')} aria-label={names[i]} data-stage={stage} onClick={()=>start(i)}><Landmark water={!!i} on={stage===4&&speed>0}/><span>{stage===4?(speed?'⚡ ':'✓ '):'＋ '}{names[i]}</span></button>)
 const ui=active&&<>
 <div className="houseStage gridStage" data-site={site} data-phase={stage} data-speed={speed}>
 {!finished&&stage!==1&&<div className="work" onPointerDown={e=>{
 if(finger.current)return
 e.currentTarget.setPointerCapture(e.pointerId)
 finger.current={id:e.pointerId,x:e.clientX,y:e.clientY}
 }} onPointerMove={move} onPointerCancel={release} onPointerUp={release} onLostPointerCapture={release}>
 <div className={'guide '+(up?'rise':'right')}>{up?'↑':'→'}</div></div>}
 {stage===1&&<button className="siloTap" aria-label="往料仓送水泥" onClick={unload} disabled={busy}>{busy?Math.round(p*100)+'%':'☝'}</button>}
 {stage===4&&<div className="generator">{['停止','慢速','快速'].map((name,i)=><button key={i} aria-pressed={speed===i} onClick={()=>{save(4,i);say(['powerOff','powerLow','powerHigh'][i])}}>{name}</button>)}</div>}
 </div>
 <button aria-label="返回" onClick={leave}>‹</button>
 <div className="sign task"><small>{names[site]}</small><strong>{finished?(solo?'✓':speed?'⚡ 供电中':'已停止'):(stage+1)+' / '+(solo?2:4)}</strong></div>
 <button className="voice" aria-label="声音" onClick={()=>{toggle();stop();if(mute){startSound();play(text)}}}>{mute?'×':'♫'}</button>
 <button className="phrase" onClick={()=>say(text)}>♫　{lines[text]}</button>
 {solo&&<button className="again" aria-label="重新运送" onClick={()=>start(2)}>↺</button>}
 {finished&&<button className="forward powerExit" onClick={leave}>{solo?'车队':'小镇'} ›</button>}
 {warn&&<span className="gridWarn">本次进度未能保存</span>}
 </>
 return {grid,start,map,ui,scene:active?<Station site={site} stage={stage} p={p} speed={speed}/>:null}
}
