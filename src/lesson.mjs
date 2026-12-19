import {discoveryWords,classroom,fossils} from './discovery.mjs'
import {fill,harborContexts} from './harbor.mjs'
import {numbers,airportColors,contexts} from './cargo.mjs'
import {sizes} from './orchard.mjs'
import {colors} from './rescue.mjs'
export const targets=['truck','excavator','sand','up','down']
export const pictureWords=['tanker','wind','water','light','apple','bread','milk','shirt']
export function pictureSet(target){
 for(const pair of [numbers,airportColors,fill,classroom,fossils,['slide','swing']])if(pair.includes(target))return Math.random()<.5?[...pair]:[...pair].reverse()
 if(sizes.includes(target))return Math.random()<.5?[...sizes]:[...sizes].reverse()
 if(colors.includes(target))return Math.random()<.5?[...colors]:[...colors].reverse()
 const n=pictureWords.indexOf(target)
 const group=pictureWords.slice(n<4?0:4,n<4?4:8)
 const choices=group.filter(w=>w!==target)
 choices.splice(Math.floor(Math.random()*3),1)
 choices.splice(Math.floor(Math.random()*3),0,target)
 return choices
}
export function questions(random=Math.random){
 const first=targets.slice(0,3)
 for(let i=2;i>0;i--){const j=Math.floor(random()*(i+1));[first[j],first[i]]=[first[i],first[j]]}
 return [...first,...random()<.5?['down','up']:['up','down']]
}
export const request=word=>(fill.includes(word)?'cup':'ask')+word[0].toUpperCase()+word.slice(1)
export function objectAt(x,y){
 if(x>=580&&x<979&&y>235&&y<=496)return 'truck'
 if(y>=375&&y<506&&Math.abs(x-456)<Math.min(132,32+(y-375)*1.28))return 'sand'
 if(x>=15&&x<313&&y>166&&y<472)return 'excavator'
 if(x>249&&x<518&&y>44&&y<347&&(Math.abs(x-315-(y-72)*.65)<61||x<330&&y<239))return 'excavator'
 return ''
}
export function score(q){
 if(!q.heard||q.silent)return 'visual'
 if(q.hint||q.errors)return 'help'
 return 'solo'
}
export function readStats(){
 let old={}
 try{old=JSON.parse(localStorage.getItem('lb:english:1')||'{}')}catch{}
 return Object.fromEntries([...targets,"bulldozer","loader","roller",...pictureWords,...colors,...sizes,...numbers,...airportColors,...fill,...discoveryWords,'slide','swing'].map(w=>[w,Object.fromEntries(['heard','solo','help','visual',...[...contexts(w),...harborContexts(w),...(classroom.includes(w)?['classroom','share']:fossils.includes(w)?['body','assemble']:airportColors.includes(w)?['egg']:colors.includes(w)||sizes.includes(w)?['classReview']:[])].flatMap(c=>[c+'solo',c+'help']),...(colors.includes(w)?['ballsolo','ballhelp','flowersolo','flowerhelp','cansolo','canhelp','basketsolo','baskethelp']:sizes.includes(w)?['potsolo','pothelp','picksolo','pickhelp']:[])].map(k=>{
 const n=old?.[w]?.[k];return [k,Number.isSafeInteger(n)&&n>0?n:0]
 }))]))
}
