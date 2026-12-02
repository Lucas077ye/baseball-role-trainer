import test from 'node:test';
import assert from 'node:assert/strict';
import {directionTarget,directionalPass,setFacing,switchNearest,DT,actor,athletic,bases,cancel,createGame,distance,drills,lane,parseRecord,passTo,pause,plan,record,requestBall,runTo,setAxis,setDestination,start,tick,type Drill,type Role} from '../src/engine';
function steps(g:ReturnType<typeof createGame>,n:number){for(let i=0;i<n;i++)tick(g);return g;}

test('随机局面可重复，同种子相同、不同种子不同',()=>{
 for(const d of Object.keys(drills) as Drill[]){const role=drills[d].roles[0];assert.deepEqual(createGame(d,role,12),createGame(d,role,12));assert.notDeepEqual(createGame(d,role,12).actors,createGame(d,role,13).actors);}
 assert.throws(()=>createGame('advance','1B'));assert.throws(()=>createGame('relay','2B',NaN));
});
test('准备和暂停不推进任何位置、时钟或事件',()=>{
 const g=createGame('rundown','R');let snapshot=structuredClone(g);steps(g,100);assert.deepEqual(g,snapshot);
 start(g);setAxis(g,{x:-1,y:1});steps(g,10);pause(g);snapshot=structuredClone(g);steps(g,100);assert.deepEqual(g,snapshot);
});
test('WASD向量归一化：1秒沿对角最多移动角色速度，不加速',()=>{
 const g=createGame('relay','RF');start(g);const p={...actor(g,'RF').p};setAxis(g,{x:1,y:1});steps(g,50);assert.ok(Math.abs(distance(p,actor(g,'RF').p)-5.6)<1e-7);
});
test('点击目的地不瞬移，键盘移动接管并清除旧目的地',()=>{
 const g=createGame('relay','RF');start(g);const p={...actor(g,'RF').p};setDestination(g,{x:p.x-5,y:p.y});assert.deepEqual(actor(g,'RF').p,p);steps(g,10);assert.ok(Math.abs(distance(p,actor(g,'RF').p)-1.12)<1e-7);setAxis(g,{x:0,y:1});assert.equal(g.intent,null);cancel(g);const stopped={...actor(g,'RF').p};steps(g,10);assert.deepEqual(actor(g,'RF').p,stopped);
});
test('跑垒通道限制不允许任意穿越内野',()=>{const p=lane({x:-80,y:0});assert.ok(distance(p,bases.second)<=2.5+1e-7);});
test('传球需要球权，无球与传自己均拒绝',()=>{
 const g=createGame('rundown','2B');start(g);assert.equal(passTo(g,'P'),false);assert.equal(g.pass,null);
 const h=createGame('rundown','1B');start(h);assert.equal(passTo(h,'1B'),false);assert.equal(passTo(h,'R'),false);
});
test('传球准备有时间，取消不会放出球；释放后不可撤回',()=>{
 const g=createGame('rundown','1B');start(g);actor(g,'1B').p={x:15,y:17};assert.equal(passTo(g,'P'),true);steps(g,10);assert.equal(g.ball.owner,'1B');cancel(g);assert.equal(g.pass,null);assert.equal(g.ball.owner,'1B');
 assert.equal(passTo(g,'P'),true);steps(g,25);assert.equal(g.pass?.phase,'flight');assert.equal(g.ball.owner,null);cancel(g);assert.equal(g.pass?.phase,'flight');
});
test('传球飞行按距离/速度推进，接稳才交球权',()=>{
 const g=createGame('relay','2B');start(g);g.ball.owner='2B';g.ball.stage='held';actor(g,'2B').p={x:0,y:60};actor(g,'SS').p={x:0,y:40};assert.ok(passTo(g,'SS'));
 for(let i=0;i<100&&g.pass?.phase!=='flight';i++)tick(g);assert.equal(g.pass?.duration,1);const t=g.time;steps(g,25);assert.ok(g.time-t<1);assert.equal(g.ball.owner,null);steps(g,26);assert.equal(g.ball.owner,'SS');
});
test('要球不是强制传球，位置不合适时拒绝并说明',()=>{
 const g=createGame('relay','2B');start(g);g.ball.owner='CF';actor(g,'2B').p={x:-30,y:0};requestBall(g);assert.equal(g.pass,null);assert.match(g.notice,/未获响应/);assert.equal(g.metrics.requests,1);
 plan(g);actor(g,'2B').p={...actor(g,'2B').target};requestBall(g);assert.equal(g.pass?.to,'2B');assert.equal(g.metrics.accepted,1);
});
test('滑扑仅限近垒，动作锁定且有冷却，不允许连发',()=>{
 const g=createGame('advance','R');start(g);athletic(g,'slide');assert.equal(g.motion,null);actor(g,'R').p={x:bases.second.x+2,y:bases.second.y-2};g.runnerLeft=true;athletic(g,'dive');assert.equal(g.motion?.kind,'dive');const target={...g.motion!.target};runTo(g,'first');assert.deepEqual(g.motion!.target,target);athletic(g,'slide');assert.equal(g.motion!.kind,'dive');steps(g,50);assert.equal(g.status,'ended');assert.match(g.outcome,/二垒/);
});
test('自动队友接自由球、安排回传，守备不瞬移',()=>{
 const g=createGame('advance','R',41);start(g);for(let i=0;i<800&&g.status==='playing';i++){const before=g.actors.map(a=>({...a.p}));tick(g);g.actors.forEach((a,j)=>assert.ok(distance(a.p,before[j])<=a.speed*DT+1e-7));}
 assert.ok(g.events.some(e=>e.text.includes('接稳球')));assert.ok(g.metrics.throws>=1);assert.ok(g.events.some(e=>e.text.includes('SS 接稳球')));
});
test('退出通道在出手后才执行，轮转保留速度约束',()=>{
 const g=createGame('rundown','SS');start(g);g.ball.owner='1B';actor(g,'1B').p={x:13,y:19};assert.ok(passTo(g,'2B',true));steps(g,10);assert.equal(actor(g,'1B').rotation,undefined);for(let i=0;i<100&&g.pass?.phase!=='flight';i++)tick(g);assert.ok(actor(g,'1B').rotation);assert.equal(actor(g,'1B').rotation!.phase,'exit');const before={...actor(g,'1B').p};steps(g,5);assert.ok(distance(before,actor(g,'1B').p)<=.56+1e-7);
});
test('固定步长连续与分组执行完全一致',()=>{
 const a=createGame('relay','RF',321),b=createGame('relay','RF',321);start(a);start(b);setAxis(a,{x:-1,y:0});setAxis(b,{x:-1,y:0});steps(a,150);for(let i=0;i<15;i++)steps(b,10);assert.deepEqual(a,b);
});
test('电脑交球不能清除玩家跑垒目的地，冲二垒可以正常结束',()=>{
 const g=createGame('advance','R',20261202);start(g);runTo(g,'second');steps(g,300);assert.equal(g.status,'ended');assert.match(g.outcome,/安全到达二垒/);assert.ok(g.time<5);assert.ok(g.metrics.throws>0);
});
test('接球队员离开点位不会隔空持球',()=>{
 const g=createGame('relay','SS');start(g);g.ball.owner='2B';g.ball.stage='held';actor(g,'2B').p={x:0,y:60};assert.ok(passTo(g,'SS',true));for(let i=0;i<100&&g.pass?.phase!=='flight';i++)tick(g);setAxis(g,{x:1,y:0});steps(g,70);assert.notEqual(g.ball.owner,'SS');assert.ok(g.events.some(e=>e.text.includes('球落地')));
});
test('回放记录可导入、非法内容拒绝，不执行任何内容',()=>{
 const g=createGame('rundown','R');start(g);runTo(g,'second');steps(g,400);const r=record(g);assert.deepEqual(parseRecord(JSON.stringify(r)),r);
 const bad=structuredClone(r);bad.frames[0].actors[0].p.x=Infinity;assert.throws(()=>parseRecord(JSON.stringify(bad)));assert.throws(()=>parseRecord('{"version":2}'));assert.throws(()=>parseRecord('x'.repeat(2_000_001)));
});
test('所有练习/角色/随机种子都有有限结局，数字有限且不溢出场地',()=>{
 for(const drill of Object.keys(drills) as Drill[])for(const role of drills[drill].roles)for(const seed of [1,37,208]){
  const g=createGame(drill,role as Role,seed);start(g);if(role==='R')runTo(g,'second');steps(g,2300);assert.equal(g.status,'ended',`${drill}/${role}/${seed}`);assert.ok(g.time<=45.01);assert.ok(g.frames.length<=901);for(const a of g.actors)assert.ok(Number.isFinite(a.p.x)&&Number.isFinite(a.p.y));parseRecord(JSON.stringify(record(g)));
 }
});

