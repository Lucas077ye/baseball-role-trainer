/** Independent, deterministic training simulation. Metres, seconds; not a complete umpire. */
export type V={x:number;y:number};
export const DT=.02, BAG=27.4;
const k=BAG/Math.sqrt(2);
export const bases={home:{x:0,y:0},first:{x:k,y:k},second:{x:0,y:2*k},third:{x:-k,y:k}};
export const positions=['P','C','1B','2B','3B','SS','LF','CF','RF'] as const;
export type Role=typeof positions[number]|'R';
export type Drill='rundown'|'relay'|'advance';
export const drills:Record<Drill,{name:string;subtitle:string;roles:Role[];goal:string;steps:string[]}>={
 rundown:{name:'一二垒间夹杀',subtitle:'读跑者 · 交球 · 接替',roles:['1B','2B','P','SS','R'],goal:'让跑者回原垒，减少无效交球；进攻方争取安全抵达二垒。',steps:['先看清持球者和两端守备。','防守持球时选择队友传球；无球时移到接替点并要球。','进攻用前进/返垒或移动控制方向，接近垒包再滑扑。']},
 relay:{name:'外野安打接应',subtitle:'提前进入线路 · 要球 · 回传',roles:['2B','SS','CF','RF'],goal:'提前进入外野回传线路，再把球交给守二垒的队友。',steps:['虚线圈是你的建议接应点，不会自动替你移动。','进入线路后按要球；线路不清楚时电脑会拒绝。','接稳后选择守二垒的队友并传球，观察跑者位置。']},
 advance:{name:'一垒跑者进二垒',subtitle:'观察回传 · 判断进退 · 滑垒',roles:['R'],goal:'判断球与防守位置，争取二垒；危险时及时回到一垒。',steps:['开始后决定是否前进，移动由你控制。','看球权与接球者，来不及时可以返垒。','滑垒/扑垒只在距离目标垒1–5米时有效，动作期间不能转向。']}
};
export type Actor={id:Role;p:V;target:V;task:string;speed:number;rotation?:{exit:V;end:V;phase:'exit'|'cover'}};
export type Ball={p:V;z:number;owner:Role|null;stage:'held'|'loft'|'ground'|'throw';start:V;end:V;age:number;duration:number;groundSpeed:number};
export type Pass={from:Role;to:Role;point:V;phase:'prepare'|'flight';age:number;duration:number;start:V};
export type Log={t:number;text:string;kind:'info'|'decision'|'result'};
export type Frame={stamina?:number;turning?:number;controlled?:Role;t:number;actors:{id:Role;p:V}[];ball:V;z:number;owner:Role|null};
export type Game={runnerEnergy:{stamina:number;heading:number;turnLeft:number;turnTo:number;idle:number;turns:number};manualAim:boolean;aimTarget:Role|null;teamControl:boolean;initialRole:Role;controlRevision:number;facing:V;version:1;drill:Drill;role:Role;seed:number;tick:number;time:number;status:'ready'|'playing'|'paused'|'ended';actors:Actor[];ball:Ball;pass:Pass|null;intent:V|null;axis:V;runnerGoal:'first'|'second';runnerLeft:boolean;motion:null|{kind:'slide'|'dive';left:number;target:V};cooldown:number;handled:number;autoPassWait:number;notice:string;outcome:string;events:Log[];frames:Frame[];metrics:{throws:number;requests:number;accepted:number;travel:number;playerThrows:number};};
export const add=(a:V,b:V):V=>({x:a.x+b.x,y:a.y+b.y});
export const sub=(a:V,b:V):V=>({x:a.x-b.x,y:a.y-b.y});
export const mul=(a:V,n:number):V=>({x:a.x*n,y:a.y*n});
export const distance=(a:V,b:V)=>Math.hypot(a.x-b.x,a.y-b.y);
export function unit(a:V):V {const d=Math.hypot(a.x,a.y);return d>1e-9?mul(a,1/d):{x:0,y:0};}
export function move(a:V,b:V,d:number):V{return distance(a,b)<=d?{...b}:add(a,mul(unit(sub(b,a)),d));}
export function actor(g:Game,id:Role){return g.actors.find(a=>a.id===id)!;}
export function project(p:V){const d=sub(bases.second,bases.first);return ((p.x-bases.first.x)*d.x+(p.y-bases.first.y)*d.y)/(BAG*BAG);}
export function lane(p:V):V {const t=Math.max(0,Math.min(1,project(p))),center=add(bases.first,mul(sub(bases.second,bases.first),t));return distance(p,center)>2.5?add(center,mul(unit(sub(p,center)),2.5)):p;}
function field(p:V):V {const q={x:Math.max(-82,Math.min(82,p.x)),y:Math.max(-6,Math.min(90,p.y))};return Math.hypot(q.x,q.y)>92?mul(unit(q),92):q;}
function random(seed:number){let x=seed>>>0;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};}
function log(g:Game,text:string,kind:Log['kind']='info'){g.notice=text;g.events.push({t:g.time,text,kind});if(g.events.length>160)g.events.shift();}
function end(g:Game,text:string){g.status='ended';g.outcome=text;g.pass=null;g.axis={x:0,y:0};g.intent=null;log(g,text,'result');snapshot(g);}
function snapshot(g:Game){g.frames.push({stamina:g.runnerEnergy.stamina,turning:g.runnerEnergy.turnLeft,controlled:g.role,t:g.time,actors:g.actors.map(a=>({id:a.id,p:{...a.p}})),ball:{...g.ball.p},z:g.ball.z,owner:g.ball.owner});if(g.frames.length>901)g.frames.shift();}
export function createGame(drill:Drill,role:Role,seed=20261202,teamControl=false):Game {
 if(!drills[drill]||!drills[drill].roles.includes(role)||!Number.isSafeInteger(seed))throw Error('训练或角色无效');
 const rnd=random(seed),offset=(rnd()-.5)*10;
 const initial:Record<Role,V>={P:{x:8,y:22},C:{x:0,y:-2},'1B':bases.first,'2B':add(bases.second,{x:1,y:-1}),'3B':bases.third,SS:add(bases.second,{x:-4,y:4}),LF:{x:-36,y:58},CF:{x:offset,y:66},RF:{x:35,y:58},R:move(bases.first,bases.second,5+rnd()*2)};
 if(drill!=='rundown'){initial.R={...bases.first};initial['2B']={x:12,y:36};initial.SS={...bases.second};}
 const landing={x:14+offset,y:65+rnd()*8};
 const g:Game={runnerEnergy:{stamina:100,heading:0,turnLeft:0,turnTo:0,idle:0,turns:0},manualAim:false,aimTarget:null,teamControl:teamControl&&drill==='rundown'&&role!=='R',initialRole:role,controlRevision:0,facing:unit(sub(bases.second,bases.first)),version:1,drill,role,seed,tick:0,time:0,status:'ready',actors:([...positions,'R'] as Role[]).map(id=>({id,p:{...initial[id]},target:{...initial[id]},task:id==='R'?'观察球权':'守备准备',speed:id==='R'?6:5.6})),ball:{p:drill==='rundown'?{...initial['1B']}:{...landing},z:drill==='rundown'?0:8,owner:drill==='rundown'?'1B':null,stage:drill==='rundown'?'held':'loft',start:{...landing},end:landing,age:0,duration:2.2,groundSpeed:4},pass:null,intent:null,axis:{x:0,y:0},runnerGoal:'second',runnerLeft:drill==='rundown',motion:null,cooldown:0,handled:0,autoPassWait:0,notice:'选择好角色后，开始这一球。',outcome:'',events:[],frames:[],metrics:{throws:0,requests:0,accepted:0,travel:0,playerThrows:0}};
 if(g.teamControl)g.role='1B';plan(g);snapshot(g);return g;
}
export function start(g:Game){if(g.status==='ready'||g.status==='paused'){g.status='playing';log(g,'训练进行中；空格暂停。');}}
export function pause(g:Game){if(g.status==='playing'){g.status='paused';g.axis={x:0,y:0};g.intent=null;}}
export function setAxis(g:Game,v:V){g.axis=unit(v);if(Math.hypot(v.x,v.y)>0&&!g.manualAim)g.facing=unit(v);if(Math.hypot(v.x,v.y)>0)g.intent=null;}
export function setDestination(g:Game,p:V){if(g.status!=='playing'||g.motion)return;if(!g.manualAim)g.facing=unit(sub(p,actor(g,g.role).p));g.intent=g.role==='R'?lane(p):field(p);g.axis={x:0,y:0};}
export function runTo(g:Game,base:'first'|'second'){if(g.role!=='R'||g.status!=='playing'||g.motion)return;g.runnerGoal=base;setDestination(g,bases[base]);log(g,base==='first'?'已选择返垒':'已选择进二垒','decision');}
export function athletic(g:Game,kind:'slide'|'dive'){
 if(g.status!=='playing'||g.role!=='R')return;
 const p=actor(g,'R').p,target=bases[g.runnerGoal],d=distance(p,target);
 if(g.runnerEnergy.turnLeft>0||(g.runnerEnergy.heading!==0&&Math.sign(project(target)-project(p))!==g.runnerEnergy.heading)){log(g,'先完成转身，再使用滑垒或扑垒。');return;}
 if(g.motion||g.cooldown>0||d<1||d>5){log(g,'距离目标垒1–5米且动作恢复完成后，才可滑垒或扑垒。');return;}
 g.runnerEnergy.stamina=Math.max(0,g.runnerEnergy.stamina-8);
 g.motion={kind,left:kind==='slide'?.75:.6,target:{...target}};g.intent=null;g.cooldown=2;log(g,kind==='slide'?'滑垒：短距离冲向垒包，期间无法转向。':'扑垒：朝目标扑出，结束后需恢复。','decision');
}
export function cancel(g:Game){if(g.pass?.from===g.role&&g.pass.phase==='prepare'){g.pass=null;actor(g,g.role).rotation=undefined;log(g,'已取消未出手传球。');}g.intent=null;g.axis={x:0,y:0};}
function clearLane(g:Game,a:V,b:V){const r=actor(g,'R').p,ab=sub(b,a),len=distance(a,b);if(len<.1)return false;const t=((r.x-a.x)*ab.x+(r.y-a.y)*ab.y)/(len*len);return t<.05||t>.95||distance(r,add(a,mul(ab,t)))>1.1;}
export function passTo(g:Game,to:Role,automatic=false,point?:V):boolean{
 if(g.status!=='playing'||g.pass||!g.ball.owner||to==='R'||to===g.ball.owner||!g.actors.some(a=>a.id===to))return false;
 const from=g.ball.owner,a=actor(g,from),b=actor(g,to),target=point??b.p;
 if(!automatic&&from!==g.role){log(g,'你还没有持球，可以先要球。');return false;}
 const obstructed=!clearLane(g,a.p,target);
 if(automatic&&obstructed)return false;
 g.pass={from,to,point:{...target},phase:'prepare',age:0,duration:0,start:{...a.p}};
 b.target={...target};b.task='准备接球';if(from===g.role&&!g.teamControl)g.intent=null;
 log(g,`${from} 准备传给 ${to}；出手前可取消。${obstructed?' 注意：跑者在线路附近，建议侧身出球。':''}`,'decision');return true;
}
export function requestBall(g:Game){
 if(g.status!=='playing'||g.role==='R')return;
 g.metrics.requests++;
 if(g.pass){log(g,'球正在交接，请先完成接球。');return;}
 if(!g.ball.owner){log(g,'队友还未控制住球，先进入接应位置。');return;}
 if(g.ball.owner===g.role){log(g,'你已持球，请选择传球队员。');return;}
 const me=actor(g,g.role),owner=actor(g,g.ball.owner),gap=distance(me.p,me.target);
 if(gap>7||distance(me.p,owner.p)>42){log(g,`要球未获响应：先靠近接应位置（还差 ${gap.toFixed(1)} 米）。`);return;}
 if(!clearLane(g,owner.p,me.p)){log(g,'要球未获响应：接球线路被跑者挡住。');return;}
 if(passTo(g,g.role,true)){g.metrics.accepted++;log(g,'队友回应要球，准备接球。','decision');}
}
function task(a:Actor,p:V,text:string){a.target={...p};a.task=text;}
const rundownSide=(id:Role):'first'|'second'=>id==='1B'||id==='P'?'first':'second';
const laneNormal=()=>{const u=unit(sub(bases.second,bases.first));return {x:-u.y,y:u.x};};
function receivingPoint(base:'first'|'second'){return add(bases[base],mul(laneNormal(),2.5));}
function backupPoint(base:'first'|'second'){const u=unit(sub(bases.second,bases.first));return add(add(bases[base],mul(u,base==='first'?-3:3)),mul(laneNormal(),3.5));}
function endpoint(g:Game,base:'first'|'second',owner:Role):Actor {
 const ids:Role[]=base==='first'?['1B','P']:['2B','SS'];
 const available=ids.map(id=>actor(g,id)).filter(a=>a.id!==owner&&a.id!==g.pass?.from);
 return available.sort((a,b)=>{
  const score=(x:Actor)=>distance(x.p,receivingPoint(base))+(x.rotation?8:0)+(x.id===g.role&&distance(x.p,receivingPoint(base))>5?30:0);
  return score(a)-score(b)||a.id.localeCompare(b.id);
 })[0]??actor(g,ids.find(id=>id!==owner)!);
}
export function plan(g:Game){
 const runner=actor(g,'R');
 if(g.drill==='rundown'){
  const owner=g.ball.owner;
  for(const id of ['1B','P','2B','SS'] as Role[]){const a=actor(g,id);if(a.rotation){const rot=a.rotation;if(rot.phase==='exit'&&distance(a.p,rot.exit)<.08)rot.phase='cover';if(rot.phase==='cover'&&distance(a.p,rot.end)<.15){task(a,rot.end,'原垒后方保护');a.rotation=undefined;}else task(a,rot.phase==='exit'?rot.exit:rot.end,rot.phase==='exit'?'退出跑垒通道':'返回原垒后侧');}}
  for(const base of ['first','second'] as const){
   const receiver=g.pass&&rundownSide(g.pass.to)===base?actor(g,g.pass.to):endpoint(g,base,owner??'1B');
   for(const id of (base==='first'?['1B','P']:['2B','SS']) as Role[]){const a=actor(g,id);if(a.id===owner||a.id===g.pass?.from||a.id===g.pass?.to||a.rotation)continue;task(a,a===receiver?receivingPoint(base):backupPoint(base),a===receiver?'守'+(base==='first'?'一':'二')+'垒端接球':'原垒后方保护');}
  }
  if(!owner&&!g.pass){const nearest=g.actors.filter(a=>a.id!=='R').sort((a,b)=>distance(a.p,g.ball.p)-distance(b.p,g.ball.p))[0];nearest.rotation=undefined;task(nearest,g.ball.p,'捡回漏传球');}
  task(actor(g,'CF'),{x:-7,y:48},'二垒后方保护');task(actor(g,'RF'),{x:30,y:24},'一垒后方保护');
  if(owner&&!g.pass){const a=actor(g,owner);a.rotation=undefined;task(a,distance(a.p,runner.p)<3?runner.p:add(runner.p,{x:-1.5,y:-1.5}),'持球追击');}
 }else{
  const landing=g.ball.stage==='loft'?g.ball.end:g.ball.p;
  const primary=!g.ball.owner&&!g.pass?g.actors.filter(a=>a.id!=='R').sort((a,b)=>distance(a.p,landing)-distance(b.p,landing))[0]:null;
  const source=g.ball.owner?actor(g,g.ball.owner).p:landing;
  const relay=add(bases.second,mul(sub(source,bases.second),.55));
  if(g.ball.owner!=='2B')task(actor(g,'2B'),relay,'接应线路');
  if(g.ball.owner!=='SS')task(actor(g,'SS'),bases.second,'守二垒');
  if(g.ball.owner!=='P')task(actor(g,'P'),add(bases.second,{x:-5,y:-5}),'漏传保护');
  if(g.ball.owner!=='RF'&&actor(g,'RF').task!=='主接')task(actor(g,'RF'),add(landing,{x:7,y:6}),'后方保护');
  if(primary)task(primary,landing,'主接');
  if(g.ball.owner&&!g.pass&&distance(actor(g,g.ball.owner).p,bases.second)<4)task(actor(g,g.ball.owner),runner.p,'持球追击');
 }
 if(g.pass){const receiver=actor(g,g.pass.to);task(receiver,g.pass.point,'接球');if(g.pass.phase==='prepare')task(actor(g,g.pass.from),g.pass.start,'准备出手');}
 if(g.role!=='R'){
  const p=runner.p;let goal:'first'|'second'='second';
  if(g.drill==='rundown'){
   const threat=g.pass&&g.pass.phase==='flight'?g.pass.point:g.ball.owner?actor(g,g.ball.owner).p:null;
   if(threat){const diff=project(threat)-project(p);goal=diff>.035?'first':diff<-.035?'second':g.runnerGoal;}
  }
  g.runnerGoal=goal;task(runner,bases[goal],goal==='first'?'返垒':'进二垒');
 }
}
function automaticPass(g:Game){
 const id=g.ball.owner;if(!id||id===g.role||g.pass||g.time-g.handled<.45||g.time<g.autoPassWait)return;
 const holder=actor(g,id),runner=actor(g,'R');
 if(g.drill==='rundown'){
  const ahead=project(holder.p)>project(runner.p),goal=ahead?'first':'second',gap=distance(holder.p,runner.p);
  if(g.role==='R'&&!g.intent&&Math.hypot(g.axis.x,g.axis.y)<.01&&!g.motion)return;
  if(gap<=1.4)return; // Reachable tag takes priority over another exchange.
  if(gap<7||g.time-g.handled>1.2||distance(runner.p,bases[goal])<10){
   const receiver=endpoint(g,goal,id),point=receiver.id===g.role?receiver.p:receivingPoint(goal);
   if(receiver.id===g.role&&distance(receiver.p,receivingPoint(goal))>5)return;
   if(!clearLane(g,holder.p,point)){
    // Create an open throwing lane instead of silently rejecting every future attempt.
    const n=laneNormal(),u=unit(sub(bases.second,bases.first));
    const t=Math.max(0,Math.min(1,project(holder.p)));
    task(holder,add(add(bases.first,mul(u,t*BAG)),mul(n,4.5)),'侧移打开回传线路');
    return;
   }
   if(passTo(g,receiver.id,true,point)){receiver.rotation=undefined;g.autoPassWait=g.time+.7;}
  }
 }else{
  if(id==='SS')return;
  const target=id==='2B'?'SS':distance(holder.p,bases.second)>35?'2B':'SS';
  const r=actor(g,target);
  if(target===g.role&&distance(r.p,r.target)>6){if(g.time-g.handled>3){passTo(g,'SS',true,bases.second);}return;}
  passTo(g,target,true,target==='SS'?bases.second:r.p);
 }
}
function beginRotation(g:Game,from:Role){
 if(g.drill!=='rundown')return;
 const a=actor(g,from),u=unit(sub(bases.second,bases.first)),n={x:-u.y,y:u.x},offset=sub(a.p,bases.first),signed=offset.x*n.x+offset.y*n.y,sign=signed<0?-1:1;
 const exit=add(a.p,mul(n,sign*Math.max(0,2-Math.abs(signed))));const base=rundownSide(from);
 a.rotation={exit,end:backupPoint(base),phase:'exit'};
}
function possession(g:Game,id:Role){g.ball.owner=id;g.ball.stage='held';g.ball.z=0;g.ball.p={...actor(g,id).p};g.handled=g.time;actor(g,id).rotation=undefined;if(g.teamControl)switchControl(g,id);log(g,`${id} 接稳球，球权已转换。`);}
export function tick(g:Game){
 if(g.status!=='playing')return;
 g.tick++;g.time=g.tick*DT;g.cooldown=Math.max(0,g.cooldown-DT);
 if(g.tick%5===1){plan(g);automaticPass(g);}
 const before=new Map(g.actors.map(a=>[a.id,{...a.p}]));
 for(const a of g.actors){
  if(a.id==='R'){moveRunner(g,a);if(g.role==='R')g.metrics.travel+=distance(before.get('R')!,a.p);continue;}
  const preparing=g.pass?.phase==='prepare'&&g.pass.from===a.id;
  if(preparing&&(!g.teamControl||g.pass!.age>=.35))continue;
  const receiving=g.teamControl&&g.pass?.phase==='flight'&&g.pass.to===a.id;
  const catchSet=receiving&&g.pass!.duration-g.pass!.age<=.2&&distance(a.p,g.pass!.point)<=1.7;
  const speed=a.speed*(preparing?.45:catchSet?.35:1);
  if(receiving){a.p=move(a.p,g.pass!.point,speed*DT);a.task=catchSet?'调整接球动作':'自动迎球';continue;}
  if(a.id===g.role){
   if(Math.hypot(g.axis.x,g.axis.y)>.01)a.p=add(a.p,mul(g.axis,speed*DT));
   else if(g.intent)a.p=move(a.p,g.intent,speed*DT);
   a.p=field(a.p);g.metrics.travel+=distance(before.get(a.id)!,a.p);
  }else a.p=move(a.p,a.target,speed*DT);
 }
 const pass=g.pass;
 if(pass){
  pass.age+=DT;
  if(pass.phase==='prepare')g.ball.p={...actor(g,pass.from).p};
  if(pass.phase==='prepare'&&pass.age>=.45&&distance(actor(g,pass.to).p,pass.point)<1){
   pass.phase='flight';pass.age=0;pass.start={...actor(g,pass.from).p};pass.duration=(distance(pass.start,pass.point)+.025*Math.max(0,distance(pass.start,pass.point)-35)**2)/20;
   g.metrics.throws++;if(pass.from===g.role)g.metrics.playerThrows++;
   g.ball.owner=null;g.ball.stage='throw';beginRotation(g,pass.from);log(g,`${pass.from} → ${pass.to}，球已出手。`);
  }
  if(pass.phase==='flight'){
   const t=Math.min(1,pass.age/Math.max(DT,pass.duration));g.ball.p=add(pass.start,mul(sub(pass.point,pass.start),t));g.ball.z=.8+Math.sin(t*Math.PI)*1.2;
   if(t>=1){g.pass=null;if(distance(actor(g,pass.to).p,pass.point)<=1.7)possession(g,pass.to);else{g.ball.stage='ground';g.ball.z=0;g.ball.end=add(pass.point,mul(unit(sub(pass.point,pass.start)),8));g.ball.groundSpeed=4;if(g.teamControl)switchNearest(g);log(g,'接球队员离开接球点，球落地。');}}
  }
  if(pass.phase==='prepare'&&pass.age>6){g.pass=null;log(g,'接球队员未到位，取消等待；重新安排传球。');}
 }else if(g.ball.owner)g.ball.p={...actor(g,g.ball.owner).p};
 else{
  const b=g.ball;b.age+=DT;
  if(b.stage==='loft'){const t=Math.min(1,b.age/b.duration);b.z=8*(1-t*t);if(t>=1){b.stage='ground';b.z=0;b.end=add(b.p,{x:0,y:8});log(g,'球已落地，寻找最近接球人。');}}
  else{b.z=0;b.p=field(move(b.p,b.end,b.groundSpeed*DT));b.groundSpeed=Math.max(0,b.groundSpeed-2*DT);}
  if(b.z<=1.8){const receiver=g.actors.filter(a=>a.id!=='R'&&distance(a.p,b.p)<1.4).sort((a,b)=>distance(a.p,g.ball.p)-distance(b.p,g.ball.p))[0];if(receiver)possession(g,receiver.id);}
 }
 const runner=actor(g,'R'),rBefore=before.get('R')!;
 if(distance(runner.p,bases.first)>1)g.runnerLeft=true;
 const safeFirst=distance(runner.p,bases.first)<=.55,safeSecond=distance(runner.p,bases.second)<=.55;
 if(g.runnerLeft&&safeSecond){end(g,'跑者安全到达二垒');return;}
 if(g.runnerLeft&&safeFirst&&g.time>.5){end(g,'跑者安全返回一垒');return;}
 if(g.ball.owner&&!safeFirst&&!safeSecond){
  const f=actor(g,g.ball.owner),rel0=sub(before.get(f.id)!,rBefore),rel1=sub(f.p,runner.p),delta=sub(rel1,rel0),den=delta.x**2+delta.y**2;
  const t=den?Math.max(0,Math.min(1,-(rel0.x*delta.x+rel0.y*delta.y)/den)):0;
  if(Math.hypot(...Object.values(add(rel0,mul(delta,t))))<=.7){end(g,`${f.id} 完成触杀，跑者出局`);return;}
 }
 if(g.time>=45){end(g,'训练时间结束：查看站位和未完成的交球');return;}
 if(g.tick%5===0)snapshot(g);
}
export function feedback(g:Game):string[]{
 const notes=[g.role==='R'?'观察回传方向，比较继续前进与及时返垒。':'先到有效位置再要球，接球后优先缩短交球距离。'];
 notes.push(`跑者急转身 ${g.runnerEnergy.turns} 次，剩余体力 ${Math.round(g.runnerEnergy.stamina)}%。`);
 if(g.metrics.requests)notes.push(`要球 ${g.metrics.requests} 次，队友响应 ${g.metrics.accepted} 次；未响应时检查距离和线路。`);
 notes.push(`全队传球 ${g.metrics.throws} 次，你完成传球安排 ${g.metrics.playerThrows} 次。`);
 if(g.metrics.throws>4)notes.push('交球次数偏多：尝试更靠近跑者再传球，减少往返。');
 if(g.metrics.travel<2&&g.role!=='R')notes.push('你的移动较少：回看建议接替点，判断是否错过提前到位。');
 return notes;
}
export type Saved={version:1;drill:Drill;role:Role;seed:number;outcome:string;time:number;events:Log[];frames:Frame[];feedback:string[]};
export function record(g:Game):Saved{return {version:1,drill:g.drill,role:g.initialRole,seed:g.seed,outcome:g.outcome,time:g.time,events:g.events,frames:g.frames,feedback:feedback(g)};}
export function parseRecord(text:string):Saved{
 if(text.length>2_000_000)throw Error('记录文件超过2MB');const r=JSON.parse(text);
 if(r.version!==1||!drills[r.drill as Drill]||!drills[r.drill as Drill].roles.includes(r.role)||!Number.isSafeInteger(r.seed)||typeof r.outcome!=='string'||!Number.isFinite(r.time)||r.time<0||r.time>46||!Array.isArray(r.frames)||r.frames.length===0||r.frames.length>901||!Array.isArray(r.events)||r.events.length>160||!Array.isArray(r.feedback)||r.feedback.some((s:unknown)=>typeof s!=='string'))throw Error('不支持或损坏的训练记录');
 const finitePoint=(p:V)=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Math.abs(p.x)<=200&&Math.abs(p.y)<=200;
 let previous=-1;
 for(const f of r.frames){if((f.stamina!==undefined&&(!Number.isFinite(f.stamina)||f.stamina<0||f.stamina>100))||(f.turning!==undefined&&(!Number.isFinite(f.turning)||f.turning<0||f.turning>1))||(f.controlled!==undefined&&![...positions,'R'].includes(f.controlled))||!Number.isFinite(f.t)||f.t<previous||f.t>46||!finitePoint(f.ball)||!Number.isFinite(f.z)||f.z<0||f.z>30||!Array.isArray(f.actors)||f.actors.length!==10||new Set(f.actors.map((a:Actor)=>a.id)).size!==10||f.actors.some((a:Actor)=>![...positions,'R'].includes(a.id)||!finitePoint(a.p))||(f.owner!==null&&!positions.includes(f.owner)))throw Error('回放数据损坏');previous=f.t;}
 for(const e of r.events)if(!Number.isFinite(e.t)||e.t<0||e.t>46||typeof e.text!=='string'||e.text.length>1000||!['info','decision','result'].includes(e.kind))throw Error('事件数据损坏');
 return r;
}

