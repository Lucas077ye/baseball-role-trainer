import {lazy,Suspense} from 'react';
const Preview3D=lazy(()=>import('./preview3d/Preview3D'));
import App from './App';
import PveApp from './pve/PveApp';
import Tutorial from './pve/Tutorial';
import DuelApp from './duel/DuelApp';
export default function RootApp(){
 const mode=new URLSearchParams(location.search).get('mode');
 if(mode==='3d')return <Suspense fallback={<main className="lobby">正在加载三维预览…</main>}><Preview3D/></Suspense>;
 if(mode==='training')return <App/>;
 if(mode==='pve')return <PveApp/>;
 if(mode==='learn')return <Tutorial/>;
 if(mode==='duel')return <DuelApp/>;
 return <main className="lobby"><span className="eyebrow">九局 / FIELD LAB</span><h1>读懂局面，做出选择。</h1><p>单人攻防训练 · 相同局面可以反复挑战</p><div className="lobby-choices"><a href="?mode=3d"><strong>三维动作预览 ↗</strong><span>奶蛙与小龙：投球、挥棒、慢放及阶段检查。</span></a><a href="?mode=duel"><strong>投打练习 ↗</strong><span>手机横屏：投球选点与释放、普通和精准打击。</span></a><a href="?mode=pve"><strong>PVE 随机挑战 ↗</strong><span>选择进攻或防守，应对不同击球局面。</span></a><a href="?mode=training"><strong>专项训练 ↗</strong><span>夹杀、接应与跑垒；保留已有操作与复盘。</span></a></div><small>训练预设 · 单人本地记录 · 不含联网对战</small></main>;
}
