import {useEffect,useMemo,useRef,useState} from 'react'
import {useThree,useFrame} from '@react-three/fiber'
import {useListening} from './listening'
import {cargoWorld} from './toys'
import {play,lines} from './sound'
function Depot({air,n,group,options,hit,p}:{air:boolean,n:number,group:string,options:string[],hit:number,p:number}){
 const {size,invalidate}=useThree(),k=Math.min(size.width/1000,size.height/600)
 const model=useMemo(()=>cargoWorld(air),[air]),time=useRef(0)
 useEffect(()=>()=>model.root.traverse(o=>{if('geometry' in o)(o.geometry as {dispose:()=>void}).dispose()}),[model])
 useEffect(()=>{time.current=0;invalidate()},[hit,n,options,invalidate])
 useEffect(()=>invalidate(),[p,invalidate])
 useFrame((_,dt)=>{
 time.current+=Math.min(dt,.12)
 model.paint(group,options,hit,time.current,p,n)
 if(hit>=0&&time.current<1)invalidate()
 })
 return <group scale={k}><hemisphereLight args={['#fffaff','#ffead7',1.68]}/>
 <directionalLight position={[-460,820,600]} intensity={2.15}/>
 <primitive object={model.root} rotation-x={.14}/></group>
}
export function useFreight(mode:'rail'|'air',page:string,go:(p:string)=>void,mute:boolean,toggle:()=>void,remember:(w:string,k:string,context?:string)=>void){
 const {enter,begin,n,t,data,answer,state,warn,patch,sound,clear,listen}=useListening(mode,go,mute,toggle,remember)
 const [p,move]=useState(0),drag=useRef<{id:number,x:number,start:number}|null>(null)
 const start=()=>{drag.current=null;move(0);enter()}
 const air=mode==='air',name=air?'机场':'火车站',first=air?81:71
 const entry=<button className={'freightEntry '+mode} onClick={start}>{data.complete?'★ ':page==='city'?'':air?'09 · ':'08 · '}{name}</button>
 const common={entry,count:data.complete?10:data.step}
 if(page!==mode)return {...common,scene:null,ui:null}
 const won=n===10,hit=state.hit>=0,drive=n===9
 const phrase=won?(air?'planeDone':'trainDone'):hit?t.praise:t.cue
 function distance(e:React.PointerEvent<HTMLDivElement>){
 const d=drag.current
 return d?Math.max(0,Math.min(1,d.start+(e.clientX-d.x)*2/e.currentTarget.getBoundingClientRect().width)):p
 }
 return {...common,scene:<Depot key={mode} air={air} n={n} options={t.options} group={t.group} hit={state.hit} p={p}/>,ui:<section className="bridgeUI stationUI freightUI" data-round={first+n} data-listened={String(state.heard)}>
 <div className="riverTouch" onPointerDown={e=>{
 if(!drive||state.waiting||hit||drag.current)return
 e.currentTarget.setPointerCapture(e.pointerId);drag.current={id:e.pointerId,start:p,x:e.clientX}
 }} onPointerMove={e=>{if(drag.current?.id===e.pointerId)move(distance(e))}}
 onPointerUp={e=>{
 if(drag.current?.id!==e.pointerId)return
 const q=distance(e);drag.current=null
 if(q>=.82){move(1);answer(0)}else move(q)
 }} onLostPointerCapture={e=>{if(drag.current?.id===e.pointerId)drag.current=null}}>
 {drive&&!hit&&<div className="guide" style={{left:33+p*55+'%',top:(air?55-p*21:55)+'%'}}>→</div>}
 {!drive&&!won&&!hit&&t.options.map((w,i)=><button key={w} aria-label={w+' '+t.group} data-load={w}
 className={'aimSpot '+((state.hint||mute||state.silent||t.intro)&&w===t.color?'showSpot':'')}
 style={{left:(i===0?56.8:84.3)-(['Jet','Plane'].includes(t.group)?20.55:0)+'%',top:'52%'}} disabled={state.waiting} onClick={()=>answer(i)}/>)}
 {won&&<div className="riverWin"><strong>{air?'★ 闪闪飞上蓝天啦！':'★ 闪闪的小火车到站啦！'}</strong><div><button onClick={()=>{clear();go('city')}}>回小镇</button><button onClick={start}>再玩一次</button></div></div>}
 </div>
 <header><button onClick={()=>{clear();go('city')}}>‹ 小镇</button><b>{won?name+' · 完成':name+'　'+(first+n)+' / '+(first+9)}</b><button aria-label="运输声音" onClick={sound}>{mute?'×':'♫'}</button></header>
 <footer><div className="fireActions">
 {!won&&!hit&&!t.intro&&<button aria-label="运输提示" onClick={()=>patch({hint:true})}>💡</button>}
 <button aria-label="重听运输英语" disabled={mute||state.waiting} onClick={()=>hit||won?play(phrase):listen()}>▷　{lines[phrase]}</button>
 {hit&&!won&&<button className="fireNext" disabled={state.waiting} onClick={()=>begin(n+1)}>{n===9?'完成':'下一步'} ›</button>}</div>
 <small>{warn?'当前设备无法保存':won?'闪闪的小镇':hit?'跟着 Pip 说一遍':state.waiting?'听一听…':drive?(air?'向右拖动飞机起飞':'向右拖动火车出发'):t.intro?'点一点圈里的物品':mute||state.silent?'看圈圈点一点 · 本题不计独立听辨':state.hint?'跟着圈圈再试一次':'听英语，选一边'}</small></footer></section>}
}
