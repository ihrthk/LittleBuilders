import {useEffect,useRef,useState} from 'react'
import {topics,modes,round,suggest,historyOf} from './homeplay.mjs'
import {Sample} from './sample'
import {play,stop,lines} from './sound'
import {day,words} from './memory.mjs'
import {WordArt} from './choice'
import './family.css'
type EventRow={target:string,day:number,mode:number,result:'solo'|'help'}
function load():EventRow[]{
 try{return historyOf(localStorage.getItem('lb:family'))}catch{return []}
}
function Stats({log}:{log:EventRow[]}){
 const count=(w:string,i:number)=>{
 const rows=log.filter(e=>e.target===w&&e.mode===i)
 return rows.length?rows.filter(e=>e.result==='solo').length+' / '+rows.length:'—'
 }
 return <details className="familyStats"><summary>亲子游戏记录 · 最近 {log.length} 次</summary>
 <small>独立完成次数 / 有记录的次数。两步题按第一个词归类。后两列由家长观察，跳过不计。最多保留最近 240 次。</small>
 {topics.flatMap(t=>t.pair).map(w=><div key={w}><b>{w}</b>{modes.map((m,i)=><span key={m}>{['屏幕','实物','两步'][i]} {count(w,i)}</span>)}</div>)}</details>
}
export function FamilyReport(){return <div className="stationReport"><Stats log={load()}/></div>}
export function Family({exit,muted,enable}:{exit:()=>void,muted:boolean,enable:()=>void}){
 const [log,save]=useState(load),[topic,choose]=useState(()=>suggest(log,day()))
 const [mode,setMode]=useState(0),[step,setStep]=useState(-1),[deck,deal]=useState(()=>round(topic,0))
 const [status,phase]=useState('ready'),[help,assist]=useState(false),[warn,warning]=useState(false)
 const [demo,show]=useState(''),timer=useRef(0),lock=useRef(false)
 const t=topics[topic],q=deck[step],menu=step===-1,done=step===3
 const cancel=()=>{clearTimeout(timer.current);stop()}
 useEffect(()=>()=>cancel(),[])
 function speak(cue:string,next:string){
 cancel();if(muted)enable()
 lock.current=true;phase('busy')
 timer.current=window.setTimeout(()=>{stop();lock.current=false;show('');phase(next==='ready'?'error':next)},14000)
 play(cue,()=>{clearTimeout(timer.current);lock.current=false;show('');phase(next)})
 }
 function back(){
 cancel();lock.current=false;show('');phase('ready')
 if(menu)exit();else setStep(-1)
 }
 function go(i:number,list=deck){
 cancel();setStep(i);assist(false);show('')
 if(i===3){speak('byeBear','end');return}
 speak(list[i].cue,'ready')
 }
 function start(m:number){
 const list=round(topic,m);deal(list);setMode(m);go(0,list)
 }
 function record(result:EventRow['result']){
 const next=[...log,{day:day(),mode,target:q.target,result}].slice(-240)
 save(next)
 try{localStorage.setItem('lb:family',JSON.stringify({version:1,log:next}))}catch{warning(true)}
 }
 function pick(w:string){
 if(lock.current||status!=='ready')return
 if(w!==q.target){assist(true);speak(q.cue,'ready');return}
 record(help?'help':'solo');speak('word_'+w,'hit')
 }
 const answer=q?.answer.join('  →  ')
 return <section className="family">
 <div className="familyWrap">
 <header><button onClick={back}>‹ {menu?'首页':'选游戏'}</button><strong>{menu?'闪闪的亲子游戏':t.title}</strong><span>{menu?'Pip ★':done?'结束':(step+1)+' / 3'}</span></header>
 {warn&&<div role="alert">当前记录只能保留到退出页面。</div>}
 {menu?<><nav>{topics.map((x,i)=><button key={x.title} aria-pressed={topic===i} onClick={()=>{cancel();phase('ready');lock.current=false;show('');choose(i)}}>{x.title}</button>)}</nav>
 <div className="familyLine">先点图听一听，再选一种玩法。{muted?'点图或开始时会开启声音。':''}</div>
 <div className="familyCards">{t.pair.map(w=><button key={w} className={demo===w?'glow':''} onClick={()=>{show(w);speak('word_'+w,'demo')}}><WordArt i={words.indexOf(w)}/><span>▷　{w}</span></button>)}</div>
 <div className="familyLine">准备图卡{t.row}，或{t.prop}。每轮 3 题，随时可以停。</div>
 <div className="familyActions">{modes.map((m,i)=><button key={m} data-mode={i} onClick={()=>start(i)}>{m}　›</button>)}</div>
 <Stats log={log}/></>:done?<div className="familyEnd"><strong>闪闪，下次见！</strong>
 <div className="familyCards">{t.pair.map(w=><div key={w}><Sample word={w}/>{w}</div>)}</div>
 <div className="familyLine">{mode===0?'换成图卡或玩具，看看闪闪还能找到吗？':'今天可以休息啦。下次换个位置再试试。'}</div>
 <div className="familyActions"><button onClick={exit}>回首页</button>{mode===0&&<button onClick={()=>start(1)}>换成实物 ›</button>}<button onClick={back}>选游戏</button></div></div>:
 <><div className="familyLine">{modes[mode]}　{status==='busy'?'听一听…':status==='error'?'声音没有播完，请点重听。':!mode?status==='hit'?'找到了！':help?'再试试，看看亮起来的图。':'听完点一张图。':mode===2?'请闪闪按顺序指两次，再由家长核对。':'请闪闪指图卡或玩具，再由家长核对。'}</div>
 {!mode?<div className="familyCards">{q.options.map(w=><button key={w} data-pick={w} className={(help||status==='hit')&&w===q.target?'glow':''} disabled={status!=='ready'} onClick={()=>pick(w)}><Sample word={w}/>{status==='hit'&&w===q.target&&<span>✓ {w}</span>}</button>)}</div>:
 <div className="familyBoard">{status==='check'?<><strong>{answer}</strong><small>请家长记录这次表现。提醒过、示范过或重试后才选对，请选「有帮助」。</small></>:
 <><div className="radio" aria-hidden="true">♫</div><strong>看桌上的玩具或图卡</strong><small>图卡{t.row} · {step?'左右换一换，再指一指':'给闪闪一点时间，不用催'}</small></>}</div>}
 <div className="familyActions">{status==='hit'?<button onClick={()=>go(step+1)}>下一步 ›</button>:status==='check'?<>
 {['独立完成','有帮助'].map((v,i)=><button key={v} onClick={()=>{if(!lock.current){record(i?'help':'solo');go(step+1)}}}>{v}</button>)}</>:<>
 <button disabled={status==='busy'} onClick={()=>speak(q.cue,'ready')}>▷ 重听</button>
 {mode>0?<button disabled={status!=='ready'} onClick={()=>phase('check')}>已回应，核对答案</button>:<button disabled={status!=='ready'} onClick={()=>assist(true)}>提示</button>}</>}
 {status!=='hit'&&<button disabled={status==='busy'} onClick={()=>go(step+1)}>跳过</button>}</div>
 {status==='check'&&<div className="familyLine">{lines[q.cue]}</div>}</>}
 </div></section>
}
