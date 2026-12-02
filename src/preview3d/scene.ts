import * as T from 'three';
import {MascotRig,blob,material} from './rig';
import {pitch,batting,ballPosition,CONTACT,RELEASE,DURATION,contactPoint} from './motion';
export type View='bat'|'pitch'|'batterClose'|'pitcherClose'|'wide';
export class PreviewScene{
 renderer:T.WebGLRenderer;scene=new T.Scene();camera=new T.PerspectiveCamera(43,1,.1,90);pitcher=new MascotRig(true);batter=new MascotRig(false);catcher=new MascotRig(true);
 ball:T.Mesh;bat=new T.Group();grips=[new T.Vector3(),new T.Vector3()];view:View='batterClose';time=0;maxError=0;resize:ResizeObserver;disposed=false;
 constructor(public host:HTMLElement){
 this.renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFSoftShadowMap;this.renderer.outputColorSpace=T.SRGBColorSpace;this.renderer.toneMapping=T.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.1;host.appendChild(this.renderer.domElement);
 this.scene.background=new T.Color(0xadc8cc);this.scene.fog=new T.Fog(0xadc8cc,30,65);
 this.scene.add(new T.HemisphereLight(0xe8f2ff,0x637a43,2));const sun=new T.DirectionalLight(0xffe9c2,3.2);sun.position.set(-7,13,4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:.5,far:35});sun.shadow.normalBias=.035;sun.target.position.set(0,0,-4);this.scene.add(sun,sun.target);
 const ground=new T.Mesh(new T.PlaneGeometry(100,100),material(0x527c58));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;this.scene.add(ground);
 for(let i=-6;i<7;i++){const stripe=new T.Mesh(new T.PlaneGeometry(2,40),material(i%2?0x527c58:0x598561));stripe.rotation.x=-Math.PI/2;stripe.position.set(i*2,.004,-10);stripe.receiveShadow=true;this.scene.add(stripe);}
 const dirt=material(0xb78e65);for(const [x,z,r] of [[0,0,2.15],[0,-8,1.35]]){const circle=new T.Mesh(new T.CircleGeometry(r,64),dirt);circle.rotation.x=-Math.PI/2;circle.position.set(x,.014,z);circle.receiveShadow=true;this.scene.add(circle);}
 const chalk=material(0xf4ecd8);const plate=new T.Mesh(new T.CylinderGeometry(.25,.25,.025,5),chalk);plate.position.set(0,.03,0);plate.rotation.y=Math.PI/5;this.scene.add(plate);
 const rubber=new T.Mesh(new T.BoxGeometry(.55,.025,.16),chalk);rubber.position.set(0,.03,-8);this.scene.add(rubber);
 for(const side of [-1,1]){const line=new T.Mesh(new T.BoxGeometry(.035,.008,22),chalk);line.position.set(side*7.7,.018,-7.7);line.rotation.y=-side*Math.PI/4;this.scene.add(line);}
 for(let i=0;i<19;i++){const angle=(i/18)*Math.PI;const post=new T.Mesh(new T.CylinderGeometry(.06,.06,2,6),material(0x3c665c));post.position.set(Math.cos(angle)*23,1,-Math.sin(angle)*23);this.scene.add(post);}
 const wall=new T.Mesh(new T.CylinderGeometry(24,24,1.5,48,1,true,Math.PI/2,Math.PI),material(0x315e52));(wall.material as T.MeshStandardMaterial).side=T.DoubleSide;wall.position.set(0,.75,0);this.scene.add(wall);
 this.pitcher.root.position.set(0,0,-8);this.batter.root.position.set(-1.15,0,0);this.batter.root.rotation.y=Math.PI/2;this.catcher.root.position.set(0,0,1.1);this.catcher.root.rotation.y=Math.PI;this.catcher.root.scale.setScalar(.8);this.scene.add(this.pitcher.root,this.batter.root,this.catcher.root);
 this.catcher.pose(new T.Vector3(0,-.22,0),new T.Vector3(.2,0,0));this.catcher.limb(0,new T.Vector3(-.15,.8,.8),new T.Vector3(-1,0,0));this.catcher.limb(1,new T.Vector3(.15,.8,.9),new T.Vector3(1,0,0));this.catcher.limb(2,new T.Vector3(-.23,.1,1.2),new T.Vector3(0,0,1));this.catcher.limb(3,new T.Vector3(.23,.1,1.2),new T.Vector3(0,0,1));
 const wood=material(0xe5be85),barrel=new T.Mesh(new T.CylinderGeometry(.055,.029,1.05,16),wood);barrel.position.y=.46;barrel.castShadow=true;this.bat.add(barrel);const handle=new T.Mesh(new T.CylinderGeometry(.032,.032,.20,12),material(0x484c49));handle.position.y=.02;this.bat.add(handle);this.scene.add(this.bat);
 this.ball=blob(this.scene,material(0xfff9e9),[0,1,0],[.065,.065,.065]);for(const sign of [-1,1]){const seam=new T.Mesh(new T.TorusGeometry(.78,.045,5,24),material(0xbe5d4e));seam.rotation.x=Math.PI/2;seam.position.y=sign*.37;this.ball.add(seam);}
 const zone=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(.65,.85,.008)),new T.LineBasicMaterial({color:0xfff4bc,transparent:true,opacity:.45}));zone.position.set(0,1.13,0);this.scene.add(zone);
 this.resize=new ResizeObserver(()=>this.fit());this.resize.observe(host);this.fit();this.seek(0);
 }
 fit(){const {width,height}=this.host.getBoundingClientRect();if(!width||!height)return;this.renderer.setSize(width,height,false);this.camera.aspect=width/height;this.camera.updateProjectionMatrix();this.setView(this.view);}
 setView(view:View){this.view=view;const views:Record<View,[number[],number[]]>={bat:[[.5,2.2,5.5],[0,1.15,-6]],pitch:[[1.1,2.7,-12.3],[0,1.05,.1]],batterClose:[[3.4,2.4,-3.8],[-.65,1.0,0]],pitcherClose:[[3.6,2.5,-4.1],[0,1,-7.7]],wide:[[10,7,7],[0,.7,-4]]};const [p,target]=views[view];this.camera.fov=view.endsWith('Close')?34:43;this.camera.updateProjectionMatrix();this.camera.position.set(p[0],p[1],p[2]);this.camera.lookAt(new T.Vector3(...target as [number,number,number]));this.render();}
 seek(time:number){this.time=Math.max(0,Math.min(DURATION,time));const p=pitch(this.time),b=batting(this.time);this.pitcher.pose(p.body,p.turn);this.pitcher.limb(0,p.glove,new T.Vector3(-1,-.2,0));this.pitcher.limb(1,p.hand,new T.Vector3(1,0,-.3));this.pitcher.limb(2,p.leftFoot,new T.Vector3(0,0,1));this.pitcher.limb(3,p.rightFoot,new T.Vector3(0,0,1));
 this.batter.pose(b.body,b.turn);this.batter.glove.visible=false;this.bat.position.copy(b.grip);this.bat.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.axis);this.grips[0].copy(b.grip);this.grips[1].copy(b.grip).addScaledVector(b.axis,.12);this.batter.limb(0,this.grips[0],new T.Vector3(-1,-.3,0));this.batter.limb(1,this.grips[1],new T.Vector3(1,-.3,0));this.batter.limb(2,b.leftFoot,new T.Vector3(0,0,1));this.batter.limb(3,b.rightFoot,new T.Vector3(0,0,1));
 this.ball.position.copy(ballPosition(this.time));this.ball.rotation.x=this.time*12;this.ball.rotation.z=this.time*4;this.maxError=Math.max(this.pitcher.maxError,this.batter.maxError);this.render();}
 render(){if(!this.disposed)this.renderer.render(this.scene,this.camera);}
 dispose(){this.disposed=true;this.resize.disconnect();this.scene.traverse(o=>{if(o instanceof T.Mesh||o instanceof T.LineSegments){o.geometry.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose();}});this.renderer.dispose();this.renderer.domElement.remove();}
}
export {CONTACT,RELEASE,DURATION,contactPoint};
