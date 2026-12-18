import * as THREE from 'three';

// AABB platform solver: the dog is a vertical capsule approximated by a radius and height.
export class Physics {
  constructor(level) { this.level = level; }
  setActors(actors) { this.actors = actors; }
  ground(x,z, priorY=0) {
    let top = 0;
    for (const p of this.level.platforms) {
      const cx = p.x + (p.moveOffset?.x || 0), cz = p.z + (p.moveOffset?.z || 0);
      if (Math.abs(x-cx) < p.sx/2+.24 && Math.abs(z-cz) < p.sz/2+.24 && p.top <= priorY+.75) top=Math.max(top,p.top+(p.moveOffset?.y||0));
    }
    for (const p of this.level.platforms) if (p.kind==='ramp' && Math.abs(x-p.x)<p.width/2 && Math.abs(z-p.z)<p.depth/2) {
      const t=THREE.MathUtils.clamp((z-(p.z-p.depth/2))/p.depth,0,1); top=Math.max(top,p.low+(p.high-p.low)*t);
    }
    return top;
  }
  blocked(x,y,z,r=.32,h=1,ignoreActor=null) {
    const hitsBox = (o) => Math.abs(x-o.x)<o.sx/2+r && Math.abs(z-o.z)<o.sz/2+r && y<o.y+o.sy/2 && y+h>o.y-o.sy/2;
    if (this.level.solids.some(hitsBox)) return true;
    // Raised platforms are solid on their sides; their tops are handled by ground().
    if (this.level.platforms.some(p => p.kind!=='ramp' && p.top>.22 &&
      Math.abs(x-(p.x+(p.moveOffset?.x||0)))<p.sx/2+r &&
      Math.abs(z-(p.z+(p.moveOffset?.z||0)))<p.sz/2+r &&
      y < p.top+(p.moveOffset?.y||0)-.12 && y+h > 0)) return true;
    return (this.actors||[]).some(a => {
      if (!a.active || a===ignoreActor) return false;
      const q=a.g.position, radius=a.type==='trainer'?.43:.37, height=a.type==='trainer'?1.9:1.05;
      return (x-q.x)**2+(z-q.z)**2 < (r+radius)**2 && y < q.y+height && y+h > q.y;
    });
  }
  move(p,dx,dz) {
    const r=p.ducking?.25:.31;
    // Substeps prevent tunnelling through thin fences at high speed; resolve axes separately for sliding.
    const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/.11));
    for(let i=0;i<steps;i++){
      const sx=dx/steps,sz=dz/steps,y=p.pos.y+.08,h=p.ducking?.58:1.02;
      if(!this.blocked(p.pos.x+sx,y,p.pos.z,r,h))p.pos.x+=sx;
      if(!this.blocked(p.pos.x,y,p.pos.z+sz,r,h))p.pos.z+=sz;
    }
    const floor=this.ground(p.pos.x,p.pos.z,p.pos.y);
    if(p.pos.y<=floor+.03 && p.velocity.y<=0){p.pos.y=floor;p.velocity.y=0;p.grounded=true;p.jumps=0;} else p.grounded=false;
  }
}

