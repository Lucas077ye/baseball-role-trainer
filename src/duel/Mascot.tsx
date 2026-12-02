import {useId} from 'react';
import type {Point} from './model';
import {neutralPose,type RigPose} from './motion';
export function Mascot({x,y,scale=1,dragon=false,back=false,hands,tip,ball=false,pose=neutralPose,facing=1}:{x:number;y:number;scale?:number;dragon?:boolean;back?:boolean;hands:Point;tip?:Point;ball?:boolean;pose?:RigPose;facing?:number}){
 const id=useId().replaceAll(':',''),skin=dragon?'#a887c4':'#f3cd59',dark=dragon?'#493759':'#867538';
 const h={x:(hands.x-x)/scale,y:(hands.y-y)/scale};
 const shift=pose.shift*facing,lean=pose.lean*facing,turn=pose.turn*facing,width=1-Math.min(.23,Math.abs(turn)*.22);
 const point=(px:number,py:number)=>({x:shift+px*width+lean*(32-py)/100,y:py});
 const l=point(-23,-12),r=point(23,-12),lh=point(-14,32),rh=point(14,32);
 const lf={x:-23-facing*pose.stride*.35,y:62-pose.lift},rf={x:24+facing*pose.stride,y:62};
 const glove=tip?{x:h.x-7,y:h.y+4}:point(-19,7+Math.min(1,pose.pivot/20)*15);
 const arm=(a:Point,b:Point,bend:number)=>{const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,o=Math.max(5,22-d*.16)*bend;return `M${a.x} ${a.y}L${(a.x+b.x)/2-dy/d*o} ${(a.y+b.y)/2+dx/d*o}L${b.x} ${b.y}`;};
 const leg=(a:Point,b:Point,bend:number)=>`M${a.x} ${a.y}Q${(a.x+b.x)/2+bend} ${(a.y+b.y)/2-3} ${b.x} ${b.y}`;
 return <g transform={`translate(${x} ${y}) scale(${scale})`} data-testid="articulated-mascot">
 <defs><radialGradient id={id+'skin'} cx="32%" cy="25%" r="80%"><stop stopColor={dragon?'#d1b5e5':'#ffe891'}/><stop offset=".65" stopColor={skin}/><stop offset="1" stopColor={dragon?'#77568f':'#c49a36'}/></radialGradient></defs>
 <ellipse cx={shift*.3} cy="67" rx={35+pose.stride*.15} ry="7" fill="#071b2344"/>
 {[{a:lh,b:lf,bend:pose.lift*.4-5},{a:rh,b:rf,bend:5}].map((v,i)=><g key={i}><path d={leg(v.a,v.b,v.bend)} stroke={dark} strokeWidth="21" fill="none" strokeLinecap="round"/><path d={leg(v.a,v.b,v.bend)} stroke={skin} strokeWidth="17" fill="none" strokeLinecap="round"/></g>)}
 <ellipse cx={lf.x} cy={lf.y+2} rx="14" ry="5" fill={dark} transform={`rotate(${-pose.pivot*facing} ${lf.x} ${lf.y})`}/><ellipse cx={rf.x+3} cy={rf.y+2} rx="15" ry="5" fill={dark}/>
 <g transform={`translate(${shift} 32) skewX(${-lean*.55}) scale(${width} 1) translate(0 -32)`}>
 {dragon&&<path d={`M-27 -15L${-53+turn*8} -35L-48 -5L-29 5M27 -15L${53+turn*8} -35L48 -5L29 5`} fill="#665080" stroke="#493759" strokeWidth="2"/>}
 <path d="M-25 -27C-43 -17 -49 39 -9 48H9C49 39 43 -17 25 -27Q0 -41 -25 -27Z" fill={`url(#${id}skin)`} stroke={dark} strokeWidth="1.5"/>
 {!back?<ellipse cx={turn*10} cy="14" rx={28-Math.abs(turn)*6} ry="29" fill={dragon?'#c3a5d4':'#f6dfa1'}/>:<text x={turn*8} y="8" textAnchor="middle" fill={dark} fontSize="24" fontWeight="bold">18</text>}
 </g>
 <g transform={`translate(${shift+lean*.55+turn*3} ${-Math.abs(pose.lean)*.08}) rotate(${-lean*.2} 0 -38)`}>
 <path d="M-27 -28Q-33 -69 0 -72Q33 -69 27 -28Q0 -13 -27 -28Z" fill={`url(#${id}skin)`} stroke={dark} strokeWidth="1.5"/>
 {!back&&<>{[-13,13].map(cx=><g key={cx} transform={`translate(${turn*4} 0)`}><ellipse cx={cx} cy="-47" rx="10" ry="12" fill={dragon?'#e8bb5e':'#a6c278'}/><ellipse cx={cx+2*facing} cy="-46" rx="5" ry="7" fill="#182724"/><circle cx={cx+2*facing} cy="-49" r="2" fill="#fff"/></g>)}<path d="M-9 -28Q0 -24 9 -28" fill="none" stroke={dark} strokeWidth="2"/></>}
 {dragon&&<path d="M-25 -58L-25 -80L-13 -65M25 -58L25 -80L13 -65" fill="#493759"/>}
 </g>
 {[{a:l,b:glove,bend:1},{a:r,b:h,bend:-1}].map((v,i)=><g key={i}><path d={arm(v.a,v.b,v.bend)} fill="none" stroke={dark} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round"/><path d={arm(v.a,v.b,v.bend)} fill="none" stroke={skin} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round"/></g>)}
 {tip?<path data-testid="bat-shaft" d={`M${h.x} ${h.y}L${(tip.x-x)/scale} ${(tip.y-y)/scale}`} stroke="#edc895" strokeWidth="7" strokeLinecap="round"/>:<ellipse cx={glove.x} cy={glove.y} rx="11" ry="13" fill="#805535" stroke="#d5a86d" strokeWidth="2"/>}
 <circle cx={h.x} cy={h.y} r="6" fill={dark}/>{ball&&<circle cx={h.x} cy={h.y-3} r="4" fill="#fff9df"/>}
 </g>;
}
