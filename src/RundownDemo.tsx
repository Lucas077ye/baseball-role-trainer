import {useEffect,useState} from 'react';

const lessons=[
 ['持球逼跑','1B 举球准备传球，控制速度逼跑；2B 在二垒端准备接球，P 和 SS 保护两端。'],
 ['追击中交球','跑者已向二垒移动，朝向 2B，确认高亮后按 E 或“传球”。无需先停下或走到指定点；准备时减速，最后短暂收步再出手。'],
 ['接稳再追','电脑自动迎球，接稳后你接管 2B 并追击返向一垒的跑者；1B 先向侧面退出通道，P 补上一垒端。'],
 ['交球后接替','1B 沿通道外侧返回一垒后侧，P 先接替一垒端；2B 传球后返回二垒后侧，由 SS 接替。能直接触杀就不必再传；跑者远离时再考虑交球。']
];
const poses=[
 [130,360,225,80,420], [190,350,280,85,420],
 [205,330,255,100,420], [130,260,205,105,420], [65,240,185,110,420]
];
export default function RundownDemo({onClose}:{onClose:()=>void}){
 const [time,setTime]=useState(0),[playing,setPlaying]=useState(true);
 useEffect(()=>{if(!playing)return;const id=setInterval(()=>setTime(t=>Math.min(12,t+.05)),50);return()=>clearInterval(id);},[playing]);
 const step=Math.min(3,Math.floor(time/3)),u=Math.min(1,(time-step*3)/3),a=poses[step],b=poses[step+1];
 const x=a.map((v,i)=>v+(b[i]-v)*u);const owner= time<6?'1B':'2B';
 const flight= time>=4.5&&time<6;const f=(time-4.5)/1.5;
 const y1=time<6?155:155-Math.min(1,(time-6)/1.5)*48;
 const ballX=flight?x[0]+(x[1]-x[0])*f:owner==='1B'?x[0]:x[1];
 return <div className="modal-backdrop"><section className="guide demo" role="dialog" aria-modal="true" aria-labelledby="demo-title">
  <span className="eyebrow">赛前示范 · 不计入训练记录</span><h2 id="demo-title">一二垒夹杀操作演示</h2>
  <svg viewBox="0 0 500 245" role="img" aria-label="夹杀示范：持球逼跑、交球、反向追击和侧面补位">
   <rect width="500" height="245" rx="12" fill="#254c41"/><path d="M70 175H430" stroke="#c6aa7e" strokeWidth="36"/>
   {[100,400].map((v,i)=><g key={v}><rect x={v-7} y="168" width="14" height="14" fill="#fff2d5"/><text x={v} y="218" textAnchor="middle" fill="white">{i?'二垒':'一垒'}</text></g>)}
   {time>=6&&<path d="M205 155V107H65" fill="none" stroke="#f2c777" strokeDasharray="5 5"/>}
   {['1B','2B','R','P','SS'].map((id,i)=><g key={id} transform={`translate(${x[i]} ${i===0?y1:i===2?175:i>2?110:155})`}><circle r="18" fill={id==='R'?'#f5aa63':'#85bdd3'} stroke={id===owner?'#ffe1a3':'#d8edf0'} strokeWidth="3"/><text textAnchor="middle" dominantBaseline="central" fill="#153043" fontWeight="bold">{id}</text></g>)}
   <circle cx={ballX+8} cy={flight?140:owner==='1B'?y1-14:141} r="6" fill="white" stroke="#14291f" strokeWidth="2"/>
  </svg>
  <h3>{step+1} / 4 · {lessons[step][0]}</h3><p>{lessons[step][1]}</p>
  <label className="timeline">演示进度<input aria-label="演示进度" type="range" min="0" max="12" step=".05" value={time} onChange={e=>{setPlaying(false);setTime(Number(e.target.value));}}/></label>
  <div className="review-actions"><button onClick={()=>{if(time>=12)setTime(0);setPlaying(!playing||time>=12);}}>{time>=12?'重新播放':playing?'暂停演示':'继续演示'}</button><button onClick={()=>{setTime(0);setPlaying(true);}}>从头看</button><button className="primary" autoFocus onClick={onClose}>结束演示，自己练习</button></div>
  <p className="hint">这是分步战术示意，动画不按实战速度。减少无效交球，避开跑者通道；具体接替职责由球队约定。球路碰撞尚未模拟，允许传球不等于线路一定安全。</p>
  <a href="https://cloud.rampinteractive.com/coquitlamlittleleague/files/Coaches/chp9.pdf" target="_blank" rel="noreferrer">参考：Coaching Youth Baseball · Rundowns</a>
 </section></div>;
}
