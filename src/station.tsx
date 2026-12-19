import {useListening} from './listening'
import {useRef,useEffect,useMemo} from 'react'
import {useFrame,useThree} from '@react-three/fiber'
import {stationGarden} from './toys'
import {lines,play} from './sound'
function Garden({options,flowers,hit}:{options:string[],flowers:boolean,hit:number}){
 const {size,invalidate}=useThree(),k=Math.min(size.width/1000,size.height/600)
 const model=useMemo(stationGarden,[]),time=useRef(0)
 useEffect(()=>()=>model.root.traverse(o=>{if('geometry' in o)(o.geometry as {dispose:()=>void}).dispose()}),[model])
 useEffect(()=>{time.current=0;invalidate()},[hit,options,invalidate])
 useFrame((_,dt)=>{
 time.current+=Math.min(dt,.065)
 model.paint(options,flowers,hit,time.current)
 if(hit>=0&&time.current<1.9)invalidate()
 })
 return <group scale={k}><hemisphereLight args={['#fffaff','#ffe6d6',1.55]}/>
 <directionalLight position={[-460,820,600]} intensity={2.2}/>
 <primitive object={model.root} rotation-x={.16}/></group>
}
export function useStation(page:string,go:(p:string)=>void,mute:boolean,toggle:()=>void,remember:(w:string,k:string,context?:string)=>void){
 const {enter,begin,n,t,data,answer,state,warn,patch,sound,clear,listen}=useListening('station',go,mute,toggle,remember)
 const entry=<button className="stationEntry" onClick={enter}>{page==='city'?(data.complete?'★ 消防站':'消防站'):'第六章　消防站'}</button>
 const common={entry,count:data.complete?10:data.step}
 if(page!=='station')return {...common,scene:null,ui:null}
 const won=n===10,hit=state.hit>=0
 const phrase=won?'fireWin':hit?t.praise:t.cue
 return {...common,scene:<Garden options={t.options} flowers={t.flower} hit={state.hit}/>,ui:<section className="bridgeUI stationUI" data-round={n+51} data-listened={String(state.heard)}>
 <div className="riverTouch">
 {!won&&!hit&&t.options.map((c,i)=><button key={c} aria-label={c+(t.flower?' flower':' ball')} data-color={c}
 className={'aimSpot '+((state.hint||mute||state.silent||t.intro)&&c===t.color?'showSpot':'')}
 style={{left:t.intro?'72.4%':i===0?'59%':'86%'}} disabled={state.waiting} onClick={()=>answer(i)}/>)}
 {won&&<div className="riverWin"><strong>★ 闪闪的消防花园</strong><span>红花、蓝花都长大啦！</span><div><button onClick={()=>{clear();go('city')}}>回小镇</button><button onClick={enter}>再玩一次</button></div></div>}
 </div>
 <header><button onClick={()=>{clear();go('city')}}>‹ 小镇</button><b>{won?'消防站 · 完成':(t.intro?'一起认颜色':t.flower?'给花浇水':'喷水球')+'　'+(51+n)+' / 60'}</b><button aria-label="消防站声音" onClick={sound}>{mute?'×':'♫'}</button></header>
 <footer><div className="fireActions">
 {!won&&!hit&& !t.intro&&<button aria-label="提示颜色" onClick={()=>patch({hint:true})}>💡</button>}
 <button aria-label="重听消防站英语" disabled={mute||state.waiting} onClick={()=>hit||won?play(phrase):listen()}>▷　{lines[phrase]}</button>
 {hit&&!won&&<button className="fireNext" disabled={state.waiting} onClick={()=>begin(n+1)}>{n===9?'完成':'下一步'} ›</button>}</div>
 <small>{warn?'当前设备无法保存':won?'闪闪的小镇':hit?'看！水喷出来啦':mute||state.silent?'看圈圈点一点 · 本题不计独立听辨':state.waiting?'听一听…':t.intro?'点彩球，试试喷水':state.hint?'跟着圈圈再试一次':'听英语，点一点'}</small></footer></section>}
}
