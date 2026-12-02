import {makeScenario,type Scenario} from './scenarios';
import {type State,type Frame,type Event} from './engine';
import {positions} from '../engine';
export const HISTORY_KEY='field-lab-pve-history-v1';
export type RecordFile={schema:'field-lab-pve-1';id:string;date:string;scenario:Scenario;frames:Frame[];events:Event[];outcome:string;success:boolean;reason:string;throws:number;turns:number;};
export function recordGame(g:State):RecordFile{if(g.status!=='ended')throw Error('只能保存已结束局面');return {schema:'field-lab-pve-1',id:crypto.randomUUID(),date:new Date().toISOString(),scenario:{...g.scenario},frames:structuredClone(g.frames),events:structuredClone(g.events),outcome:g.outcome,success:g.success,reason:g.reason,throws:g.throws,turns:g.runner.turns};}
const finite=(v:unknown,min:number,max:number)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const point=(v:any)=>v&&finite(v.x,-120,120)&&finite(v.y,-120,120);
export function parseRecord(text:string):RecordFile{
 if(text.length>2_000_000)throw Error('复盘文件超过2MB');
 const r=JSON.parse(text);if(!r||r.schema!=='field-lab-pve-1'||typeof r.id!=='string'||r.id.length>80||typeof r.date!=='string'||!Number.isFinite(Date.parse(r.date)))throw Error('复盘格式不正确');
 const s=r.scenario;if(!s||JSON.stringify(s)!==JSON.stringify(makeScenario(s.seed,s.side,s.difficulty,s.family)))throw Error('局面种子与配置不一致');
 if(!Array.isArray(r.frames)||!r.frames.length||r.frames.length>1001||!Array.isArray(r.events)||r.events.length>180)throw Error('复盘帧数或事件数不正确');
 let last=-1;for(const f of r.frames){if(!f||!finite(f.t,0,45.1)||f.t<last||!point(f.runner)||!point(f.ball)||!finite(f.progress,s.runnerStart,4)||!finite(f.stamina,0,100)||!finite(f.z,0,50)||!Number.isInteger(f.outs)||!finite(f.outs,0,3)||!['R',...positions].includes(f.controlled)||(f.owner!==null&&!positions.includes(f.owner))||!Array.isArray(f.fielders)||f.fielders.length!==9||new Set(f.fielders.map((a:any)=>a.id)).size!==9||f.fielders.some((a:any)=>!positions.includes(a.id)||!point(a.p)))throw Error('复盘位置或球员数据不正确');last=f.t;}
 last=-1;for(const e of r.events){if(!e||!finite(e.t,0,45.1)||e.t<last||typeof e.text!=='string'||e.text.length>180||!['control','play','rule','result'].includes(e.kind))throw Error('复盘事件不正确');last=e.t;}
 if(['outcome','reason'].some(k=>typeof r[k]!=='string'||r[k].length>300)||typeof r.success!=='boolean'||!Number.isInteger(r.throws)||!finite(r.throws,0,200)||!Number.isInteger(r.turns)||!finite(r.turns,0,200))throw Error('复盘结果不正确');
 // Whitelist the persisted shape; imported files are replay-only, never executable state.
 return {schema:r.schema,id:r.id,date:r.date,scenario:makeScenario(s.seed,s.side,s.difficulty,s.family),frames:r.frames.map((f:Frame)=>({t:f.t,fielders:f.fielders.map(a=>({id:a.id,p:{x:a.p.x,y:a.p.y}})),runner:{x:f.runner.x,y:f.runner.y},progress:f.progress,stamina:f.stamina,ball:{x:f.ball.x,y:f.ball.y},z:f.z,owner:f.owner,controlled:f.controlled,outs:f.outs})),events:r.events.map((e:Event)=>({t:e.t,text:e.text,kind:e.kind})),outcome:r.outcome,success:r.success,reason:r.reason,throws:r.throws,turns:r.turns};
}
export function readHistory():RecordFile[]{try{const values=JSON.parse(localStorage.getItem(HISTORY_KEY)||'[]');if(!Array.isArray(values))return [];return values.slice(0,6).flatMap(v=>{try{return [parseRecord(JSON.stringify(v))];}catch{return [];}});}catch{return [];}}
export function saveRecord(record:RecordFile){const history=[record,...readHistory().filter(r=>r.id!==record.id)].slice(0,6);localStorage.setItem(HISTORY_KEY,JSON.stringify(history));return history;}
export function feedback(r:RecordFile):string[]{const lines:string[]=[];if(r.scenario.family==='fly'){lines.push(r.events.some(e=>e.text==='已完成回垒，可再进垒')?'已履行回垒义务；接下来比较再次推进的时机。':r.events.some(e=>e.text.includes('申诉'))?'接杀后先回原垒，再判断能否重新推进。':'高飞球先辨别接杀与落地，两出局接杀会直接结束。');}if(r.turns>=3)lines.push(`本局急转身${r.turns}次，体力消耗较大；尽早确定前进或返回。`);if(r.events.some(e=>e.text.includes('漏传')))lines.push('出现偏传：回看主接者切换时刻，确认是否及时追上自由球。');if(r.throws>=3)lines.push('本局回传较多，比较是否存在更短的有效接应路线。');if(!lines.length)lines.push(r.success?'本局目标达成。用同局再试比较接球到出手的衔接。':'回看首次接球和最终判定，检查移动方向与出手时机。');return lines;}
