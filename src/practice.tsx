import {useRef,useState,useEffect} from 'react'
import {Book} from './book'
import {Toy,WordArt} from './choice'
import {choices} from './road.mjs'
import {words as lexicon,readBook,record,fleetWords,names} from './memory.mjs'
import {discoveryWords} from './discovery.mjs'
import {fill} from './harbor.mjs'
import {numbers,airportColors} from './cargo.mjs'
import {sizes} from './orchard.mjs'
import {colors} from './rescue.mjs'
import {pictureSet,pictureWords,questions,request,readStats,score,objectAt} from './lesson.mjs'
import {lines,play,startSound,stop} from './sound'

const spots:Record<string,number[]>={truck:[790,353],excavator:[172,327],sand:[460,438],up:[460,297],down:[460,297]}
const blank=()=>({pics:[] as string[],words:[] as string[],order:choices(),custom:false,n:0,errors:0,hint:false,heard:false,silent:false,wait:false,pass:false,finish:false})
const paths={
 listen:'M3 14v-3a9 9 0 0118 0v3 M3 12h4v8H5a2 2 0 01-2-2z M21 12h-4v8h2a2 2 0 002-2z',
 chart:'M4 19V9 M12 19V4 M20 19v-6',
 hint:'M9 21h6 M9 17c0-3-4-4-4-8a7 7 0 1114 0c0 4-4 5-4 8z',
 close:'M5 5l14 14M19 5L5 19',
 replay:'M4 10a8 8 0 118 10M4 4v6h6',
}
export function Icon({id}:{id:keyof typeof paths}){
 return <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d={paths[id]}/></svg>
}
export function usePractice(){
 const [q,set]=useState(blank),[report,show]=useState(false)
 const [book,updateBook]=useState(readBook),[library,openBook]=useState(false)
 function edit(w:string,value:typeof book[string]){
 const next={...book,[w]:value}
 updateBook(next)
 try{localStorage.setItem('lb:book:1',JSON.stringify(next))}catch{saved.current=false}
 }
 function encounter(w:string){
 if(book[w])edit(w,{...book[w],seen:book[w].seen+1})
 }
 const mutedNow=useRef(false)
 const stats=useRef(readStats()),saved=useRef(true)
 const ref=useRef(q),timer=useRef(0)
 function patch(o:Partial<typeof q>){set(ref.current={...ref.current,...o})}
 function clear(){clearTimeout(timer.current);stop()}
 useEffect(()=>()=>clear(),[])
 function remember(w:string,k:string){
 stats.current[w][k]++
 try{localStorage.setItem('lb:english:1',JSON.stringify(stats.current))}catch{saved.current=false}
 }
 function replay(muted:boolean){
 const r=ref.current,w=r.words[r.n]
 if(!w||r.wait||r.finish||muted)return
 startSound()
 play(request(w),()=>{
 if(ref.current.words!==r.words||ref.current.n!==r.n||ref.current.wait)return
 remember(w,'heard');patch({heard:true})
 })
 }
 function begin(muted=false,list?:string[]){clear();const words=list||questions();mutedNow.current=muted;startSound();patch({...blank(),silent:muted,words,pics:pictureSet(words[0]),custom:!!list});replay(muted)}
 function exit(){clear();patch(blank())}
 function unmute(){mutedNow.current=false;replay(false)}
 function silence(){mutedNow.current=true;stop();patch({silent:true})}
 function hint(){if(!ref.current.wait)patch({hint:true})}
 function answer(choice:string,muted:boolean){
 const r=ref.current,w=r.words[r.n]
 if(!choice||r.wait||r.finish)return
 const pass=choice===w
 clear()
 if(pass){
 const result=score({...r,silent:r.silent||muted})
 remember(w,result);edit(w,record(book[w],result))
 }
 patch({pass,wait:true,errors:r.errors+Number(!pass)})
 const next=()=>{
 clearTimeout(timer.current)
 if(!pass){patch({wait:false,hint:r.hint||r.errors>=1});replay(mutedNow.current);return}
 if(r.n===r.words.length-1){patch({finish:true,wait:false});if(!mutedNow.current)play('shanListen');return}
 patch({...blank(),silent:mutedNow.current,words:r.words,n:r.n+1,pics:pictureSet(r.words[r.n+1]),custom:r.custom})
 replay(mutedNow.current)
 }
 // If audio is unavailable, or a parent mutes mid-feedback, keep the round usable.
 timer.current=window.setTimeout(next,muted?700:5200)
 if(!muted)play(pass?'yes':'again',()=>{
 clearTimeout(timer.current)
 timer.current=window.setTimeout(next,280)
 })
 }
 const active=q.words.length>0,word=q.words[q.n],action=word==='up'||word==='down',fleet=fleetWords.includes(word),picture=pictureWords.includes(word)||colors.includes(word)||sizes.includes(word)||numbers.includes(word)||airportColors.includes(word)||fill.includes(word)||discoveryWords.includes(word)||word==='slide'||word==='swing'
 function click(x:number,y:number,mute:boolean){
 if(action){if(!q.wait)hint();return}
 answer(objectAt(x,y),mute)
 }
 function panel(mute:boolean,enter:()=>void){
 const r=spots[word]||[0,0]
 if(report||library)return <Book book={book} stats={stats.current} report={report} saved={saved.current} mute={mute}
 close={()=>{show(false);openBook(false)}} star={w=>edit(w,{...book[w],star:!book[w].star})}
 start={list=>{show(false);openBook(false);enter();begin(mute,list)}}/>
 if(!active)return null
 if(q.finish)return <aside className="veil"><section className="win"><strong>★ ★ ★</strong><header>Great work, Shanshan!</header><div className="choices"><button onClick={exit}>自由玩</button><button onClick={()=>begin(mute,q.custom?q.words:undefined)}>再听一轮</button>{q.custom&&<button onClick={()=>{exit();openBook(true)}}>单词本</button>}</div></section></aside>
 return <>
 {picture&&<div className="pick reviewPick" onPointerDown={e=>e.stopPropagation()}>
 {q.pics.map(w=><button key={w} data-word={w} className={(q.hint||q.pass)&&w===word?'suggest':''} disabled={q.wait} onClick={()=>answer(w,mute)}><WordArt i={lexicon.indexOf(w)}/>{names[lexicon.indexOf(w)]}</button>)}
 </div>}
 {fleet&&<div className="pick reviewPick" onPointerDown={e=>e.stopPropagation()}>
 {q.order.map(i=><button key={i} data-pick={i} className={(q.hint||q.pass)&&word===fleetWords[i]?'suggest':''} disabled={q.wait} onClick={()=>answer(fleetWords[i],mute)}><Toy i={i}/>{names[5+i]}</button>)}
 </div>}
 <div className="steps"  aria-label={'第'+(q.n+1)+'题'}>{q.words.map((w,i)=><i key={w} className={i<q.n||i===q.n&&q.pass?'ok':i===q.n?'now':''}/>)}</div>
 {!picture&&!fleet&&q.hint&&!q.pass&&<div className="screen"><div className={'ring '+word} style={{left:r[0]/10+'%',top:r[1]/6+'%'}}>{action?<span>{word==='up'?'↑':'↓'}</span>:null}</div></div>}
 <button className="hint" onClick={hint} disabled={q.wait} aria-label="Pip 示范"><Icon id="hint"/></button>
 <button className={'phrase '+(q.pass?'good':'')} aria-label="重听指令" onClick={()=>replay(mute)}><Icon id={q.wait?'listen':'replay'}/>{q.wait?lines[q.pass?'yes':'again']:lines[request(word)]}</button>
 </>
 }
 function station(w:string,k:string,context?:string){
 if(context&&(k==='solo'||k==='help'))stats.current[w][context+k]++
 remember(w,k)
 if(k!=='heard')edit(w,record(book[w],k))
 }
 return {station,q,active,word,action,answer,begin,exit,panel,report:report||library,show,openBook,encounter,click,replay,silence,unmute}
}
