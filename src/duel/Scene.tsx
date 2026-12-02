import * as M from './model';
import {project,zone} from './projection';
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
function Player({x,y,size=1,back=false,pose=0,bat=false,holding=true}:{x:number;y:number;size?:number;back?:boolean;pose?:number;bat?:boolean;holding?:boolean}){
 return <g transform={`translate(${x} ${y}) scale(${size})`}>
  <ellipse cy="64" rx="26" ry="7" fill="#06161266"/>
  <path d="M-10 20L-18 60M10 20L24 60" stroke="#d8e3df" strokeWidth="13" strokeLinecap="round"/>
  <path d="M-24 62h14M18 62h16" stroke="#102632" strokeWidth="8" strokeLinecap="round"/>
  <path d="M-17 -21Q0 -28 17 -21L20 25H-20Z" fill={bat?'#e1b661':'#c8e3ec'} stroke="#244354" strokeWidth="2"/>
  <path d="M0 -20V22" stroke="#537483"/>
  {back&&<text y="12" textAnchor="middle" fontSize="21" fontWeight="bold" fill="#254758">18</text>}
  <circle cy="-40" r="14" fill="#cb9974"/><path d="M-15 -42Q-13 -62 12 -52L17 -40Z" fill="#244555"/><path d="M-16 -41H20" stroke="#173240" strokeWidth="5"/>
  <g transform={`rotate(${pose} 14 -14)`}><path d="M14 -16L34 -3L39 -31" fill="none" stroke="#cb9974" strokeWidth="9" strokeLinecap="round"/>{bat?<path d="M39 -31L57 -87" stroke="#e6c797" strokeWidth="7" strokeLinecap="round"/>:holding?<circle cx="39" cy="-33" r="4" fill="#fff5dd"/>:null}</g>
  <path d="M-15 -15L-28 4L-12 1" fill="none" stroke="#c8e3ec" strokeWidth="10" strokeLinecap="round"/>{!bat&&<ellipse cx="-12" cy="1" rx="10" ry="12" fill="#885731"/>}
 </g>;
}
export function Scene({g}:{g:M.State}){
 const bat=g.mode==='bat',z=zone(g.mode),t=clamp(g.age/M.pitches[g.pitch].duration),b=project(g.mode,M.ballAt(g),t),a=project(g.mode,bat?g.aim:g.target);
 const swing=g.swingAt===null?0:clamp((g.age-g.swingAt+.04)/.18),wind=g.phase==='windup'?Math.sin(g.age/.8*Math.PI):0;
 const feedback=g.phase==='feedback'||g.phase==='result',mark=project(g.mode,g.actual),hit=!!g.result?.speed;
 const trail=Array.from({length:8},(_,i)=>{const age=Math.max(0,g.age-(7-i)*.016),p=project(g.mode,M.ballAt({...g,age}),clamp(age/M.pitches[g.pitch].duration));return `${p.x},${p.y}`;}).join(' ');
 return <>
 <defs><linearGradient id="sky" x2="0" y2="1"><stop stopColor="#172b40"/><stop offset="1" stopColor="#75938d"/></linearGradient><radialGradient id="ball"><stop stopColor="#fff"/><stop offset=".7" stopColor="#fff9dd"/><stop offset="1" stopColor="#c8b994"/></radialGradient><pattern id="grass" width="140" height="140" patternUnits="userSpaceOnUse"><rect width="140" height="140" fill="#32694f"/><rect width="70" height="140" fill="#2d6049"/></pattern></defs>
 <rect width="1000" height="500" fill="url(#sky)"/><path d="M0 130Q500 50 1000 130V215H0Z" fill="#263d48"/>
 {[110,130,150,170].map(y=><path key={y} d={`M0 ${y+30}Q500 ${y-45} 1000 ${y+30}`} fill="none" stroke="#7e9695" strokeWidth="2" opacity=".35"/>)}
 <path d="M0 190Q500 150 1000 190V500H0Z" fill="url(#grass)"/>
 {bat?<><path d="M500 480L95 205L905 205Z" fill="#977653"/><path d="M500 420L300 240L700 240Z" fill="#376e51"/><path d="M500 460L40 205M500 460L960 205" stroke="#edebd4" strokeWidth="3"/><ellipse cx="500" cy="225" rx="43" ry="13" fill="#b08d63"/><Player x={490} y={186} size={.58} holding={['ready','meter','windup'].includes(g.phase)} pose={-wind*95}/><Player x={345} y={347} size={1.25} bat pose={swing*120}/><path d="M480 443H520V455L500 470L480 455Z" fill="#eee9d8"/></>:<><path d="M540 260L60 500H1000Z" fill="#9a7751"/><path d="M540 270L320 500H770Z" fill="#376e51"/><path d="M540 270L0 420M540 270L1000 420" stroke="#eeead2" strokeWidth="3"/><ellipse cx="405" cy="438" rx="108" ry="27" fill="#b08d63"/><path d="M527 278H553L553 288L540 297L527 288Z" fill="#eee9d8"/><Player x={610} y={218} size={.66} bat pose={swing*120}/><g transform="translate(540 259)"><ellipse cy="25" rx="22" ry="6" fill="#132b2c"/><path d="M-20 24L-11 0H11L21 24" fill="#344758" stroke="#b2c8cf" strokeWidth="8"/><circle cy="-14" r="11" fill="#c69a78"/><path d="M-10 -22H10V-6H-10Z" fill="#263b48" stroke="#b9ced0"/><ellipse cx="-24" cy="0" rx="10" ry="13" fill="#bc8950"/></g><Player x={370} y={344} size={1.45} back holding={['ready','meter','windup'].includes(g.phase)} pose={-wind*95}/></>}
 <g data-testid="strike-zone"><rect x={z.x-z.w} y={z.y-z.h} width={z.w*2} height={z.h*2} rx="3" fill="#10283218" stroke={feedback?(g.result?.call==='ball'?'#79cef0':'#f6ca70'):'#eff7e7'} strokeWidth={feedback?4:2}/>{[-1/3,1/3].map(n=><g key={n}><path d={`M${z.x+n*z.w} ${z.y-z.h}V${z.y+z.h}M${z.x-z.w} ${z.y+n*z.h}H${z.x+z.w}`} stroke="#e7f3e34d"/></g>)}</g>
 {(bat&&g.batting==='precise'||!bat&&g.phase==='ready')&&!feedback&&<g transform={`translate(${a.x} ${a.y})`}><ellipse rx="24" ry="12" fill="#f7cf7040" stroke="#ffe6a2" strokeWidth="2"/><path d="M-30 0H30M0 -18V18" stroke="#ffe6a2"/></g>}
 {g.phase==='flight'&&<g opacity={Math.max(0,1-Math.max(0,g.age-M.pitches[g.pitch].duration)*8)}><polyline points={trail} fill="none" stroke="#fff2b5" strokeWidth={b.r*.6} opacity=".45" strokeLinecap="round"/><circle data-testid="live-ball" cx={b.x} cy={b.y} r={b.r} fill="url(#ball)" stroke="#fff" strokeWidth="1"/><path d={`M${b.x-b.r*.4} ${b.y-b.r*.7}Q${b.x+b.r*.3} ${b.y} ${b.x-b.r*.4} ${b.y+b.r*.7}`} fill="none" stroke="#bf5a4b" strokeWidth={Math.max(.7,b.r*.14)}/></g>}
 {feedback&&<><circle cx={mark.x} cy={mark.y} r="12" fill="#fff3cf33" stroke={g.result?.call==='ball'?'#79cef0':'#ffd67d'} strokeWidth="3"/>{hit&&g.phase==='feedback'&&<circle cx={mark.x+(bat?1:-1)*Math.sin((g.result?.direction??0)*Math.PI/180)*g.age*220} cy={mark.y-g.age*220} r={Math.max(3,9-g.age*10)} fill="#fff5d1"/>}</>}
 </>;
}