function mat(color,roughness=.82){return new THREE.MeshStandardMaterial({color,roughness});}
export class LevelScene {
  constructor(scene,data){this.scene=scene;this.data=data;this.platforms=[];this.items=[];this.solids=[];this.build();}
  build(){const d=this.data,s=this.scene;s.background=new THREE.Color(d.sky);s.fog=new THREE.Fog(d.fog,24,76);
    s.add(new THREE.HemisphereLight(d.season==='Night'?0x9caecc:0xe8f4ff,0x40513b,2.1));const sun=new THREE.DirectionalLight(d.season==='Night'?0xc5d5ff:0xffe6bd,d.season==='Night'?2:3.1);sun.position.set(-12,22,10);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-28;sun.shadow.camera.right=28;sun.shadow.camera.top=30;sun.shadow.camera.bottom=-50;s.add(sun);
    const floor=new THREE.Mesh(new THREE.PlaneGeometry(150,150),mat(d.ground));floor.rotation.x=-Math.PI/2;floor.position.set(0,-.16,-18);floor.receiveShadow=true;s.add(floor);
    for(const p of d.platforms){let color={grass:d.ground,stone:0x87908a,wood:0x9a6844,crate:0xb08053,roof:0x617078,pipe:0x6e898c,beam:0xb48e61,wall:0x8c877e,moving:d.accent}[p.kind]||d.floor;
      const mesh=new THREE.Mesh(new THREE.BoxGeometry(p.sx,p.top||.24,p.sz),mat(color));mesh.position.set(p.x,(p.top||0)-(p.top||.24)/2,p.z);mesh.castShadow=mesh.receiveShadow=true;s.add(mesh);const obj={...p,mesh,baseX:p.x,baseY:p.top||0,baseZ:p.z,moveOffset:{x:0,y:0,z:0}};this.platforms.push(obj);
      if(p.kind==='ramp'){mesh.geometry.dispose();mesh.geometry=new THREE.BoxGeometry(p.width,.25,p.depth);mesh.position.set(p.x,(p.low+p.high)/2,p.z);mesh.rotation.x=Math.atan2(p.high-p.low,p.depth);}
    }
    for(const o of d.solids){const mesh=new THREE.Mesh(new THREE.BoxGeometry(o.sx,o.sy,o.sz),mat(({fence:0x8b744f,crate:0xa27b51,container:0x547b76,pipe:0x83979a,wall:0x7d817c,hurdle:0x987044}[o.kind]||0x73826a)));mesh.position.set(o.x,o.y,o.z);mesh.castShadow=mesh.receiveShadow=true;s.add(mesh);this.solids.push({...o,mesh});}
    this.items=d.sausages.map((w,i)=>{const g=new THREE.Group(),body=new THREE.Mesh(new THREE.CapsuleGeometry(.14,.43,4,8),mat(w.kind==='gold'?0xffc247:0xc85332,.42));body.rotation.z=Math.PI/2;body.castShadow=true;g.add(body);const glow=new THREE.PointLight(w.kind==='gold'?0xffc247:0xf37c39,1.3,4);g.add(glow);g.position.set(w.x,w.y,w.z);s.add(g);return {...w,mesh:g,active:true,index:i};});
    this.checks=d.checkpoints.map(c=>{const ring=new THREE.Mesh(new THREE.TorusGeometry(.8,.08,8,24),new THREE.MeshStandardMaterial({color:0x8be3a1,emissive:0x1b6030}));ring.position.set(c.x,c.y+.12,c.z);s.add(ring);return {...c,mesh:ring,used:false};});
    const bowl=new THREE.Mesh(new THREE.CylinderGeometry(.8,.55,.3,12),mat(d.accent));bowl.position.set(d.goal.x,d.goal.y+.15,d.goal.z);bowl.castShadow=true;s.add(bowl);this.goal=bowl;
    this.decorate();
  }
  decorate(){const d=this.data;for(let i=0;i<32;i++){const z=6-i*1.65;for(const x of [-9,9]){const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.28,2.3,6),mat(0x72583d));trunk.position.set(x+(i%3)*.65,1.1,z);this.scene.add(trunk);this.solids.push({kind:'tree',x:trunk.position.x,y:1.1,z,sx:.55,sy:2.2,sz:.55});const leaf=new THREE.Mesh(new THREE.ConeGeometry(1.25,2.5,7),mat(d.season==='Night'?0x354d43:0x52724b));leaf.position.set(trunk.position.x,2.9,z);leaf.castShadow=true;this.scene.add(leaf);}}}
  update(t){for(const p of this.platforms){if(!p.move)continue;const phase=Math.sin(t*2*Math.PI/p.move.period)*p.move.distance;p.moveOffset={x:p.move.axis==='x'?phase:0,y:p.move.axis==='y'?phase:0,z:p.move.axis==='z'?phase:0};p.mesh.position.x=p.baseX+p.moveOffset.x;p.mesh.position.y=p.baseY+(p.baseY||.12)-.12+p.moveOffset.y;p.mesh.position.z=p.baseZ+p.moveOffset.z;}
    for(const w of this.items)if(w.active){w.mesh.rotation.y=t*1.5+w.index;w.mesh.position.y=w.y+Math.sin(t*2+w.index)*.12;}}
}

export class CameraRig {
 constructor(camera,canvas){this.camera=camera;this.canvas=canvas;this.yaw=0;this.pitch=.22;this.sensitivity=.85;this.first=false;this.drag=false;this.onMove=e=>{if(document.pointerLockElement===canvas||this.drag){this.yaw-=e.movementX*this.sensitivity*.002;this.pitch=THREE.MathUtils.clamp(this.pitch+e.movementY*this.sensitivity*.0015,-.35,.8);}};canvas.addEventListener('click',()=>{if(!matchMedia('(pointer:coarse)').matches)canvas.requestPointerLock?.();});document.addEventListener('mousemove',this.onMove);canvas.addEventListener('touchstart',()=>{});}
 update(target,dt,scene){const dir=new THREE.Vector3(Math.sin(this.yaw),0,Math.cos(this.yaw));const wanted=target.clone().add(this.first?new THREE.Vector3(0,.42,0):new THREE.Vector3(dir.x*5,2.35+this.pitch*1.2,dir.z*5));const ray=new THREE.Raycaster(target.clone().add(new THREE.Vector3(0,.8,0)),wanted.clone().sub(target).normalize(),0,wanted.distanceTo(target));const hits=ray.intersectObjects(scene.children,true).filter(h=>h.object.isMesh&&h.object.geometry.type!=='PlaneGeometry');let safe=wanted;if(!this.first&&hits.length)safe=ray.ray.at(Math.max(.45,hits[0].distance-.3),new THREE.Vector3());this.camera.position.lerp(safe,1-Math.exp(-dt*7));const look=this.first?target.clone().add(new THREE.Vector3(-Math.sin(this.yaw)*Math.cos(this.pitch),-Math.sin(this.pitch),-Math.cos(this.yaw)*Math.cos(this.pitch))):target.clone().add(new THREE.Vector3(0,1.05,0));this.camera.lookAt(look);}
}

