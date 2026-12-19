import {useState} from 'react'
import {readPip,writePip} from './companion.mjs'
import './pip.css'
export function Pip({pose='idle',hat='#ffbc14'}:{pose?:string,hat?:string}){
 return <svg className={'littlePip '+pose} viewBox="0 0 160 140" aria-hidden="true" stroke="#123752" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
 <ellipse cx="80" cy="130" rx="41" ry="6" fill="#10314a28" stroke="none"/>
 <g className="bot">
 <g className="handL"><path d="M59 95L35 105" strokeWidth="13"/><circle cx="31" cy="107" r="12" fill={hat}/></g>
 <g className="handR"><path d="M102 95L126 105" strokeWidth="13"/><circle cx="130" cy="107" r="12" fill={hat}/></g>
 <rect x="49" y="76" width="62" height="48" rx="18" fill="#349ae7"/>
 <rect x="53" y="115" width="24" height="13" rx="6" fill="#39526c"/><rect x="84" y="115" width="24" height="13" rx="6" fill="#39526c"/>
 <path d="M67 97H93" stroke="#b6faff" strokeWidth="6"/>
 <g className="face"><rect x="27" y="29" width="106" height="57" rx="23" fill={hat}/>
 <rect x="36" y="38" width="88" height="40" rx="17" fill="#102e44"/>
 {pose==='yay'?<path d="M50 60Q57 42 65 60M94 60Q102 42 110 60" stroke="#65ffff" strokeWidth="6" fill="none"/>:<g fill="#67ffff" stroke="none"><rect x="52" y="47" width="11" height="21" rx="6"/><rect x="97" y="47" width="11" height="21" rx="6"/></g>}
 <path d="M74 63Q80 70 86 63" stroke="#96fffc" strokeWidth="3" fill="none"/>
 <path d="M29 33Q35 4 80 4Q124 4 131 33Z" fill={hat}/><path d="M47 22L59 16" stroke="#fff9" strokeWidth="6"/>
 <rect x="21" y="28" width="118" height="11" rx="6" fill={hat}/>
 <path d="M80 6L85 14L94 15L87 22L89 31L80 27L71 31L73 22L66 15L75 14Z" fill="#fffbe2" strokeWidth="2"/>
 </g></g></svg>
}
export function PipSettings(){
 const [auto,set]=useState(readPip().automatic),[err,error]=useState(false)
 return <div className="stationReport pipSettings"><b>Pip 的陪伴</b>
 <button aria-pressed={auto} onClick={()=>{error(!writePip({automatic:!auto}));set(!auto)}}>自动提醒　{auto?'开':'关'}</button>
 <small>{err?'未能保存设置。':'每日任务和游乐场每题最多自动提醒一次。点 Pip 可以重听，点提示可看指引。仅重听不扣分，答错或看到答案提示后计为有帮助。'}</small></div>
}
