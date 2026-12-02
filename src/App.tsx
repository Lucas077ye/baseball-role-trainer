import {phonePortrait} from './LandscapeGate';
import './training.css';
import RundownDemo from './RundownDemo';
import {useEffect,useRef,useState} from 'react';
import {resetAim,directionTarget,directionalPass,setFacing,switchNearest,actor,athletic,bases,cancel,createGame,drills,feedback,parseRecord,passTo,pause,positions,record,requestBall,runTo,setAxis,setDestination,start,tick,DT,type Drill,type Role,type Saved,type V} from './engine';

const KEY='baseball-role-trainer:history:v1';
const xy=(p:V)=>({x:480+p.x*6,y:600-p.y*6});
const roleName=(id:Role)=>id==='R'?'跑者':({P:'投手',C:'捕手','1B':'一垒手','2B':'二垒手','3B':'三垒手',SS:'游击手',LF:'左外野',CF:'中外野',RF:'右外野'}[id]);
function download(data:unknown){const url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='九局-训练记录.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}

export default function App(){
 const [drill,setDrill]=useState<Drill>('rundown'),[role,setRole]=useState<Role>('1B'),[seed,setSeed]=useState(20261202);
 const [initial]=useState(()=>createGame('rundown','1B',20261202,true));const game=useRef(initial);const [,render]=useState(0);
 const [target,setTarget]=useState<Role>('2B'),[camera,setCamera]=useState<'field'|'follow'>('follow'),[help,setHelp]=useState(false),[hints,setHints]=useState(false);
 const [saved,setSaved]=useState<Saved[]>([]),[storageMessage,setStorageMessage]=useState('记录仅保存在本机浏览器'),[replay,setReplay]=useState<Saved|null>(null),[cursor,setCursor]=useState(0),[replayPlay,setReplayPlay]=useState(false);
 const aimPointer=useRef<{x:number;y:number;revision:number;dragged:boolean}|null>(null);
 const [demo,setDemo]=useState(false);
 const [zoom,setZoom]=useState(1);
 const [stick,setStick]=useState({x:0,y:0});const keys=useRef(new Set<string>());const joy=useRef<HTMLDivElement>(null);const svg=useRef<SVGSVGElement>(null);const saveToken=useRef('');const accumulated=useRef(0);
 const refresh=()=>render(n=>n+1);const g=game.current;
 useEffect(()=>{try{const raw=localStorage.getItem(KEY);if(raw){const list=JSON.parse(raw);if(!Array.isArray(list)||list.length>8)throw Error();setSaved(list.map((x:unknown)=>parseRecord(JSON.stringify(x))));}}catch{setStorageMessage('本机记录无法读取；可以继续训练或导入备份。');}},[]);
 const reset=(d:Drill,r:Role,s:number)=>{game.current=createGame(d,r,s,true);setDrill(d);setRole(r);setSeed(s);setTarget(r==='2B'?'P':'2B');setReplay(null);setReplayPlay(false);setCursor(0);keys.current.clear();setStick({x:0,y:0});accumulated.current=0;saveToken.current='';refresh();};
 useEffect(()=>{
  let previous=performance.now(),id=0,paint=0;
  const frame=(now:number)=>{const delta=Math.min(.1,(now-previous)/1000);previous=now;
   if(phonePortrait()&&game.current.status==='playing'){pause(game.current);refresh();}
   if(game.current.status==='playing'){accumulated.current+=delta;while(accumulated.current>=DT){tick(game.current);accumulated.current-=DT;}if(game.current.status!=='playing'||now-paint>32){refresh();paint=now;}}
   else accumulated.current=0;
   id=requestAnimationFrame(frame);
  };id=requestAnimationFrame(frame);return ()=>cancelAnimationFrame(id);
 },[]);
 useEffect(()=>{if(g.status!=='ended')return;const token=`${g.seed}-${g.drill}-${g.role}-${g.tick}`;if(saveToken.current===token)return;saveToken.current=token;
  const item=record(g);setSaved(old=>{const next=[item,...old].slice(0,8);try{localStorage.setItem(KEY,JSON.stringify(next));setStorageMessage('训练记录已保存到本机');}catch{setStorageMessage('本机保存失败，请导出记录备份。');}return next;});
 },[g.status,g.tick]);
 useEffect(()=>{if(!replayPlay||!replay)return;const id=setInterval(()=>setCursor(c=>{if(c>=replay.frames.length-1){setReplayPlay(false);return c;}return c+1;}),100);return ()=>clearInterval(id);},[replayPlay,replay]);
 useEffect(()=>{
  const input=(e:KeyboardEvent)=>e.target instanceof HTMLElement&&['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName);
  const axis=()=>{const k=keys.current;setAxis(game.current,{x:(k.has('d')||k.has('arrowright')?1:0)-(k.has('a')||k.has('arrowleft')?1:0),y:(k.has('w')||k.has('arrowup')?1:0)-(k.has('s')||k.has('arrowdown')?1:0)});};
  const down=(e:KeyboardEvent)=>{if(phonePortrait()||input(e)||help||demo||replay)return;const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();if(e.repeat)return;
   if(k===' '){game.current.status==='playing'?pause(game.current):start(game.current);refresh();return;}
   if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){keys.current.add(k);axis();}if(k==='q'){game.current.teamControl?switchNearest(game.current,true):requestBall(game.current);}if(k==='e'){game.current.teamControl?directionalPass(game.current):passTo(game.current,target);}if(k==='escape')cancel(game.current);if(k==='z')athletic(game.current,'slide');if(k==='x')athletic(game.current,'dive');refresh();};
  const up=(e:KeyboardEvent)=>{if(keys.current.delete(e.key.toLowerCase()))axis();};
  const blur=()=>{setReplayPlay(false);aimPointer.current=null;keys.current.clear();setAxis(game.current,{x:0,y:0});pause(game.current);setStick({x:0,y:0});refresh();};
  const visibility=()=>{if(document.hidden)blur();};
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',blur);document.addEventListener('visibilitychange',visibility);
  return ()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur);document.removeEventListener('visibilitychange',visibility);};
 },[target,help,demo,replay]);
 useEffect(()=>{aimPointer.current=null;},[g.controlRevision]);
 const review=(r:Saved)=>{pause(g);setReplay(r);setCursor(0);setReplayPlay(false);refresh();};
 const shown=replay?.frames[cursor]??{t:g.time,actors:g.actors,ball:g.ball.p,z:g.ball.z,owner:g.ball.owner,controlled:g.role,stamina:g.runnerEnergy.stamina,turning:g.runnerEnergy.turnLeft};
 const controlled=shown.controlled??replay?.role??g.role;const aimed=g.teamControl?directionTarget(g):target;
 const player=shown.actors.find(a=>a.id===controlled)!;const center=(replay?.drill??drill)==='rundown'?{x:538,y:426}:xy(player.p);const view=camera==='follow'?`${center.x-150/zoom} ${center.y-125/zoom} ${300/zoom} ${250/zoom}`:'0 0 960 680';
 const clickField=(event:React.PointerEvent<SVGSVGElement>)=>{if(replay||g.status!=='playing')return;const matrix=svg.current?.getScreenCTM();if(!matrix)return;const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());setDestination(g,{x:(p.x-480)/6,y:(600-p.y)/6});refresh();};
 const aimField=(e:React.PointerEvent<SVGSVGElement>)=>{if(e.pointerType!=='mouse'||replay||!g.teamControl)return;const m=svg.current?.getScreenCTM();if(!m)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse()),a=actor(g,g.role);setFacing(g,{x:(p.x-480)/6-a.p.x,y:(600-p.y)/6-a.p.y});refresh();};
 const aimDrag=(e:React.PointerEvent)=>{const start=aimPointer.current;if(!start||start.revision!==g.controlRevision)return;const x=e.clientX-start.x,y=start.y-e.clientY;if(Math.hypot(x,y)>8){start.dragged=true;setFacing(g,{x,y});refresh();}};
 const dragStick=(e:React.PointerEvent)=>{if(!joy.current||g.status!=='playing'||replay)return;const box=joy.current.getBoundingClientRect(),x=e.clientX-box.left-box.width/2,y=e.clientY-box.top-box.height/2,d=Math.max(1,Math.hypot(x,y)/30);setStick({x:x/d,y:y/d});setAxis(g,{x:x/d,y:-y/d});};
 const stopStick=()=>{setStick({x:0,y:0});setAxis(g,{x:0,y:0});};
 const action=(fn:()=>void)=>{fn();refresh();};
 const running=g.status==='playing'&&!replay;
 const own=g.ball.owner===g.role;
 return <div className={`app training-screen state-${g.status} ${replay?'reviewing':''}`}>
  <header className="training-hud"><span>{replay?'回放':g.role} · 球权 {shown.owner??'—'} · {shown.t.toFixed(1)}s</span>{running&&<button aria-label="暂停训练" onClick={()=>action(()=>pause(g))}>Ⅱ</button>}</header>
  <main className="workspace">
   <section className="arena" aria-label="棒球训练场">
    <div className="arena-top"><div><span className="eyebrow">{replay?'PLAYBACK / 复盘':'LIVE PRACTICE / 实战练习'}</span><h1>{drills[replay?.drill??drill].name}</h1></div><div className="clock"><b>{shown.t.toFixed(1)}</b><span>秒 · {replay?'回放':g.status==='ready'?'待开始':g.status==='playing'?'进行中':g.status==='ended'?'已结束':'已暂停'}</span></div></div>
    <div className="field-wrap">
     <svg ref={svg} viewBox={view} onPointerDown={clickField} onPointerMove={aimField} role="img" aria-label="点击球场移动；蓝色圆为守备，橙色菱形为跑者，白球表示球权" className="field">
      <defs><pattern id="grass" width="100" height="100" patternUnits="userSpaceOnUse"><rect width="100" height="100" fill="#254c41"/><rect width="50" height="100" fill="#2a5346"/></pattern><radialGradient id="light"><stop stopColor="#467361" stopOpacity=".35"/><stop offset="1" stopColor="#162b25" stopOpacity="0"/></radialGradient></defs>
      <path d="M480 600 L98 218 A540 540 0 0 1 862 218 Z" fill="url(#grass)" stroke="#90b7a1" strokeWidth="3"/>
      <path d="M120 238 A510 510 0 0 1 840 238" fill="none" stroke="#c4b175" strokeDasharray="9 9" strokeWidth="2" opacity=".65"/>
      <circle cx="480" cy="360" r="270" fill="url(#light)"/>
      <polygon points={Object.values(bases).map(p=>{const q=xy(p);return `${q.x},${q.y}`;}).join(' ')} fill="#a78558" stroke="#c2a176" strokeWidth="12"/>
      <polygon points="480,562 568,484 480,405 392,484" fill="#305746"/>
      <line x1="480" y1="600" x2="98" y2="218" stroke="#dce6cc" strokeWidth="2"/><line x1="480" y1="600" x2="862" y2="218" stroke="#dce6cc" strokeWidth="2"/>
      <circle cx="480" cy="490" r="13" fill="#99764d"/><rect x="475" y="488" width="10" height="3" fill="#eee9d8"/>
      {Object.entries(bases).map(([id,p])=>{const q=xy(p);return <g key={id}><rect x={q.x-6} y={q.y-6} width="12" height="12" transform={`rotate(45 ${q.x} ${q.y})`} fill="#f4f0df"/><text x={q.x+29} y={q.y+19} className="base-label">{{home:'本垒',first:'一垒',second:'二垒',third:'三垒'}[id]}</text></g>;})}
      {!replay&&hints&&g.actors.filter(a=>a.id===controlled||a.id===aimed).map(a=>{const p=xy(a.p),t=xy(a.target);return <g key={a.id} className="target-line"><line x1={p.x} y1={p.y} x2={t.x} y2={t.y}/><circle cx={t.x} cy={t.y} r="9"/><text x={t.x+12} y={t.y-10}>{a.task}</text></g>;})}
      {!replay&&g.intent&&<circle cx={xy(g.intent).x} cy={xy(g.intent).y} r="6" fill="none" stroke="#f8d17b" strokeWidth="2"/>}
      {shown.actors.map(a=>{const p=xy(a.p),selected=a.id===controlled;return <g key={a.id} transform={`translate(${p.x} ${p.y})`}><circle r="14" cy="4" fill="#0004"/>{!replay&&g.teamControl&&a.id===aimed&&<circle r="24" fill="none" stroke="#92ffcc" strokeWidth="3"/>}{selected&&!replay&&g.teamControl&&<path d="M26 0L17 -6L17 6Z" fill="#ffe1a3" transform={`rotate(${-Math.atan2(g.facing.y,g.facing.x)*180/Math.PI})`}/>} {selected&&<circle r="21" fill="none" stroke="#f7c66b" strokeWidth="2"/>}{a.id==='R'?<path d="M0 -13L13 0L0 13L-13 0Z" fill="#f5aa63" stroke="#fff0db" strokeWidth="2"/>:<circle r="13" fill={selected?'#f0c776':'#85bdd3'} stroke="#d8edf0" strokeWidth="2"/>}<text textAnchor="middle" dominantBaseline="central" className="actor-label">{a.id}</text>{selected&&<text y="-29" textAnchor="middle" className="you-label">你 · {roleName(a.id)}</text>}</g>;})}
      {!replay&&g.teamControl&&aimed&&own&&<line x1={xy(player.p).x} y1={xy(player.p).y} x2={xy(actor(g,aimed).p).x} y2={xy(actor(g,aimed).p).y} stroke="#92ffcc" strokeWidth="2" strokeDasharray="5 5" pointerEvents="none"/>}
      <ellipse cx={xy(shown.ball).x} cy={xy(shown.ball).y+5} rx="7" ry="4" fill="#0007"/>
      <circle cx={xy(shown.ball).x+8} cy={xy(shown.ball).y-8-shown.z*3} r="5" fill="#fff9e8" stroke="#182e27" strokeWidth="2"/>
     </svg>
     <div className="camera"><button aria-label="放大球场" disabled={camera==='follow'&&zoom>=1.8} onClick={()=>{setCamera('follow');setZoom(z=>Math.min(1.8,z+.2));}}>＋</button><button aria-label="缩小球场" disabled={camera==='field'||zoom<=.6} onClick={()=>setZoom(z=>Math.max(.6,z-.2))}>−</button><button aria-label="切换全场与跟随视角" onClick={()=>setCamera(camera==='field'?'follow':'field')}>{camera==='field'?'跟随角色':'全场视角'}</button><button aria-pressed={hints} onClick={()=>setHints(!hints)}>提示 {hints?'开':'关'}</button></div>
     <div className="stamina-hud" title="冲刺消耗2点/秒；急转身消耗18点，体力低于35时减速。训练预设。"><span>跑者体力 <b>{shown.stamina===undefined?'旧记录未保存':Math.round(shown.stamina)+'%'}</b></span>{shown.stamina!==undefined&&<progress aria-label="跑者体力" max="100" value={shown.stamina}/>}<small>{(shown.turning??0)>0?'转身中 · '+shown.turning!.toFixed(1)+'秒':(shown.stamina??100)<35?'体力偏低 · 速度下降':'急转身消耗较大'}</small></div><div className="legend"><span>◆ 跑者</span><span>● 守备</span><span className="gold">◎ 你</span></div>

    </div>
    <div className="live-strip"><span className="possession">球权 <b>{shown.owner??'空中 / 自由球'}</b></span><p role="status">{replay?'拖动时间轴，查看关键选择。':g.notice}</p></div>
   </section>
   <aside className="panel" aria-label="训练菜单">
    <div className="panel-heading"><h2>{g.status==='paused'?'已暂停':'专项训练'}</h2></div>
    {g.status==='ready'&&<button className="primary training-start" onClick={()=>action(()=>start(g))}>开始这一球 ↗</button>}
    <div className="training-menu-links"><button onClick={()=>{pause(g);setHelp(true);refresh();}}>操作指南</button>{drill==='rundown'&&<button onClick={()=>setDemo(true)}>夹杀演示 ▷</button>}<a href="./">返回入口</a></div>
    <fieldset disabled={g.status==='playing'||g.status==='paused'} className="setup">
     <label>选择练习<select aria-label="选择练习" value={drill} onChange={e=>{const d=e.target.value as Drill;reset(d,drills[d].roles[0],seed);}}>{Object.entries(drills).map(([id,d])=><option value={id} key={id}>{d.name}</option>)}</select></label>
     <label>控制方式<select aria-label="选择角色" value={role} onChange={e=>reset(drill,e.target.value as Role,seed)}>{(drill==='rundown'?['1B','R'] as Role[]:drills[drill].roles).map(r=><option key={r} value={r}>{drill==='rundown'?(r==='R'?'进攻 · 固定跑者':'防守 · 随球权切人'):r+' · '+roleName(r)}</option>)}</select></label>
    </fieldset>
    <p className="goal">{drills[drill].goal}</p>
    <div className="seed">局面编号 {seed}<span>训练预设 · 非实测</span></div>
    <section className="commands"><h3>{role==='R'?'跑垒动作':'防守动作'}<small>{role==='R'?'进攻方':own?'当前持球':'无球接替'}</small></h3>
     {role==='R'?<><div className="button-grid"><button disabled={!running||!!g.motion} onClick={()=>action(()=>runTo(g,'second'))}>冲二垒 ↑</button><button disabled={!running||!!g.motion} onClick={()=>action(()=>runTo(g,'first'))}>回一垒 ↓</button><button disabled={!running||g.cooldown>0} onClick={()=>action(()=>athletic(g,'slide'))}>滑垒 <kbd>Z</kbd></button><button disabled={!running||g.cooldown>0} onClick={()=>action(()=>athletic(g,'dive'))}>扑垒 <kbd>X</kbd></button></div><p className="hint">接近垒包1–5米使用滑扑。急转身需停步并消耗体力。</p></>:<>{g.teamControl?<p className="control-banner" aria-live="polite">当前控制 <b>{g.role}</b> · {g.pass?'传球已锁定 → '+g.pass.to:aimed?(g.manualAim?'瞄准 → ':'推荐 → ')+aimed:'朝向内没有队友'}</p>:<label className="receiver">传给谁<select aria-label="传球目标" value={target} onChange={e=>setTarget(e.target.value as Role)}>{positions.filter(p=>p!==role).map(p=><option key={p} value={p}>{p} · {roleName(p)}</option>)}</select></label>}<div className="button-grid"><button disabled={!running||(g.teamControl?!!g.ball.owner||!!g.pass:own)} onClick={()=>action(()=>{g.teamControl?switchNearest(g,true):requestBall(g);})}>{g.teamControl?'切人':'要球'} <kbd>Q</kbd></button><button className="pass-button" disabled={!running||!own||!!g.pass} onPointerDown={e=>{if(!g.teamControl)return;e.currentTarget.setPointerCapture(e.pointerId);aimPointer.current={x:e.clientX,y:e.clientY,revision:g.controlRevision,dragged:false};}} onPointerMove={aimDrag} onPointerUp={e=>{if(!g.teamControl)return;aimDrag(e);if(aimPointer.current?.revision===g.controlRevision)action(()=>{if(!aimPointer.current?.dragged)resetAim(g);directionalPass(g);});aimPointer.current=null;}} onPointerCancel={()=>{aimPointer.current=null;}} onClick={e=>{if(!g.teamControl)action(()=>{passTo(g,target);});else if(e.detail===0)action(()=>{resetAim(g);directionalPass(g);});}}>传球{aimed?' · '+aimed:''} <kbd>E</kbd></button></div><p className="hint">{g.teamControl?'轻点传球给推荐队友；拖动按钮或鼠标瞄准后按 E 自选。电脑迎球，接稳再切人；移动可保持按住。':'先到接应位置再要球；按 E 传球。'}</p></>}
     <button className="cancel" disabled={!running||!!g.motion} onClick={()=>action(()=>cancel(g))}>停</button>
    </section>
    <div className="transport"><button disabled={!!replay||g.status==='ended'} onClick={()=>action(()=>g.status==='playing'?pause(g):start(g))}>{g.status==='playing'?'暂停':'继续训练'} <kbd>空格</kbd></button><button disabled={g.status==='playing'} onClick={()=>reset(drill,role,seed)}>同局重试</button><button disabled={g.status==='playing'} onClick={()=>reset(drill,role,(seed+1)>>>0)}>新随机局面</button></div>
    <div className="mobile-move"><div className="joystick" ref={joy} role="group" aria-label="移动摇杆" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);dragStick(e);}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))dragStick(e);}} onPointerUp={stopStick} onPointerCancel={stopStick} onLostPointerCapture={stopStick}><span style={{transform:`translate(${stick.x}px,${stick.y}px)`}}/></div><p>拖动摇杆移动<br/>也可点击球场选位置<br/><small>电脑：WASD / 方向键</small></p></div>
    <details className="history"><summary>训练记录与复盘 · {saved.length}</summary><p className="hint">{storageMessage}</p><label className="file-button">导入记录<input aria-label="导入训练记录" type="file" accept=".json,application/json" onChange={async e=>{const file=e.target.files?.[0];if(!file)return;try{if(file.size>2_000_000)throw Error('记录文件超过2MB');review(parseRecord(await file.text()));setStorageMessage('已导入回放记录');}catch(err){setStorageMessage((err as Error).message);}e.target.value='';}}/></label>{saved.map((r,i)=><button className="history-item" key={i} onClick={()=>review(r)}>{drills[r.drill].name}<small>{r.role} · {r.time.toFixed(1)}秒 · {r.outcome}</small></button>)}</details>
   </aside>
  </main>
  {(g.status==='ended'||replay)&&<section className="review-bar" aria-label="本局复盘"><div><span className="eyebrow">REVIEW / 复盘</span><h2>{replay?.outcome??g.outcome}</h2></div><div className="review-content">{!replay&&feedback(g).map((s,i)=><p key={i}>{s}</p>)}<div className="review-actions"><button onClick={()=>{if(!replay)review(record(g));setReplayPlay(!replayPlay);}}>{replayPlay?'暂停回放':'播放回放'}</button><button onClick={()=>download(replay??record(g))}>导出记录</button><button onClick={()=>reset(replay?.drill??drill,replay?.role??role,replay?.seed??seed)}>重试这个局面</button>{replay&&<button onClick={()=>{setReplay(null);setReplayPlay(false);}}>关闭回放</button>}</div>{replay&&<label className="timeline">回放时间 {shown.t.toFixed(1)}秒<input aria-label="回放时间轴" type="range" min="0" max={Math.max(0,replay.frames.length-1)} value={cursor} onChange={e=>{setCursor(Number(e.target.value));setReplayPlay(false);}}/></label>}<details><summary>关键事件 · {(replay?.events??g.events).length}</summary><ol>{(replay?.events??g.events).map((e,i)=><li key={i}><time>{e.t.toFixed(1)}s</time>{e.text}</li>)}</ol></details></div></section>}
  <footer>九局 · beta.2 <span>连续时钟 / 单角色 / 自动队友</span><a href="https://lucas077ye.github.io/baseball-defense-trainer/" target="_blank" rel="noreferrer">打开原战术板 ↗</a></footer>
  {demo&&<RundownDemo onClose={()=>setDemo(false)}/>}
  {help&&<div className="modal-backdrop"><section className="guide" role="dialog" aria-modal="true" aria-labelledby="guide-title"><span className="eyebrow">WELCOME TO FIELD LAB</span><h2 id="guide-title">这次，你就是场上的一员。</h2><p>夹杀防守随球权切换角色，接稳球后接管接球队员；进攻固定控制跑者。其他专项暂保留单角色。这不是完整比赛裁判，也不是球队唯一战术答案。</p><ol>{drills[drill].steps.map(s=><li key={s}>{s}</li>)}</ol><div className="guide-controls"><span><b>电脑</b> WASD / 点击地面移动<br/>鼠标瞄准 · E 传球 · 空格暂停</span><span><b>手机</b> 左侧摇杆移动<br/>传球按钮拖动瞄准，松手传球</span></div><p className="hint">离开页面或切换应用会自动暂停。训练结束可回看、重试和导出。当前仅支持这三个专项，不含投打操作与完整比赛。</p>{drill==='rundown'&&<button className="primary" onClick={()=>{setHelp(false);setDemo(true);}}>观看夹杀操作演示 ▷</button>}<button autoFocus className="primary" onClick={()=>setHelp(false)}>进入训练场 →</button></section></div>}
 </div>;
}
