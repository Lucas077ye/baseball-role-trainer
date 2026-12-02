import {useEffect,useRef,useState,type ReactNode} from 'react';
const query='(pointer: coarse) and (orientation: portrait) and (max-width: 600px)';
export const phonePortrait=()=>window.matchMedia(query).matches;
export default function LandscapeGate({children}:{children:ReactNode}){
 const [blocked,setBlocked]=useState(false),content=useRef<HTMLDivElement>(null);
 useEffect(()=>{const media=window.matchMedia(query);let previous=false;
  const update=()=>{const active=!!content.current?.querySelector('.state-playing,.state-paused,.pve-game,.duel-game');const next=media.matches&&active;setBlocked(next);if(next&&!previous)window.dispatchEvent(new Event('blur'));previous=next;};
  const keys=(event:KeyboardEvent)=>{if(previous){event.preventDefault();event.stopImmediatePropagation();}};
  const observer=new MutationObserver(update);if(content.current)observer.observe(content.current,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  media.addEventListener('change',update);window.addEventListener('keydown',keys,true);update();
  return()=>{observer.disconnect();media.removeEventListener('change',update);window.removeEventListener('keydown',keys,true);};
 },[]);
 useEffect(()=>{content.current?.toggleAttribute('inert',blocked);},[blocked]);
 return <><div ref={content} className={blocked?'orientation-blocked':undefined} aria-hidden={blocked||undefined}>{children}</div>{blocked&&<div className="portrait-gate" role="alertdialog" aria-modal="true" aria-labelledby="orientation-title"><span aria-hidden="true">▯ ↻</span><h2 id="orientation-title">请横屏继续</h2><p>已暂停，转为横屏后点击继续。</p></div>}</>;
}
