import {dayState,advanceDay,actions,routines} from './day.mjs'
import {loadHouse,finishHouse,tasks,roofs} from './house.mjs'
import {jobs,loadRoad} from './road.mjs'
import {Highway} from './highway'
import {useRef,useState} from 'react'
import {levels,loadWins,advance,instruction,bay,rockPos,pickRock} from './chapter.mjs'
import {objectAt} from './lesson.mjs'
import {play,stop,lines,startSound} from './sound'
import {Icon} from './practice'
import town from '../art/town.png?inline'
import home from '../art/home.png?inline'
import grass from '../art/map.png?inline'
const positions=[[14,40],[29,31],[44,39],[59,30],[75,38],[85,61],[70,73],[54,65],[38,74],[21,63]]
const targets:Record<string,number[]>={truck:[755,360],excavator:[165,296],dig:[465,410],up:[460,282],down:[460,350],pour:[678,255]}
function fresh(id=0){
 return {id,n:0,flip:Math.random()<.5,hint:false,bad:0,done:false,used:[] as number[],moving:-1,x:460,y:297,msg:'',pointer:-1,dx:0,dy:0}
}
export type Mission=ReturnType<typeof fresh>
export function useWorld(reset:()=>void,mute:boolean){
 const [page,route]=useState('home')
 const [second,switchChapter]=useState(false)
 const [homeData,saveHome]=useState(loadHouse)
 const [diary,saveDiary]=useState(dayState)
 const [fourth,setFourth]=useState(false)
 const [dayId,setDayId]=useState(31),[round,stepDay]=useState(0)
 function daily(id:number){
 setFourth(true);setThird(false);switchChapter(false)
 if(id<=0){go(id===0?'map':'city');return}
 if(id>Math.min(40,31+diary.count))return
 go('day');setDayId(id);stepDay(n=>n+1)
 speak(id===38?actions[diary.vehicle]:'d'+id)
 }
 function completeDay(option:number){
 const next=advanceDay(diary,dayId,option)
 saveDiary(next)
 try{localStorage.setItem('lb:routine',JSON.stringify(next))}catch{warn(true)}
 }
 const [third,setThird]=useState(false)
 const [room,setRoom]=useState(21),[visit,refreshRoom]=useState(0)
 function completeHome(id:number,color:number){
 const next=finishHouse(homeData,id,color)
 saveHome(next)
 try{localStorage.setItem('lb:house',JSON.stringify(next))}catch{warn(true)}
 }
 function build(id:number){
 setFourth(false);setThird(true)
 if(id<=0){go(id===0?'map':'city');return}
 if(id>21+homeData.count)return
 setRoom(id);refreshRoom(v=>v+1);go('house')
 speak(id===31?'myHouse':'h'+id)
 }
 const [road,setRoad]=useState<number[]>(loadRoad)
 function completeRoad(id:number){
 const next=road.slice();next[id-11]++;setRoad(next)
 try{localStorage.setItem('lb:ch2',JSON.stringify(next))}catch{warn(true)}
 }
 const [wins,record]=useState<number[]>(loadWins)
 const ref=useRef(fresh()),[,refresh]=useState(0)
 const timer=useRef(0)
 const render=()=>refresh(v=>v+1)
 const mission=ref.current
 const [volatile,warn]=useState(false)
 function speak(key:string){if(!mute){startSound();play(key)}}
 function go(name:string,id=0){
 clearTimeout(timer.current);stop();reset()
 ref.current=fresh(id);route(name);render()
 if(id)speak(instruction(id,0))
 if(name==='city')speak('shanTown')
 }
 function open(id:number){go('mission',id)}
 function replay(){const m=ref.current;if(!m.done)speak(instruction(m.id,m.n))}
 function hint(){ref.current.hint=true;render();replay()}
 function answer(choice:string){
 const m=ref.current
 if(m.done||!m.id)return
 const a=advance(m.id,m.n,choice)
 clearTimeout(timer.current)
 if(!a.correct){
 m.bad++;m.hint=m.bad>=2||m.hint;m.msg='again'
 const retry=()=>{m.msg='';render();replay()}
 timer.current=window.setTimeout(retry,mute?950:5200)
 if(!mute)play('again',()=>{clearTimeout(timer.current);timer.current=window.setTimeout(retry,300)})
 }else{
 m.bad=0;m.hint=false;m.msg='';m.n=a.n;m.done=a.done
 if(m.id===9)speak(['one','two','three'][m.n-1])
 if(m.done){
 const saved=wins.slice();saved[m.id-1]++
 record(saved)
 try{localStorage.setItem('lb:ch1',JSON.stringify(saved))}catch{warn(true)}
 if(m.id!==9)speak('shanWin')
 }else if(m.id!==9&&m.n<2)replay()
 }
 render()
 }
 function down(x:number,y:number,p:number){
 const m=ref.current
 if(m.pointer!==-1||m.done||m.n===2&&m.id===10)return
 if(Math.hypot(x-135,y-500)<74){replay();return}
 if(m.id===1||m.id===2){
 const obj=objectAt(x,y);if(obj)answer(obj)
 }else if([6,7,8].includes(m.id)){
 const list=bay(m.id,m.flip)
 const col=Math.floor(x*list.length/1000)
 const center=(col+.5)*1000/list.length
 if(y>(m.id===6?195:257)&&y<485&&Math.abs(x-center)<(m.id===6?217:159))answer(list[col])
 }else if(m.id===4||m.id===9){
 const i=pickRock(x,y,m.used,m.id===4?1:3)
 if(i<0){hint();return}
 m.pointer=p;m.moving=i;m.x=x;m.y=y;render()
 }else if(Math.hypot(x-m.x,y-m.y)<86){
 m.pointer=p;m.dx=m.x-x;m.dy=m.y-y
 }else hint()
 }
 function move(x:number,y:number,p:number){
 const m=ref.current
 if(m.pointer!==p||m.moving<0)return
 m.x=x;m.y=y
 if(x>=560&&x<=850&&y>=160&&y<=399){
 m.used.push(m.moving);m.pointer=-1;m.moving=-1
 answer('rock')
 }
 render()
 }
 function release(p:number){
 if(ref.current.pointer===p){ref.current.pointer=-1;ref.current.moving=-1;render()}
 }
 function panel(enter:(id:number)=>void,bridge:React.ReactNode){
 const ch4=fourth&&page==='map'
 const ch3=third&&page==='map',ch2=!ch3&&second&&page==='map'
 const marks=ch4?routines.map((_,i)=>Number(i<diary.count)):ch3?tasks.map((_,i)=>Number(i<homeData.count)):ch2?road:wins
 const done=marks.filter(Boolean).length
 const bg={backgroundImage:'url('+grass+')'}
 const back=<button className="back" aria-label="首页" onClick={()=>go('home')}>⌂</button>
 if(page==='home')return <section className="landing" style={{backgroundImage:'url('+home+')'}}>
 <div className="brand"><h1>Little<br/><em>Builders</em></h1></div>
 <div className="dock"><button onClick={()=>go('free')}>自由施工</button><button className="primary" onClick={()=>go('map')}>▶　去闯关</button><button onClick={()=>go('city')}>我的城市</button></div></section>
 if(page==='map'||page==='city')return <section className="atlas" style={bg}>{back}
 <div className="sign"><small>{page==='city'?'闪闪的小镇':ch4?'第四章　闪闪的一天':ch3?'第三章　给闪闪盖房子':ch2?'第二章　一起修公路':'第一章　挖掘机工地'}</small><strong>{done} / 10</strong></div>
 <button className="switch" onClick={()=>go(page==='city'?'map':'city')}>{page==='city'?'去闯关':'我的城市'}</button>
 <svg viewBox="0 0 1000 600" preserveAspectRatio="none" className="trail"><g fill="none" strokeLinecap="round">{['#fff0bd','#c48c51','#ffe4a7'].map((c,i)=><path key={c} d="M140 240 Q215 135 290 186 T440 234 C490 238 534 153 590 180 S700 237 750 228 C871 210 942 316 850 366 Q775 476 700 438 T540 390 Q450 385 380 444 T210 378" stroke={c} strokeWidth={[49,39,5][i]} strokeDasharray={i===2?'11 14':undefined}/>)}</g></svg>
 {page==='city'&&road[9]>0&&<Highway/>}
 {positions.map(([x,y],i)=><button key={i} disabled={ch4&&i>diary.count||ch3&&i>homeData.count} aria-label={ch4?(31+i)+routines[i]:ch3?(i+21)+tasks[i]:ch2?(11+i)+' '+jobs[i][0]:'1-'+(i+1)+' '+levels[i][0]} className={'pin '+(marks[i]?'passed':'')+(page==='city'?' city':'')} style={{left:x+'%',top:y+'%'}} onClick={()=>ch4?daily(i+31):ch3?build(i+21):ch2?enter(i+11):(setFourth(false),setThird(false),switchChapter(false),open(i+1))}>
 {page==='map'?(ch4?31:ch3?21:ch2?11:1)+i:wins[i]?<i style={{backgroundImage:"url("+town+")",backgroundPosition:(i%5)*25+"% "+(i<5?0:100)+"%"}}/>:'＋'}
 {marks[i]>0&&page==='map'&&<b>✓</b>}<span>{ch4?routines[i]:ch3?tasks[i]:ch2?jobs[i][0]:levels[i][page==='city'?2:0]}</span></button>)}
 {page==='city'&&homeData.count===10&&<button className="townHome" aria-label="进入闪闪的新家" onClick={()=>build(31)}>
 <svg viewBox="0 0 130 105" stroke="#644735" strokeWidth="3" strokeLinejoin="round">
 <ellipse cx="65" cy="94" rx="57" ry="9" fill="#76be42"/>
 <path d="M17 49L65 15L113 49V94H17Z" fill="#ffda8d"/>
 <path d="M90 31V13H103V45" fill="#e4794b"/>
 <path d="M5 46L65 5L125 46L120 58L65 21L10 58Z" fill={roofs[homeData.roof]}/>
 <rect x="29" y="56" width="27" height="37" rx="3" fill="#14928c"/>
 <circle cx="49" cy="76" r="3" fill="#ffd644" stroke="none"/>
 <path d="M67 57H101V82H67Z M84 57V82 M67 69H101" fill="#7adbee" stroke="white"/>
 <circle cx="65" cy="40" r="7" fill="#92e2fb"/>
 </svg></button>}
 <div className="chapterBar">
 <button className="chapters" onClick={()=>{setFourth(false);setThird(false);switchChapter(page==='city'||!ch2);go('map')}}>{page==='city'?'修公路':ch2?'‹ 第一章　挖掘机':'第二章　修公路'}</button>
 {page==='city'?<button className="myHouse" onClick={()=>build(homeData.count+21)}><span style={{color:roofs[homeData.roof]}}>⌂</span> {homeData.count===10?'回闪闪的家':homeData.count?'继续盖房子':'盖房子'}</button>:
 <button className="third" onClick={()=>{setFourth(false);setThird(!ch3);switchChapter(false)}}>{ch3?'‹ 第一章　挖掘机':'第三章　盖房子 ›'}</button>}
 <button className="fourth" onClick={()=>{if(page==='city')daily(diary.count===10?31:31+diary.count);else{setFourth(!ch4);setThird(false);switchChapter(false)}}}>{page==='city'?'闪闪的一天':ch4?'‹ 第一章　挖掘机':'第四章　闪闪的一天'}</button>{bridge}
 </div></section>
 if(page!=='mission')return null
 const m=mission,row=levels[m.id-1],choice=row[3+m.n]
 const list=bay(m.id,m.flip)
 const spot=choice==='down'?[460,230]:targets[choice]||(choice==='rock'?rockPos([0,1,2].find(i=>!m.used.includes(i))||0):[(list.indexOf(choice)+.5)*1000/list.length,342])
 return <>
 <button aria-label="返回地图" onClick={()=>go('map')}>‹</button>
 <div className="sign task"><small>1-{m.id}　{row[0]}</small><strong>{Math.min(m.n+1,row.length-3)} / {row.length-3}</strong></div>
 {!m.done&&m.msg!=='drive'&&<>
 <button className="phrase" onClick={replay}><Icon id="replay"/>{lines[m.msg||instruction(m.id,m.n)]}</button>
 <button className="hint" aria-label="提示" onClick={hint}><Icon id="hint"/></button>
 {m.hint&&<div className="screen"><div className={'ring '+choice} style={{left:spot[0]/10+'%',top:spot[1]/6+'%'}}>{['up','down','rock','dig','pour'].includes(choice)&&<span>{choice==='up'?'↑':choice==='rock'||choice==='pour'?'↗':'↓'}</span>}</div></div>}
 </>}
 {m.done&&<aside className="veil"><section className="win"><strong>★ ★ ★</strong><header>{m.id===9?'One, two, three!':'Well done, Shanshan!'}</header><div className="note">{row[2]} · 已建成　完成 {wins[m.id-1]} 次{volatile&&'（仅本次有效）'}</div>
 <div className="choices"><button onClick={()=>go('map')}>地图</button><button onClick={()=>open(m.id)}>重玩</button><button onClick={()=>m.id===10?go('city'):open(m.id+1)}>{m.id===10?'看城市':'下一关'}</button></div></section></aside>}
 </>
 }
 return {openRoad:()=>{setFourth(false);setThird(false);switchChapter(true);go('map')},daily,diary,dayId,round,completeDay,homeData,visit,room,build,completeHome,total:diary.count+homeData.count+[...wins,...road].filter(Boolean).length,built:road[9]>0,page,go,completeRoad,volatile,mission,panel,answer,down,move,release,replay,render}
}
