import {useState} from 'react'
import {play,startSound,stop,lines} from './sound'
import {WordArt} from './choice'
const colors=['#ffbc14','#ff5141','#258cf5']
const options=['黄色','红色','蓝色']
const garden=['小树','鲜花','风车']
const choices=[['hatYellow','hatRed','hatBlue'],['shanTree','shanFlower','shanMill']]
function read(){
 try{
 const s=JSON.parse(localStorage.getItem('lb:builder')||'{}')
 return [s.hat,s.park].map(n=>[0,1,2].includes(n)?Number(n):0)
 }catch{return [0,0]}
}
function Hat({i}:{i:number}){
 return <svg viewBox="0 0 120 90" fill={colors[i]} stroke="#163852" strokeWidth="4" strokeLinejoin="round">
 <path d="M14 65C14 -5 105 -5 106 65Z"/>
 <path d="M49 34V13Q60 5 71 13V34" strokeLinecap="round"/>
 <path d="M22 53Q24 39 32 33" stroke="#fff" opacity=".72" fill="none" strokeLinecap="round"/>
 <rect x="5" y="60" width="110" height="17" rx="8"/>
 <path d="M60 26L65 36L77 38L68 46L70 57L60 52L50 57L52 46L43 38L55 36Z" fill="#fff" strokeWidth="2"/>
 </svg>
}
function Garden({i}:{i:number}){
 return <svg viewBox="0 0 120 100" stroke="#20475a" strokeWidth="3.2" strokeLinejoin="round">
 <ellipse cx="60" cy="84" rx="51" ry="12" fill="#92ce52"/>
 {i===0?<><rect x="51" y="47" width="18" height="38" rx="6" fill="#bb6932"/>
 <path d="M23 43C12 23 36 13 44 18C58 -7 86 8 85 26C114 27 110 65 86 65Q68 78 54 64C23 78 5 57 23 43Z" fill="#32b878"/>
 <path d="M34 32l1 1m22 -9l1 1m21 19l1 1" stroke="#cefa7f" strokeWidth="9" strokeLinecap="round"/></>:i===1?
 [0,1,2].map(j=><g key={j} transform={'translate('+(28+j*32)+' '+(j===1?26:49)+')'}>
 <path d={'M0 0V'+(j===1?57:33)} strokeWidth="5" stroke="#21734c"/>
 {[0,72,144,216,288].map(r=><ellipse key={r} cy="-11" rx="8" ry="11" transform={'rotate('+r+')'} fill={['#f65365','#ffae28','#f795dc'][j]} strokeWidth="2"/>)}
 <circle r="8" fill="#fff1a1"/></g>):
 <><path d="M40 83L48 37H72L81 83Z" fill="#fff1ce"/><path d="M38 40L60 16L82 40Z" fill="#e45131"/>
 <path d="M54 84V72Q60 61 66 72V84Z" fill="#984b2b"/>
 <g className="spinMill">{[0,90,180,270].map(r=><path key={r} d="M60 43L45 10L60 5Z" fill="#52c2ef" transform={'rotate('+r+' 60 43)'}/>)}</g><circle cx="60" cy="43" r="7" fill="#ffbf21"/></>}
 </svg>
}
export function useBuilder(mute:boolean){
 const [[hat,park],set]=useState(read)
 const [mode,open]=useState(-1),[line,label]=useState('shanHi'),[failed,warn]=useState(false)
 function say(key:string){label(key);if(!mute){startSound();play(key)}}
 function choose(i:number){
 const next=mode===0?[i,park]:[hat,i]
 set(next);say(choices[mode][i])
 try{localStorage.setItem('lb:builder',JSON.stringify({hat:next[0],park:next[1]}))}catch{warn(true)}
 }
 function enter(n:number){open(n);say(n?'shanPark':'shanHi')}
 function close(){stop();open(-1)}
 function panel(page:string,total:number,built:boolean,drive:(i:number)=>void){
 return <>
 {page==='home'&&<button className="builderID" aria-label="闪闪的工程师名牌" onClick={()=>enter(0)}><Hat i={hat}/><span>闪闪 · Shanshan<small>选安全帽　›</small></span></button>}
 {page==='city'&&<><button className="parkPlot" aria-label="布置闪闪的小花园" onClick={()=>enter(1)}><Garden i={park}/><span>＋</span></button>
 {built&&<button className="signed" onClick={()=>say('shanRoad')}>★ 闪闪修的路</button>}</>}
 {mode!==-1&&<aside className="veil"><section className="builder" role="dialog" aria-label="闪闪的选择">
 <header>{mode?'闪闪的小花园':'小工程师 · 闪闪'}<button aria-label="收起" onClick={close}>×</button></header>
 <button className="builderVoice" onClick={()=>say(line)}>♫　{lines[line]}</button>
 <div className="pickRow">{(mode?garden:options).map((t,i)=><button key={t} aria-pressed={i===(mode?park:hat)} onClick={()=>choose(i)}>{mode?<Garden i={i}/>:<Hat i={i}/>}{t}</button>)}</div>
 {mode?<button className="toTown" onClick={close}>看看我的小镇　›</button>:<>
 <h3>闪闪今天想开哪辆车？</h3>
 <div className="pickRow engines">{['挖掘机','推土机','装载机','压路机','水泥罐车'].map((t,i)=><button key={t} onClick={()=>{close();drive(i)}}><WordArt i={i?i+4:1}/>{t}</button>)}</div>
 <p>★　闪闪已完成 {total} / 130 关　·　Pip 和你戴同色安全帽</p></>}
 {failed&&<p>本次选择仅在当前页面有效</p>}
 </section></aside>}
 </>
 }
 return {garden:park,panel,color:colors[hat]}
}
