// Times in seconds since the bucket crosses the truck lip.
const ease=(t,a,b)=>{const f=Math.min(1,Math.max(0,(t-a)/(b-a)));return f*f*(3-2*f)}
export function cycle(t,index){
 const move=ease(t,1.4,3.65)-ease(t,6.5,8.65)
 const phase=t<1.4?'pour':t<3.65?'drive':t<5.65?'tip':t<6.5?'pave':t<8.65?'returning':'empty'
 return {phase,distance:(530+190*index)*move,pan:(677+190*index)*move,
 angle:.88*(ease(t,3.65,4.8)-ease(t,5.6,6.4)),fill:ease(t,.38,1.22)-ease(t,4.28,5.36),
 drop:ease(t,4.44,5.6),paved:ease(t,5.6,6.25),ready:t>=8.65,
 retreat:ease(t,1.13,2.1),curl:ease(t,0,.52),refill:ease(t,6.5,8.6)}
}
