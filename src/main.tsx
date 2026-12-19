import {useTour} from "./tour"
import {SignStory} from "./sign"
import {useOutings} from "./outings"
import {Family} from "./family"
import "./study.css"
import {Academy} from "./study"
import {useDiscovery} from './explore'
import {usePort} from './port'
import {useFreight} from './freight'
import {useFarm} from './farm'
import {useStation} from './station'
import {useBridge} from './bridge'
import {usePower} from './power'
import {useRoutine} from './routine'
import {useHouse} from './houseView'
import {useBuilder} from './builder'
import site from '../art/site.png?inline'
import {useGarage} from './garage'
import type {vehicle as FleetVehicle} from './fleet.mjs'
import {instruction} from './chapter.mjs'
import {useWorld,type Mission} from './world'
import {createRoot} from 'react-dom/client'
import {useState,useRef,useMemo,useEffect} from 'react'
import {Canvas,useThree,useFrame} from '@react-three/fiber'
import {solve,step} from './arm.mjs'
import {excavator,yard,batch} from './toys'
import {Group} from 'three'
const C=Math.cos(.18),S=Math.sin(.18),H=Math.cos(.23),V=Math.sin(.23)
const initial={x:460,y:297,s:'empty'}
function rig(x:number,y:number){
 const a=solve((x-500)/C+285,(y-465-V*S*(x-500)/C)/H+145-36)
 const X=215+a.x,Y=145-a.y
 return {x:500+C*(X-500),y:465-H*(Y-36)+V*S*(X-500),a:Math.atan2(-a.ey,a.ex),b:Math.atan2(a.ey-a.y,a.x-a.ex)}
}
import {usePractice,Icon} from './practice'
import {objectAt} from './lesson.mjs'
import {stop} from './sound'
import {cycle} from './cycle.mjs'
import {startSound,feedback,lines} from './sound'
function read(){
 try{return Math.max(0,Math.min(3,parseInt(localStorage.getItem('lb:road:1')||'0')||0))}catch{return 0}
}
function game(){return {...initial,hat:'#ffbc14',index:read(),start:-1,scoop:-1,center:0,mute:false,review:false,drive:0,showing:"",cheer:false}}
type Game=ReturnType<typeof game>
function Scene({g,onState,m,paused,fleet}:{fleet:ReturnType<typeof FleetVehicle>|null,paused:boolean,m:Mission,g:Game,onState:(s:string)=>void}){
 const {size,invalidate}=useThree(),k=Math.min(size.width/1000,size.height/600)
 const model=useMemo(()=>{
 const world=new Group(),arm=excavator(world),update=yard(world)
 for(const part of [arm.body,...arm.body.children])if(["Crawler","Cab","Excavator"].includes(part.name))batch(part)
 world.position.x=-500
 return {world,arm,update}
 },[])
 useEffect(()=>{
 if(paused)return
 const timer=setInterval(invalidate.bind(null,1),160)
 return ()=>clearInterval(timer)
 },[invalidate,paused])
 const view=useRef(0)
 useFrame(({clock},dt)=>{
 const goal=Number(g.review)
 if(goal!==view.current){
 view.current+=Math.sign(goal-view.current)*Math.min(Math.abs(goal-view.current),Math.min(.12,dt)*1.2)
 invalidate()
 }
 if(m.id){
 g.showing=m.hint&&m.id===5?(m.n?'down':'up'):''
 g.cheer=m.done
 }
 const now=performance.now()/1000
 let t=g.start<0?-1:now-g.start
 const f=cycle(t,Math.min(2,g.index))
 if(t>=0&&f.ready){
 g.start=-1;g.scoop=-1;g.x=initial.x;g.y=initial.y
 g.index=Math.min(3,g.index+1)
 try{localStorage.setItem('lb:road:1',String(g.index))}catch{}
 onState('empty');t=-1
 }else if(t>=0&&f.phase!==g.s)onState(f.phase)
 const ret=t<0?0:f.retreat
 const demo=(g.showing==='up'?-1:g.showing==='down'?1:0)
 const guide=(m.pointer===-1&&g.x===initial.x)?demo*64*Math.sin(clock.elapsedTime*1.85)**2:0
 const r=rig(g.x*(1-ret)+initial.x*ret,g.y*(1-ret)+initial.y*ret+guide)
 const scoop=g.scoop<0?0:Math.min(1,(now-g.scoop)*4)
 const angle=t<0?.12-.71*scoop:-.59+1.48*f.curl-.77*ret
 model.arm.pose(r.a,r.b,angle,g.scoop>=0&&t<.45)
 model.update(g.s,t,g.index,scoop,g.center,model.arm.bucket,clock.elapsedTime,view.current**2*(3-2*view.current),g.drive,g.showing,g.cheer||!!fleet?.done,m,fleet,g.hat)
 if(fleet&&fleet.at>0&&now-fleet.at<1.4||t>=0||demo||scoop>0&&scoop<1)invalidate()
 })
 return <group scale={k}>
 <hemisphereLight args={['#fffaff','#ffdbae',1.6]}/>
 <directionalLight castShadow position={[-560,1050,530]} intensity={2.31} color="#fff2d9"
 shadow-mapSize-width={1024} shadow-mapSize-height={1024}
 shadow-camera-left={-760*k} shadow-camera-right={760*k} shadow-camera-bottom={-650*k} shadow-camera-top={650*k}
 shadow-camera-near={1} shadow-camera-far={4800} shadow-bias={-.0005} shadow-normalBias={2*k}/>
 <directionalLight position={[400,500,-600]} intensity={1.65}/>
 <group position={[0,-165,0]} rotation={[.23,-.18,0]}><primitive object={model.world}/></group></group>
}
function App(){
 const g=useMemo(game,[])
 const practice=usePractice(),{active,q}=practice
 const car=useRef<{id:number,x:number}|null>(null)
 const [vehicle,choose]=useState('')
 const [speech,label]=useState('')
 const lastPip=useRef({key:'',time:-5000})
 function pip(key:string,word='',urgent=false){
 const now=performance.now(),prev=lastPip.current
 if(!urgent&&(now-prev.time<850||prev.key===key&&now-prev.time<2300))return
 lastPip.current={key,time:now}
 if(word)practice.encounter(word)
 label(key);feedback(key,g.mute,true)
 }
 useEffect(()=>{
 g.showing=q.hint&&!q.pass?practice.word:''
 g.cheer=q.pass
 if(active&&!q.wait){drag.current=null;Object.assign(g,initial);invalidate.current()}
 },[q.n,q.words,q.wait,q.hint])
 const builder=useBuilder(g.mute)
 const world=useWorld(reset,g.mute)
 const garage=useGarage(g.mute,()=>invalidate.current(),world.completeRoad)

 g.hat=builder.color
 const {page,mission:m}=world
 const free=page==='free',quest=page==='mission'
 function reset(){
 drag.current=null;car.current=null
 lastPip.current={key:'',time:-5000}
 Object.assign(g,initial,{scoop:-1,drive:0,review:false,start:-1,showing:"",cheer:false})
 update('empty');choose('');label('');invalidate.current()
 }
 function launch(){reset();practice.begin(mute)}
 const [phase,update]=useState('empty'),[mute,toggle]=useState(false)
 const drag=useRef<{id:number,dx:number,dy:number,base:number,spoke:boolean}|null>(null)
 const invalidate=useRef<()=>void>(()=>{})
 const outings=useOutings(page,world.go,mute,()=>{g.mute=!mute;toggle(!mute)},practice.station,builder.color)
 const school=useDiscovery('school',page,world.go,mute,()=>{g.mute=!mute;toggle(!mute)},practice.station)
 const park=useDiscovery('park',page,world.go,mute,()=>{g.mute=!mute;toggle(!mute)},practice.station)
 const port=usePort(page,world.go,mute,()=>{g.mute=!mute;toggle(!mute)},practice.station)
 const rail=useFreight('rail',page,world.go,mute,()=>{g.mute=!mute;toggle(!mute)},practice.station)
 const air=useFreight('air',page,world.go,mute,()=>{g.mute=!mute;toggle(!mute)},practice.station)
 const farm=useFarm(page,world.go,mute,()=>{g.mute=!mute;toggle(!mute)},practice.station)
 const station=useStation(page,world.go,mute,()=>{g.mute=!mute;toggle(!mute)},practice.station)
 const bridge=useBridge(page,world.go,mute,()=>{g.mute=!mute;toggle(!mute)})
 const power=usePower(page,world.go,mute,()=>{g.mute=!mute;toggle(!mute)},()=>{world.go('garage');garage.select(0)})
 const tour=useTour(page,world.go,mute,()=>{g.mute=!mute;toggle(!mute)},practice.station,{grid:power.grid,house:world.homeData,road:world.built,bridge:bridge.count,rides:outings.count,garden:builder.garden,school:school.count},i=>{if(i<2)power.start(i);else if(i===2)world.build(21+world.homeData.count);else if(i===3)bridge.openBridge();else if(i===4)outings.openPark();else world.openRoad()})
 const routine=useRoutine({s:world.diary,id:world.dayId,visit:world.round,mute,warn:world.volatile,go:world.daily,save:world.completeDay,toggle:()=>{g.mute=!mute;toggle(!mute)}})
 const house=useHouse({visit:world.visit,id:world.room,roof:world.homeData.roof,mute,warn:world.volatile,go:world.build,complete:world.completeHome,toggle:()=>{
 g.mute=!mute;toggle(!mute);stop()
 if(mute){startSound();feedback(world.room===31?'myHouse':'h'+world.room)}
 }})
 function change(s:string){
 g.s=s;update(s)
 if(free&&!active){
 if(s==='loaded')pip('gotSand','sand',true)
 else if(s==='pour')pip('inTruck','truck',true)
 else if(s==='drive')pip('fullTruck','truck',true)
 else {label('');if(s!=='empty')feedback(s,g.mute,true)}
 }else if(s!=='empty')feedback(s,g.mute,true)
 if(quest&&m.id===10&&s==='empty'&&m.n===2)world.answer('road')
 }
 function pos(e:React.PointerEvent){
 const r=e.currentTarget.getBoundingClientRect(),k=Math.min(r.width/1000,r.height/600)
 return [(e.clientX-r.left-r.width/2)/k+500,(e.clientY-r.top-r.height/2)/k+300]
 }
 function end(e:React.PointerEvent){
 if(quest){world.release(e.pointerId);return}
 if(car.current?.id===e.pointerId)car.current=null
 if(drag.current?.id!==e.pointerId)return
 if(!active&&e.type==='pointerup'&&g.s==='empty'&&g.y>=365&&Math.abs(g.x-460)>=72)pip('missed','',true)
 drag.current=null
 if(active&&practice.action){if(q.hint)g.showing=practice.word;Object.assign(g,initial);invalidate.current()}
 }
 return <main style={{backgroundImage:page==="town"?tour.sky:(page==="rides"||page==="school"||page==="park"||page==="harbor"||page==="rail"||page==="air"||page==="orchard"||page==="bridge"||page==="station")?"linear-gradient(#60c7fa,#e5fcff 48%,#c2e796 55%,#49cfec 70%)":"url("+site+")",backgroundSize:"100% 100%"}} data-page={page} data-routine={page==='day'?world.dayId:0} data-level={m.id} data-step={m.n} data-state={phase} data-road={g.index} data-target={practice.word||''} data-heard={String(q.heard)} data-help={String(q.hint)} onPointerDown={e=>{
 if((!quest&&!free)||drag.current||car.current||practice.report||q.finish||q.wait||(e.target as Element).closest('button,aside'))return
 startSound()
 let [x,y]=pos(e)
 if(quest){
 if(g.start>=0||m.done||m.pointer!==-1)return
 if(m.id!==4&&m.id!==9){m.x=g.x;m.y=g.y}
 e.currentTarget.setPointerCapture(e.pointerId)
 world.down(x,y,e.pointerId);invalidate.current();return
 }
 if(Math.hypot(x-135,y-500)<68||(active&&q.hint&&Math.hypot(x-187,y-500)<66)){if(active)practice.replay(mute);else feedback(speech||g.s,mute);return}
 if(active&&(!practice.action||Math.hypot(x-g.x,y-g.y)>82)){practice.click(x,y,mute);return}
 if(g.review){g.review=false;change('empty');return}
 if(g.start>=0)return
 const offset=g.drive&&x<560?g.drive*.71:0
 if(offset){x+=offset;g.drive=0;invalidate.current()}
 if(Math.hypot(x-g.x,y-g.y)>81){
 const hit=objectAt(x,y)
 if((hit==='truck'||(x>579&&y>245&&y<485))&&g.s==='empty'){
 choose('truck');car.current={id:e.pointerId,x:x-g.drive}
 e.currentTarget.setPointerCapture(e.pointerId)
 }else if(hit==='excavator'){choose('excavator');g.drive=0}
 if(hit)pip(hit==='truck'?'helloTruck':hit==='sand'?'pipSand':'helloDig',hit,true)
 return
 }
 if(active)g.showing=''
 if(!active){choose('excavator');g.drive=0;if(g.s==='empty')pip('dig')}
 e.currentTarget.setPointerCapture(e.pointerId)
 drag.current={id:e.pointerId,dx:g.x-x+offset,dy:g.y-y,base:g.y,spoke:false}
 }} onPointerMove={e=>{
 if(quest){
 if(m.pointer!==e.pointerId||m.done||g.start>=0)return
 const [x,y]=pos(e)
 if(m.moving>=0){world.move(x,y,e.pointerId);invalidate.current();return}
 if(m.id===5){
 const delta=y+m.dy-m.y
 g.y=Math.min(406,Math.max(219,y+m.dy))
 if(Math.abs(delta)>49){m.pointer=-1;world.answer(delta<0?'up':'down');if(m.bad)g.y=m.y}
 }else{
 const x1=Math.min(682,Math.max(380,x+m.dx))
 const r=rig(x1,Math.max(218,Math.min(426-208*Math.min(1,Math.max(0,(x1-490)/90)),y+m.dy)))
 g.x=r.x;g.y=r.y
 const result=step(g.s,g.x,g.y)
 if(result==='loaded'&&g.s==='empty'){
 g.scoop=performance.now()/1000;g.center=g.x-458;g.s='loaded';world.answer('dig')
 }else if(result==='done'&&m.id===10){
 m.pointer=-1;world.answer('pour');g.start=performance.now()/1000;change('pour')
 }
 }
 invalidate.current();return
 }
 if(car.current?.id===e.pointerId){
 g.drive=Math.max(-12,Math.min(110,pos(e)[0]-car.current.x));invalidate.current();return
 }
 const d=drag.current
 if(!d||d.id!==e.pointerId||g.start>=0)return
 const [x,y]=pos(e),X=Math.max(381,Math.min(683,x+d.dx))
 const f=Math.min(1,Math.max(0,(X-487)/96))
 const r=rig(X,Math.max(213,Math.min(426-213*f*f*(3-2*f),y+d.dy)))
 g.x=r.x;g.y=r.y
 if(active){
 const delta=y+d.dy-initial.y
 if(Math.abs(delta)>53){drag.current=null;practice.answer(delta<0?'up':'down',mute)}
 invalidate.current();return
 }
 const s=step(g.s,r.x,r.y)
 if(s==='loaded'&&g.s==='empty'){
 g.scoop=performance.now()/1000;g.center=r.x-458;change('loaded')
 }else if(s==='done'){
 choose('');drag.current=null;g.start=performance.now()/1000;change('pour')
 }else if(!d.spoke&&Math.abs(g.y-d.base)>57){
 const up=g.y<d.base
 if(performance.now()-lastPip.current.time>=850||g.s==='empty'){
 pip(up?'liftHigh':'lowerArm',up?'up':'down',true);d.spoke=true
 }
 }
 invalidate.current()
 }} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}>
 <Canvas shadows="soft" onCreated={state=>{invalidate.current=state.invalidate}} orthographic camera={{position:[0,0,1600],near:1,far:5000}} frameloop="demand" dpr={[1,1.6]}>{page==="town"?tour.scene:page==="rides"?outings.scene:page==='school'?school.scene:page==='park'?park.scene:page==='harbor'?port.scene:page==='air'?air.scene:page==='rail'?rail.scene:page==='orchard'?farm.scene:page==='station'?station.scene:page==='bridge'?bridge.scene:page==='energy'?power.scene:page==='day'?routine.scene:page==='house'?house.scene:<Scene fleet={page==='garage'?garage.v:null} paused={!free&&!quest&&page!=='garage'} m={m} g={g} onState={change}/>}</Canvas>
 {page==='house'&&house.ui}
 {page==="home"&&<button className="pipStory" onClick={()=>{startSound();world.go("sign")}}>★ Pip 小工坊</button>}
 {page==="sign"&&<SignStory hat={builder.color} mute={mute} toggle={()=>{g.mute=!mute;toggle(!mute)}} exit={()=>world.go("home")} visit={()=>outings.openPark?.()}/> }
 {outings.home}{outings.entry}{outings.ui}{power.ui}{bridge.ui}{station.ui}{farm.ui}{rail.ui}{air.ui}{port.ui}{school.ui}{park.ui}
 {page==='day'&&routine.ui}
 {free&&<>
 {!active&&<button className="homeBtn" aria-label="首页" disabled={g.start>=0} onClick={()=>world.go('home')}>⌂</button>}
 {active?<button aria-label="退出练习" onClick={()=>{reset();practice.exit()}}><Icon id="close"/></button>:<>
 <button aria-label="重置铲斗" onClick={()=>{reset();startSound();feedback('empty',mute)}} disabled={g.start>=0}>↺</button>
 <button className="study" aria-label="听英语做任务" onClick={launch} disabled={g.start>=0||g.s==='loaded'}><Icon id="listen"/>听一听</button>
 <button className="report" aria-label="学习记录" onClick={()=>practice.show(true)} disabled={g.start>=0}><Icon id="chart"/></button>
 </>}
 <button className="voice" aria-label={mute?'开启声音':'静音'} aria-pressed={mute} onClick={()=>{startSound();g.mute=!mute;toggle(!mute);if(mute){if(active)practice.unmute();else feedback(speech||g.s)}else if(active)practice.silence();else stop()}}><svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M3 9h4l5-4v14l-5-4H3Z" fill="currentColor"/><path d={mute?"M16 9l6 6m0-6l-6 6":"M16 9q3 3 0 6m3-9q6 6 0 12"}/></svg></button>
 {!active&&<>
 <button className="progress" disabled={g.start>=0||!g.index||g.s==='loaded'} aria-label={g.review?'回到工地':'查看道路'} aria-pressed={g.review} onClick={()=>{
 if(drag.current)return
 label('');g.drive=0;choose('');g.review=!g.review;change(g.review?'road':'empty');invalidate.current()
 }}>{g.review?<span>↩</span>:''}{[0,1,2].map(i=><i key={i} className={i<g.index+Number(['pave','returning'].includes(phase))?'built':''}/>)}</button>
 <h2 className="pipLine" key={speech||phase}><b>Pip</b>{lines[speech||phase]}</h2>
 {vehicle&&g.s==='empty'&&<div className={'screen'}><div className={'badge '+vehicle} style={{left:vehicle==='truck'?(76)+'%':'16%'}}>✓</div></div>}
 </>}
 </>}
 {world.panel(id=>{world.go('garage');garage.begin(id)},<>{bridge.entry(page==='city')}{station.entry}{farm.entry}{rail.entry}{air.entry}{port.entry}{school.entry}{park.entry}</>)}
 {power.map}{tour.button}{tour.ui}
 {page==='garage'&&garage.ui(world.go,world.volatile,()=>power.start(2))}
 {page==='home'&&<button className="garageEntry" onClick={()=>{world.go('garage');garage.select(0)}}>工程车队　›</button>}
 {page==='garage'&&<button aria-label="车队声音" className="voice" onClick={()=>{g.mute=!mute;toggle(!mute);stop()}}>{mute?'×':'♫'}</button>}
 {quest&&<button className="voice" aria-label="声音" onClick={()=>{toggle(!mute);g.mute=!mute;if(mute){startSound();feedback(g.start>=0?g.s:instruction(m.id,m.n))}else stop()}}>{mute?'×':'♫'}</button>}
 {page==="home"&&<button className="familyEntry" onClick={()=>world.go("family")}>亲子游戏　›</button>}
 {page==="family"&&<Family muted={mute} enable={()=>{g.mute=false;toggle(false)}} exit={()=>world.go("home")}/> }
 {page==="home"&&<button className="academyEntry" onClick={()=>world.go("academy")}>★ 成长教室　›</button>}
 {page==="academy"&&<Academy mute={mute} exit={()=>world.go("home")} start={list=>{world.go("free");practice.begin(mute,list)}}/>}
 {page==='home'&&<button className="parents" onClick={()=>practice.show(true)}><Icon id="chart"/> 家长中心</button>}
  {page==='home'&&<button className="lexicon" onClick={()=>practice.openBook(true)}>★ 单词本</button>}
  {builder.panel(page,world.total+bridge.count+station.count+farm.count+rail.count+air.count+port.count+school.count+park.count+outings.count,world.built,i=>{
 if(i===0){world.go('free');pip('shanDig','',true)}
 else if(i===4)power.start(2)
 else{world.go('garage');garage.select(i-1)}
 })}
 {practice.panel(mute,()=>world.go('free'))}</main>
}
createRoot(document.getElementById('root')!).render(<App/>)
