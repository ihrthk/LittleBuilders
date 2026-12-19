export function Toy({i}:{i:number}){
 const color=['#ff8521','#ffc414','#16ba89'][i]
 const wheel=(x:number,r:number)=><g transform={'translate('+x+' '+(87-r)+')'}><circle r={r} fill="#293b49"/><circle r={r*.63} fill={color}/><circle r={r*.28} fill="#41525a"/></g>
 return <svg viewBox="0 0 156 100" fill={color} stroke="#293b49" strokeWidth="3" strokeLinejoin="round">
 <ellipse cx="77" cy="88" rx="70" ry="5" fill="#153a471e" stroke="none"/>
 <path d="M16 65V41H38V14H72L83 45H99V65Z"/>
 <path fill="#95e3fa" d="M45 22H66L73 43H45Z"/>
 <rect x="33" y="9" width="44" height="9" rx="4"/>
 <path d="M22 48h10m-10 6h10"/>
 {i===0?<><rect x="11" y="57" width="92" height="30" rx="15" fill="#34424e"/>{wheel(28,14)}{wheel(83,14)}
 <path d="M94 62L124 72V80L94 73ZM119 44H132Q123 64 145 84H120Z"/></>:<>
 {wheel(31,20)}
 {i===1?<>{wheel(88,20)}<path d="M68 51L80 42L121 68L117 77Z"/><path fill="#596b7b" d="M108 60L117 52L147 83H112Z"/></>:<>
 <circle cx="114" cy="60" r="27" fill="#a7b3bd"/><circle cx="114" cy="60" r="18" fill="#798b9e"/>
 <rect x="60" y="54" width="61" height="14" rx="6"/></>}</>}
 </svg>
}

