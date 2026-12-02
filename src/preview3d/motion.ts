import * as T from 'three';
export const RELEASE=1.2,CONTACT=2.2,DURATION=3.6;
export type V=[number,number,number];
const ease=(u:number)=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);};
export function track(time:number,keys:[number,V][],flow=false):T.Vector3{
 let i=0;while(i<keys.length-2&&time>keys[i+1][0])i++;
 const [ta,a]=keys[i],[tb,b]=keys[i+1],u=ease((time-ta)/(tb-ta));
 if(!flow)return new T.Vector3(...a).lerp(new T.Vector3(...b),u);
 const q=Math.max(0,Math.min(1,(time-ta)/(tb-ta))),q2=q*q,q3=q2*q,prev=keys[Math.max(0,i-1)],next=keys[Math.min(keys.length-1,i+2)];
 const out=a.map((v,k)=>{const va=i===0?0:(b[k]-prev[1][k])/(tb-prev[0]),vb=i+1===keys.length-1?0:(next[1][k]-a[k])/(next[0]-ta);return (2*q3-3*q2+1)*v+(q3-2*q2+q)*(tb-ta)*va+(-2*q3+3*q2)*b[k]+(q3-q2)*(tb-ta)*vb;});return new T.Vector3(out[0],out[1],out[2]);
}
export function pitch(time:number){
 return {body:track(time,[[0,[0,0,0]],[.5,[0,.08,-.08]],[1.2,[0,-.06,.28]],[1.7,[0,-.10,.38]],[3.6,[0,-.07,.36]]]),
 turn:track(time,[[0,[0,0,0]],[.55,[0,-.6,0]],[1.2,[.18,.45,0]],[1.7,[.48,.7,0]],[3.6,[.36,.6,0]]]),
 hand:track(time,[[0,[.1,1.27,-7.66]],[.48,[.15,1.52,-7.72]],[.85,[.55,1.76,-8.25]],[1.2,[.42,1.70,-7.43]],[1.6,[-.25,1.0,-7.14]],[3.6,[-.15,.95,-7.18]]],true),
 glove:track(time,[[0,[-.02,1.28,-7.62]],[.55,[-.15,1.3,-7.65]],[.95,[-.34,1.35,-7.30]],[1.4,[-.25,1.1,-7.7]],[3.6,[-.25,1.05,-7.7]]],true),
 leftFoot:track(time,[[0,[-.24,.13,-7.94]],[.5,[-.24,.62,-8.05]],[.85,[-.24,.32,-7.58]],[1.12,[-.25,.13,-7.36]],[3.6,[-.25,.13,-7.36]]]),
 rightFoot:new T.Vector3(.24,.13,-8.05)};
}
export function batting(time:number){
 const grip=track(time,[[0,[-1.0,1.42,-.38]],[1.7,[-1.1,1.46,-.45]],[1.92,[-1.03,1.40,-.4]],[2.2,[-.70,1.18,-.18]],[2.52,[-.92,1.57,.27]],[3.6,[-1,1.62,.28]]],true);
 // One rigid bat transform supplies both hand grips and the contact point.
 const angle=track(time,[[0,[.15,.97,-.2]],[1.8,[.1,.94,-.32]],[1.92,[.22,.75,-.62]],[2.2,[.78,-.13,.3]],[2.52,[-.45,.65,-.6]],[3.6,[-.52,.72,-.46]]],true).normalize();
 return {grip,axis:angle,body:track(time,[[0,[0,0,0]],[1.7,[-.04,-.025,-.07]],[2.2,[.09,-.02,.05]],[2.55,[.12,.01,.1]],[3.6,[.1,.01,.1]]]),
 turn:track(time,[[0,[0,-.25,0]],[1.8,[0,-.55,0]],[2.2,[.08,.45,0]],[2.55,[.05,1.1,0]],[3.6,[.02,1.05,0]]]),
 leftFoot:track(time,[[0,[-1.15,.13,.28]],[1.7,[-1.15,.2,.27]],[1.96,[-1.15,.13,.42]],[3.6,[-1.15,.13,.42]]]),rightFoot:new T.Vector3(-1.15,.13,-.28)};
}
export function contactPoint(){const b=batting(CONTACT);return b.grip.clone().addScaledVector(b.axis,.76);}
export function ballPosition(time:number){
 const start=pitch(RELEASE).hand,end=contactPoint();
 if(time<=RELEASE)return pitch(time).hand;
 if(time<=CONTACT){const t=(time-RELEASE)/(CONTACT-RELEASE);return start.lerp(end,t).add(new T.Vector3(0,.15*Math.sin(Math.PI*t),0));}
 const t=time-CONTACT;return end.add(new T.Vector3(t*3,t*4-2*t*t,-t*8));
}
export function stage(time:number){return time<.4?'准备':time<.85?'抬腿蓄力':time<RELEASE?'跨步出手':time<1.85?'来球':time<CONTACT?'转髋挥棒':time<2.65?'接触与随挥':'收势';}
