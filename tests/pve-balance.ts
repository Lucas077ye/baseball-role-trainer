import {create,start,tick,body,recommended,throwBall,advance,plan,type Fielder} from '../src/pve/engine';
import {makeScenario,type Family} from '../src/pve/scenarios';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const report=[];
for(const family of ['ground','outfield','fly','error'] as Family[]){const outcomes:Record<string,number>={},durations:number[]=[];let catches=0,throws=0,timeouts=0;
 for(let seed=0;seed<100;seed++){const g=create(makeScenario(seed,'defend','club',family));start(g);for(let i=0;i<2251&&g.status==='playing';i++){plan(g);g.destination={...body(g,g.controlled as Fielder).target};if(g.ball.owner&&g.time-g.handled>.3)throwBall(g,recommended(g));tick(g);}assert.equal(g.status,'ended');assert.ok(g.time<45,'正常处理不能依赖超时结束');outcomes[g.outcome]=(outcomes[g.outcome]??0)+1;durations.push(g.time);catches+=g.caught?1:0;throws+=g.throws;timeouts+=g.time>=45?1:0;}
 durations.sort((a,b)=>a-b);report.push({family,cases:100,outcomes,catches,throws,timeouts,median:durations[50],max:durations.at(-1)});
}
console.log(JSON.stringify(report,null,2));
writeFileSync('docs/PVE_BALANCE.json',JSON.stringify({note:'脚本按规划点移动、0.3秒后传推荐对象，不代表人类胜率。Node '+process.version+' / '+process.platform,report},null,2)+'\n');