export class DogPlayer {
 constructor(scene,level,breed={speed:4.5,jump:7.6,endurance:1,color:0xc98d55}){this.stats=breed;this.stamina=100;this.pos=new THREE.Vector3(level.start.x,level.start.y,level.start.z);this.velocity=new THREE.Vector3();this.yaw=0;this.grounded=true;this.jumps=0;this.coyote=.12;this.jumpBuffer=0;this.ducking=false;this.lastGround=this.pos.clone();this.group=new THREE.Group();this.makeDog(scene);}
 makeDog(scene){const fur=new THREE.MeshStandardMaterial({color:this.stats.color??0xc98d55,roughness:.8}),dark=new THREE.MeshStandardMaterial({color:0x49332a});const part=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;this.group.add(o);return o;};this.body=part(new THREE.SphereGeometry(.43,12,9),fur,0,.58,0);this.body.scale.set(.72,.76,1.05);part(new THREE.SphereGeometry(.3,12,9),fur,0,.9,-.35);part(new THREE.SphereGeometry(.12,10,8),dark,0,.95,-.62);for(const x of [-.22,.22]){const ear=part(new THREE.ConeGeometry(.12,.38,7),dark,x,1.14,-.38);ear.rotation.z=x*.9;}this.tail=part(new THREE.ConeGeometry(.09,.48,7),fur,0,.72,.48);this.tail.rotation.x=-1;this.legs=[];for(const x of [-.24,.24])for(const z of [-.27,.3])this.legs.push(part(new THREE.CapsuleGeometry(.075,.35,3,6),fur,x,.25,z));this.group.position.copy(this.pos);scene.add(this.group);}
 update(dt,input,camYaw,physics,hunger){const forward=new THREE.Vector3(-Math.sin(camYaw),0,-Math.cos(camYaw)),right=new THREE.Vector3(Math.cos(camYaw),0,-Math.sin(camYaw));const wish=new THREE.Vector3().addScaledVector(forward,input.z).addScaledVector(right,input.x);if(wish.lengthSq()>1)wish.normalize();this.ducking=input.duck;const sprint=input.sprint&&this.stamina>0&&wish.lengthSq()>.01;this.stamina=THREE.MathUtils.clamp(this.stamina+(sprint?-22/this.stats.endurance:12)*dt,0,100);const speed=(sprint?7.2:4.5)*(this.stats.speed/4.5)*(this.ducking?.5:1)*(.58+.42*hunger/100);this.velocity.x=THREE.MathUtils.damp(this.velocity.x,wish.x*speed,8,dt);this.velocity.z=THREE.MathUtils.damp(this.velocity.z,wish.z*speed,8,dt);if(wish.lengthSq()>.02)this.yaw=Math.atan2(-wish.x,-wish.z);
   this.jumpBuffer=Math.max(0,this.jumpBuffer-dt);if(input.jump)this.jumpBuffer=.13;if(this.grounded)this.coyote=.13;else this.coyote-=dt;if(this.jumpBuffer>0&&(this.grounded||this.coyote>0||this.jumps<2)){this.velocity.y=this.jumps?this.stats.jump*.86:this.stats.jump;this.jumps++;this.grounded=false;this.coyote=0;this.jumpBuffer=0;}if(!input.jump&&this.velocity.y>2)this.velocity.y*=.94;this.velocity.y-=19*dt;physics.move(this,this.velocity.x*dt,this.velocity.z*dt);this.pos.y+=this.velocity.y*dt;const floor=physics.ground(this.pos.x,this.pos.z,this.pos.y);if(this.pos.y<=floor){this.pos.y=floor;this.velocity.y=0;this.grounded=true;this.jumps=0;this.lastGround.copy(this.pos);}else this.grounded=false;
   this.group.position.copy(this.pos);this.group.rotation.y=this.yaw;this.group.scale.y=THREE.MathUtils.damp(this.group.scale.y,this.ducking?.72:1,12,dt);const swing=Math.sin(performance.now()*.012)*(wish.lengthSq()>.01?.65:.12);this.legs.forEach((l,i)=>l.rotation.x=(i%2?1:-1)*swing);this.tail.rotation.z=Math.sin(performance.now()*.006)*.35;}
}