/** Team control is currently enabled for rundown only. */
function switchControl(g:Game,id:Role){
 if(!g.teamControl||id==='R'||id===g.role)return;
 g.role=id;g.controlRevision++;g.intent=null;g.manualAim=false;g.aimTarget=null;
 const target=distance(actor(g,id).p,bases.first)<distance(actor(g,id).p,bases.second)?bases.second:bases.first;
 g.facing=unit(sub(target,actor(g,id).p));
 log(g,'现在控制 '+id+'；保持方向输入，已清除旧目的地。');snapshot(g);
}
export function switchNearest(g:Game,cycle=false){
 if(!g.teamControl||g.status!=='playing'||g.pass||g.ball.owner)return;
 const p=g.ball.p,candidates=g.actors.filter(a=>a.id!=='R').sort((a,b)=>distance(a.p,p)/a.speed-distance(b.p,p)/b.speed);
 switchControl(g,(cycle?candidates.find(a=>a.id!==g.role):candidates[0])?.id??g.role);
}
export function setFacing(g:Game,v:V){if(g.status==='playing'&&Math.hypot(v.x,v.y)>.01){g.facing=unit(v);g.manualAim=true;}}
export function resetAim(g:Game){g.manualAim=false;g.aimTarget=null;}
export function directionTarget(g:Game):Role|null{
 if(g.pass)return g.pass.to;
 if(g.teamControl&&!g.manualAim){const goal=project(actor(g,g.role).p)>project(actor(g,'R').p)?'first':'second';return endpoint(g,goal,g.role).id;}
 const origin=actor(g,g.role).p;
 const candidates=g.actors.filter(a=>a.id!=='R'&&a.id!==g.role).map(a=>{const d=distance(origin,a.p),u=unit(sub(a.p,origin));return {id:a.id,d,dot:u.x*g.facing.x+u.y*g.facing.y};}).filter(a=>a.d>.1&&a.dot>=.5);
 candidates.sort((a,b)=>Math.round(b.dot*1000)-Math.round(a.dot*1000)||a.d-b.d||a.id.localeCompare(b.id));const best=candidates[0],previous=candidates.find(a=>a.id===g.aimTarget);
 if(previous&&best&&previous.dot>=best.dot-.035)return previous.id;
 g.aimTarget=best?.id??null;return g.aimTarget;
}
export function directionalPass(g:Game){const target=directionTarget(g);if(!target){log(g,'朝向范围内没有队友，请调整方向。');return false;}return passTo(g,target);}

