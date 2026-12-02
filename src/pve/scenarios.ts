export type Side='attack'|'defend';
export type Difficulty='rookie'|'club'|'challenge';
export type Family='ground'|'outfield'|'fly'|'error';
export type Scenario={version:1;seed:number;side:Side;difficulty:Difficulty;family:Family;outs:0|1|2;angle:number;speed:number;flight:number;runnerStart:0|1;lead:number;reaction:number};
export const families:Record<Family,string>={ground:'内野地滚球',outfield:'外野安打',fly:'高飞球',error:'漏传续接'};
export const difficulties:Record<Difficulty,string>={rookie:'入门',club:'球队',challenge:'挑战'};
export function rng(seed:number){let x=seed>>>0;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};}
export function makeScenario(seed:number,side:Side,difficulty:Difficulty,family:Family='ground'):Scenario{
 if(!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff||!['attack','defend'].includes(side)||!(difficulty in difficulties)||!(family in families))throw Error('局面配置无效');
 const r=rng(seed),outs=Math.floor(r()*3) as 0|1|2;
 return {version:1,seed,side,difficulty,family,outs,angle:(r()-.5)*1.25,speed:family==='ground'?10+r()*5:family==='fly'?14+r()*4:18+r()*4,flight:family==='ground'?0:family==='fly'?3.6+r()*.6:2.4+r()*.6,runnerStart:family==='ground'?0:1,lead:family==='fly'?1.5+r():0,reaction:difficulty==='rookie'?.45:difficulty==='club'?.3:.18};
}
