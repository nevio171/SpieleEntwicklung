import * as THREE from 'three';
export class Actors {
 constructor(scene,data){this.scene=scene;this.actors=[];this.ray=new THREE.Raycaster();this.make('trainer',data.trainer,0x344656);for(const d of data.dogs)this.make('dog',d,0x76452f);}
 make(type,d,color){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color,roughness:.82});const torso=new THREE.Mesh(new THREE.CapsuleGeometry(type==='trainer'?.31:.28,type==='trainer'?.75:.4,4,8),m);torso.position.y=type==='trainer'?1:.58;g.add(torso);if(type==='trainer'){const head=new THREE.Mesh(new THREE.SphereGeometry(.23,10,8),new THREE.MeshStandardMaterial({color:0xd9ac88}));head.position.y=1.65;g.add(head);}else{const head=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),m);head.position.set(0,.8,-.25);g.add(head);}g.position.set(d.x,d.y,d.z);g.traverse(o=>{if(o.isMesh)o.castShadow=true});this.scene.add(g);this.actors.push({type,g,route:d.route.map(a=>new THREE.Vector3(a[0],d.y,a[1])),index:0,state:'patrol',alert:0,search:0,cool:0});}
 update(dt,player,physics,onCaught){let warn=0;for(const a of this.actors){a.cool=Math.max(0,a.cool-dt);const p=a.g.position,dist=p.distanceTo(player.pos);const sees=dist<(a.type==='trainer'?10:7)&&this.lineOfSight(p,player.pos,physics)&& (a.type==='dog'||Math.abs(THREE.MathUtils.euclideanModulo(Math.atan2(player.pos.x-p.x,player.pos.z-p.z)-a.g.rotation.y+Math.PI,Math.PI*2)-Math.PI)<1.15);
   if(sees){a.alert+=dt;a.state=a.alert>.65?'chase':'suspicious';a.search=2.8;}else if(a.state==='chase'||a.state==='search'){a.search-=dt;if(a.search<=0){a.state='patrol';a.alert=0;}else a.state='search';}
   let target=a.route[a.index];if(a.state==='chase')target=player.pos;if(target){const dx=target.x-p.x,dz=target.z-p.z,d=Math.hypot(dx,dz),sp=a.state==='chase'?3.5:1.45;if(d>.35){p.x+=dx/d*sp*dt;p.z+=dz/d*sp*dt;a.g.rotation.y=Math.atan2(dx,dz);}else if(a.state==='patrol')a.index=(a.index+1)%a.route.length;}
   // Ground enemies cannot climb onto parkour platforms.
   const floor=physics.ground(p.x,p.z,0);if(floor<.35)p.y=floor;else {a.state='search';a.search=Math.max(a.search,1);}
   if(dist<1.05&&a.state==='chase'&&a.cool<=0){a.cool=2.2;a.state='search';a.search=1.8;onCaught(a.type);}
   if(a.state==='chase')warn=Math.atan2(p.x-player.pos.x,p.z-player.pos.z);
  }return warn;}
 lineOfSight(a,b,physics){const steps=8;for(let i=1;i<steps;i++){const t=i/steps,x=THREE.MathUtils.lerp(a.x,b.x,t),y=THREE.MathUtils.lerp(a.y+1,b.y+.55,t),z=THREE.MathUtils.lerp(a.z,b.z,t);if(physics.blocked(x,y,z,0,.1))return false;}return true;}
}
export class AudioSystem {
 constructor(){this.ctx=null;this.enabled=true;this.music=false;this.lastStep=0;this.musicNodes=null;}
 init(){if(!this.ctx)this.ctx=new (window.AudioContext||window.webkitAudioContext)();this.ctx.resume();}
 tone(freq=440,dur=.1,type='sine',pan=0){if(!this.enabled||!this.ctx)return;const o=this.ctx.createOscillator(),g=this.ctx.createGain(),p=this.ctx.createStereoPanner();o.type=type;o.frequency.value=freq;p.pan.value=pan;g.gain.setValueAtTime(.08,this.ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,this.ctx.currentTime+dur);o.connect(p).connect(g).connect(this.ctx.destination);o.start();o.stop(this.ctx.currentTime+dur);}
 play(kind,pan=0){({jump:()=>this.tone(280,.12,'triangle',pan),catch:()=>{this.tone(720,.12,'sine');setTimeout(()=>this.tone(960,.16),70)},bark:()=>this.tone(150,.22,'sawtooth',pan),step:()=>this.tone(90,.035,'triangle',pan),boost:()=>this.tone(520,.35,'sine')})[kind]?.();}
}


