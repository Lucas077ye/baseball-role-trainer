import type {Mode,Point} from './model';
export const zone=(mode:Mode)=>mode==='bat'?{x:500,y:310,w:82,h:70}:{x:540,y:235,w:53,h:47};
export function project(mode:Mode,p:Point,depth=1){
 const z=zone(mode),scale=mode==='bat'?1/(2.4-1.4*depth):1/(.3+.7*depth);
 return {x:z.x+(mode==='bat'?1:-1)*p.x*z.w*scale+(mode==='pitch'?-110*(1-depth):0),y:z.y-p.y*z.h*scale+((mode==='bat'?-154:184/3)+2.8*z.h*scale)*(1-depth),r:(mode==='bat'?10:5)*scale};
}
export function unproject(mode:Mode,p:Point):Point{const z=zone(mode);return {x:(p.x-z.x)/z.w*(mode==='bat'?1:-1),y:(z.y-p.y)/z.h};}
