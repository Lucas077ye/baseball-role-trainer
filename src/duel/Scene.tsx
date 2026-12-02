import * as M from './model';
import {project,zone} from './projection';
import {Mascot} from './Mascot';
import {batTip,smooth} from './motion';
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
export function Scene({g,assist=false}:{g:M.State;assist?:boolean}){
 const bat=g.mode==='bat',z=zone(g.mode),t=Math.min(1.12,g.age/M.pitches[g.pitch].duration),b=project(g.mode,M.ballAt(g),t),a=project(g.mode,bat?g.aim:g.target);
 const feedback=g.phase==='feedback'||g.phase==='result';
 const elapsed=feedback?g.resolvedAt+(g.phase==='result'?.55:g.age):g.age;
 const swing=g.swingAt===null?0:clamp((elapsed-g.swingAt+M.SWING_STARTUP)/M.SWING_STARTUP);

 const wind=g.phase==='windup'?clamp(g.age/.8):['flight','feedback','result'].includes(g.phase)?1:0;
 const release=project(g.mode,{x:0,y:2.8},0);
 const finish=['flight','feedback','result'].includes(g.phase)?smooth(elapsed/.35):0;
 const ph={x:release.x-Math.sin(wind*Math.PI)*35-18*finish,y:release.y+3+Math.sin(wind*Math.PI*2)*25+30*finish};
 const bx=bat?345:620,by=bat?350:221,bs=bat?1.12:.62;
 const contactAge=g.swingAt??M.pitches[g.pitch].duration;
 const contact=project(g.mode,M.ballAt({...g,age:contactAge}),clamp(contactAge/M.pitches[g.pitch].duration));
 const selected=project(g.mode,g.swingAim??g.aim);
 const endpoint=g.batting==='normal'&&bat?contact:{...contact,x:selected.x,y:selected.y};
 const rest={x:bx+(bat?65:-45),y:by-115*bs};
 const tip=g.swingAt===null?rest:batTip(rest,endpoint,elapsed-g.swingAt,bat?1:-1);
 const restHands={x:bx+(bat?45:-27),y:by-10};
 const vx=tip.x-restHands.x,vy=tip.y-restHands.y,len=Math.hypot(vx,vy)||1;
 const hands={x:tip.x-vx/len*100*bs,y:tip.y-vy/len*100*bs};
 const mark=project(g.mode,g.actual),hit=!!g.result?.speed;
 const trail=Array.from({length:8},(_,i)=>{const age=Math.max(0,g.age-(7-i)*.016),p=project(g.mode,M.ballAt({...g,age}),Math.min(1.12,age/M.pitches[g.pitch].duration));return `${p.x},${p.y}`;}).join(' ');
 return <>
 <defs><linearGradient id="sky" x2="0" y2="1"><stop stopColor="#172b40"/><stop offset="1" stopColor="#75938d"/></linearGradient><radialGradient id="ball"><stop stopColor="#fff"/><stop offset=".7" stopColor="#fff9dd"/><stop offset="1" stopColor="#c8b994"/></radialGradient><pattern id="grass" width="140" height="140" patternUnits="userSpaceOnUse"><rect width="140" height="140" fill="#32694f"/><rect width="70" height="140" fill="#2d6049"/></pattern></defs>
 <rect width="1000" height="500" fill="url(#sky)"/><path d="M0 130Q500 50 1000 130V215H0Z" fill="#263d48"/>
 {[110,130,150,170].map(y=><path key={y} d={`M0 ${y+30}Q500 ${y-45} 1000 ${y+30}`} fill="none" stroke="#7e9695" strokeWidth="2" opacity=".35"/>)}
 <path d="M0 190Q500 150 1000 190V500H0Z" fill="url(#grass)"/>
 {bat?<><path d="M500 480L95 205L905 205Z" fill="#977653"/><path d="M500 420L300 240L700 240Z" fill="#376e51"/><path d="M500 460L40 205M500 460L960 205" stroke="#edebd4" strokeWidth="3"/><ellipse cx="500" cy="225" rx="43" ry="13" fill="#b08d63"/><Mascot x={490} y={187} scale={.58} dragon hands={ph} step={Math.sin(wind*Math.PI)} ball={['ready','meter','windup'].includes(g.phase)}/><Mascot x={bx} y={by} scale={bs} hands={hands} tip={tip} step={smooth(swing)*.4}/><path d="M480 443H520V455L500 470L480 455Z" fill="#eee9d8"/></>:<><path d="M540 260L60 500H1000Z" fill="#9a7751"/><path d="M540 270L320 500H770Z" fill="#376e51"/><path d="M540 270L0 420M540 270L1000 420" stroke="#eeead2" strokeWidth="3"/><ellipse cx="405" cy="438" rx="108" ry="27" fill="#b08d63"/><path d="M527 278H553L553 288L540 297L527 288Z" fill="#eee9d8"/><Mascot x={bx} y={by} scale={bs} hands={hands} tip={tip} step={smooth(swing)*.4}/><Mascot x={540} y={260} scale={.38} dragon hands={{x:526,y:260}}/><Mascot x={370} y={344} scale={1.3} dragon back hands={ph} step={Math.sin(wind*Math.PI)} ball={['ready','meter','windup'].includes(g.phase)}/></>}
 <g data-testid="strike-zone"><rect x={z.x-z.w} y={z.y-z.h} width={z.w*2} height={z.h*2} rx="3" fill="#10283218" stroke={feedback?(g.result?.call==='ball'?'#79cef0':'#f6ca70'):'#eff7e7'} strokeWidth={feedback?4:2}/>{[-1/3,1/3].map(n=><g key={n}><path d={`M${z.x+n*z.w} ${z.y-z.h}V${z.y+z.h}M${z.x-z.w} ${z.y+n*z.h}H${z.x+z.w}`} stroke="#e7f3e34d"/></g>)}</g>
 {(bat&&g.batting==='precise'||!bat&&g.phase==='ready')&&!feedback&&<g transform={`translate(${a.x} ${a.y})`}><ellipse rx="24" ry="12" fill="#f7cf7040" stroke="#ffe6a2" strokeWidth="2"/><path d="M-30 0H30M0 -18V18" stroke="#ffe6a2"/></g>}
 {g.phase==='flight'&&<g opacity={Math.max(0,1-Math.max(0,g.age-M.pitches[g.pitch].duration)*8)}><polyline points={trail} fill="none" stroke="#fff2b5" strokeWidth={b.r*.6} opacity=".45" strokeLinecap="round"/><circle data-testid="live-ball" cx={b.x} cy={b.y} r={b.r} fill="url(#ball)" stroke="#fff" strokeWidth="1"/><path d={`M${b.x-b.r*.4} ${b.y-b.r*.7}Q${b.x+b.r*.3} ${b.y} ${b.x-b.r*.4} ${b.y+b.r*.7}`} fill="none" stroke="#bf5a4b" strokeWidth={Math.max(.7,b.r*.14)}/></g>}
 {assist&&bat&&g.phase==='flight'&&<g aria-label="挥棒节奏提示"><path d="M440 455H560" stroke="#10252b" strokeWidth="12" strokeLinecap="round"/><path d="M540 448V462" stroke="#f2ce78" strokeWidth="3"/><circle cx={440+Math.min(120,100*g.age/(M.pitches[g.pitch].duration-M.SWING_STARTUP))} cy="455" r="5" fill="#e8f9ef"/></g>}
 {feedback&&hit&&g.age<.12&&<circle cx={contact.x} cy={contact.y} r={14+g.age*90} fill="none" stroke="#fff0ae" strokeWidth="3" opacity={1-g.age/.12}/>}
 {feedback&&<><circle cx={mark.x} cy={mark.y} r="12" fill="#fff3cf33" stroke={g.result?.call==='ball'?'#79cef0':'#ffd67d'} strokeWidth="3"/>{hit&&g.phase==='feedback'&&<circle cx={contact.x+(bat?1:-1)*Math.sin((g.result?.direction??0)*Math.PI/180)*g.age*220} cy={contact.y-g.age*220} r={Math.max(3,9-g.age*10)} fill="#fff5d1"/>}</>}
 </>;
}
