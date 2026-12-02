export type Point={x:number;y:number};
export type Pitch='fast'|'change'|'slider';
export type Mode='bat'|'pitch';
export type Batting='normal'|'precise';
export const pitches:Record<Pitch,{name:string;duration:number;breakX:number;breakY:number}>={fast:{name:'直球',duration:1.05,breakX:0,breakY:0},change:{name:'变速球',duration:1.38,breakX:.08,breakY:-.28},slider:{name:'滑球',duration:1.2,breakX:.55,breakY:-.1}};
export type Result={title:string;detail:string;timing:number|null;quality:number;direction:number;launch:number;speed:number;range:number;fair:boolean;call:'ball'|'strike'|'foul'|'fair';atBat:string;release:number|null;};
export type State={mode:Mode;batting:Batting;phase:'ready'|'meter'|'windup'|'flight'|'feedback'|'result';paused:boolean;resolvedAt:number;time:number;age:number;seed:number;number:number;pitch:Pitch;target:Point;actual:Point;aim:Point;swingAt:number|null;swingAim:Point|null;release:number|null;result:Result|null;balls:number;strikes:number;history:Result[];};
export const STEP=.01;
export const SWING_STARTUP=.12;
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
function random(seed:number){let x=seed>>>0;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};}
export function create(mode:Mode,batting:Batting='normal',seed=20261203):State{return {mode,batting,phase:'ready',paused:false,resolvedAt:0,time:0,age:0,seed,number:0,pitch:'fast',target:{x:0,y:0},actual:{x:0,y:0},aim:{x:0,y:0},swingAt:null,swingAim:null,release:null,result:null,balls:0,strikes:0,history:[]};}
export function aim(g:State,p:Point){if(g.paused)return;g.aim={x:clamp(p.x,-1.6,1.6),y:clamp(p.y,-1.6,1.6)};}
export function target(g:State,p:Point){if(g.phase!=='ready'||g.paused)return;g.target={x:clamp(p.x,-1.6,1.6),y:clamp(p.y,-1.6,1.6)};}
export function begin(g:State){if(g.phase!=='ready'||g.paused)return;g.number++;g.age=0;g.swingAt=null;g.swingAim=null;g.result=null;g.release=null;
 if(g.mode==='pitch'){g.phase='meter';return;}
 const r=random((g.seed+g.number*7919)>>>0);r();g.pitch=(['fast','change','slider'] as Pitch[])[Math.floor(r()*3)];g.actual={x:(r()-.5)*2.8,y:(r()-.5)*2.8};g.target={...g.actual};g.aim={x:0,y:0};g.phase='windup';
}
export function meter(g:State){return (g.age%1.6)/1.6;}
export function release(g:State){if(g.phase!=='meter'||g.paused)return;const error=(meter(g)-.5)*2;g.release=error;const r=random(g.seed+g.number*65537);g.actual={x:clamp(g.target.x+error*.65+(r()-.5)*.05,-2,2),y:clamp(g.target.y+Math.abs(error)*.5+(r()-.5)*.05,-2,2)};g.age=0;g.phase='windup';}
export function swing(g:State){if(g.phase!=='flight'||g.paused||g.swingAt!==null)return false;g.swingAt=g.age+SWING_STARTUP;g.swingAim={...g.aim};return true;}
export function ballAt(g:State):Point{const t=clamp(g.age/pitches[g.pitch].duration,0,1),p=pitches[g.pitch];if(t===1)return {...g.actual};return {x:g.actual.x*t+p.breakX*Math.sin(Math.PI*t),y:2.8*(1-t)+g.actual.y*t+p.breakY*Math.sin(Math.PI*t)};}
export function evaluate(g:State):Result{
 const strike=Math.abs(g.actual.x)<=1.08&&Math.abs(g.actual.y)<=1.08;
 const base:Result={title:'',detail:'',timing:null,quality:0,direction:0,launch:0,speed:0,range:0,fair:false,call:strike?'strike':'ball',atBat:'',release:g.release};
 if(g.swingAt===null)return {...base,title:strike?'好球':'坏球',detail:'未挥棒 · '+(strike?'球进入好球区':'球在好球区之外')};
 const timing=g.swingAt-pitches[g.pitch].duration,p=g.mode==='bat'&&g.batting==='normal'?g.actual:g.swingAim??g.aim,dx=p.x-g.actual.x,dy=p.y-g.actual.y,d=Math.hypot(dx,dy);
 if(Math.abs(timing)>.23||d>.85)return {...base,title:'挥空',detail:Math.abs(timing)>.23?(timing<0?'挥棒过早':'挥棒过晚'):'击球位置偏差过大',timing,call:'strike'};
 const quality=clamp(1-Math.abs(timing)/.28-d*.75,0,1)*(g.batting==='normal'?.78:1),direction=clamp(timing*220+dx*22,-70,70),launch=clamp(18-dy*48,-12,65),speed=18+quality*24;
 const radians=launch*Math.PI/180,flight=(speed*Math.sin(radians)+Math.sqrt((speed*Math.sin(radians))**2+2*9.81))/9.81,range=Math.max(0,speed*Math.cos(radians)*flight);
 const fair=Math.abs(direction)<=45&&quality>.15;
 return {...base,title:fair?(launch<8?'地滚球':launch<25?'平飞球':'高飞球'):'界外球',detail:(timing<-.04?'偏早':timing>.04?'偏晚':'时机准确')+' · '+(d<.2?'接近甜区':'偏离甜区'),timing,quality,direction,launch,speed,range,fair,call:fair?'fair':'foul'};
}
function settle(g:State){const result=evaluate(g);if(result.call==='ball')g.balls++;else if(result.call==='strike')g.strikes++;else if(result.call==='foul')g.strikes=Math.min(2,g.strikes+1);
 if(g.strikes>=3)result.atBat='三振 · 打席结束';else if(g.balls>=4)result.atBat='四坏球 · 打席结束';else if(result.fair)result.atBat='球进入场内 · 本轮只展示击球结果';
 g.resolvedAt=g.age;g.result=result;g.history=[result,...g.history].slice(0,10);g.phase='feedback';g.age=0;
}
export function next(g:State){if(g.phase!=='result')return;if(g.result?.atBat){g.balls=0;g.strikes=0;}g.phase='ready';g.age=0;g.swingAt=null;g.swingAim=null;g.result=null;}
export function tick(g:State){if(g.paused||g.phase==='ready'||g.phase==='result')return;g.time+=STEP;g.age+=STEP;
 if(g.phase==='windup'&&g.age>=.8){g.phase='flight';g.age=0;return;}
 if(g.phase==='feedback'){if(g.age>=.55){g.phase='result';g.age=0;}return;}
 if(g.phase!=='flight')return;
 if(g.mode==='pitch'&&g.swingAt===null&&g.age>=pitches[g.pitch].duration-.12){const r=random(g.seed+g.number*3571);const chance=r();if(Math.abs(g.actual.x)<1.25&&Math.abs(g.actual.y)<1.25||chance<.15){g.swingAt=pitches[g.pitch].duration+(r()-.5)*.5;g.swingAim={x:g.actual.x+(r()-.5)*1.25,y:g.actual.y+(r()-.5)*1.25};}}
 if(g.swingAt!==null&&g.age>=g.swingAt&&evaluate(g).speed>0){settle(g);return;}
 if(g.age>=pitches[g.pitch].duration+.25&& (g.swingAt===null||g.age>=g.swingAt))settle(g);
}