test('玩家追击中可沿跑者所在方向传球，提示风险而不禁止',()=>{
 const g=createGame('rundown','1B');start(g);actor(g,'2B').p={...bases.second};setAxis(g,{x:-1,y:1});steps(g,8);assert.ok(passTo(g,'2B'));assert.match(g.notice,/线路附近/);assert.equal(g.pass?.phase,'prepare');assert.equal(g.ball.owner,'1B');steps(g,24);assert.equal(g.pass?.phase,'flight');assert.equal(g.metrics.playerThrows,1);assert.equal(passTo(g,'P'),false);
});

test('夹杀真实往返：二垒回传、P和SS接替，原一垒手再次接球',()=>{
 const g=createGame('rundown','R');actor(g,'R').p={x:9.7,y:29};start(g);runTo(g,'second');
 for(let i=0;i<650&&g.status==='playing';i++){
  if(g.pass?.phase==='flight'){const goal=distance(g.pass.point,bases.first)<distance(g.pass.point,bases.second)?'second':'first';if(g.runnerGoal!==goal)runTo(g,goal);}
  const before=g.actors.map(a=>({...a.p}));tick(g);g.actors.forEach((a,j)=>assert.ok(distance(a.p,before[j])<=a.speed*DT+1e-7));
 }
 const log=g.events.map(e=>e.text).join(' / ');assert.match(log,/2B → P/);assert.match(log,/P → SS/);assert.match(log,/SS → 1B/);assert.match(log,/1B 接稳球/);
});
test('传出后返回原垒后侧，到位解除补位且两端职责不交叉',()=>{
 const g=createGame('rundown','R');start(g);actor(g,'1B').p={x:13,y:19};assert.ok(passTo(g,'2B',true));for(let i=0;i<100&&g.pass?.phase!=='flight';i++)tick(g);
 const a=actor(g,'1B'),rot=a.rotation!;assert.ok(distance(rot.end,bases.first)<6);assert.ok(distance(rot.end,bases.second)>25);
 a.p={...rot.end};rot.phase='cover';plan(g);assert.equal(a.rotation,undefined);assert.ok(distance(a.target,bases.first)<6);assert.ok(distance(actor(g,'SS').target,bases.second)<6);
});
test('二垒挡线时主动侧移并恢复回传，而非永久拒传',()=>{
 const g=createGame('rundown','R');start(g);g.ball.owner='2B';g.ball.stage='held';actor(g,'2B').p={x:-1.7678,y:bases.second.y-1.7678};actor(g,'R').p={x:bases.first.x/2-1.7678,y:(bases.first.y+bases.second.y)/2-1.7678};g.handled=-1;runTo(g,'first');
 let moved=false;for(let i=0;i<150&&g.status==='playing';i++){tick(g);if(actor(g,'2B').task==='侧移打开回传线路')moved=true;}
 assert.ok(g.events.some(e=>e.text.includes('2B →')));assert.ok(moved);
});
test('跑者停在中途时优先追击触杀，不能无限来回传球',()=>{
 const g=createGame('rundown','R');actor(g,'R').p={x:9.7,y:29};start(g);steps(g,500);assert.equal(g.status,'ended');assert.match(g.outcome,/触杀/);assert.equal(g.metrics.throws,0);
});
test('夹杀漏传自由球有人继续追球，玩家补位不被自动代跑',()=>{
 const g=createGame('rundown','1B');start(g);const p={...actor(g,'1B').p};actor(g,'1B').rotation={exit:{x:p.x-3,y:p.y-3},end:{x:p.x+2,y:p.y-4},phase:'exit'};steps(g,5);assert.deepEqual(actor(g,'1B').p,p);
 g.ball.owner=null;g.ball.stage='ground';g.ball.p={x:8,y:25};g.ball.end={...g.ball.p};g.ball.groundSpeed=0;plan(g);assert.ok(g.actors.some(a=>a.task==='捡回漏传球'));
});

