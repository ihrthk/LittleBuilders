import {useRef,useState,useMemo,useEffect} from 'react'
import {useThree,useFrame} from '@react-three/fiber'
import {useListening} from './listening'
import {playroom} from './toys'
import {lines,play} from './sound'
import {action} from './touch'
function Class({school,n,opts,hit,p,held,first}:{school:boolean,n:number,opts:string[],hit:number,p:number,held:number,first:string}){
 const {size,invalidate}=useThree(),k=Math.min(size.width/1000,size.height/600)
 const model=useMemo(()=>playroom(school),[school]),time=useRef(0)
 useEffect(()=>()=>model.root.traverse(o=>{if('geometry' in o)(o.geometry as {dispose:()=>void}).dispose()}),[model])
 useEffect(()=>{time.current=0;invalidate()},[hit,n,opts,invalidate])
 useEffect(()=>invalidate(),[p,held,invalidate])
 useFrame((_,dt)=>{
 time.current+=Math.min(dt,.12)
 model.paint(n,opts,hit,p,time.current,held,first)
 if(hit>=0&&time.current<1.8)invalidate()
 })
 return <group scale={k}><hemisphereLight args={['#fffaff','#ffe9ce',1.65]}/>
 <directionalLight position={[-460,720,670]} intensity={2.15}/>
 <primitive object={model.root} rotation-x={.11}/></group>
}
export function useDiscovery(mode:'school'|'park',page:string,go:(p:string)=>void,mute:boolean,toggle:()=>void,remember:(w:string,k:string,context?:string)=>void){
 const {enter,begin,n,t,data,answer,state,warn,patch,sound,clear,listen}=useListening(mode,go,mute,toggle,remember)
 const [p,move]=useState(0),[held,hold]=useState(-1),drag=useRef<{id:number,x:number,i:number,p:number}|null>(null)
 const school=mode==='school',name=school?'幼儿园':'恐龙公园',from=school?101:111
 function reset(){drag.current=null;move(0);hold(-1)}
 function start(){reset();enter()}
 const entry=<button className={'newEntry '+mode} onClick={start}>{data.complete?'★ ':page==='city'?'':school?'11 · ':'12 · '}{name}</button>
 const common={entry,count:data.complete?10:data.step}
 if(page!==mode)return {...common,scene:null,ui:null}
 const won=n===10,hit=state.hit>=0,act=n===0||n===9,brush=!school&&n===0,give=n===5||n===6
 const phrase=won?(school?'schoolDone':'parkDone'):hit?t.praise:t.cue
 const first=data.plan[4]?'tail':'head'
 const title=won?name+' · 完成':name+'　'+(from+n)+' / '+(from+9)
 function val(e:React.PointerEvent<HTMLDivElement>){
 const r=drag.current
 if(!r)return p
 const dx=(e.clientX-r.x)/e.currentTarget.getBoundingClientRect().width
 return Math.max(0,Math.min(1,r.p+(brush?Math.abs(dx)*1.65:(r.i===0?dx:-dx)*(school?3.5:6))))
 }
 return {...common,scene:<Class key={mode} school={school} n={Math.min(n,9)} opts={t.options} hit={won?0:state.hit} p={p} held={held} first={first}/>,ui:<section className="bridgeUI stationUI discoveryUI" data-step={from+n}>
 <div className="riverTouch" onPointerDown={e=>{
 if(!(give||brush)||state.waiting||hit||drag.current||won)return
 const el=(e.target as HTMLElement).closest<HTMLElement>('[data-part]')
 if(!brush&&!el)return
 const i=Number(el?.dataset.part||0)
 e.currentTarget.setPointerCapture(e.pointerId)
 drag.current={id:e.pointerId,x:e.clientX,i,p:brush?p:0}
 hold(i)
 }} onPointerMove={e=>{if(drag.current?.id===e.pointerId)move(val(e))}}
 onPointerUp={e=>{
 const r=drag.current
 if(!r||r.id!==e.pointerId)return
 const v=val(e)
 drag.current=null;hold(-1);move(brush?v:0)
 if(v>=.68){if(brush)move(1);answer(r.i)}
 }} onLostPointerCapture={e=>{if(drag.current?.id===e.pointerId){drag.current=null;hold(-1);if(!brush)move(0)}}}>
 {!won&&!hit&&!brush&&t.options.map((w:string,i:number)=>{
 const x=act?50:50+(i?1:-1)*(school||n>=7?28.6:give?34:21)
 const y=act?50:!school&&!give&&w==='head'?39:53
 if(!school&&n===6&&w===first)return null
 return <button data-part={i} data-find={w} key={w} aria-label={w} className={'aimSpot '+((state.hint||mute||state.silent||t.intro)&&t.color===w?'showSpot':'')}
 style={{left:x+'%',top:y+'%',width:act?'30%':'22%',borderRadius:'42%'}} disabled={state.waiting}
 onClick={e=>{if(!give||e.detail===0)answer(i)}}>{give?<span className="handArrow">{i?'←':'→'}</span>:null}</button>
 })}
 {brush&&!hit&&!state.waiting&&<div className="guide" style={{left:'50%',top:'50%'}}>↔</div>}
 {won&&<div className="riverWin"><strong>{school?'★ 闪闪和 Teddy 是朋友啦':'★ 闪闪的小恐龙出生啦'}</strong><div><button onClick={()=>{clear();go('city')}}>回小镇</button><button onClick={start}>再玩一次</button></div></div>}
 </div>
 <header><button onClick={()=>{clear();go('city')}}>‹ 小镇</button><b>{title}</b><button aria-label="探索声音" onClick={sound}>{mute?'×':'♫'}</button></header>
 <footer><div className="fireActions">
 {!won&&!hit&&!t.intro&&<button aria-label="探索提示" onClick={()=>patch({hint:true})}>💡</button>}
 <button aria-label="重听探索英语" disabled={mute||state.waiting} onClick={()=>hit||won?play(phrase):listen()}>▷　{lines[phrase]}</button>
 {hit&&!won&&<button className="fireNext" disabled={state.waiting} {...action(()=>{if(!state.waiting){reset();begin(n+1)}})}>{n===9?'完成':'下一步'} ›</button>}</div>
 <small>{warn?'当前设备无法保存':won?'闪闪的小镇':state.waiting?'听一听…':hit?'试着说一遍，也可以直接继续':brush?'用手指把沙子拨开':give?(school?'把物品拖给 Teddy':'把骨头拖向身体'):act?school?'点 Teddy 和它打招呼':'点一点恐龙蛋':t.intro||state.hint||state.silent?'点一点圈里的物品':'听英语，点一点'}</small></footer></section>}
}
