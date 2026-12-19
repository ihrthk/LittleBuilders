// Some touch browsers suppress the click that follows a drag. Use pointer release
// for the completion controls, retaining keyboard and assistive activation.
export function action(run:()=>void){
 return {onPointerDown:(e:React.PointerEvent<HTMLButtonElement>)=>{
 if(e.isPrimary&&e.button===0){e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId)}
 },onPointerUp:(e:React.PointerEvent<HTMLButtonElement>)=>{
 if(!e.isPrimary||!e.currentTarget.hasPointerCapture(e.pointerId))return
 const b=e.currentTarget.getBoundingClientRect()
 if(e.clientX>=b.left-8&&e.clientX<=b.right+8&&e.clientY>=b.top-8&&e.clientY<=b.bottom+8)run()
 },onClick:(e:React.MouseEvent)=>{if(e.detail===0)run()}}
}
