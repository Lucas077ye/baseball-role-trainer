import type {Point} from './model';
import {SWING_STARTUP} from './model';
const hermite=(a:Point,b:Point,va:Point,vb:Point,t:number,d:number):Point=>{
 const u=Math.max(0,Math.min(1,t/d)),u2=u*u,u3=u2*u;
 const axis=(k:'x'|'y')=>(2*u3-3*u2+1)*a[k]+(u3-2*u2+u)*d*va[k]+(-2*u3+3*u2)*b[k]+(u3-u2)*d*vb[k];
 return {x:axis('x'),y:axis('y')};
};
/** Shared velocity at contact prevents a direction/speed snap between swing and follow-through. */
export function batTip(rest:Point,contact:Point,relative:number,side:number):Point{
 const velocity={x:side*470,y:-110},end={x:rest.x-side*25,y:rest.y+18};
 if(relative<=0)return hermite(rest,contact,{x:0,y:0},velocity,relative+SWING_STARTUP,SWING_STARTUP);
 return hermite(contact,end,velocity,{x:0,y:0},relative,.32);
}
export const smooth=(x:number)=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};

export type RigPose={shift:number;lean:number;turn:number;lift:number;stride:number;pivot:number};
export const neutralPose:RigPose={shift:0,lean:0,turn:0,lift:0,stride:0,pivot:0};
export function pitchPose(time:number):RigPose{
 const load=smooth(time/.4),drive=smooth((time-.4)/.4),finish=smooth((time-.8)/.4);
 return {shift:-7*load+17*drive+5*finish,lean:-6*load+13*drive+9*finish,turn:-.45*load+.95*drive,lift:27*load*(1-drive),stride:20*drive,pivot:20*finish};
}
export function swingPose(relative:number|null,preparation:number):RigPose{
 const load=smooth(preparation),hit=relative===null?0:smooth((relative+SWING_STARTUP)/SWING_STARTUP),finish=relative===null?0:smooth(relative/.32);
 return {shift:-5*load+13*hit,lean:-4*load+8*hit+4*finish,turn:-.35*load+.9*hit+.3*finish,lift:6*load*(1-hit),stride:9*hit,pivot:27*hit+10*finish};
}
/** Continuous hand track, with the exact ball release point at 0.8 seconds. */
export function pitchHand(release:Point,time:number,scale:number):Point{
 const keys=[{t:0,x:-30,y:35},{t:.28,x:-38,y:12},{t:.55,x:-42,y:-24},{t:.8,x:0,y:0},{t:1.2,x:16,y:48}];
 const t=Math.max(0,Math.min(1.2,time));let i=0;while(i<keys.length-2&&t>keys[i+1].t)i++;
 const a=keys[i],b=keys[i+1],prev=keys[Math.max(0,i-1)],next=keys[Math.min(keys.length-1,i+2)];
 const va=i===0?{x:0,y:0}:{x:(b.x-prev.x)/(b.t-prev.t),y:(b.y-prev.y)/(b.t-prev.t)};
 const vb=i+1===keys.length-1?{x:0,y:0}:{x:(next.x-a.x)/(next.t-a.t),y:(next.y-a.y)/(next.t-a.t)};
 const p=hermite(a,b,va,vb,t-a.t,b.t-a.t);return {x:release.x+p.x*scale,y:release.y+3+p.y*scale};
}
