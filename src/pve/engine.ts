import {add,sub,mul,unit,distance,move,bases,positions,BAG,type V,type Role} from '../engine';
import {makeScenario,type Scenario} from './scenarios';
export const STEP=.02;
export const bags=[bases.home,bases.first,bases.second,bases.third,bases.home];
export type Fielder=typeof positions[number];
export type Body={id:Fielder;p:V;target:V;speed:number;task:string};
export type Event={t:number;text:string;kind:'control'|'play'|'rule'|'result'};
export type Ball={p:V;v:V;z:number;age:number;flight:number;stage:'batted'|'ground'|'held'|'throw';owner:Fielder|null;bounced:boolean};
export type Throw={from:Fielder;to:Fielder;point:V;start:V;phase:'prepare'|'flight';age:number;duration:number;error:boolean};
export type Runner={progress:number;goal:number|null;direction:number;turnTo:number;turnLeft:number;stamina:number;idle:number;turns:number;slide:number;cooldown:number;retouch:boolean;retouched:boolean;maxBase:number;settled:number};
export type Frame={t:number;fielders:{id:Fielder;p:V}[];runner:V;progress:number;stamina:number;ball:V;z:number;owner:Fielder|null;controlled:Role;outs:number};
export type State={scenario:Scenario;status:'ready'|'playing'|'paused'|'ended';tick:number;time:number;fielders:Body[];ball:Ball;runner:Runner;controlled:Role;revision:number;axis:V;destination:V|null;facing:V;manualAim:boolean;aimTarget:Fielder|null;pass:Throw|null;primary:Fielder;handled:number;outs:number;caught:boolean;errorUsed:boolean;throws:number;events:Event[];frames:Frame[];outcome:string;success:boolean;reason:string;};
export function runnerPoint(progress:number):V{const p=Math.max(0,Math.min(4,progress));const i=Math.min(3,Math.floor(p));return add(bags[i],mul(sub(bags[i+1],bags[i]),p-i));}
export function body(g:State,id:Fielder){return g.fielders.find(a=>a.id===id)!;}
export function emit(g:State,text:string,kind:Event['kind']='play'){g.events.push({t:g.time,text,kind});if(g.events.length>180)g.events.shift();}
export function frame(g:State):Frame{return {t:g.time,fielders:g.fielders.map(a=>({id:a.id,p:{...a.p}})),runner:runnerPoint(g.runner.progress),progress:g.runner.progress,stamina:g.runner.stamina,ball:{...g.ball.p},z:g.ball.z,owner:g.ball.owner,controlled:g.controlled,outs:g.outs};}
function remember(g:State){g.frames.push(frame(g));if(g.frames.length>1001)g.frames.shift();}
export function create(s:Scenario):State{
 const valid=makeScenario(s.seed,s.side,s.difficulty,s.family);if(JSON.stringify(s)!==JSON.stringify(valid))throw Error('局面必须由种子生成');
 const initial:Record<Fielder,V>={P:{x:0,y:18},C:{x:0,y:-3},'1B':{x:21,y:23},'2B':{x:14,y:33},'3B':{x:-21,y:23},SS:{x:-14,y:33},LF:{x:-34,y:60},CF:{x:0,y:66},RF:{x:34,y:60}};
 const dir={x:Math.sin(s.angle),y:Math.cos(s.angle)},v=mul(dir,s.speed);
 const g:State={scenario:{...s},status:'ready',tick:0,time:0,fielders:positions.map(id=>({id,p:{...initial[id]},target:{...initial[id]},speed:5.6,task:'准备'})),ball:{p:{x:0,y:0},v,z:0,age:0,flight:s.flight,stage:s.flight?'batted':'ground',owner:null,bounced:!s.flight},runner:{progress:s.runnerStart+s.lead/BAG,goal:null,direction:0,turnTo:0,turnLeft:0,stamina:100,idle:0,turns:0,slide:0,cooldown:0,retouch:false,retouched:false,maxBase:s.runnerStart,settled:0},controlled:s.side==='attack'?'R':'P',revision:0,axis:{x:0,y:0},destination:null,facing:{x:0,y:1},manualAim:false,aimTarget:null,pass:null,primary:'P',handled:0,outs:s.outs,caught:false,errorUsed:false,throws:0,events:[],frames:[],outcome:'',success:false,reason:''};
 if(s.family==='outfield'||s.family==='error'){g.ball.p=mul(dir,45);g.ball.v=mul(v,.45);g.ball.flight=0;g.ball.stage='ground';g.ball.bounced=true;}
 g.primary=choosePrimary(g);if(s.side==='defend')g.controlled=g.primary;plan(g);remember(g);return g;
}
function clamp(p:V){const q={x:Math.max(-80,Math.min(80,p.x)),y:Math.max(-8,Math.min(92,p.y))};return Math.hypot(q.x,q.y)>94?mul(unit(q),94):q;}
export function start(g:State){if(g.status==='ready'||g.status==='paused'){g.status='playing';if(g.events.length===0)emit(g,'击球开始');}}
export function pause(g:State){if(g.status==='playing'){g.status='paused';g.axis={x:0,y:0};g.destination=null;}}
export function setAxis(g:State,v:V){g.axis=unit(v);if(Math.hypot(v.x,v.y)>.01){g.destination=null;if(!g.manualAim)g.facing=unit(v);}}
export function aim(g:State,v:V){if(g.status==='playing'&&Math.hypot(v.x,v.y)>.01){g.manualAim=true;g.facing=unit(v);}}
export function go(g:State,p:V){if(g.status!=='playing')return;if(g.controlled==='R'){const current=runnerPoint(g.runner.progress);const i=Math.min(3,Math.floor(g.runner.progress));const u=unit(sub(bags[i+1],bags[i]));advance(g,(p.x-current.x)*u.x+(p.y-current.y)*u.y>=0?1:-1);}else{g.destination=clamp(p);g.axis={x:0,y:0};}}
export function advance(g:State,dir:1|-1){if(g.status!=='playing'||g.controlled!=='R'||g.runner.slide>0)return;const r=g.runner;g.axis={x:0,y:0};r.goal=dir===1?Math.min(4,Math.max(Math.floor(r.progress+1e-6)+1,(r.goal??0)+1)):Math.max(g.scenario.runnerStart,Math.ceil(r.progress-1e-6)-1);}
export function hold(g:State){g.axis={x:0,y:0};g.destination=null;if(g.controlled==='R')g.runner.goal=null;if(g.pass?.phase==='prepare'&&g.pass.from===g.controlled){g.pass=null;emit(g,'取消出手');}}
export function slide(g:State){const r=g.runner;if(g.status!=='playing'||g.controlled!=='R'||r.turnLeft>0||r.cooldown>0)return;const goal=r.goal??Math.min(4,Math.ceil(r.progress));const d=Math.abs(goal-r.progress)*BAG;if(d<1||d>5||(r.direction&&Math.sign(goal-r.progress)!==r.direction))return;g.axis={x:0,y:0};r.goal=goal;r.slide=.65;r.cooldown=2;r.stamina=Math.max(0,r.stamina-8);}
function setControl(g:State,id:Fielder){if(g.scenario.side!=='defend'||g.controlled===id)return;g.controlled=id;g.revision++;g.destination=null;g.manualAim=false;g.aimTarget=null;emit(g,'控制 '+id,'control');}
export function switchPlayer(g:State){if(g.status!=='playing'||g.scenario.side!=='defend'||g.ball.owner||g.pass)return;const candidates=g.fielders.filter(a=>a.id!==g.controlled).sort((a,b)=>distance(a.p,g.ball.p)-distance(b.p,g.ball.p));setControl(g,candidates[0].id);}
export function prediction(g:State,dt:number){
 const b=g.ball;if(b.stage==='held'||b.stage==='throw')return {p:{...b.p},z:b.z};
 if(b.stage==='batted'&&b.age+dt<b.flight){const t=b.age+dt;return {p:clamp(add(b.p,mul(b.v,dt))),z:4.9*t*(b.flight-t)};}
 const air=b.stage==='batted'?Math.max(0,b.flight-b.age):0;
 const p=add(b.p,mul(b.v,Math.min(dt,air)));const speed=Math.hypot(b.v.x,b.v.y)*(b.stage==='batted'?.45:1),ground=Math.max(0,dt-air),t=Math.min(ground,speed/1.6);
 return {p:clamp(add(p,mul(unit(b.v),speed*t-.8*t*t))),z:0};
}
function interception(g:State,a:Body){for(let dt=0;dt<=10;dt+=.1){const b=prediction(g,dt);if(b.z<=1.8&&distance(a.p,b.p)<=a.speed*Math.max(0,dt-g.scenario.reaction)+1.2)return {dt,p:b.p};}return {dt:12+distance(a.p,prediction(g,15).p)/a.speed,p:prediction(g,15).p};}
export function choosePrimary(g:State):Fielder{return [...g.fielders].sort((a,b)=>interception(g,a).dt-interception(g,b).dt||a.id.localeCompare(b.id))[0].id;}
function targetBase(g:State){if(g.runner.retouch&&!g.runner.retouched)return g.scenario.runnerStart;return Math.min(4,Math.max(g.scenario.runnerStart+1,Math.ceil(g.runner.progress+.05)));}
function baseFielder(base:number):Fielder{return base===1?'1B':base===2?'SS':base===3?'3B':'C';}
function assign(g:State,id:Fielder,p:V,task:string){const a=body(g,id);a.target=clamp(p);a.task=task;}
export function plan(g:State){
 const owner=g.ball.owner,base=targetBase(g),bag=bags[base],runner=runnerPoint(g.runner.progress);
 for(const [n,id] of [[1,'1B'],[2,'SS'],[3,'3B'],[4,'C']] as [number,Fielder][])if(id!==owner)assign(g,id,bags[n],'守垒');
 assign(g,'P',add(bag,mul(unit(sub(bag,owner?body(g,owner).p:g.ball.p)),5)),'后方保护');
 if(g.scenario.family!=='ground'&&owner!=='2B'){const source=owner?body(g,owner).p:g.ball.p;assign(g,'2B',add(bag,mul(sub(source,bag),.5)),'接应');}
 if(!owner&&!g.pass){const primary=body(g,g.primary),p=interception(g,primary).p;assign(g,primary.id,p,'主接');const backup=g.fielders.filter(a=>['LF','CF','RF'].includes(a.id)&&a.id!==primary.id).sort((a,b)=>distance(a.p,p)-distance(b.p,p))[0];if(backup)assign(g,backup.id,add(p,mul(unit(p),6)),'后方保护');}
 if(owner&&!g.pass){assign(g,owner,g.scenario.family==='ground'?bags[1]:distance(body(g,owner).p,runner)<9?runner:body(g,owner).p,'持球');}
 if(g.pass){assign(g,g.pass.to,g.pass.point,'迎球');}
}
export function recommended(g:State):Fielder|null{if(!g.ball.owner)return null;const base=targetBase(g),id=baseFielder(base);if(g.scenario.family!=='ground'&&g.ball.owner!=='2B'&&distance(body(g,g.ball.owner).p,bags[base])>35)return '2B';return id===g.ball.owner?null:id;}
export function passTarget(g:State):Fielder|null{
 if(g.pass)return g.pass.to;if(!g.manualAim)return recommended(g);if(g.controlled==='R')return null;
 const p=body(g,g.controlled).p,candidates=g.fielders.filter(a=>a.id!==g.controlled).map(a=>({id:a.id,d:distance(p,a.p),dot:unit(sub(a.p,p)).x*g.facing.x+unit(sub(a.p,p)).y*g.facing.y})).filter(a=>a.d>.1&&a.dot>=.5).sort((a,b)=>Math.round(b.dot*1000)-Math.round(a.dot*1000)||a.d-b.d);
 const best=candidates[0],old=candidates.find(a=>a.id===g.aimTarget);if(old&&best&&old.dot>=best.dot-.035)return old.id;g.aimTarget=best?.id??null;return g.aimTarget;
}
export function throwBall(g:State,to:Fielder|null=passTarget(g),automatic=false){
 if(g.status!=='playing'||g.pass||!g.ball.owner||!to||to===g.ball.owner||(!automatic&&g.controlled!==g.ball.owner))return false;
 const from=g.ball.owner,point={...(to===baseFielder(targetBase(g))?bags[targetBase(g)]:body(g,to).p)};g.pass={from,to,point,start:{...body(g,from).p},phase:'prepare',age:0,duration:0,error:g.scenario.family==='error'&&!g.errorUsed};if(g.pass.error)g.errorUsed=true;emit(g,from+' → '+to);return true;
}
function receive(g:State,id:Fielder){const fly=g.scenario.family==='fly'&&!g.ball.bounced&&g.ball.stage==='batted';g.ball.owner=id;g.ball.stage='held';g.ball.z=0;g.ball.p={...body(g,id).p};g.handled=g.time;setControl(g,id);emit(g,id+' 接稳球');if(fly){g.caught=true;g.outs=Math.min(3,g.outs+1);g.runner.retouch=true;g.runner.retouched=Math.abs(g.runner.progress-g.scenario.runnerStart)*BAG<=.55;emit(g,'接杀：离垒跑者须先回垒','rule');if(g.outs>=3)finish(g,'第三出局 · 接杀',g.scenario.side==='defend','接杀形成第三出局，半局结束。');}}
export function finish(g:State,outcome:string,success:boolean,reason:string){g.status='ended';g.outcome=outcome;g.success=success;g.reason=reason;g.axis={x:0,y:0};g.destination=null;g.pass=null;emit(g,outcome,'result');remember(g);}
function run(g:State){
 const r=g.runner;r.cooldown=Math.max(0,r.cooldown-STEP);if(r.turnLeft>0){r.turnLeft=Math.max(0,r.turnLeft-STEP);if(!r.turnLeft)r.direction=r.turnTo;return;}
 if(g.scenario.side==='defend'){if(g.scenario.family==='ground')r.goal=1;else if(r.retouch&&!r.retouched)r.goal=g.scenario.runnerStart;else if(g.caught&&r.retouched)r.goal=g.scenario.runnerStart;else if(g.scenario.family==='fly'&&!g.caught&&!g.ball.bounced&&g.outs<2)r.goal=1.35;else{const next=Math.min(4,Math.floor(r.progress+1e-6)+1);const danger=g.ball.owner?distance(body(g,g.ball.owner).p,bags[next])/20+.45:3;const running=(next-r.progress)*BAG/6;if(r.goal===null||r.progress>=r.goal-1e-5)r.goal=next<=2||danger>running+.7?next:Math.floor(r.progress);}}
 let sign=0;if(g.controlled==='R'&&Math.hypot(g.axis.x,g.axis.y)>.01){const i=Math.min(3,Math.floor(r.progress)),u=unit(sub(bags[i+1],bags[i])),dot=u.x*g.axis.x+u.y*g.axis.y;sign=Math.abs(dot)>.2?Math.sign(dot):0;r.goal=null;}
 else if(r.goal!==null&&Math.abs(r.goal-r.progress)>1e-5)sign=Math.sign(r.goal-r.progress);
 if(sign&&r.direction&&sign!==r.direction&&!r.slide){r.turnLeft=.32+.28*(1-r.stamina/100);r.turnTo=sign;r.stamina=Math.max(0,r.stamina-18);r.turns++;emit(g,'跑者转身');return;}
 const previous=r.progress;
 if(sign){r.direction=sign;const speed=(r.slide?6.7:6)*(.65+.35*Math.min(1,r.stamina/35));let next=r.progress+sign*speed*STEP/BAG;if(r.goal!==null)next=sign>0?Math.min(next,r.goal):Math.max(next,r.goal);r.progress=Math.max(g.scenario.runnerStart,Math.min(4,next));}
 if(Math.abs(r.progress-previous)>1e-9){r.stamina=Math.max(0,r.stamina-2*STEP);r.idle=0;}else{r.idle+=STEP;if(r.idle>=1)r.stamina=Math.min(100,r.stamina+6*STEP);}
 if(r.slide>0)r.slide=Math.max(0,r.slide-STEP);r.maxBase=Math.max(r.maxBase,Math.floor(r.progress+1e-7));
}
function ballStep(g:State){const b=g.ball;
 if(g.pass){const p=g.pass;p.age+=STEP;
  if(p.phase==='prepare'){b.p={...body(g,p.from).p};if(p.age>=.45){p.phase='flight';p.age=0;p.start={...body(g,p.from).p};const d=distance(p.start,p.point);p.duration=(d+.025*Math.max(0,d-35)**2)/20;b.owner=null;b.stage='throw';g.throws++;}}
  if(p.phase==='flight'){const t=Math.min(1,p.age/Math.max(STEP,p.duration));const destination=p.error?add(p.point,{x:6,y:2}):p.point;b.p=add(p.start,mul(sub(destination,p.start),t));b.z=.8+Math.sin(t*Math.PI)*1.2;if(t>=1){g.pass=null;if(distance(body(g,p.to).p,b.p)<=1.7)receive(g,p.to);else{b.stage='ground';b.z=0;b.v=mul(unit(sub(p.point,p.start)),4);b.bounced=true;g.primary=choosePrimary(g);setControl(g,g.primary);emit(g,'漏传，继续追球');}}}return;
 }
 if(b.owner){b.p={...body(g,b.owner).p};return;}
 const next=prediction(g,STEP);b.age+=STEP;b.p=next.p;b.z=next.z;
 if(b.stage==='batted'&&b.age>=b.flight){b.stage='ground';b.v=mul(b.v,.45);b.bounced=true;emit(g,'球落地');}
 else if(b.stage==='ground'){const speed=Math.max(0,Math.hypot(b.v.x,b.v.y)-1.6*STEP);b.v=mul(unit(b.v),speed);}
 if(g.time<g.scenario.reaction)return;
 if(b.z<=1.8){const catcher=g.fielders.filter(a=>distance(a.p,b.p)<=1.35).sort((a,c)=>distance(a.p,b.p)-distance(c.p,b.p))[0];if(catcher)receive(g,catcher.id);}
}
export function tick(g:State){
 if(g.status!=='playing')return;const previousRunner=runnerPoint(g.runner.progress),previousOwner=g.ball.owner,previousFielders=new Map(g.fielders.map(a=>[a.id,{...a.p}]));g.tick++;g.time=g.tick*STEP;
 if(g.tick%5===1){plan(g);if(g.scenario.side==='attack'&&g.ball.owner&&g.time-g.handled>.5&&!g.pass){const to=recommended(g);if(to)throwBall(g,to,true);}}
 for(const a of g.fielders){if(g.pass?.phase==='prepare'&&g.pass.from===a.id&&g.pass.age>=.35)continue;const prep=g.pass?.phase==='prepare'&&g.pass.from===a.id;
  if(g.time<g.scenario.reaction&&a.id!==g.controlled)continue;
  const receiving=g.pass?.phase==='flight'&&g.pass.to===a.id,setting=receiving&&g.pass!.duration-g.pass!.age<.2&&distance(a.p,g.pass!.point)<1.7;const speed=a.speed*(prep?.45:setting?.35:1);
  if(receiving)a.p=move(a.p,g.pass!.point,speed*STEP);
  else if(a.id===g.controlled){if(Math.hypot(g.axis.x,g.axis.y)>.01)a.p=clamp(add(a.p,mul(g.axis,speed*STEP)));else if(g.destination)a.p=move(a.p,g.destination,speed*STEP);}
  else a.p=move(a.p,a.target,speed*STEP);
 }
 run(g);ballStep(g);if((g as State).status==='ended')return;adjudicate(g,previousRunner,previousOwner,previousFielders);
 if((g as State).status==='ended')return;
 if(g.time>=45)finish(g,'局面结束',false,'45秒内未完成处理');
 if(g.tick%5===0&&g.status==='playing')remember(g);
}

