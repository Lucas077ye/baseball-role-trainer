import type {Point} from './model';
export function Mascot({x,y,scale=1,dragon=false,back=false,step=0,hands,tip,ball=false}:{x:number;y:number;scale?:number;dragon?:boolean;back?:boolean;step?:number;hands:Point;tip?:Point;ball?:boolean}){
 const skin=dragon?'#a887c4':'#f3cd59',dark=dragon?'#493759':'#867538';
 const h={x:(hands.x-x)/scale,y:(hands.y-y)/scale};
 return <g transform={`translate(${x} ${y}) scale(${scale})`}>
 <ellipse cy="65" rx="35" ry="8" fill="#071b2355"/>
 {dragon&&<path d="M-27 -15L-53 -35L-48 -5L-29 5M27 -15L53 -35L48 -5L29 5" fill="#665080" stroke="#493759" strokeWidth="2"/>}
 <path d={`M-15 33L${-23-step*8} ${60-step*10}M15 33L${24+step*12} 61`} stroke={skin} strokeWidth="20" strokeLinecap="round"/>
 <path d={`M${-32-step*8} ${63-step*10}h20M18 64h22`} stroke={dark} strokeWidth="9" strokeLinecap="round"/>
 <path d="M-27 -34Q-34 -68 0 -71Q34 -68 27 -34C48 -2 49 43 9 48H-9C-49 43 -48 -2 -27 -34Z" fill={skin} stroke={dark} strokeWidth="2"/>
 {!back?<><ellipse cy="14" rx="28" ry="29" fill={dragon?'#c3a5d4':'#f6dfa1'}/>{[-13,13].map(cx=><g key={cx}><ellipse cx={cx} cy="-47" rx="10" ry="12" fill={dragon?'#e8bb5e':'#a6c278'}/><ellipse cx={cx+2} cy="-46" rx="5" ry="7" fill="#182724"/><circle cx={cx+3} cy="-49" r="2" fill="#fff"/></g>)}<path d="M-9 -28Q0 -24 9 -28" fill="none" stroke={dark} strokeWidth="2"/></>:<text y="8" textAnchor="middle" fill={dark} fontSize="24" fontWeight="bold">18</text>}
 {dragon&&<path d="M-25 -58L-25 -80L-13 -65M25 -58L25 -80L13 -65" fill="#493759"/>}
 <path d={`M-24 -8Q-25 15 ${h.x-7} ${h.y+4}M24 -8Q38 3 ${h.x} ${h.y}`} fill="none" stroke={dark} strokeWidth="13" strokeLinecap="round"/>
 <path d={`M-24 -8Q-25 15 ${h.x-7} ${h.y+4}M24 -8Q38 3 ${h.x} ${h.y}`} fill="none" stroke={skin} strokeWidth="10" strokeLinecap="round"/>
 {tip?<path data-testid="bat-shaft" d={`M${h.x} ${h.y}L${(tip.x-x)/scale} ${(tip.y-y)/scale}`} stroke="#edc895" strokeWidth="7" strokeLinecap="round"/>:<ellipse cx={h.x-9} cy={h.y+5} rx="11" ry="13" fill="#805535" stroke="#d5a86d" strokeWidth="2"/>}
 <circle cx={h.x} cy={h.y} r="6" fill={dark}/>{ball&&<circle cx={h.x} cy={h.y-3} r="4" fill="#fff9df"/>}
 </g>;
}
