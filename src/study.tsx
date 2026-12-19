import {useEffect,useState,useMemo,useRef} from 'react'
import {bands,themes,pairs,sounds,pictures,stories,orderLine,normalize,route,shuffle,academyData,recommend} from './academy.mjs'
import {words,readBook,day} from './memory.mjs'
import {readStats} from './lesson.mjs'
import {snapshot,verify,restoreSnapshot} from './backup.mjs'
import {WordArt} from './choice'
import {lines,play,stop} from './sound'

export function Backup(){
 const records=Object.entries(read() as Progress)
 const drafts=records.filter(([k,row])=>k.startsWith('5-')&&row.draft)
 const [file,set]=useState(''),[msg,note]=useState('')
 function download(){
 try{
 const text=snapshot(localStorage)
 if(!Object.keys(JSON.parse(text).data).length){note('还没有可备份的进度。');return}
 const url=URL.createObjectURL(new Blob([text],{type:'application/json'}))
 const a=document.createElement('a');a.href=url;a.download='Shanshan-'+new Date().toISOString().slice(0,10)+'.json'
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
 note('请保管好下载的文件，里面有学习记录和写作内容。')
 }catch{note('浏览器无法导出，请检查存储设置。')}
 }
 return <><div className="stationReport"><b>成长教室 · 已练 {records.length} / 72</b>
 <small>按练习次数统计。跟读由孩子自己标记，路线说明请亲子一起读。</small>
 <details><summary>查看分组记录与写作</summary>
 {bands.map((name,i)=>{
 const rows=records.filter(([k])=>k.startsWith(i+'-')).map(([,r])=>r)
 return <small key={name}>{name}　未用提示 {rows.reduce((a,r)=>a+r.solo,0)}　有帮助 {rows.reduce((a,r)=>a+r.help,0)}　标记跟读 {rows.filter(r=>r.spoken).length} 题</small>})}
 {drafts.map(([k,row])=><div key={k} style={{overflowWrap:'anywhere'}}>{themes[Number(k.slice(2))]} · {row.draft}</div>)}</details></div>
 <div className="stationReport vault"><b>家庭存档</b>
 <button onClick={download}>导出进度</button><label>导入备份<input type="file" accept=".json,application/json" onChange={async e=>{
 const f=e.target.files?.[0];e.target.value='';if(!f)return
 set('')
 try{if(f.size>1500000)throw Error();const text=await f.text();const d=verify(text);set(text);note('识别到 '+Object.keys(d).length+' 项存档。恢复会覆盖本机游戏进度，请先导出当前记录。')}
 catch{note('文件不符合游戏存档格式，当前进度未变。')}
 }}/></label>
 <small>{msg||'在同一设备或另一台 iPad 上恢复小镇进度。仅导入自己保存的文件。'}</small>
 {file&&<><button onClick={()=>{try{restoreSnapshot(localStorage,file);location.reload()}catch{note('无法恢复，请检查浏览器存储空间。')}}}>确认覆盖并刷新</button><button onClick={()=>{set('');note('已取消')}}>取消</button></>}</div></>
}
function read(){
 try{return academyData(localStorage.getItem('lb:academy'))}catch{return academyData('{}')}
}
type Progress=Record<string,{solo:number,help:number,last:number,draft:string,spoken:boolean}>
export function Academy({exit,mute,start}:{exit:()=>void,mute:boolean,start:(w:string[])=>void}){
 const [band,level]=useState(0),[unit,open]=useState(-1),[progress,save]=useState<Progress>(()=>read() as Progress)
 const [warn,failed]=useState(false)
 const focus=useMemo(()=>recommend(readBook(),readStats()),[])
 const id=band+'-'+unit
 function record(help:boolean,draft:string,spoken:boolean){
 const prev=progress[id]||{solo:0,help:0}
 const next={...progress,[id]:{solo:prev.solo+Number(!help),help:prev.help+Number(help),last:day(),draft,spoken:spoken||!!prev.spoken}}
 save(next)
 try{localStorage.setItem('lb:academy',JSON.stringify(next))}catch{failed(true)}
 }
 function leave(){stop();if(unit>=0)open(-1);else exit()}
 return <section className="academy">
 <div className="studyPanel">
 <div className="campHead"><button onClick={leave}>‹ {unit<0?'首页':'课程'}</button><strong>闪闪的成长教室</strong><span>{Object.keys(progress).length} / 72</span></div>
 {warn&&<p>进度只在本次页面内有效。</p>}
 {unit<0?<><div className="pipPlan"><span>★ Pip 推荐</span>
 <div>{focus.map(f=><div key={f.w}>{f.w}<small>{f.reason}</small></div>)}</div>
 <button disabled={mute} onClick={()=>start(focus.map(f=>f.w))}>{mute?'请先开声音':'练这三个词 ›'}</button></div>
 <div className="bandRow">{bands.map((b,i)=><button key={b} aria-pressed={i===band} onClick={()=>level(i)}>{b}</button>)}</div>
 <p>{['听 First 和 Then，按顺序点两张图。','听 Pip 读故事，点故事里提到的图片。','听开头发音，找出同音开头的词，再依次拼写。','自己读两句故事，找出答案。需要时可以听 Pip 读。','读工单，算一算还缺多少，用英语写下数量和物品。','选择更短或更快的路线，用英语解释理由。'][band]}</p>
 <div className="unitGrid">{themes.map((s,i)=>{
 const r=progress[band+'-'+i]
 return <button key={s} data-unit={i} onClick={()=>open(i)}><small>{r?'✓ 已练习':String(i+1).padStart(2,'0')}</small>{band===0?['卡车与沙','红蓝','早餐','苹果和水','满和空','绿黄','书和球','头和尾巴','一和二','大和小','上下','风和水'][i]:band===2?pictures[i]:s}</button>
 })}</div><small>各组可自由选择。练习完成只记录尝试，不代表掌握。Pip 根据本机的独立答对、提示和复习日期选词。</small></>:
 <Lesson key={id} i={unit} b={band} muted={mute} prev={progress[id]} record={record} next={()=>{stop();open(unit===11?-1:unit+1)}}/>}
 </div></section>
}
const panels=[
 ['🧸 truck','sand ➜ truck'],['〰️ 〰️','roller ━'],['🏠 blue','🚪 red'],['🧸 bread','🧸 milk'],
 ['🌉','truck 🌉'],['water 🌱','🌷'],['apple apple','🧸 apple'],['🚂 📦','📦 empty'],['✈️ green','🧳 yellow'],['🚢 📦 📦','full empty'],['🧸 ball','book ➜ 🧸'],['🥚 ⚡','🦕']
]
function picture(x:string){
 const w=({'🏖️':'sand','🚜':'roller','🚚':'truck','🔵':'blue','🟡':'yellow'} as Record<string,string>)[x]||x
 return words.includes(w)?<WordArt i={words.indexOf(w)}/>:x
}
function Comic({i}:{i:number}){
 return <div className="storyStrip">{panels[i].map((panel,j)=><div key={j}>{panel.split(' ').map((x,k)=><span style={{display:'contents'}} key={k}>{picture(x)}</span>)}</div>)}</div>
}
function Lesson({i,b,muted,prev,record,next}:{i:number,b:number,muted:boolean,prev?:Progress[string],record:(h:boolean,d:string,s:boolean)=>void,next:()=>void}){
 const [order]=useState(()=>Math.random()<.5?0:1)
 const [items]=useState(()=>shuffle(b===0?[...pairs[i],pairs[(i+3)%12][0]]:b===1?stories[i].slice(1,4):b===2?[...sounds[i]]:b===3?stories[i].slice(5,8):['A','B']))
 const [attempt,set]=useState<string[]>([]),[draft,write]=useState(''),[done,finish]=useState(false),[note,msg]=useState(''),[help,hint]=useState(false),[busy,wait]=useState(false),[spoken,say]=useState(false)
 const [match,matched]=useState(b!==2||muted)
 const [samples]=useState(()=>shuffle([i,(i+3)%12]))
 const [heard,mark]=useState<number[]>([])
 const timer=useRef(0)
 const pair=order?[...pairs[i]].reverse():pairs[i],story=stories[i],word=sounds[i],work=orderLine(i),r=route(i)
 const audio=b===0?'pair'+i+'_'+order:b===2?'phon'+word:'read'+i
 function listen(id=audio,option=-1){
 if(muted)return
 clearTimeout(timer.current);wait(true)
 if(b===3)hint(true)
 timer.current=window.setTimeout(()=>{wait(false);hint(true)},13500)
 play(id,()=>{clearTimeout(timer.current);wait(false);if(option>=0)mark(a=>[...new Set([...a,option])])})
 }
 useEffect(()=>{if(b<3)listen();return()=>{clearTimeout(timer.current);stop()}},[])
 function success(){
 record(help||muted&&b<3,draft,spoken);finish(true);msg('')
 if(!muted)play('smallWin')
 }
 function wrong(text:string){hint(true);msg(text)}
 function pick(x:string){
 if(done||busy)return
 const expected=b===0?pair[attempt.length]:b===1?story[1]:b===2?word[attempt.length]:b===3?story[5]:r.winner
 if(x!==expected){
 wrong(b===0?'再听一次，先找第一个。':b===2?'听一听下一个音，再试试。':b===5?'先把 B 的两段相加，再比较。':'再想想故事说了什么。')
 if(b===0){set([]);listen()}
 return
 }
 set([...attempt,x]);msg('')
 if(b===0&&attempt.length===0||b===2&&attempt.length<word.length-1||b===5)return
 success()
 }
 const example=r.unit==='km'?'Route '+r.winner+' is shorter because it is '+Math.min(r.direct,r.via)+' km instead of '+Math.max(r.direct,r.via)+' km.':r.example
 const answer=b===4?work.answer:b===5?example:b===0?pair.join(' → '):b===2?match?word:word+" · "+lines["match"+i]:b===3?story[5]:story[1]
 const input=<><textarea aria-label="英语作答" placeholder={b===4?'例如 two bags':'I would take route … because …'} maxLength={300} value={draft} onChange={e=>write(e.target.value)}/>
 <button className="submitStudy" onClick={()=>{
 if(b===4){
 if(![work.answer,work.alternate].includes(normalize(draft)))return wrong('再看看数量和单复数。需要时可以点提示。')
 }else if(!/[a-z]/i.test(draft)||draft.trim().split(/\s+/).length<4)return wrong('写一句英语，说明你的选择。')
 success()
 }}>{b===4?'核对工单':'保存说明'}</button></>
 return <div className="lesson" data-band={b}>
 <h2>{bands[b]} · {b===0?'First … Then …':b===2?pictures[i]:themes[i]}</h2>
 {b<4&&<button className="sayLine" disabled={muted||busy} onClick={()=>listen()}>{muted?'已静音':busy?'正在朗读…':'▷ 再听一次'}</button>}
 {b===0&&<p>{attempt.length?'Then …':'First …'}</p>}
 {b===1&&(done||help)&&<Comic i={i}/>}{b===1&&<p>{done||help?lines[audio]:'听故事，找出听到的物品。'}</p>}
 {b===2&&!match&&<div className="soundMatch"><p>听两个词，哪个和 {pictures[i]} 的开头发音一样？</p>
 {samples.map((x,j)=><button key={x} data-sample={x} disabled={busy} aria-pressed={heard.includes(x)} onClick={()=>listen('match'+x,x)}>▷ {j?'B':'A'} {heard.includes(x)?'✓':''}</button>)}
 {heard.length===2&&<div>{samples.map((x,j)=><button key={x} data-match={x} disabled={busy} onClick={()=>{
 if(x!==i){wrong('再听一听两个词的开头。');listen();return}
 matched(true);msg('');listen()
 }}>选 {j?'B':'A'}</button>)}</div>}</div>}
 {b===2&&match&&<p>{muted?'看图拼单词':lines['match'+i]+'　现在拼出图里的词。'}</p>}
 {b===2&&match&&<h2>{attempt.join(' ')} {'_ '.repeat(word.length-attempt.length)}</h2>}
 {b===3&&<><div className="passage">{lines[audio]}</div><h3>{story[4]}</h3></>}
 {b===4&&<div className="passage">{work.request} How many more do we need?</div>}
 {b===5&&<><div className="passage">Which route is {r.criterion}? Why?<br/>A　{r.direct} {r.unit}　　 B　{r.a} {r.unit} + {r.b} {r.unit}</div>
 {attempt.length>0&&!done&&<p>Route {r.winner} ✓　写下理由，再和家长讨论。</p>}</>}
 {match&&!done&&(b<4||b===5&&!attempt.length)&&<div className="studyChoices">{items.map((x:string)=><button key={x} data-value={x} disabled={busy||attempt.includes(x)} onClick={()=>pick(x)}>{b===0?<WordArt i={words.indexOf(x)}/>:b===1?picture(x):x}</button>)}</div>}
 {!done&&(b===4||b===5&&attempt.length>0)&&input}
 {note&&<p role="status">{note}</p>}
 {!done&&<button className="giveHint" onClick={()=>{hint(true);msg('参考　'+(match?answer:'选 '+(samples[0]===i?'A':'B')+'　'+answer))}}>提示</button>}
 {done&&<><h3>✓ {b===1?themes[i]:answer}</h3>
 {b===5&&<p>参考句供比较。路线已核对，你写的理由已保存，等家长一起读。</p>}
 {draft&&<p>我写的　{draft}</p>}
 <button className="submitStudy" onClick={next}>{i===11?'完成本组':'下一题 ›'}</button></>}
 {b<4&&!done&&<button onClick={()=>say(!spoken)}>{spoken?'✓ 已跟读':'我跟读了'}</button>}
 {prev?.draft&&!done&&<details><summary>上次写的内容</summary>{prev.draft}</details>}
 </div>
}
