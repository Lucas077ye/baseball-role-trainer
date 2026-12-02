import type {Point} from './model';
import {SWING_STARTUP} from './model';
const hermite=(a:Point,b:Point,va:Point,vb:Point,t:number,d:number):Point=>{
 const u=Math.max(0,Math.min(1,t/d)),u2=u*u,u3=u2*u;
 const axis=(k:'x'|'y')=>(2*u3-3*u2+1)*a[k]+(u3-2*u2+u)*d*va[k]+(-2*u3+3*u2)*b[k]+(u3-u2)*d*vb[k];
 return {x:axis('x'),y:axis('y')};
};
/** Shared velocity at contact prevents a direction/speed snap between swing and follow-through. */
export function batTip(rest:Point,contact:Point,relative:number,side:number):Point{
 const velocity={x:side*470,y:-110},end={x:contact.x+side*90,y:contact.y-65};
 if(relative<=0)return hermite(rest,contact,{x:0,y:0},velocity,relative+SWING_STARTUP,SWING_STARTUP);
 return hermite(contact,end,velocity,{x:0,y:0},relative,.32);
}
export const smooth=(x:number)=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
