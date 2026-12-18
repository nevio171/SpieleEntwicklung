import * as THREE from 'three';
export class Actors {
 constructor(scene,data,config={}){this.scene=scene;this.actors=[];this.ray=new THREE.Raycaster();const trainerTypes=config.trainerTypes||['park'],enemyTypes=config.enemyTypes||['hound'],trainerCount=config.trainerCount??1,dogCount=config.dogCount??data.dogs.length;const trainerColors={park:0x344656,jogger:0x357b59,gardener:0x946432},dogColors={hound:0x76452f,shepherd:0x353b35,terrier:0xb78a58};for(let i=0;i<trainerCount;i++){const kind=trainerTypes[i%Math.max(1,trainerTypes.length)]||'park';this.make('trainer',data.trainer,trainerColors[kind]||trainerColors.park,kind,i);}for(let i=0;i<dogCount;i++){const route=data.dogs[i%data.dogs.length]||data.dogs[0];if(!route)break;const kind=enemyTypes[i%Math.max(1,enemyTypes.length)]||'hound';this.make('dog',route,dogColors[kind]||dogColors.hound,kind,i);}}
 make(type,d,color,variant,index=0){
   const g=new THREE.Group(),cloth=new THREE.MeshStandardMaterial({color,roughness:.86}),pants=new THREE.MeshStandardMaterial({color:type==='trainer'?0x303d44:color,roughness:.92}),skin=new THREE.MeshStandardMaterial({color:0xd5a783,roughness:.9}),dark=new THREE.MeshStandardMaterial({color:0x282522,roughness:.75}),eye=new THREE.MeshStandardMaterial({color:0xe9dfca,roughness:.32}),gold=new THREE.MeshStandardMaterial({color:0xd7ae5d,metalness:.65,roughness:.3}),legs=[],arms=[];let torso=null,head=null,tailRoot=null;
   const part=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o;};
   if(type==='trainer'){
     torso=part(new THREE.CapsuleGeometry(.29,.48,8,16),cloth,0,1.08,0);torso.scale.set(1,1,1.04);
     head=part(new THREE.SphereGeometry(.22,18,14),skin,0,1.72,-.03);part(new THREE.SphereGeometry(.225,16,10),dark,0,1.82,.015).scale.set(1,.48,1);
     part(new THREE.BoxGeometry(.4,.23,.28),pants,0,.68,0);
     for(const side of [-1,1]){
       const arm=part(new THREE.CapsuleGeometry(.085,.42,6,12),cloth,side*.4,1.13,0);arm.rotation.z=side*-.22;arms.push(arm);
       part(new THREE.SphereGeometry(.09,12,10),skin,side*.43,.84,-.02);
       const leg=part(new THREE.CapsuleGeometry(.11,.34,6,12),pants,side*.15,.34,0);legs.push(leg);
       const shoe=part(new THREE.BoxGeometry(.19,.11,.31),dark,side*.15,.1,-.06);shoe.rotation.x=-.04;
       part(new THREE.BoxGeometry(.08,.31,.16),gold,side*.32,1.15,-.17);
     }
     if(variant==='gardener'||variant==='park'){
       const cap=part(new THREE.SphereGeometry(.23,14,9),new THREE.MeshStandardMaterial({color:variant==='gardener'?0xb99751:0x26343f}),0,1.91,0);cap.scale.set(1,.42,1);
       part(new THREE.CylinderGeometry(.21,.21,.035,16),dark,0,1.91,-.06);
     }
     if(variant==='gardener')part(new THREE.BoxGeometry(.3,.35,.08),new THREE.MeshStandardMaterial({color:0xb88642}),0,1.16,-.3);
   }else{
     const body=torso=part(new THREE.SphereGeometry(.3,20,14),cloth,0,.59,0);body.scale.set(.84,.72,1.3);
     const chest=part(new THREE.SphereGeometry(.22,16,12),new THREE.MeshStandardMaterial({color:0xb9a37e,roughness:.95}),0,.63,-.25);chest.scale.set(.86,.95,.8);
     head=part(new THREE.SphereGeometry(.21,18,14),cloth,0,.82,-.38);
     part(new THREE.SphereGeometry(.12,14,10),new THREE.MeshStandardMaterial({color:0xb89976}),0,.73,-.56);
     part(new THREE.SphereGeometry(.06,12,8),dark,0,.78,-.67);
     for(const side of [-1,1]){
       part(new THREE.SphereGeometry(.025,8,8),eye,side*.12,.88,-.54);
       const ear=part(new THREE.ConeGeometry(.075,.2,8),dark,side*.17,1.02,-.35);ear.rotation.z=side*.28;
       for(const z of [-.29,.3]){const leg=part(new THREE.CapsuleGeometry(.065,.25,5,10),cloth,side*.18,.28,z);legs.push(leg);}
     }
     tailRoot=new THREE.Group();tailRoot.position.set(0,.67,.35);g.add(tailRoot);const tailCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,0),new THREE.Vector3(0,.08,.14),new THREE.Vector3(.05,.27,.23)]);const tail=new THREE.Mesh(new THREE.TubeGeometry(tailCurve,12,.045,8,false),cloth);tail.castShadow=true;tailRoot.add(tail);
   }
   const route=d.route.map(a=>new THREE.Vector3(a[0],d.y,a[1])),start=route[0],offset=(index%3-1)*.65;g.position.set(start.x+offset,d.y,start.z);this.scene.add(g);this.actors.push({type,variant,g,route,legs,arms,torso,head,tailRoot,baseY:d.y,animTime:index*.7,index:route.length>1?index%(route.length-1):0,state:'patrol',alert:0,search:0,cool:0,active:true});
 }
 update(dt,player,physics,onCaught){let warn=0;for(const a of this.actors){a.cool=Math.max(0,a.cool-dt);const p=a.g.position,dist=p.distanceTo(player.pos);const sees=dist<(a.type==='trainer'?10:7)&&this.lineOfSight(p,player.pos,physics)&& (a.type==='dog'||Math.abs(THREE.MathUtils.euclideanModulo(Math.atan2(player.pos.x-p.x,player.pos.z-p.z)-a.g.rotation.y+Math.PI,Math.PI*2)-Math.PI)<1.15);
   if(sees){a.alert+=dt;a.state=a.alert>.65?'chase':'suspicious';a.search=2.8;}else if(a.state==='chase'||a.state==='search'){a.search-=dt;if(a.search<=0){a.state='patrol';a.alert=0;}else a.state='search';}
   let target=a.route[a.index];if(a.state==='chase')target=player.pos;if(target){const dx=target.x-p.x,dz=target.z-p.z,d=Math.hypot(dx,dz),sp=a.state==='chase'?3.5:1.45;if(d>.35){const steps=Math.max(1,Math.ceil(sp*dt/.1));for(let i=0;i<steps;i++){const sx=dx/d*sp*dt/steps,sz=dz/d*sp*dt/steps,h=a.type==='trainer'?1.8:.95;if(!physics.blocked(p.x+sx,p.y+.05,p.z,a.type==='trainer'?.4:.34,h,a))p.x+=sx;if(!physics.blocked(p.x,p.y+.05,p.z+sz,a.type==='trainer'?.4:.34,h,a))p.z+=sz;}a.g.rotation.y=Math.atan2(dx,dz);}else if(a.state==='patrol')a.index=(a.index+1)%a.route.length;}
   // Ground enemies cannot climb onto parkour platforms.
   const floor=physics.ground(p.x,p.z,0);if(floor<.35)p.y=floor;else {a.state='search';a.search=Math.max(a.search,1);}
   if(dist<1.05&&a.state==='chase'&&a.cool<=0){a.cool=2.2;a.state='search';a.search=1.8;onCaught(a.type);}
   a.animTime+=dt;const gait=target&&target.distanceTo(p)>.35?Math.sin(a.animTime*(a.state==='chase'?12:7)):Math.sin(a.animTime*1.5)*.045;a.legs?.forEach((leg,i)=>leg.rotation.x=gait*(i%2?1:-1)*.38);a.arms?.forEach((arm,i)=>arm.rotation.x=-gait*(i%2?1:-1)*.3);if(a.torso)a.torso.position.y=(a.type==='trainer'?1.08:.59)+Math.abs(gait)*.035;if(a.head)a.head.rotation.x=Math.sin(a.animTime*2.7)*.035;if(a.tailRoot){a.tailRoot.rotation.x=Math.sin(a.animTime*8)*.16;a.tailRoot.rotation.y=Math.sin(a.animTime*6)*.28;}if(a.state==='chase')warn=Math.atan2(p.x-player.pos.x,p.z-player.pos.z);
  }return warn;}
 lineOfSight(a,b,physics){const steps=8;for(let i=1;i<steps;i++){const t=i/steps,x=THREE.MathUtils.lerp(a.x,b.x,t),y=THREE.MathUtils.lerp(a.y+1,b.y+.55,t),z=THREE.MathUtils.lerp(a.z,b.z,t);if(physics.blocked(x,y,z,0,.1))return false;}return true;}
}
export class AudioSystem {
 constructor(){this.ctx=null;this.enabled=true;this.music=false;this.lastStep=0;this.musicNodes=null;}
 init(){if(!this.ctx)this.ctx=new (window.AudioContext||window.webkitAudioContext)();this.ctx.resume();}
 tone(freq=440,dur=.1,type='sine',pan=0){if(!this.enabled||!this.ctx)return;const o=this.ctx.createOscillator(),g=this.ctx.createGain(),p=this.ctx.createStereoPanner();o.type=type;o.frequency.value=freq;p.pan.value=pan;g.gain.setValueAtTime(.08,this.ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,this.ctx.currentTime+dur);o.connect(p).connect(g).connect(this.ctx.destination);o.start();o.stop(this.ctx.currentTime+dur);}
 setMusic(on){if(!this.ctx)return;this.music=on;if(on&&!this.musicNodes){const a=this.ctx.createOscillator(),b=this.ctx.createOscillator(),g=this.ctx.createGain();a.type='sine';b.type='triangle';a.frequency.value=110;b.frequency.value=164.81;g.gain.value=.012;a.connect(g);b.connect(g);g.connect(this.ctx.destination);a.start();b.start();this.musicNodes={a,b};}else if(!on&&this.musicNodes){this.musicNodes.a.stop();this.musicNodes.b.stop();this.musicNodes=null;}}
 play(kind,pan=0){({jump:()=>this.tone(280,.12,'triangle',pan),catch:()=>{this.tone(720,.12,'sine');setTimeout(()=>this.tone(960,.16),70)},bark:()=>this.tone(150,.22,'sawtooth',pan),step:()=>this.tone(90,.035,'triangle',pan),boost:()=>this.tone(520,.35,'sine')})[kind]?.();}
}


