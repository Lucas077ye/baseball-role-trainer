import * as T from 'three';
const sphere=new T.SphereGeometry(1,24,16),capsule=new T.CylinderGeometry(1,1,1,12);
export function material(color:number){return new T.MeshStandardMaterial({color,roughness:.67,metalness:0});}
export function blob(parent:T.Object3D,mat:T.Material,at:number[],size:number[]){const o=new T.Mesh(sphere,mat);o.position.set(at[0],at[1],at[2]);o.scale.set(size[0],size[1],size[2]);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
function bone(parent:T.Object3D,name:string,at:number[]){const b=new T.Bone();b.name=name;b.position.set(at[0],at[1],at[2]);parent.add(b);return b;}
export class MascotRig{
 root=new T.Group();pelvis:T.Bone;chest:T.Bone;head:T.Bone;leftShoulder:T.Bone;rightShoulder:T.Bone;
 leftHip:T.Bone;rightHip:T.Bone;segments:T.Mesh[][]=[];joints:T.Mesh[]=[];feet:T.Mesh[]=[];hands:T.Mesh[]=[];glove:T.Mesh;maxError=0;
 constructor(public dragon:boolean){
 const skin=material(dragon?0xa98ac5:0xf6cc58),belly=material(dragon?0xc8b0d8:0xffe6a3),dark=material(dragon?0x59446d:0x88763c),white=material(0xf9f5e6),black=material(0x142726),iris=material(dragon?0xe9b94c:0x95b75a);
 this.pelvis=bone(this.root,'hips',[0,.83,0]);blob(this.pelvis,skin,[0,0,0],[.42,.48,.34]);
 this.chest=bone(this.pelvis,'spine',[0,.32,0]);blob(this.chest,skin,[0,0,0],[.36,.38,.30]);blob(this.chest,belly,[0,-.14,.256],[.29,.31,.11]);
 this.head=bone(this.chest,'head',[0,.38,0]);blob(this.head,skin,[0,0,0],[.31,.34,.28]);blob(this.head,skin,[0,-.13,.21],[.22,.13,.13]);
 for(const x of [-.13,.13]){blob(this.head,iris,[x,.05,.238],[.105,.12,.055]);blob(this.head,black,[x,.05,.287],[.057,.075,.025]);blob(this.head,white,[x-.016,.082,.305],[.021,.025,.01]);}
 const mouth=new T.Mesh(new T.BoxGeometry(.13,.013,.015),dark);mouth.position.set(0,-.14,.333);this.head.add(mouth);
 if(dragon){for(const sign of [-1,1]){const horn=new T.Mesh(new T.ConeGeometry(.075,.26,12),dark);horn.position.set(sign*.22,.30,-.015);horn.rotation.z=-sign*.22;this.head.add(horn);const wing=new T.Mesh(new T.ConeGeometry(.25,.47,3),dark);wing.scale.set(1,.8,.18);wing.position.set(sign*.42,.1,-.16);wing.rotation.z=-sign*.8;this.chest.add(wing);}blob(this.pelvis,skin,[0,-.13,-.39],[.14,.15,.26]);}
 this.leftShoulder=bone(this.chest,'shoulder.L',[-.31,.04,0]);this.rightShoulder=bone(this.chest,'shoulder.R',[.31,.04,0]);this.leftHip=bone(this.pelvis,'hip.L',[-.23,-.13,0]);this.rightHip=bone(this.pelvis,'hip.R',[.23,-.13,0]);
 for(let i=0;i<4;i++){const arr=[];for(let j=0;j<2;j++){const m=new T.Mesh(capsule,skin);m.castShadow=true;this.root.add(m);arr.push(m);}this.segments.push(arr);this.joints.push(blob(this.root,skin,[0,0,0],i<2?[.087,.087,.087]:[.117,.117,.117]));if(i<2)this.hands.push(blob(this.root,dark,[0,0,0],[.09,.09,.09]));else this.feet.push(blob(this.root,dark,[0,0,0],[.15,.105,.23]));}
 this.glove=blob(this.root,material(0x94633e),[0,0,0],[.15,.18,.09]);
 }
 pose(offset:T.Vector3,turn:T.Vector3){this.pelvis.position.set(offset.x,.83+offset.y,offset.z);this.pelvis.rotation.set(0,turn.y*.65,0);this.chest.rotation.set(turn.x,turn.y*.35,turn.z);this.head.rotation.set(-turn.x*.7,-turn.y*.55,0);this.root.updateMatrixWorld(true);this.maxError=0;}
 limb(index:number,target:T.Vector3,pole:T.Vector3){
 const joint=[this.leftShoulder,this.rightShoulder,this.leftHip,this.rightHip][index];const a=this.root.worldToLocal(joint.getWorldPosition(new T.Vector3())),b=this.root.worldToLocal(target.clone());const len=index<2?.47:.41,diff=b.clone().sub(a),d=diff.length(),reach=Math.min(d,2*len-.001),dir=diff.normalize();const end=a.clone().addScaledVector(dir,reach);
 this.maxError=Math.max(this.maxError,Math.abs(d-reach));const normal=pole.clone().addScaledVector(dir,-pole.dot(dir)).normalize();const mid=a.clone().addScaledVector(dir,reach*.5).addScaledVector(normal,Math.sqrt(Math.max(0,len*len-reach*reach/4)));
 this.joints[index].position.copy(mid);for(let j=0;j<2;j++){const from=j===0?a:mid,to=j===0?mid:end,v=to.clone().sub(from),m=this.segments[index][j];m.position.copy(from).add(to).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize());m.scale.set(index<2?.085:.115,v.length(),index<2?.085:.115);}
 if(index<2)this.hands[index].position.copy(end);else this.feet[index-2].position.copy(end);
 if(index===0)this.glove.position.copy(end);
 }
}