test('接稳才切人：准备减速、飞行保持原角色、接稳保留方向输入',()=>{
 const g=createGame('rundown','1B',42,true);start(g);actor(g,'R').speed=0;const p={...actor(g,'1B').p};setAxis(g,{x:1,y:0});setFacing(g,{x:-1,y:1});assert.ok(directionalPass(g));steps(g,10);assert.ok(distance(p,actor(g,'1B').p)>0);assert.ok(distance(p,actor(g,'1B').p)<5.6*.2);steps(g,14);assert.equal(g.pass?.phase,'flight');assert.equal(g.role,'1B');assert.ok(actor(g,'1B').rotation);
 for(let i=0;i<150&&g.ball.owner!=='2B';i++)tick(g);assert.equal(g.role,'2B');assert.deepEqual(g.axis,{x:1,y:0});assert.equal(g.intent,null);assert.equal(g.controlRevision,1);
});
test('方向传球优先角度，出手准备中不会因瞄准改变锁定对象',()=>{
 const g=createGame('rundown','1B',42,true);start(g);actor(g,'1B').p={x:0,y:10};actor(g,'2B').p={x:0,y:30};actor(g,'P').p={x:2,y:14};setFacing(g,{x:0,y:1});assert.equal(directionTarget(g),'2B');assert.ok(directionalPass(g));setFacing(g,{x:1,y:0});assert.equal(g.pass?.to,'2B');assert.equal(directionTarget(g),'2B');
});
test('朝向无队友不乱传，跑者保持固定且旧训练接口仍可用',()=>{
 const g=createGame('rundown','1B',42,true);start(g);actor(g,'1B').p={x:80,y:80};setFacing(g,{x:1,y:1});assert.equal(directionTarget(g),null);assert.equal(directionalPass(g),false);assert.equal(g.pass,null);
 const r=createGame('rundown','R',42,true);assert.equal(r.teamControl,false);start(r);steps(r,30);assert.equal(r.role,'R');
});
test('接球后控制权持续有效，回放逐帧记录当前角色且拒绝非法角色',()=>{
 const g=createGame('rundown','1B',42,true);start(g);setFacing(g,{x:-1,y:1});directionalPass(g);for(let i=0;i<100&&g.ball.owner!=='2B';i++)tick(g);assert.equal(g.role,'2B');assert.equal(g.ball.owner,'2B');const r=record(g);assert.equal(r.role,'1B');assert.ok(r.frames.some(f=>f.controlled==='2B'));assert.deepEqual(parseRecord(JSON.stringify(r)),r);(r.frames[0] as any).controlled='bad';assert.throws(()=>parseRecord(JSON.stringify(r)));
});
test('自由球手动切换保留方向，持球或飞行时不能切给无关队员',()=>{
 const g=createGame('rundown','1B',42,true);start(g);switchNearest(g,true);assert.equal(g.role,'1B');g.ball.owner=null;g.ball.stage='ground';setAxis(g,{x:1,y:0});switchNearest(g,true);assert.notEqual(g.role,'1B');assert.deepEqual(g.axis,{x:1,y:0});
});

