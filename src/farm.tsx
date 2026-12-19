import {useMemo,useEffect,useState,useRef} from 'react'
import {useThree,useFrame} from '@react-three/fiber'
import {useListening} from './listening'
import {lines,play} from './sound'
import {orchardModel} from './toys'
function Field({n,options,hit,p,firstBig}:{firstBig:boolean,n:number,options:string[],hit:number,p:number}){
 const {size,invalidate}=useThree(),k=Math.min(size.width/1000,size.height/600)
 const model=useMemo(orchardModel,[]),time=useRef(0)
 useEffect(()=>()=>model.root.traverse(o=>{if('geometry' in o)(o.geometry as {dispose:()=>void}).dispose()}),[model])
 useEffect(()=>{time.current=0;invalidate()},[hit,n,options,invalidate])
 useEffect(()=>invalidate(),[p,invalidate])
 useFrame((_,dt)=>{
 time.current+=Math.min(dt,.09)
 model.paint(n,options,hit,time.current,p,firstBig)
 if(hit>=0&&time.current<1.9)invalidate()
 })
 return <group scale={k}><hemisphereLight args={['#fffaff','#ffeddc',1.65]}/>
 <directionalLight position={[-460,820,600]} intensity={2.18}/>
 <primitive object={model.root} rotation-x={.16}/></group>
}
export function useFarm(page:string,go:(p:string)=>void,mute:boolean,toggle:()=>void,remember:(w:string,k:string,context?:string)=>void){
 const {enter,begin,n,t,data,answer,state,warn,patch,sound,clear,listen}=useListening('orchard',go,mute,toggle,remember)
 const [p,move]=useState(0),drag=useRef<{id:number,x:number,start:number}|null>(null)
 const start=()=>{drag.current=null;move(0);enter()}
 const entry=<button className="farmEntry" onClick={start}>{page==='city'?(data.complete?'★ 果园':'农场'):'第七章　农场'}</button>
 const common={entry,count:data.complete?10:data.step}
 if(page!=='orchard')return {...common,scene:null,ui:null}
 const won=n===10,hit=state.hit>=0
 const phrase=won?'farmWin':hit?t.praise:t.cue
 const title=won?'闪闪的果园':n===0?'开拖拉机':n<3?'认大小':n<5?'播种':n<7?'浇水':n<9?n===7?'多年后 · 第一棵树':'第二棵树 · 摘苹果':'装果篮'
 function distance(e:React.PointerEvent<HTMLDivElement>){
 const d=drag.current
 return d?Math.max(0,Math.min(1,d.start+(e.clientX-d.x)*1.9/e.currentTarget.getBoundingClientRect().width)):p
 }
 return {...common,scene:<Field firstBig={data.plan[7]===0} n={Math.min(n,9)} options={t.options} hit={won?t.options.indexOf(t.color):state.hit} p={p}/>,ui:<section className="bridgeUI stationUI farmUI" data-round={61+n} data-listened={String(state.heard)}>
 <div className="riverTouch" onPointerDown={e=>{
 if(n!==0||state.waiting||hit||drag.current)return
 e.currentTarget.setPointerCapture(e.pointerId);drag.current={id:e.pointerId,start:p,x:e.clientX}
 }} onPointerMove={e=>{if(drag.current?.id===e.pointerId)move(distance(e))}}
 onPointerUp={e=>{
 if(drag.current?.id!==e.pointerId)return
 const q=distance(e);drag.current=null
 if(q>=.82){move(1);answer(0)}else move(q)
 }} onLostPointerCapture={e=>{if(drag.current?.id===e.pointerId)drag.current=null}}>
 {n===0&&!hit&&<div className="guide" style={{left:28+p*63.5+'%',top:'54%'}}>→</div>}
 {n>0&&!won&&!hit&&t.options.map((c,i)=><button key={c} aria-label={c+' '+t.group} data-farm={c}
 className={'aimSpot '+((state.hint||mute||state.silent||t.intro)&&c===t.color?'showSpot':'')}
 style={{left:i===0?'57.3%':'85%',top:n<5?'61%':n<7?'40%':n<9?'50%':'63%'}} disabled={state.waiting} onClick={()=>answer(i)}/>)}
 {won&&<div className="riverWin"><strong>★ 闪闪的苹果丰收啦</strong><span>Two apples!</span><div><button onClick={()=>{clear();go('city')}}>回小镇</button><button onClick={start}>再种一次</button></div></div>}
 </div>
 <header><button onClick={()=>{clear();go('city')}}>‹ 小镇</button><b>{won?title:title+'　'+(61+n)+' / 70'}</b><button aria-label="农场声音" onClick={sound}>{mute?'×':'♫'}</button></header>
 <footer><div className="fireActions">
 {!won&&!hit&&!t.intro&&<button aria-label="农场提示" onClick={()=>patch({hint:true})}>💡</button>}
 <button aria-label="重听农场英语" disabled={mute||state.waiting} onClick={()=>hit||won?play(phrase):listen()}>▷　{lines[phrase]}</button>
 {hit&&!won&&<button className="fireNext" disabled={state.waiting} onClick={()=>begin(n+1)}>{n===9?'完成':'下一步'} ›</button>}</div>
 <small>{warn?'当前设备无法保存':won?'闪闪的小镇':hit?'和 Pip 一起说一遍吧':state.waiting?'听一听…':n===0?'向右拖动拖拉机':t.intro?'点一点圈里的花盆':mute||state.silent?'看圈圈点一点 · 本题不计独立听辨':state.hint?'跟着圈圈再试一次':'听英语，点一点'}</small></footer></section>}
}