function out(g:State,title:string,reason:string){g.outs=Math.min(3,g.outs+1);finish(g,title,g.scenario.side==='defend',reason);}
function adjudicate(g:State,previousRunner:V,previousOwner:Fielder|null,previousFielders:Map<Fielder,V>){
 const r=g.runner,runner=runnerPoint(r.progress),epsilon=.55/BAG;
 if(g.scenario.family==='ground'&&r.progress>=1-epsilon){finish(g,'安全上一垒',g.scenario.side==='attack','跑者先到达一垒接触范围。');return;}
 if(r.retouch&&!r.retouched&&Math.abs(r.progress-g.scenario.runnerStart)<=epsilon){r.retouched=true;emit(g,'已完成回垒，可再进垒','rule');}
 const onBase=Math.abs(r.progress-Math.round(r.progress))<=epsilon&&r.progress>0;
 const stationary=distance(previousRunner,runner)<1e-8;
 if(g.scenario.family!=='ground'&&onBase&&stationary&&(!r.retouch||r.retouched)&&(g.ball.owner||g.pass||r.progress>=2)){
  r.settled+=STEP;
  if(r.settled>=1.5){const advanced=r.progress>=2-epsilon,retouched=g.caught&&r.retouched;
   finish(g,advanced?'安全推进至'+(Math.round(r.progress)===2?'二垒':Math.round(r.progress)===3?'三垒':'本垒'):retouched?'接杀后完成回垒':'防守限制推进',g.scenario.side==='attack'?advanced||retouched:!advanced,advanced?'安全停垒1.5秒，本球结算；窗口内可继续进垒。':retouched?'跑者完成回垒义务，防守取得接杀并限制推进。':'球已收稳，跑者留在原垒，防守限制了额外推进。');return;}
 }else r.settled=0;
 const owner=g.ball.owner;if(!owner)return;const f=body(g,owner);
 if(g.scenario.family==='ground'&&r.progress<1-epsilon&&distance(f.p,bags[1])<=1.05){out(g,'一垒封杀','守备持球先触及一垒，打者跑者尚未到垒。');return;}
 if(g.scenario.family==='fly'&&r.retouch&&!r.retouched&&distance(f.p,bags[g.scenario.runnerStart])<=1.05){out(g,'回垒申诉出局','接杀后尚未回垒，守备持球触原垒完成训练中的自动申诉。');return;}
 if(g.scenario.family==='fly'&&g.ball.bounced&&!g.caught&&r.progress<2-epsilon&&distance(f.p,bags[2])<=1.05){out(g,'二垒封杀','高飞球未接杀，后方打者跑者使一垒跑者必须进二垒。');return;}
 if(!onBase){const before=previousOwner===owner?sub(previousFielders.get(owner)!,previousRunner):sub(f.p,runner),after=sub(f.p,runner),d=sub(after,before),den=d.x*d.x+d.y*d.y,t=den?Math.max(0,Math.min(1,-(before.x*d.x+before.y*d.y)/den)):0;if(Math.hypot(...Object.values(add(before,mul(d,t))))<=.7)out(g,'跑者被触杀','持球守备接触到未在垒包上的跑者。');}
}
