import {useEffect,useRef,useState} from 'react';
import {PreviewScene,type View,DURATION} from './scene';
import {stage} from './motion';
import {phonePortrait} from '../LandscapeGate';
import './preview.css';
export default function Preview3D(){
 const host=useRef<HTMLDivElement>(null),engine=useRef<PreviewScene|null>(null),playing=useRef(false),rate=useRef(1),time=useRef(0);
 const [paused,setPaused]=useState(true),[clock,setClock]=useState(0),[speed,setSpeed]=useState(1),[view,setView]=useState<View>('batterClose'),[error,setError]=useState('');
 useEffect(()=>{let renderer:PreviewScene;try{renderer=new PreviewScene(host.current!);engine.current=renderer;}catch{setError('当前设备无法启动三维画面。请使用支持 WebGL 2 的浏览器，或返回原投打练习。');return;}
 let id=0,last=performance.now(),lastPaint=0;const stop=()=>{playing.current=false;setPaused(true);setClock(time.current);};const hidden=()=>{if(document.hidden)stop();};const lost=(e:Event)=>{e.preventDefault();stop();setError('三维画面已中断，请刷新重新加载。原投打练习仍可使用。');};renderer.renderer.domElement.addEventListener('webglcontextlost',lost);window.addEventListener('blur',stop);document.addEventListener('visibilitychange',hidden);
 const loop=(now:number)=>{const dt=Math.min(.05,(now-last)/1000);last=now;if(phonePortrait())stop();if(playing.current){time.current=Math.min(DURATION,time.current+dt*rate.current);renderer.seek(time.current);if(time.current>=DURATION)stop();}if(now-lastPaint>50){setClock(time.current);lastPaint=now;}id=requestAnimationFrame(loop);};id=requestAnimationFrame(loop);
 return()=>{cancelAnimationFrame(id);window.removeEventListener('blur',stop);document.removeEventListener('visibilitychange',hidden);renderer.renderer.domElement.removeEventListener('webglcontextlost',lost);renderer.dispose();engine.current=null;};},[]);
 const seek=(n:number)=>{playing.current=false;setPaused(true);time.current=n;setClock(n);engine.current?.seek(n);};
 return <main className="duel-game preview3d" data-time={clock.toFixed(3)} data-playing={!paused}>
 <div ref={host} className="preview-canvas" aria-label="三维投打动作预览"/>
 <header className="preview-header"><a href="?mode=duel">← 原投打</a><span>三维动作样板 · 前三轮</span><span>{stage(clock)} · {clock.toFixed(2)}s</span></header>
 {error?<section className="preview-error" role="alert"><p>{error}</p><a href="?mode=duel">返回投打练习</a></section>:<>
 <nav className="preview-views" aria-label="镜头">{([['batterClose','挥棒近景'],['pitcherClose','投球近景'],['bat','打者视角'],['pitch','投手视角'],['wide','全景']] as [View,string][]).map(([v,label])=><button key={v} aria-pressed={view===v} onClick={()=>{setView(v);engine.current?.setView(v);}}>{label}</button>)}</nav>
 <footer className="preview-controls"><div className="preview-play"><button className="primary" onClick={()=>{if(phonePortrait())return;if(time.current>=DURATION){time.current=0;engine.current?.seek(0);}playing.current=!playing.current;setPaused(!playing.current);setClock(time.current);}}>{paused?'播放动作':'暂停'}</button><button onClick={()=>seek(0)}>重播起点</button><select aria-label="播放速度" value={speed} onChange={e=>{const v=Number(e.target.value);rate.current=v;setSpeed(v);}}><option value="1">正常速度</option><option value="0.5">半速</option><option value="0.25">四分之一速</option></select><button aria-label="前进一帧" onClick={()=>seek(Math.min(DURATION,time.current+1/60))}>步进 ▷</button></div>
 <input aria-label="动作时间" type="range" min="0" max={DURATION} step=".001" value={clock} onChange={e=>seek(Number(e.target.value))}/>
 <div className="preview-stages">{([['准备',0],['抬腿',.5],['跨步',.95],['出手',1.2],['挥棒',2.0],['接触',2.2],['收势',2.8]] as [string,number][]).map(([label,t])=><button key={label} onClick={()=>seek(t)}>{label}</button>)}</div></footer>
 </>}
 </main>;
}
