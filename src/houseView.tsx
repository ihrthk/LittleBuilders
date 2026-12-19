import {useRef,useState,useMemo,useEffect} from 'react'
import {useThree} from '@react-three/fiber'
import {cottage} from './toys'
import {tasks,roofs,cues,slide} from './house.mjs'
import {startSound,play,lines} from './sound'

export function HouseScene({id,p,color,flip,dark}:{id:number,p:number,color:string,flip:boolean,dark:boolean}){
 const {size,invalidate}=useThree(),k=Math.min(size.width/1000,size.height/600)
 const model=useMemo(()=>cottage(id,color,flip),[id,color,flip])
 useEffect(()=>()=>model.root.traverse(o=>{if('geometry' in o)(o.geometry as {dispose:()=>void}).dispose()}),[model])
 useEffect(()=>{
 model.pose(p)
 if(id===31)model.root.traverse(o=>{if(o.name==='TeddyEye')o.scale.set(dark?11:7,dark?1.9:8,7)})
 invalidate()
 },[model,p,invalidate,id,dark])
 return <group scale={k}>
 {id===31&&!dark&&<pointLight color="#ffda72" position={[-250*k,80*k,85*k]} intensity={65000*k*k} distance={360*k}/>}
 <hemisphereLight args={['#fffaf4','#ffe2bb',dark?.55:1.75]}/>
 <directionalLight position={[-450,850,700]} intensity={dark?.45:2.35} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-left={-700*k} shadow-camera-right={700*k} shadow-camera-top={600*k} shadow-camera-bottom={-600*k} shadow-bias={-.0004}/>
 <group rotation-x={.19} position={[0,-155,0]}><primitive object={model.root} position-x={-500}/></group>
 </group>
}
type Props={visit:number,id:number,roof:number,mute:boolean,warn:boolean,go:(id:number)=>void,complete:(id:number,roof:number)=>void,toggle:()=>void}
export function useHouse({visit,id,roof,mute,warn,go,complete,toggle}:Props){
 const [flip,mix]=useState(()=>Math.random()<.5)
 const [p,set]=useState(0),[done,win]=useState(false),[dark,dim]=useState(false)
 const [msg,label]=useState(''),[miss,bad]=useState(0)
 const finger=useRef<{id:number,x:number,y:number,p:number}|null>(null)
 const [session,change]=useState(visit)
 if(session!==visit){change(visit);mix(Math.random()<.5);finger.current=null;set(0);win(false);dim(false);label('');bad(0)}
 const cue=id===31?'myHouse':'h'+id
 function speak(key:string){label(key);if(!mute){startSound();play(key)}}
 function finish(color=roof){
 if(done)return
 finger.current=null;set(1);win(true);complete(id,color)
 speak(id===29?['roofRed','roofBlue','roofGreen'][color]:cues[id-21])
 }
 const isPick=id===23||id===24
 const arrow=id===21?'↓':id===25?'↑':'→'
 const sign=id===31?'闪闪的家':id+'　'+tasks[id-21]
 function point(i:number){
 if(done)return
 if(id===31){
 if(i===0)dim(!dark)
 speak(i===0?(dark?'lampOn':'lampOff'):i===1?'bear':'bed')
 }else if(id===30||i===Number((id===24)!==flip))finish()
 else {bad(miss+1);speak('again')}
 }
 function spot(i:number,x:number,y:number,w:number,h:number,title:string){
 const show=id===31||id===30||miss>=2&&i===Number((id===24)!==flip)
 return <button key={i} className="spot" aria-label={title} onClick={()=>point(i)} style={{left:x+'%',top:y+'%',width:w+'%',height:h+'%'}}>{show&&<span>{id===30?'☝':'♫'}</span>}</button>
 }
 return {scene:<HouseScene id={id} p={p} flip={flip} color={roofs[roof]} dark={dark}/>,ui:<>
 <div className={'houseStage'+(dark?' night':'')} data-done={done} data-house={id} data-p={p}>
 {(id===31?<>{spot(0,12,20,24,50,'灯')}{spot(1,36,43,19,37,'小熊')}{spot(2,55,48,34,31,'床')}</>:id===30?spot(0,31,43,18,36,'开门'):id===29?
 <div className="roofPick">{roofs.map((c,i)=><button key={c} aria-label={['红屋顶','蓝屋顶','绿屋顶'][i]} style={{background:c}} onClick={()=>finish(i)}>⌂</button>)}</div>:isPick?
 [0,1].map(i=>spot(i,5+50*i,34,40,51,(Boolean(i)!==flip)?'木料':'砖块')):
 <div className="work" onPointerDown={e=>{
 if(done||finger.current)return
 e.currentTarget.setPointerCapture(e.pointerId)
 finger.current={id:e.pointerId,x:e.clientX,y:e.clientY,p}
 }} onPointerMove={e=>{
 const a=finger.current
 if(!a||e.pointerId!==a.id)return
 const k=Math.min(innerWidth/1000,innerHeight/600)
 const progress=slide(id,a.p,(e.clientX-a.x)/k,(e.clientY-a.y)/k)
 set(progress);finger.current={id:e.pointerId,x:e.clientX,y:e.clientY,p:progress}
 if(progress>=1)finish()
 }} onPointerUp={e=>{if(finger.current?.id===e.pointerId)finger.current=null}} onPointerCancel={()=>{finger.current=null}} onLostPointerCapture={e=>{if(finger.current?.id===e.pointerId)finger.current=null}}>
 <div className={'guide '+(id===25?'rise':id===21?'downDig':'right')}>{arrow}</div></div>)}
 </div>
 <button aria-label="返回建房地图" onClick={()=>go(id===31?-1:0)}>‹</button>
 <div className="sign task"><small>{sign}</small></div>
 <button className="voice" aria-label="声音" onClick={toggle}>{mute?'×':'♫'}</button>
 <button className="phrase" onClick={()=>speak(id===31?msg||cue:cue)}>♫　{lines[msg||cue]}</button>
 {done&&<aside className="veil roadWin houseWin"><section className="win"><strong>★ ★ ★</strong><header>{lines[msg]}</header>
 <div className="note">{id===30?'闪闪的新家建好啦！':tasks[id-21]+' · 已完成'}{warn&&'（仅本次有效）'}</div>
 <div className="choices"><button onClick={()=>go(0)}>地图</button><button onClick={()=>go(id)}>重玩</button><button className="continue" onPointerUp={e=>{if(e.isPrimary&&e.button===0)go(id+1)}} onClick={e=>{if(e.detail===0)go(id+1)}}>{id===30?'进屋看看':'下一关 ›'}</button></div>
 </section></aside>}
 </>}
}
