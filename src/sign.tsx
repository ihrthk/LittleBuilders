import {action} from "./touch"
import {useEffect,useState,useRef} from 'react'
import {WordArt} from './choice'
import {Pip} from './pip'
import {readPip,writePip} from './companion.mjs'
import {lines,play,stop} from './sound'

const paint:Record<string,string>={Yellow:'#ffcf36',Blue:'#339af3',Pink:'#f986af'}
export function Sign({color,shape}:{color:string,shape:string}){
 return <svg className="signArt" viewBox="0 0 200 128" stroke="#183951" strokeWidth="5" strokeLinejoin="round">
 <path d="M9 21Q9 10 21 10H145L193 64L145 118H21Q9 118 9 106Z" fill={paint[color]}/>
 <path d="M21 23H138L177 64L138 105H21Z" fill="none" stroke="#fff9" strokeWidth="4" strokeDasharray="8 5"/>
 {shape==='Star'?<path fill="#fff9cc" d="M88 29L100 52L127 55L107 74L112 98L88 86L64 98L69 74L49 55L76 52Z"/>:shape==='Heart'?<path fill="#fff9cc" d="M89 97C14 46 73 17 89 48C109 16 162 49 89 97Z"/>:null}
 </svg>
}
type Props={hat:string,mute:boolean,toggle:()=>void,exit:()=>void,visit:()=>void}
export function SignStory({hat,mute,toggle,exit,visit}:Props){
 const [step,set]=useState(0),[tone,color]=useState('Blue'),[badge,shape]=useState(''),[busy,wait]=useState(false)
 const [progress,move]=useState(0),[cue,show]=useState('signIntro'),[hint,help]=useState(false),[warn,warning]=useState(false)
 const [target,choose]=useState(()=>Math.random()<.5?'Blue':'Yellow')
 const [swap,flip]=useState(()=>Math.random()<.5)
 const timer=useRef(0),lock=useRef(false),drag=useRef<{id:number,y:number,start:number}|null>(null)
 const goals=['signTruck','sign'+target,'signAsk','signPick','signLift','signReady']
 function clear(){clearTimeout(timer.current);lock.current=false;stop()}
 function narrate(keys:string[],silent=mute){
 clear();show(keys[keys.length-1]);wait(false)
 if(silent)return
 lock.current=true;wait(true)
 function part(i:number){
 show(keys[i])
 const next=()=>{clearTimeout(timer.current)
 if(i+1<keys.length)part(i+1)
 else{lock.current=false;wait(false)}}
 timer.current=window.setTimeout(()=>{stop();help(true);next()},11000)
 play(keys[i],next)
 }
 part(0)
 }
 useEffect(()=>{narrate(['signIntro',goals[0]]);return ()=>clearTimeout(timer.current)},[])
 function advance(v:string){
 if(lock.current||drag.current)return
 if((step===0&&v!=='truck')||(step===1&&v!==target)){help(true);narrate(['pipListen',goals[step]]);return}
 help(false)
 if(step===2)color(v)
 if(step===3)shape(v)
 if(step===4){
 move(1);warning(!writePip({sign:{color:tone,shape:badge}}))
 }
 const response=['signLoaded','sign'+target+'Ok','sign'+v+'Ok','sign'+v,''][step]
 set(step+1);narrate([response,goals[step+1]].filter(Boolean))
 }
 function restart(){
 const t=target==='Blue'?'Yellow':'Blue'
 choose(t);flip(!swap);set(0);help(false);move(0);shape('');narrate(['signTruck'])
 }
 const choices=step===0?['truck','excavator']:step===1?['Blue','Yellow']:step===2?['Blue','Yellow','Pink']:['Star','Heart']
 if(swap&&step<2)choices.reverse()
 return <section className="outing workshop" data-shop={step}>
 <header><button onClick={()=>{clear();exit()}}>‹ 首页</button><b>Pip 小工坊　{step===5?'完成':(step+1)+' / 5'}</b>
 <button aria-label="工坊声音" onClick={()=>{toggle();narrate([goals[step]],!mute)}}>{mute?'×':'♫'}</button></header>
 <div className="shopPip"><Pip hat={hat} pose={step===5?'yay':cue==='signIntro'?'wave':hint?swap===(step===0||target==='Blue')?'right':'left':busy?'think':'idle'}/><span>{lines[cue]}</span></div>
 {step<4?<div className="shopItems">{choices.map((x,i)=><button key={x} data-piece={x} aria-label={x} disabled={busy} className={(hint||mute)&&x===(step===0?'truck':step===1?target:'')?'lit':''} onClick={()=>advance(x)}>
 {step===0?<WordArt i={Number(x==='excavator')}/>:<Sign color={step===3?tone:x} shape={step===3?x:''}/>}</button>)}</div>:
 <div className="signPost"><div className="woodPole"/><button className="liftSign" aria-label="向上安装路牌" disabled={busy||step===5} style={{top:(76-progress*52)+'%'}}
 onPointerDown={e=>{if(!e.isPrimary||drag.current||busy)return;e.currentTarget.setPointerCapture(e.pointerId);drag.current={id:e.pointerId,y:e.clientY,start:progress}}}
 onPointerMove={e=>{const a=drag.current;if(!a||a.id!==e.pointerId)return
 const p=a.start+(a.y-e.clientY)/(e.currentTarget.parentElement!.getBoundingClientRect().height*.52)
 if(p>.75){drag.current=null;advance('up')}else move(Math.max(0,p))
 }} onLostPointerCapture={()=>{drag.current=null}} onClick={e=>{if(!e.detail)advance('up')}}><Sign color={tone} shape={badge}/>{step===4&&<span>↑</span>}</button></div>}
 <footer><div>{step===5?<><button {...action(restart)}>重新设计</button><button className="advance" {...action(()=>{clear();visit()})}>去游乐场 ›</button></>:<>
 <button disabled={busy||mute} onClick={()=>narrate([goals[step]])}>▷ 重听</button>
 {step<2&&<button disabled={busy} onClick={()=>help(true)}>提示</button>}</>}</div>
 <small>{busy?'听 Pip 说…':['帮 Pip 找运货的车','找到 Pip 要的路牌','现在，选你喜欢的颜色','选一枚图案','用手指把路牌往上推',warn?'没有保存成功，请检查浏览器存储':'闪闪设计的路牌已经挂到游乐场啦'][step]}</small></footer>
 </section>
}