test('传球途中接球人占据前位，另一队员保留后方保护',()=>{const g=createGame('rundown','1B',42,true);start(g);assert.ok(directionalPass(g));steps(g,26);assert.equal(g.role,'1B');assert.ok(distance(actor(g,'SS').target,g.pass!.point)>3);});

test('迎球辅助只在最后0.2秒且接近目标时减速，赶不到不会隔空接住',()=>{
 const g=createGame('rundown','1B',42,true);start(g);actor(g,'R').speed=0;directionalPass(g);for(let i=0;i<100&&g.pass?.phase!=='flight';i++)tick(g);
 const r=actor(g,'2B');r.p={x:g.pass!.point.x+15,y:g.pass!.point.y};const p={...r.p};tick(g);assert.ok(distance(p,r.p)<=r.speed*DT+1e-7);for(let i=0;i<150&&g.pass;i++)tick(g);assert.notEqual(g.ball.owner,'2B');assert.ok(g.events.some(e=>e.text.includes('球落地')));
});
test('手动瞄准不被移动覆盖，微小晃动保持目标，可恢复推荐',()=>{
 const g=createGame('rundown','1B',42,true);start(g);setFacing(g,{x:-1,y:1});const target=directionTarget(g),face={...g.facing};setAxis(g,{x:1,y:0});assert.deepEqual(g.facing,face);setFacing(g,{x:-1.001,y:1});assert.equal(directionTarget(g),target);
});

