// 两档配音的清单（声音编号 → 文件路径），由 vite.config.js 在构建时生成。
// 原来是直接读 src/clips.json 和 src/gentle.json 里的一大包 base64，现在每段配音是一个小文件，用到才下载
import banks from 'virtual:voice-banks'
import prompts from '../content/prompts.json'
const lines:Record<string,string>=prompts
// 网址的根路径：本地是 /，部署后是 /little-builders/
const base=import.meta.env.BASE_URL
const buffers=new Map<string,AudioBuffer>()
let playing:AudioBufferSourceNode|undefined
let sequence=0,delay=0,busy=false
let pending=''
let audio:AudioContext|undefined
let prefs={pace:0,echo:false}
try{
 const s=JSON.parse(localStorage.getItem('lb:voice')||'{}')
 prefs={pace:s?.pace===1?1:0,echo:s?.echo===true}
}catch{}
export function speechSettings(){return {...prefs}}
export function configure(next:typeof prefs){
 stop();prefs={...next}
 try{localStorage.setItem('lb:voice',JSON.stringify(prefs));return true}catch{return false}
}
export function stop(){
 sequence++;pending='';busy=false
 clearTimeout(delay)
 if(playing){playing.onended=null;playing.stop();playing=undefined}
 window.speechSynthesis?.cancel()
}
export function startSound(){
 try{audio??=new AudioContext();if(audio.state==='suspended')void audio.resume().catch(()=>{})}catch{}
}
export function play(id:string,done?:()=>void){
 stop()
 if(!lines[id])return
 startSound()
 const token=sequence,ac=audio,bank=banks[prefs.pace],key=prefs.pace+'-'+id
 let twice=prefs.echo&&id.startsWith('word_')
 busy=true
 const end=()=>{
 if(token!==sequence)return
 playing=undefined
 if(twice){
 twice=false;delay=window.setTimeout(begin,1800);return
 }
 busy=false;done?.()
 if(token===sequence&&pending){
 const next=pending;pending='';busy=true
 delay=window.setTimeout(()=>play(pending||next),160)
 }
 }
 const fallback=()=>{
 if(token!==sequence)return
 if(!window.speechSynthesis){busy=false;return}
 const u=new SpeechSynthesisUtterance(lines[id].replaceAll('Shanshan','Shahn Shahn'))
 u.lang='en-US';u.rate=prefs.pace?.78:.64;u.onend=end
 u.onerror=()=>{if(token===sequence)busy=false}
 speechSynthesis.speak(u)
 }
 const run=(buffer:AudioBuffer)=>{
 if(token!==sequence||!ac)return
 if(buffers.size>=20)buffers.delete(buffers.keys().next().value!)
 buffers.set(key,buffer)
 if(ac.state!=='running')return fallback()
 const src=ac.createBufferSource()
 playing=src;src.buffer=buffer;src.connect(ac.destination);src.onended=end;src.start()
 }
 function begin(){
 if(!ac||!bank[id])return fallback()
 const cached=buffers.get(key)
 // 导出单文件版时，配音直接写在程序包里（地址以 data: 开头），这时不能再拼网址根路径
 const path=bank[id],url=path.startsWith('data:')?path:base+path
 // 把一段配音取回来解码。失败（比如断网）时改用浏览器自带的朗读
 const download=fetch(url).then(r=>{if(!r.ok)throw new Error(`voice ${r.status}`);return r.arrayBuffer()}).then(b=>ac.decodeAudioData(b))
 ac.resume().then(()=>cached?run(cached):download.then(run)).catch(fallback)
 }
 begin()
}
// Rapid mechanical events may replace a waiting cue, never cut off the spoken one.
export function narrate(id:string){
 if(busy)pending=id
 else play(id)
}
export function feedback(s:string,mute=false,automatic=false){
 if(mute)return
 if(lines[s]){if(automatic)narrate(s);else play(s)}
 const ac=audio
 if(!ac||!['drive','loaded','tip','pour','returning','pave'].includes(s))return
 const motor=s==='drive'||s==='returning'
 const duration=motor?1.8:s==='pave'?.48:.67
 const gain=ac.createGain(),t=ac.currentTime
 gain.connect(ac.destination);gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.009,t+.06);gain.gain.linearRampToValueAtTime(0,t+duration)
 if(motor||s==='pave'){
 const o=ac.createOscillator();o.type=motor?'triangle':'sine'
 o.frequency.setValueAtTime(motor?55:523,t);o.frequency.exponentialRampToValueAtTime(motor?100:784,t+duration*.56)
 o.connect(gain);o.start();o.stop(t+duration)
 }else{
 const source=ac.createBufferSource(),buf=ac.createBuffer(1,Math.round(ac.sampleRate*duration),ac.sampleRate)
 const samples=buf.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 const f=ac.createBiquadFilter();f.frequency.value=s==='loaded'?740:2900
 source.buffer=buf;source.connect(f);f.connect(gain);source.start()
 }
}
export {lines}
