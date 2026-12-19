export function Sample({word}:{word:string}){
 const head=word==='head',dino=head||word==='tail'
 return <svg viewBox="0 0 240 166" stroke="#243f57" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
 <ellipse cx="120" cy="146" rx="95" ry="10" stroke="none" fill="#24505a20"/>
 {word==='book'?<g transform="rotate(-9 120 83)">
 <path fill="#7f589d" d="M47 25L163 10L196 37V140L78 154L47 129Z"/>
 <path fill="#fff4cf" d="M47 29L164 14L189 36L76 53Z"/>
 <path fill="#15afa2" d="M50 24L169 10L194 31L78 49Z"/>
 <path fill="#1ebeb8" d="M76 49L194 31V139L76 154Z"/>
 <path fill="#197887" d="M47 25L76 49V154L47 130Z"/>
 <path fill="#ffe064" d="M135 58L145 78L167 81L152 98L156 119L135 111L114 123L118 101L101 86L125 81Z"/>
 <path stroke="#fff9d0" d="M57 74L66 82M57 91L66 99"/></g>:
 word==='ball'?<g><circle cx="120" cy="80" r="69" fill="#ffdf5b"/>
 <path d="M52 86Q90 35 148 17Q179 30 188 73Q138 44 52 86Z" fill="#fa6a45"/>
 <path d="M52 86Q146 75 167 130Q133 160 93 144Q76 99 52 86Z" fill="#37afe3"/>
 <ellipse cx="68" cy="84" rx="13" ry="18" fill="white"/><path stroke="white" strokeWidth="8" d="M102 34L119 27"/></g>:
 dino?<g><g opacity={head ? .22:1}><path fill="#ff983f" d="M148 89L164 61L175 79L192 51L202 64L214 37L222 48Z"/><path fill="#3db977" d="M132 76Q188 96 226 35Q223 122 135 125Z"/></g>
 <g opacity=".28"><path fill="#36af78" d="M64 77Q110 28 160 78L167 140H141L133 121H99L96 141H70Z"/></g>
 <g opacity={head?1:.22}><path fill="#5ac889" d="M83 104Q60 114 25 98Q4 78 30 65Q34 20 70 21Q116 25 99 77Z"/>
 <circle cx="66" cy="55" r="10" fill="white"/><circle cx="63" cy="55" r="4"/><path d="M20 85Q46 101 54 80" fill="none"/></g>
 <path transform={'translate('+(head?47:187)+' 4)'} fill="#ffbd25" d="M-7 0H7V13H16L0 30L-16 13H-7Z"/></g>:
 word==='truck'?<g><path fill="#355062" d="M24 95H212V125H24Z"/><path fill="#ffb52a" d="M9 31H143L130 99H39Z"/><path stroke="#bf6919" strokeWidth="9" d="M42 49L54 84M75 49L84 84M109 49L110 84"/>
 <path fill="#ef664b" d="M145 48H187L218 86V116H145Z"/><path fill="#caf6ff" d="M158 58H182L202 84H158Z"/>
 {[64,173].map(x=><g key={x}><circle cx={x} cy="122" r="26" fill="#35495e"/><circle cx={x} cy="122" r="12" fill="#ecf1ee"/></g>)}</g>:
 <g><path fill="#f1ad43" d="M11 136Q46 111 71 61Q109 2 150 72Q177 115 229 133Q118 157 11 136Z"/><path d="M33 125Q77 81 85 63Q116 34 134 72L94 108Z" stroke="none" fill="#ffda80"/>
 <path d="M80 122H87M125 90H130M146 122H155M115 128H119" stroke="#b16a2b"/></g>}
 </svg>
}
