// Screen space, y down. Return the elbow-up solution.
export function solve(x,y){
 const a=275,b=235,r=Math.hypot(x,y),d=Math.min(a+b,Math.max(a-b,r))
 const t=Math.atan2(y,x),alpha=t-Math.acos(Math.min(1,Math.max(-1,(a*a+d*d-b*b)/(2*a*d))))
 return {ex:a*Math.cos(alpha),ey:a*Math.sin(alpha),x:d*Math.cos(t),y:d*Math.sin(t)}
}
export function step(state,x,y){
 if(state==='empty'&&Math.abs(x-460)<72&&y>=370)return 'loaded'
 if(state==='loaded'&&x>=611&&x<=715&&y<286)return 'done'
 return state
}
