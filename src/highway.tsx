const route="M-50 312 C170 310 213 345 375 316 S610 270 735 305 S918 329 1050 283"
export function Highway(){
 return <svg viewBox="0 0 1000 600" preserveAspectRatio="none" className="trail highway" aria-label="通车的公路">
 {['#fff3ce','#394658','#627385','#fff7d9'].map((stroke,i)=><path key={stroke} d={route} fill="none" stroke={stroke} strokeWidth={[61,55,48,3][i]} strokeDasharray={i===3?'19 15':undefined}/>)}
 {['#ff503f','#ffcd34','#26b2ed'].map((color,i)=><g key={color}>
 <animateMotion dur="14s" begin={-i*4.7+'s'} repeatCount="indefinite" rotate="auto" path={route}/>
 <g transform="translate(0 12)">
 <rect x="-21" y="-9" width="42" height="21" rx="7" fill="#12232f" opacity=".4"/>
 <rect x="-20" y="-11" width="40" height="20" rx="7" fill={color} stroke="#522d29" strokeWidth="1.5"/>
 <rect x="-14" y="-9" width="24" height="16" rx="5" fill="#183746"/>
 <rect x="-10" y="-8" width="13" height="14" rx="3" fill="#fff7df"/>
 <path d="M17 -7v4M17 1v4" stroke="#fffac8" strokeWidth="4"/>
 </g></g>)}
 </svg>
}
