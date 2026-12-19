import {PipSettings} from "./pip"
import {TodayReport} from "./outings"
import {FamilyReport} from "./family"
import {Backup} from "./study"
import {useState} from 'react'
import {words,names,chinese,day,stages,queue,readBook} from './memory.mjs'
import {startSound,play,stop,configure,speechSettings} from './sound'
import {readStats} from './lesson.mjs'
import {WordArt} from './choice'
type Props={book:ReturnType<typeof readBook>,stats:ReturnType<typeof readStats>,saved:boolean,report:boolean,close:()=>void,star:(w:string)=>void,start:(list:string[])=>void,mute:boolean}
export function Book({book,stats,saved,report,close,star,start,mute}:Props){
 const [prefs,setPrefs]=useState(speechSettings)
 const [saveVoice,voiceSaved]=useState(true)
 function adjust(pace:number,echo:boolean,test:string){
 const next={pace,echo}
 setPrefs(next);setPlaying('')
 voiceSaved(configure(next))
 if(!mute)play(test)
 }
 const [tab,setTab]=useState(report?2:0)
 const today=day(),due=queue(book,today),stars=words.filter(w=>book[w].star)
 const [topic,filter]=useState(0)
 const list=tab===1?stars:topic===1?words.slice(0,8):topic===2?words.slice(8,12):topic===3?words.slice(12,16):topic===4?words.slice(16,18):topic===5?words.slice(18,20):topic===6?words.slice(20,22):topic===7?words.slice(22,24):topic===8?words.slice(24,26):topic===9?words.slice(26,28):topic===10?words.slice(28,30):topic===11?words.slice(30):words
 const review=tab===1?stars:due.slice(0,3)
 const [playing,setPlaying]=useState('')
 function listen(w:string){
 if(mute)return
 startSound();setPlaying(w);play('word_'+w,()=>setPlaying(''))
 }
 function next(w:string){
 const days=book[w].due-today
 return days<=0?(book[w].due?'待复习':'待练习'):days===1?'明天':days+' 天后'
 }
 return <aside className="veil" onPointerDown={e=>e.stopPropagation()}>
 <section className="book" role="dialog" aria-label="学习记录">
 <header>{tab===2?'闪闪的学习记录':'闪闪的单词本'}<button aria-label="关闭记录" onClick={()=>{stop();close()}}>×</button></header>
 <nav>{['全部 '+words.length,'★ 收藏 '+stars.length,'学习记录'].map((t,i)=><button key={i} aria-pressed={tab===i} onClick={()=>{stop();setPlaying('');setTab(i)}}>{t}</button>)}</nav>
 {tab===2&&<div className="voicePrefs">
 <div><b>Pip 的声音</b><small>点语速试听同一句英语</small></div>
 <div className="tempos">{['启蒙慢读','轻松慢读'].map((t,i)=><button key={t} aria-pressed={prefs.pace===i} onClick={()=>adjust(i,prefs.echo,'practiceVoice')}>{t}</button>)}</div>
 <button className="echoWord" aria-pressed={prefs.echo} onClick={()=>adjust(prefs.pace,!prefs.echo,'word_excavator')}>{prefs.echo?'✓ ':''}跟读两遍</button>
 <small>{prefs.echo?'点单词卡会读两遍，中间留 1.8 秒给闪闪跟读。':'开启跟读后，单词卡会自动再读一遍。'}{!saveVoice&&' 此设置仅本次有效。'}</small>
 </div>}
 <div className="daily"><div><b>{tab===1?'我的收藏':'今日待练'} · {tab===1?stars.length:due.length} 词</b>
 <small>{mute?'请先开启声音':tab===1?'点星星可取消收藏':due.length?'先复习到期词，每轮最多 3 词':'今天的计划已完成'}</small></div>
 <button className="reviewNow" disabled={mute||!review.length} onClick={()=>start(review)}>▶ {tab===1?'练收藏':'跟 Pip 练'}</button></div>
 {!saved&&<div role="status">浏览器无法保存，记录仅本次有效。</div>}
 {tab===2&&<><PipSettings/><TodayReport/><FamilyReport/><Backup/></>}
 {tab===0&&<div className="topicBar">{['全部','工地','发电站','日常','颜色','大小','数量','绿黄','满和空','幼儿园','恐龙','游乐场'].map((t,i)=><button key={i} aria-pressed={topic===i} onClick={()=>{stop();setPlaying('');filter(i)}}>{t}</button>)}{topic>0&&<button disabled={mute} onClick={()=>start(list)}>▶ 练本组</button>}</div>}
 {tab===2&&[['book','ball','classroom','share'],['head','tail','body','assemble']].map(([a,b,x,y],j)=>[a,b].some(w=>stats[w].heard||stats[w].visual)&&<div key={a} className="stationReport"><b>{j?'恐龙公园 · 认部位再拼骨架':'幼儿园 · 认物品再分享'}</b>
 <div>{[a,b].map(w=><div key={w}><strong>{w}</strong>{[x,y].map((k,i)=>{
 const solo=stats[w][k+'solo'],total=solo+stats[w][k+'help']
 return <span key={k}>{i?j?'拼装':'分享':'指认'} {total?solo+'/'+total:'待练'}</span>
 })}</div>)}</div><small>独立次数 / 有声听辨完成次数，示范与自由跟读不计入。</small></div>)}
 {tab===2&&['full','empty'].some(w=>stats[w].heard||stats[w].visual)&&<div className="stationReport"><b>小港口 · 满的，还是空的？</b>
 <div>{['full','empty'].map(w=><div key={w}><strong>{w}</strong>{['Crate','Bucket'].map((k,j)=>{
 const solo=stats[w][k+'solo'],total=solo+stats[w][k+'help']
 return <span key={k}>{j?'桶':'货箱'} {total?solo+'/'+total:'待练'}</span>
 })}</div>)}</div>
 <small>独立次数 / 有声听辨完成次数。用两只一样的杯子，一只装满，一只留空。说 “Find the empty cup.”，换个位置再试。</small></div>}
 {tab===2&&[['one','two','Fruit','Case','Bag'],['green','yellow','Luggage','Jet','Carton']].map(([a,b,...ctx],i)=>[a,b].some(w=>ctx.some(k=>stats[w][k+'solo']||stats[w][k+'help']))&&<div key={a} className="stationReport">
 <b>{i?'机场 · 换个物体认颜色':'火车站和机场 · 换个物体数一数'}</b>
 <div>{[a,b].map(w=><div key={w} style={{gridTemplateColumns:'1fr repeat(3,1.3fr)'}}><strong>{w}</strong>{ctx.map((k,j)=>{
 const solo=stats[w][k+'solo'],total=solo+stats[w][k+'help']
 return <span key={k}>{(i?['行李','飞机','箱子']:['苹果','箱子','行李'])[j]} {total?solo+'/'+total:'待练'}</span>
 })}</div>)}</div><small>独立答对次数 / 有声听辨完成次数。重播同一题只记一次完成。</small></div>)}
 {tab===2&&['big','small','red','blue'].some(w=>['pot','pick','can','basket'].some(k=>stats[w][k+'solo']||stats[w][k+'help']))&&<div className="stationReport">
 <b>农场 · 从花盆到苹果</b>
 <div>{['big','small','red','blue'].map((w,i)=><div key={w}><strong>{w} · {['大','小','红','蓝'][i]}</strong>
 {(i<2?['pot','pick']:['can','basket']).map((k,j)=>{
 const solo=stats[w][k+'solo'],total=solo+stats[w][k+'help']
 return <span key={k}>{(i<2?['花盆','苹果']:['水壶','果篮'])[j]}　{total?solo+' / '+total:'待练'}</span>
 })}</div>)}</div>
 <small>独立答对次数 / 有声听辨次数。用两个大小不同的同色玩具，说 “Find the small one.”，再换位置试一试。</small>
 </div>}
 {tab===2&&<div className="stationReport">
 <b>消防站 · 换个物体，还听得懂吗？</b>
 <div>{['red','blue'].map(w=><div key={w}><strong>{w==='red'?'🔴 red':'🔵 blue'}</strong>
 {['ball','flower'].map(k=>{
 const solo=stats[w][k+'solo'],total=solo+stats[w][k+'help']
 return <span key={k}>{k==='ball'?'彩球':'花朵'}　{total?solo+' / '+total:'待练'}</span>
 })}</div>)}</div>
 <small>独立答对次数 / 有声听辨次数。示范、静音和单词卡不计入这里。<br/>在家试试把红蓝两件玩具换个位置，说 “Find red.”，等闪闪自己选。</small>
 </div>}
 {tab===2?<><table><thead><tr>{['词汇','听完','独立','辅助','其他','熟悉度','下次'].map(t=><th key={t}>{t}</th>)}</tr></thead>
 <tbody>{words.map((w,i)=><tr key={w}><th>{names[i]} <small>{chinese[i]}</small></th>{['heard','solo','help','visual'].map(k=><td key={k}>{stats[w][k]}</td>)}<td>{stages[book[w].level]}</td><td>{next(w)}</td></tr>)}</tbody></table>
 <div className="note">统计听一听、单词本和消防站、农场、火车站、机场、港口、幼儿园和恐龙公园的听辨练习。示范和驾驶任务不计分。听完含重播。完整听完、首次答对且没看提示记为独立。重试或提示记为辅助，静音或未听完优先记为其他。<br/>到期后独立完成，间隔依次为 1、3、7、14 天。辅助完成明天再练。熟悉度仅供观察，旧版次数保留，复习从本版开始。记录仅保存在当前浏览器。</div></>:
 <div className="cards">{list.map(w=>{
 const i=words.indexOf(w)
 return <div className="wordCard" key={w}>
 <button className="hear" disabled={mute} aria-label={'听 '+names[i]} aria-pressed={playing===w} onClick={()=>listen(w)}>
 <span><WordArt i={i}/></span>
 <div>{names[i]}<small>{chinese[i]} · {next(w)}</small></div></button>
 <button className="star" aria-label={'收藏 '+names[i]} aria-pressed={book[w].star} onClick={()=>star(w)}>{book[w].star?'★':'☆'}</button></div>
 })}{!list.length&&<p>在「全部」里点 ☆，把喜欢的词放进来。</p>}</div>}
 </section></aside>
}
