import * as THREE from 'three';

// Capsule controller. Every rendered platform and solid uses this same level data,
// so the collision world cannot drift away from the visible course.
export class Physics {
  constructor(level) { this.level = level; this.actors = []; this.skin = .035; }
  setActors(actors) { this.actors = actors; }
  ground(x,z, priorY=0) {
    let top = 0;
    for (const p of this.level.platforms) {
      const cx = p.x + (p.moveOffset?.x || 0), cz = p.z + (p.moveOffset?.z || 0);
      if (Math.abs(x-cx) < p.sx/2+.2 && Math.abs(z-cz) < p.sz/2+.2 && p.top <= priorY+.26) top=Math.max(top,p.top+(p.moveOffset?.y||0));
    }
    for (const p of this.level.platforms) if (p.kind==='ramp' && Math.abs(x-p.x)<p.width/2 && Math.abs(z-p.z)<p.depth/2) {
      const t=THREE.MathUtils.clamp((z-(p.z-p.depth/2))/p.depth,0,1); top=Math.max(top,p.low+(p.high-p.low)*t);
    }
    return top;
  }
  blocked(x,y,z,r=.34,h=1.02,ignoreActor=null) {
    // Measure the capsule segment against the nearest point of each 3D box.
    // This rounds box corners without leaving gaps at their faces.
    const capsuleBox = (cx,cy,cz,cr,ch,o,oy=o.y,sy=o.sy) => {
      const minX=o.x-o.sx/2, maxX=o.x+o.sx/2, minZ=o.z-o.sz/2, maxZ=o.z+o.sz/2;
      const minY=oy-sy/2, maxY=oy+sy/2;
      const qx=THREE.MathUtils.clamp(cx,minX,maxX), qz=THREE.MathUtils.clamp(cz,minZ,maxZ);
      const segLo=cy+cr, segHi=cy+Math.max(cr,ch-cr);
      const dy=Math.max(minY-segHi,0,segLo-maxY);
      const dx=cx-qx, dz=cz-qz;
      return dx*dx+dy*dy+dz*dz < (cr-this.skin)*(cr-this.skin);
    };
    if (this.level.solids.some(o=>capsuleBox(x,y,z,r,h,o))) return true;
    // Platform sides and undersides are solid; landing on the top is handled by ground().
    if (this.level.platforms.some(p => p.kind!=='ramp' && p.top>.22 &&
      capsuleBox(x,y,z,r,h,{x:p.x+(p.moveOffset?.x||0),y:p.top/2+(p.moveOffset?.y||0),z:p.z+(p.moveOffset?.z||0),sx:p.sx,sy:p.top,sz:p.sz}))) return true;
    return (this.actors||[]).some(a => {
      if (!a.active || a===ignoreActor) return false;
      const q=a.g.position, radius=a.type==='trainer'?.48:.4, height=a.type==='trainer'?1.9:1.12;
      const low=y+r, high=y+h-r, verticalGap=Math.max(q.y-high,low-(q.y+height),0);
      return (x-q.x)**2+(z-q.z)**2+verticalGap*verticalGap < (r+radius)*(r+radius);
    });
  }
  move(p,dx,dz) {
    const r=p.ducking?.25:.34;
    // Short swept steps stop fast sprints from tunnelling through thin walls/fences.
    const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/.055));
    for(let i=0;i<steps;i++){
      const sx=dx/steps,sz=dz/steps,y=p.pos.y,h=p.ducking?.64:1.08;
      if(!this.blocked(p.pos.x+sx,y,p.pos.z,r,h))p.pos.x+=sx;
      if(!this.blocked(p.pos.x,y,p.pos.z+sz,r,h))p.pos.z+=sz;
    }
    const floor=this.ground(p.pos.x,p.pos.z,p.pos.y);
    if(p.pos.y<=floor+.03 && p.velocity.y<=0){p.pos.y=floor;p.velocity.y=0;p.grounded=true;p.jumps=0;} else p.grounded=false;
  }
  moveVertical(p,dy) {
    const r=p.ducking?.25:.34,h=p.ducking?.64:1.08;
    const steps=Math.max(1,Math.ceil(Math.abs(dy)/.04)),step=dy/steps;
    for(let i=0;i<steps;i++){
      if(step<0){const floor=this.ground(p.pos.x,p.pos.z,p.pos.y+.27);if(p.pos.y+step<=floor){p.pos.y=floor;p.velocity.y=0;p.grounded=true;p.jumps=0;return;}}
      const next=p.pos.y+step;
      if(this.blocked(p.pos.x,next,p.pos.z,r,h)){p.velocity.y=0;if(step<0){const floor=this.ground(p.pos.x,p.pos.z,p.pos.y+.27);if(p.pos.y<=floor+.08){p.pos.y=floor;p.grounded=true;p.jumps=0;}}return;}
      p.pos.y=next;
    }
    p.grounded=false;
    const floor=this.ground(p.pos.x,p.pos.z,p.pos.y+.27);
    if(p.pos.y<=floor+.005&&p.velocity.y<=0){p.pos.y=floor;p.velocity.y=0;p.grounded=true;p.jumps=0;}
  }
}
