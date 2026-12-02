import {useEffect,useRef,useState} from 'react';
import {bags,type Frame} from './engine';
import type {V} from '../engine';
export default function Field({frame:f,target,onMove,onAim,hint}:{frame:Frame;target?:V;onMove:(p:V)=>void;onAim:(p:V)=>void;hint?:V}){
 const svg=useRef<SVGSVGElement>(null),camera=useRef({x:0,y:40,w:100,h:100});const [size,setSize]=useState({w:800,h:600});
 useEffect(()=>{const o=new ResizeObserver(es=>{const r=es[0].contentRect;setSize({w:r.width,h:r.height});});if(svg.current)o.observe(svg.current);return()=>o.disconnect();},[]);
 const player=f.controlled==='R'?f.runner:f.fielders.find(a=>a.id===f.controlled)!.p,points=[f.runner,f.ball,player,bags[Math.min(4,Math.ceil(f.progress+.05))],...(target?[target]:[])];
 const xs=points.map(p=>p.x),ys=points.map(p=>p.y),ratio=size.w/Math.max(1,size.h);let w=Math.max(48,Math.max(...xs)-Math.min(...xs)+28),h=Math.max(44,Math.max(...ys)-Math.min(...ys)+32);if(w/h<ratio)w=h*ratio;else h=w/ratio;
 const desired={x:(Math.max(...xs)+Math.min(...xs))/2,y:(Math.max(...ys)+Math.min(...ys))/2,w,h};for(const k of ['x','y','w','h'] as const)camera.current[k]+=(desired[k]-camera.current[k])*(f.t===0?1:.2);
 const c=camera.current,r=Math.max(1.5,c.w/Math.max(1,size.w)*12),font=r*.95;
 const point=(e:React.PointerEvent<SVGSVGElement>)=>{const m=svg.current?.getScreenCTM();if(!m)return null;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());return {x:p.x,y:-p.y};};
 return <svg ref={svg} className="pve-field" viewBox={`${c.x-c.w/2} ${-c.y-c.h/2} ${c.w} ${c.h}`} role="img" aria-label="PVE球场" onPointerDown={e=>{const p=point(e);if(p)onMove(p);}} onPointerMove={e=>{if(e.pointerType==='mouse'){const p=point(e);if(p)onAim(p);}}}>
 <defs><pattern id="pvegrass" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#254e40"/><rect width="7" height="14" fill="#2a5546"/></pattern></defs>
 <path d="M0 0L-65 -65A92 92 0 0 1 65 -65Z" fill="url(#pvegrass)" stroke="#a7c6af" strokeWidth=".5"/><path d="M-61 -61A86 86 0 0 1 61 -61" fill="none" stroke="#c5ad6c" strokeWidth=".4" strokeDasharray="2 2"/>
 <polygon points={bags.slice(0,4).map(p=>`${p.x},${-p.y}`).join(' ')} fill="#94744f" stroke="#c0a478" strokeWidth="1.6"/><polygon points="0,-4 15,-19.4 0,-34 -15,-19.4" fill="#305c47"/>
 {bags.slice(0,4).map((p,i)=><g key={i}><rect x={p.x-.7} y={-p.y-.7} width="1.4" height="1.4" fill="#fff7de" transform={`rotate(45 ${p.x} ${-p.y})`}/><text x={p.x+1.5} y={-p.y+font*1.5} fontSize={font} fill="#fff4db" paintOrder="stroke" stroke="#183328" strokeWidth=".3">{['本垒','一垒','二垒','三垒'][i]}</text></g>)}
 {hint&&<circle cx={hint.x} cy={-hint.y} r="2" fill="none" stroke="#ffe1a3" strokeDasharray="1 1"/>}
 {target&&<line x1={player.x} y1={-player.y} x2={target.x} y2={-target.y} stroke="#9fffd3" strokeWidth=".3" strokeDasharray="1 1"/>}
 {f.fielders.map(a=><g key={a.id} transform={`translate(${a.p.x} ${-a.p.y})`}>{f.controlled===a.id&&<circle r={r+1} fill="none" stroke="#ffd477" strokeWidth=".5"/>}<circle r={r} fill={f.controlled===a.id?'#f3c67b':'#86c1da'} stroke="#d4e8eb" strokeWidth=".25"/><text textAnchor="middle" dominantBaseline="central" fontSize={font} fill="#132d3b" fontWeight="bold">{a.id}</text></g>)}
 <g transform={`translate(${f.runner.x} ${-f.runner.y})`}>{f.controlled==='R'&&<circle r={r+1} fill="none" stroke="#ffda8a" strokeWidth=".5"/>}<path d={`M0 ${-r}L${r} 0L0 ${r}L${-r} 0Z`} fill="#ffa65d" stroke="#ffebc9" strokeWidth=".3"/><text textAnchor="middle" dominantBaseline="central" fontSize={font} fill="#392919">R</text></g>
 <ellipse cx={f.ball.x} cy={-f.ball.y} rx=".8" ry=".45" fill="#0008"/><circle cx={f.ball.x+.6} cy={-f.ball.y-.8-f.z*.25} r={r*.38} fill="#fff" stroke="#123024" strokeWidth=".3"/>
 </svg>;
}
