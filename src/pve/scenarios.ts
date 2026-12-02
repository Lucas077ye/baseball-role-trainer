export type Side='attack'|'defend';
export type Difficulty='rookie'|'club'|'challenge';
export type Family='ground'|'outfield'|'fly'|'error';
export type Scenario={version:1;seed:number;side:Side;difficulty:Difficulty;family:Family;outs:0|1|2;angle:number;speed:number;flight:number;runnerStart:0|1;lead:number;reaction:number};
export const families:Record<Family,string>={ground:'内野地滚球',outfield:'外野安打',fly:'高飞球',error:'漏传续接'};
export const difficulties:Record<Difficulty,string>={rookie:'入门',club:'球队',challenge:'挑战'};
export type Selection=Family|'random';
export function rng(seed:number){let x=seed>>>0;return()=>{x=(x+0x6D2B79F5)>>>0;let t=Math.imul(x^(x>>>15),1|x);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296;};}
export function selectScenario(seed:number,side:Side,difficulty:Difficulty,selection:Selection):Scenario{return makeScenario(seed,side,difficulty,selection==='random'?(['ground','outfield','fly','error'] as Family[])[Math.floor(rng(seed^0x51ed)()*4)]:selection);}
export function brief(s:Scenario){return s.family==='ground'?'打者从本垒出发：进攻争取一垒，防守争取出局。':s.family==='fly'?'一垒跑者已离垒：接杀后须回垒；落地则争取二垒。两出局接杀直接结束。':s.family==='error'?'打者已通过一垒；首传将出现一次偏传。争取额外垒包，或迅速追回球阻止推进。':'打者已通过一垒：进攻争取二垒或更远，防守接应回传，限制推进。';}
export function makeScenario(seed:number,side:Side,difficulty:Difficulty,family:Family='ground'):Scenario{
 if(!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff||!['attack','defend'].includes(side)||!Object.hasOwn(difficulties,difficulty)||!Object.hasOwn(families,family))throw Error('局面配置无效');
 const r=rng(seed),outs=Math.floor(r()*3) as 0|1|2;
 return {version:1,seed,side,difficulty,family,outs,angle:(r()-.5)*(family==='ground'?1.5:1.25),speed:family==='ground'?4+r()*28:family==='fly'?14+r()*4:18+r()*4,flight:family==='ground'?0:family==='fly'?3.6+r()*.6:2.4+r()*.6,runnerStart:family==='ground'?0:1,lead:family==='fly'?1.5+r():0,reaction:difficulty==='rookie'?.45:difficulty==='club'?.3:.18};
}