// Shared by player and CPU runners; gameplay presets, not measured physiology.
function runnerSpeedFactor(stamina:number){return .65+.35*Math.min(1,stamina/35);}
function moveRunner(g:Game,a:Actor){
 const e=g.runnerEnergy,p={...a.p};
 if(e.turnLeft>0){e.turnLeft=Math.max(0,e.turnLeft-DT);if(e.turnLeft===0)e.heading=e.turnTo;return;}
 let destination:V|null=null;
 if(g.role==='R'){
  if(g.motion)destination=g.motion.target;
  else if(g.cooldown<=1.1){if(Math.hypot(g.axis.x,g.axis.y)>.01)destination=lane(add(a.p,mul(g.axis,2)));else destination=g.intent;}
 }else destination=a.target;
 const desired=destination?sub(destination,a.p):{x:0,y:0};
 const along=desired.x*(-Math.SQRT1_2)+desired.y*Math.SQRT1_2;
 const direction=Math.abs(along)>.02?Math.sign(along):0;
 if(direction&&e.heading&&direction!==e.heading&&!g.motion&&a.speed>0){
  e.turnLeft=.32+.28*(1-e.stamina/100);e.turnTo=direction;e.stamina=Math.max(0,e.stamina-18);e.turns++;e.idle=0;
  log(g,'跑者急转身：停步调整，体力 −18。','decision');return;
 }
 if(direction){e.heading=direction;g.runnerGoal=direction>0?'second':'first';}
 if(destination&&distance(a.p,destination)>.001){
  const baseSpeed=g.motion?(g.motion.kind==='slide'?6.5:7):a.speed;
  a.p=lane(move(a.p,destination,baseSpeed*runnerSpeedFactor(e.stamina)*DT));
 }
 if(g.motion){g.motion.left-=DT;if(g.motion.left<=0){g.motion=null;g.intent=null;}}
 if(distance(p,a.p)>.00001){e.stamina=Math.max(0,e.stamina-2*DT);e.idle=0;}
 else{e.idle+=DT;if(e.idle>=1)e.stamina=Math.min(100,e.stamina+6*DT);}
}