export function WordArt({i}:{i:number}){
 if(i===30||i===31)return <svg viewBox="0 0 156 100" stroke="#183c54" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">{i===30?<><path d="M10 90L34 23H59V90M18 70H58M26 48H59" fill="none"/><path d="M28 28V10H62V26C92 26 94 78 143 78V91C83 91 79 41 57 41H28Z" fill="#ff7935"/></>:<><path d="M15 90L38 12H120L143 90M51 14V68M104 14V68" fill="none"/><rect x="41" y="65" width="73" height="14" rx="6" fill="#ffb823"/><rect x="25" y="5" width="104" height="13" rx="6" fill="#19b392"/></>}</svg>
 if(i>=26)return <svg viewBox="0 0 156 100" stroke="#173f54" strokeWidth="4" strokeLinejoin="round">
 {i===26?<><path d="M16 18Q51 5 78 24Q108 6 140 18V86Q107 73 78 92Q48 73 16 86Z" fill="#45acff"/><path d="M21 12Q51 3 78 19Q107 3 135 12V76Q103 66 78 84Q48 66 21 76Z" fill="#fff6cd"/><path d="M78 19V84M31 34L60 37M31 49L60 52M96 37L125 33" fill="none"/></>:i===27?<><circle cx="78" cy="50" r="43" fill="#ff6847"/><path d="M35 50H121M78 7V93M47 19Q78 50 47 81M109 19Q78 50 109 81" fill="none"/></>:i===28?<><path d="M39 75Q22 7 81 10Q115 12 116 50Q142 82 104 87H63Q45 84 39 75Z" fill="#64cc93"/><circle cx="88" cy="35" r="8" fill="#1c4157"/><path d="M80 63Q96 76 113 64" fill="none"/></>:<><path d="M24 87V22Q78 72 139 19Q131 86 24 87Z" fill="#64cc93"/><path d="M31 27L45 9L58 37L79 19L90 38" fill="#ffaf46"/></>}</svg>
 if(i===24||i===25)return <svg viewBox="0 0 156 100" stroke="#164363" strokeWidth="4" strokeLinejoin="round">
 <path d="M36 12H120L110 91H46Z" fill="#faffff"/>{i===24&&<path d="M41 20H115L106 87H50Z" fill="#27b6f4" stroke="none"/>}<path d="M32 12H124" strokeLinecap="round"/></svg>
 if(i===20||i===21)return <svg viewBox="0 0 156 100">{(i===20?[78]:[44,112]).map(x=><circle key={x} cx={x} cy="50" r="28" fill="#9761da" stroke="#493675" strokeWidth="5"/>)}</svg>
 if(i===22||i===23)return <svg viewBox="0 0 156 100"><rect x="26" y="6" width="104" height="88" rx="24" fill={i===22?'#0eac63':'#ffda19'}/></svg>
 if(i===18||i===19)return <svg viewBox="0 0 156 100" stroke="#714422" strokeWidth="4"><circle cx="78" cy="50" r={i===18?44:21} fill="#ffbf39"/><path d={i===18?'M49 38Q57 21 76 21':'M65 47Q68 38 77 38'} fill="none" stroke="white" strokeLinecap="round" strokeWidth="6"/></svg>
 if(i===16||i===17)return <svg viewBox="0 0 156 100"><rect x="26" y="6" width="104" height="88" rx="24" fill={i===16?'#eb3337':'#1371eb'}/><path d="M41 36Q41 20 57 20H75" fill="none" stroke="#fff8" strokeWidth="8" strokeLinecap="round"/></svg>
 if(i>8)return <svg viewBox="0 0 156 100" fill="#f9bb38" stroke="#1c4255" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
 {i===9?<g fill="none" stroke="#138aab" strokeWidth="7"><path d="M22 32H74A12 12 0 1 0 62 19M12 50H119A17 17 0 1 0 102 33M32 68H94A11 11 0 1 1 83 79"/></g>:
 i===10?<><path d="M78 6Q43 48 43 62A35 32 0 0 0 113 62Q113 48 78 6Z" fill="#3dbdf4"/><path d="M56 57Q51 74 72 82" stroke="white" fill="none" strokeWidth="7"/></>:
 i===11?<><path d="M64 72C63 60 47 57 47 36A31 30 0 0 1 109 36C109 57 93 60 92 72Z" fill="#ffda35"/><rect x="64" y="73" width="28" height="18" rx="7" fill="#93afbf"/><path d="M31 36H16M125 36H140M33 56L21 62M123 56L135 62M34 17L23 10M122 17L133 10"/></>:
 i===12?<><path fill="#ef493b" d="M78 31C40 10 24 58 52 87Q61 97 78 91Q96 97 106 84C133 43 109 15 78 31Z"/><path d="M78 31L73 10"/><path fill="#74c54a" d="M78 24Q86 0 111 9Q101 26 78 24Z"/><path d="M54 44L50 54" stroke="white" strokeWidth="7"/></>:
 i===13?<><path d="M37 52C10 31 39 8 78 8S146 31 119 52V86H37Z" fill="#cb7529"/><path d="M48 46Q24 23 78 19Q132 23 108 46V76H48Z" fill="#ffedb2" stroke="none"/></>:
 i===14?<><path d="M50 92V32L62 10H94L106 32V92Z" fill="white"/><path d="M50 32H106L94 10H62Z" fill="#2399dd"/><path d="M50 77H106V92H50Z" fill="#2399dd"/><path d="M78 42Q57 67 78 68Q99 67 78 42Z" fill="#35b5ef" stroke="none"/></>:
 <><path d="M58 10Q78 31 98 10L132 31L116 54L106 47V90H50V47L40 54L24 31Z" fill="#2799e4"/><circle cx="78" cy="54" r="11" fill="white" stroke="none"/></>}
 </svg>
 if(i===8)return <svg viewBox="0 0 156 100" stroke="#22354a" strokeWidth="4" fill="#148adc">
 <rect x="7" y="57" width="141" height="18" rx="6"/>
 <rect x="102" y="21" width="43" height="49" rx="8"/>
 <rect x="111" y="29" width="33" height="20" rx="4" fill="#85ddfa"/>
 <rect x="6" y="18" width="94" height="44" rx="22" fill="#fffefa"/>
 <path d="M31 20V60M75 20V60" stroke="#18b4b2" strokeWidth="11"/>
 {[25,56,125].map(x=><circle key={x} cx={x} cy="76" r="13" fill="#a5bcd7" strokeWidth="8"/>)}
 </svg>
 if(i>4)return <Toy i={i-5}/>
 return <svg viewBox="0 0 156 100" stroke="#203f57" strokeWidth="5" strokeLinejoin="round" fill="#ffbe26">
 {i===0?<g><path d="M12 53L6 17H93V57H14Z"/><path fill="#ff654d" d="M12 54H94V25H123L145 51V75H12Z"/><path fill="#b7edff" d="M104 32H120L134 50H104Z"/>{[36,73,121].map(x=><circle key={x} cx={x} cy="76" r="14" fill="#7a9baf" strokeWidth="9"/>)}</g>:
 i===1?<g><rect x="9" y="70" width="87" height="22" rx="11" fill="#678497"/><path d="M12 69V45H30V23H63L72 51L98 7L115 10L138 65L125 67L103 27L83 68Z"/><path fill="#94dcf2" d="M38 30H57L62 47H38Z"/><path fill="#64778d" d="M130 54L145 79L110 83Z"/></g>:
 i===2?<g><path d="M7 79Q18 65 40 51Q73 4 102 39L148 79Z"/><path stroke="#d68715" strokeLinecap="round" d="M48 65h4m20-19h2m21 16h5m-31 8h4"/></g>:
 <path fill="#22b89d" transform={i===4?'rotate(180 78 50)':undefined} d="M78 6L125 54H97V93H59V54H31Z"/>}
 </svg>
}