test('接球动作只短暂减速，不冻结整段飞行',()=>{const g=createGame('rundown','1B',42,true);start(g);g.ball.owner=null;g.ball.stage='throw';g.pass={from:'1B',to:'2B',point:{...bases.second},phase:'flight',age:.85,duration:1,start:{...bases.first}};const a=actor(g,'2B');a.p={x:.6,y:bases.second.y};const before={...a.p};tick(g);assert.ok(Math.abs(distance(before,a.p)-a.speed*.35*DT)<1e-8);assert.equal(a.task,'调整接球动作');});

function staminaScene(ai=false){const g=createGame('rundown',ai?'SS':'R');g.ball.owner=null;g.ball.stage='ground';g.ball.p={x:-70,y:70};g.ball.end={...g.ball.p};g.ball.groundSpeed=0;for(const a of g.actors)if(a.id!=='R')a.speed=0;actor(g,'R').p={x:bases.first.x/2,y:(bases.first.y+bases.second.y)/2};start(g);return g;}
test('首次起跑不扣转身体力，反向需停步且只扣一次18点',()=>{
 const g=staminaScene();runTo(g,'second');steps(g,10);assert.equal(g.runnerEnergy.turns,0);const energy=g.runnerEnergy.stamina,p={...actor(g,'R').p};runTo(g,'first');tick(g);assert.deepEqual(actor(g,'R').p,p);assert.equal(g.runnerEnergy.turns,1);assert.ok(Math.abs(g.runnerEnergy.stamina-(energy-18))<1e-8);const duration=g.runnerEnergy.turnLeft;
 for(let i=0;i<5;i++){runTo(g,'first');tick(g);}assert.ok(g.runnerEnergy.turnLeft<duration);assert.equal(g.runnerEnergy.turns,1);assert.deepEqual(actor(g,'R').p,p);steps(g,30);assert.ok(actor(g,'R').p.x>p.x);
});
test('低体力仍可移动但更慢，低体力急转身更久',()=>{
 const fresh=staminaScene(),tired=staminaScene();tired.runnerEnergy.stamina=0;runTo(fresh,'second');runTo(tired,'second');const p={...actor(fresh,'R').p};steps(fresh,10);steps(tired,10);assert.ok(distance(p,actor(tired,'R').p)>0);assert.ok(distance(p,actor(tired,'R').p)<distance(p,actor(fresh,'R').p));runTo(fresh,'first');runTo(tired,'first');tick(fresh);tick(tired);assert.ok(tired.runnerEnergy.turnLeft>fresh.runnerEnergy.turnLeft);assert.equal(tired.runnerEnergy.stamina,0);
});
test('玩家与电脑采用同一转身规则，暂停不恢复体力也不完成转身',()=>{
 const a=staminaScene(),b=staminaScene(true);a.runnerEnergy.heading=-1;b.runnerEnergy.heading=-1;runTo(a,'second');tick(a);tick(b);assert.deepEqual(a.runnerEnergy,b.runnerEnergy);pause(a);const before=structuredClone(a);steps(a,100);assert.deepEqual(a,before);
});
test('静止满一秒才恢复，新局回满，转身期间不能用滑扑绕过',()=>{
 const g=staminaScene();g.runnerEnergy.stamina=40;steps(g,20);assert.equal(g.runnerEnergy.stamina,40);steps(g,50);assert.ok(g.runnerEnergy.stamina>40);g.runnerEnergy.turnLeft=.3;athletic(g,'dive');assert.equal(g.motion,null);assert.equal(createGame('rundown','R').runnerEnergy.stamina,100);
});
test('回放保存体力与转身，兼容旧帧且拒绝越界体力',()=>{
 const g=staminaScene();runTo(g,'second');steps(g,10);runTo(g,'first');steps(g,5);const r=record(g);assert.ok(r.frames.some(f=>(f.turning??0)>0));assert.deepEqual(parseRecord(JSON.stringify(r)),r);const old=structuredClone(r);old.frames.forEach(f=>{delete f.stamina;delete f.turning;});parseRecord(JSON.stringify(old));r.frames[0].stamina=101;assert.throws(()=>parseRecord(JSON.stringify(r)));
});
