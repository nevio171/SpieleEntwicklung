import * as THREE from 'three';

const textureCache=new Map();
function surface(kind,heightMap=false){
  const key=`${kind}:${heightMap?'height':'color'}`;
  if(textureCache.has(key))return textureCache.get(key);
  const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
  const base={grass:'#6f8754',wood:'#93623e',bark:'#60462f',stone:'#777873',brick:'#817d73',metal:'#64747a',roof:'#4b5960',fur:'#a9794a',sausage:'#a53d25'}[kind]||'#777';x.fillStyle=base;x.fillRect(0,0,256,256);
  let seed=kind.length*137+59;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  if(heightMap){
    x.fillStyle='#888';x.fillRect(0,0,256,256);
    for(let i=0;i<3200;i++){const shade=Math.floor(85+rnd()*85);x.fillStyle=`rgb(${shade},${shade},${shade})`;x.fillRect(rnd()*256,rnd()*256,1+rnd()*4,1+rnd()*4);}
    if(kind==='wood'||kind==='bark')for(let i=0;i<100;i++){const at=rnd()*256;x.strokeStyle=`rgba(${100+Math.floor(rnd()*80)},${100+Math.floor(rnd()*80)},${100+Math.floor(rnd()*80)},.45)`;x.lineWidth=1+rnd()*2;x.beginPath();if(kind==='wood'){x.moveTo(0,at);x.bezierCurveTo(70,at-8,160,at+9,256,at-2);}else{x.moveTo(at,0);x.bezierCurveTo(at-7,75,at+9,174,at-2,256);}x.stroke();}
    if(kind==='fur')for(let i=0;i<3000;i++){const v=Math.floor(90+rnd()*90);x.fillStyle=`rgb(${v},${v},${v})`;x.fillRect(rnd()*256,rnd()*256,1,2+rnd()*3);}
  }else if(kind==='wood'||kind==='bark'||kind==='fur'||kind==='sausage'){
    if(kind==='wood')for(let i=0;i<90;i++){const y=rnd()*256;x.strokeStyle=i%3?'#3e2a1e28':'#f1d0a044';x.lineWidth=.8+rnd()*2;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(70,y-8,160,y+9,256,y-2);x.stroke();}
    if(kind==='bark')for(let i=0;i<72;i++){const xx=rnd()*256;x.strokeStyle=i%2?'#30231755':'#c6a57935';x.lineWidth=1+rnd()*3;x.beginPath();x.moveTo(xx,0);x.bezierCurveTo(xx-7,75,xx+9,174,xx-2,256);x.stroke();}
    if(kind==='wood')for(let i=0;i<5;i++){const xx=rnd()*256,yy=rnd()*256;x.strokeStyle='#4b302644';x.beginPath();x.ellipse(xx,yy,7+rnd()*12,3+rnd()*5,0,0,Math.PI*2);x.stroke();}
    if(kind==='fur')for(let i=0;i<4200;i++){const xx=rnd()*256,yy=rnd()*256,angle=rnd()*Math.PI;x.strokeStyle=rnd()>.54?'#38271930':'#f4d8ad35';x.lineWidth=.5+rnd()*1.1;x.beginPath();x.moveTo(xx,yy);x.lineTo(xx+Math.cos(angle)*(2+rnd()*4),yy+Math.sin(angle)*(2+rnd()*4));x.stroke();}
    if(kind==='sausage'){for(let i=0;i<500;i++){x.fillStyle=rnd()>.5?'#53201925':'#ffd18a35';x.fillRect(rnd()*256,rnd()*256,1+rnd()*2,1+rnd()*2);}for(let i=0;i<9;i++){x.strokeStyle='#f2a04b55';x.lineWidth=1.5;x.beginPath();x.moveTo(rnd()*256,0);x.lineTo(rnd()*256,256);x.stroke();}}
  }else if(kind==='brick'){
    x.fillStyle='#b8aa96';for(let y=0;y<256;y+=32)x.fillRect(0,y,256,4);
    for(let y=0;y<256;y+=32)for(let z=(y/32%2)*-32;z<256;z+=64)x.fillRect(z,y,4,32);
    for(let i=0;i<500;i++){x.fillStyle=rnd()>.5?'#403c3820':'#ded4c433';x.fillRect(rnd()*256,rnd()*256,2+rnd()*8,1+rnd()*4);}
  }else if(kind==='metal'){
    for(let i=0;i<32;i++){const z=i*8;x.fillStyle=i%2?'#ffffff0d':'#111d2222';x.fillRect(z,0,2,256);x.fillRect(z+4,0,1,256);}
    for(let i=0;i<130;i++){x.fillStyle='#d5e0dc55';x.beginPath();x.arc(rnd()*256,rnd()*256,1.3,0,Math.PI*2);x.fill();}
  }else{
    for(let i=0;i<3200;i++){const green=rnd()>.5;x.fillStyle=green?'#38583240':'#d7c58c38';x.fillRect(rnd()*256,rnd()*256,1+rnd()*2,2+rnd()*5);}
    if(kind==='stone')for(let i=0;i<140;i++){x.fillStyle=rnd()>.5?'#31333124':'#e3dfd533';x.beginPath();x.arc(rnd()*256,rnd()*256,1+rnd()*4,0,Math.PI*2);x.fill();}
  }
  const t=new THREE.CanvasTexture(c);if(!heightMap)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;textureCache.set(key,t);return t;
}
function mat(color,roughness=.82,texture=null){const map=texture?surface(texture).clone():null,bumpMap=texture?surface(texture,true).clone():null;if(map)map.repeat.set(1,1);if(bumpMap)bumpMap.repeat.set(1,1);return new THREE.MeshStandardMaterial({color,roughness,map,bumpMap,bumpScale:texture==='fur'?.018:texture==='grass'?.025:.035});}
function addPart(group,geometry,material,x=0,y=0,z=0){const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh;}
function detailBoards(group,sx,sy,sz,material,crate=false){
  const boardH=.2, gap=.035, faceZ=sz/2+.018, faceX=sx/2+.018;
  // Individual rough-sawn boards wrap the crate so every side has a real edge and seam.
  for(let y=-sy/2+boardH/2;y<sy/2;y+=boardH+gap){
    for(const side of [-1,1]){
      addPart(group,new THREE.BoxGeometry(Math.max(.12,sx-.08),boardH,.045),material,0,y,side*faceZ);
      addPart(group,new THREE.BoxGeometry(.045,boardH,Math.max(.12,sz-.08)),material,side*faceX,y,0);
    }
  }
  const frame=mat(0x513824,.92,'wood');
  for(const x of [-1,1])for(const z of [-1,1])addPart(group,new THREE.BoxGeometry(.105,sy+.06,.105),frame,x*(sx/2-.07),0,z*(sz/2-.07));
  if(crate){
    const brace=addPart(group,new THREE.BoxGeometry(Math.min(sx,sz)*.1,Math.hypot(sx,sy)*.92,.075),frame,0,0,-faceZ-.025);
    brace.rotation.z=Math.atan2(sy,sx)*-1;
    const brace2=addPart(group,new THREE.BoxGeometry(Math.min(sx,sz)*.1,Math.hypot(sx,sy)*.92,.075),frame,0,0,-faceZ-.026);
    brace2.rotation.z=Math.atan2(sy,sx);
    const nail=new THREE.MeshStandardMaterial({color:0x34383a,metalness:.72,roughness:.36});
    for(const x of [-1,1])for(const y of [-1,1])addPart(group,new THREE.SphereGeometry(.025,8,6),nail,x*(sx/2-.13),y*(sy/2-.12),-faceZ-.07);
  }
  // Separate top planks leave thin dark joints instead of one flat slab.
  const topMat=mat(0x9b704d,.88,'wood');
  for(let z=-sz/2+.12;z<sz/2;z+=.28)addPart(group,new THREE.BoxGeometry(Math.max(.12,sx-.08),.055,Math.min(.25,sz/2-z)),topMat,0,sy/2+.025,z+.12);
}
function buildPlatform(p,color){
  const g=new THREE.Group(),top=p.top||0,height=Math.max(top,.24),kind=p.kind;
  const finish=kind==='grass'?'grass':kind==='stone'?'stone':kind==='roof'?'roof':kind==='pipe'||kind==='container'?'metal':'wood';
  if(kind==='pipe'||kind==='beam'){
    const alongX=p.sx>p.sz,r=Math.min(p.sx,p.sz)*.48,len=Math.max(p.sx,p.sz),c=addPart(g,new THREE.CylinderGeometry(r*.94,r,len,18,1),mat(color,.48,'metal'),0,top-r,0);
    if(alongX)c.rotation.z=Math.PI/2;else c.rotation.x=Math.PI/2;
    for(let i=0;i<5;i++){const t=(i-2)*len*.19,ring=addPart(g,new THREE.TorusGeometry(r*.99,.035,6,16),mat(0x536468,.4,'metal'),alongX?t:0,top-r,alongX?0:t);if(alongX)ring.rotation.y=Math.PI/2;else ring.rotation.x=Math.PI/2;}
  }else if(kind==='ramp'){
    // The inclined ramp mesh is attached by LevelScene; keep its AABB-free render root.
  }else{
    addPart(g,new THREE.BoxGeometry(p.sx,height,p.sz),mat(color,.88,finish),0,top-height/2,0);
    if(kind==='crate'||kind==='wood')detailBoards(g,p.sx,height,p.sz,mat(0x8e613b,.91,'wood'),kind==='crate');
    if(kind==='stone'||kind==='wall'){
      const mortar=mat(0x9c9b90,.98,'stone'),block=mat(0xa6a59a,.95,'stone');
      for(let row=0,y=-height/2+.16;y<height/2;row++,y+=.38){const bw=1.05,offset=row%2?-.5:0;for(let x=-p.sx/2+bw/2+offset;x<p.sx/2;x+=bw){if(Math.abs(x)>p.sx/2-.25)continue;for(const side of [-1,1])addPart(g,new THREE.BoxGeometry(Math.min(bw-.045,p.sx-.08),.31,.045),block,x,y,side*(p.sz/2+.02));}}
    }
    if(kind==='roof')for(let z=-p.sz/2+.24;z<p.sz/2;z+=.42)addPart(g,new THREE.BoxGeometry(p.sx+.04,.045,.36),mat(0x4d5a5d,.94,'roof'),0,top+.025,z);
    if(kind==='moving'){addPart(g,new THREE.BoxGeometry(.11,.12,p.sz),mat(0x4b3325,.88,'wood'),-p.sx*.32,top+.07,0);addPart(g,new THREE.BoxGeometry(.11,.12,p.sz),mat(0x4b3325,.88,'wood'),p.sx*.32,top+.07,0);}
  }
  g.position.set(p.x,0,p.z);if(!['pipe','beam','ramp'].includes(kind))g.traverse(o=>{if(o.isMesh&&o.material?.map){const ru=Math.max(1,p.sx/1.5),rv=Math.max(1,p.sz/1.5);o.material.map.repeat.set(ru,rv);if(o.material.bumpMap)o.material.bumpMap.repeat.set(ru,rv);}});return g;
}
function buildSolid(o,color){
  const g=new THREE.Group(),surfaceKind={fence:'wood',crate:'wood',container:'metal',pipe:'metal',wall:'brick',hurdle:'wood',tree:'bark'}[o.kind]||'stone';
  if(o.kind==='pipe'){
    const alongX=o.sx>=o.sz, length=Math.max(o.sx,o.sz),radius=Math.min(o.sy,o.sz,o.sx)/2;
    const pipe=addPart(g,new THREE.CylinderGeometry(radius,radius,length,20),mat(color,.42,'metal'));
    if(alongX)pipe.rotation.z=Math.PI/2;else pipe.rotation.x=Math.PI/2;
    for(const xx of [-.42,.42]){const band=addPart(g,new THREE.TorusGeometry(radius*1.01,.035,6,18),mat(0x3e4c50,.38,'metal'),alongX?xx*length:0,0,alongX?0:xx*length);if(alongX)band.rotation.y=Math.PI/2;else band.rotation.x=Math.PI/2;}
  }else if(o.kind==='fence'){
    const alongZ=o.sz>=o.sx,len=Math.max(o.sx,o.sz),post=.15,span=alongZ?o.sz:o.sx;
    for(let i=0;i<=Math.ceil(span/1.35);i++){const t=-span/2+Math.min(i*1.35,span);addPart(g,new THREE.BoxGeometry(alongZ?post:.18,o.sy,alongZ?.18:post),mat(color,.92,'wood'),alongZ?0:t,0,alongZ?t:0);}
    for(const y of [-o.sy*.28,o.sy*.28])addPart(g,new THREE.BoxGeometry(alongZ?.12:len,y===0?.12:.12,alongZ?len:.12),mat(color,.9,'wood'),0,y,0);
  }else if(o.kind==='hurdle'){
    const alongX=o.sx>=o.sz,bar=addPart(g,new THREE.CylinderGeometry(.13,.13,Math.max(o.sx,o.sz),12),mat(color,.8,'wood'),0,o.sy*.28,0);if(alongX)bar.rotation.z=Math.PI/2;else bar.rotation.x=Math.PI/2;
    for(const side of [-1,1])addPart(g,new THREE.BoxGeometry(.12,o.sy,.12),mat(0x4b3929,.9,'wood'),alongX?side*o.sx*.38:0,-o.sy*.12,alongX?0:side*o.sz*.38);
  }else if(o.kind==='container'){
    addPart(g,new THREE.BoxGeometry(o.sx,o.sy,o.sz),mat(color,.74,'metal'));
    const count=Math.floor(o.sz/.28);for(let i=0;i<=count;i++){const z=-o.sz/2+i*.28;addPart(g,new THREE.BoxGeometry(o.sx+.02,o.sy+.02,.035),mat(0x9ba5a4,.56,'metal'),0,0,z);}
    for(const x of [-1,1])addPart(g,new THREE.BoxGeometry(.1,o.sy+.03,.1),mat(0x39464a,.6,'metal'),x*(o.sx/2-.08),0,o.sz/2-.08);
  }else if(o.kind==='crate'){
    addPart(g,new THREE.BoxGeometry(o.sx,o.sy,o.sz),mat(color,.9,'wood'));
    detailBoards(g,o.sx,o.sy,o.sz,mat(0x8e613b,.91,'wood'),true);
  }else if(o.kind==='wall'){
    addPart(g,new THREE.BoxGeometry(o.sx,o.sy,o.sz),mat(color,.96,'brick'));
    const shades=[0x978e7c,0xa69b87,0x897f70,0xb0a38e].map(c=>mat(c,.94,'brick'));
    const brickW=.78,brickH=.32,face=o.sz/2+.025;
    for(let row=0,y=-o.sy/2+brickH/2;y<o.sy/2;row++,y+=brickH+.045){const offset=row%2?-.38:0;for(let x=-o.sx/2+brickW/2+offset;x<o.sx/2;x+=brickW){if(Math.abs(x)>o.sx/2-.18)continue;for(const side of [-1,1])addPart(g,new THREE.BoxGeometry(Math.min(brickW,o.sx-.05),brickH,.055),shades[(row+Math.floor((x+o.sx)/brickW))%shades.length],x,y,side*face);}}
  }else{
    const tex=o.kind==='wall'?'brick':surfaceKind;addPart(g,new THREE.BoxGeometry(o.sx,o.sy,o.sz),mat(color,.88,tex));
  }
  g.position.set(o.x,o.y,o.z);g.traverse(meshObj=>{if(meshObj.isMesh&&meshObj.material?.map){const ru=Math.max(1,o.sx/1.5),rv=Math.max(1,o.sz/1.5);meshObj.material.map.repeat.set(ru,rv);if(meshObj.material.bumpMap)meshObj.material.bumpMap.repeat.set(ru,rv);}});return g;
}
export class LevelScene {
  constructor(scene,data){this.scene=scene;this.data=data;this.platforms=[];this.items=[];this.solids=[];this.windObjects=[];this.build();}
  build(){const d=this.data,s=this.scene;s.background=new THREE.Color(d.sky);s.fog=new THREE.Fog(d.fog,24,76);
    s.add(new THREE.HemisphereLight(d.season==='Night'?0x9caecc:0xe8f4ff,0x40513b,2.1));const sun=new THREE.DirectionalLight(d.season==='Night'?0xc5d5ff:0xffe6bd,d.season==='Night'?2:3.1);sun.position.set(-12,22,10);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-28;sun.shadow.camera.right=28;sun.shadow.camera.top=30;sun.shadow.camera.bottom=-50;s.add(sun);
    const floor=new THREE.Mesh(new THREE.PlaneGeometry(150,150),mat(d.ground,.98,'grass'));floor.rotation.x=-Math.PI/2;floor.position.set(0,-.16,-18);floor.material.map.repeat.set(28,28);floor.material.bumpMap.repeat.set(28,28);floor.receiveShadow=true;s.add(floor);
    for(const p of d.platforms){let color={grass:0xffffff,stone:0xa6a7a1,wood:0xffffff,crate:0xffffff,roof:0xffffff,pipe:0xffffff,beam:0xffffff,wall:0xffffff,moving:0xffffff}[p.kind]||0xffffff;
      const mesh=buildPlatform(p,color);mesh.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true;});if(p.kind==='ramp'){const ramp=addPart(mesh,new THREE.BoxGeometry(p.width,.25,p.depth),mat(0xffffff,.88,'wood'),0,(p.low+p.high)/2,0);ramp.rotation.x=Math.atan2(p.high-p.low,p.depth);}
      s.add(mesh);const obj={...p,mesh,baseX:p.x,baseY:p.top||0,baseZ:p.z,baseCenterY:(p.top||.24)/2,moveOffset:{x:0,y:0,z:0}};this.platforms.push(obj);
    }
    for(const o of d.solids){const color={fence:0xffffff,crate:0xffffff,container:0xffffff,pipe:0xffffff,wall:0xffffff,hurdle:0xffffff}[o.kind]||0xffffff,mesh=buildSolid(o,color);s.add(mesh);this.solids.push({...o,mesh});}
    this.items=d.sausages.map((w,i)=>{const g=new THREE.Group(),material=mat(w.kind==='gold'?0xf5c15b:0xc45a37,.38,'sausage'),profile=[new THREE.Vector2(0,0),new THREE.Vector2(.055,.025),new THREE.Vector2(.105,.085),new THREE.Vector2(.13,.18),new THREE.Vector2(.13,.38),new THREE.Vector2(.105,.475),new THREE.Vector2(.05,.53),new THREE.Vector2(0,.54)],body=addPart(g,new THREE.LatheGeometry(profile,16),material);body.rotation.z=-Math.PI/2;body.rotation.x=Math.PI/2;body.castShadow=true;const tipmat=mat(0xd59b68,.55,'sausage');for(const end of [-1,1])addPart(g,new THREE.SphereGeometry(.09,10,8),tipmat,end*.26,0,0);const glow=new THREE.PointLight(w.kind==='gold'?0xffc247:0xf37c39,1.3,4);g.add(glow);g.position.set(w.x,w.y,w.z);s.add(g);return {...w,mesh:g,active:true,index:i};});
    this.checks=d.checkpoints.map(c=>{const ring=new THREE.Mesh(new THREE.TorusGeometry(.8,.08,8,24),new THREE.MeshStandardMaterial({color:0x8be3a1,emissive:0x1b6030}));ring.position.set(c.x,c.y+.12,c.z);s.add(ring);return {...c,mesh:ring,used:false};});
    const bowl=new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0,0),new THREE.Vector2(.48,.02),new THREE.Vector2(.57,.1),new THREE.Vector2(.76,.25),new THREE.Vector2(.81,.33),new THREE.Vector2(.74,.37),new THREE.Vector2(.63,.24),new THREE.Vector2(.4,.13),new THREE.Vector2(0,.13)],20),mat(d.accent,.32,'metal'));bowl.position.set(d.goal.x,d.goal.y,d.goal.z);bowl.castShadow=bowl.receiveShadow=true;s.add(bowl);const rim=new THREE.Mesh(new THREE.TorusGeometry(.78,.045,10,32),mat(0xf0d18a,.28));rim.rotation.x=Math.PI/2;rim.position.set(d.goal.x,d.goal.y+.34,d.goal.z);s.add(rim);this.goal=bowl;
    this.decorate();
  }
  decorate(){
    const d=this.data,trees=[],canopies=[],bushes=[];
    for(let i=0;i<27;i++)for(const side of [-1,1]){
      const z=5-i*1.9,x=side*(8.4+(i%4)*.35);trees.push(new THREE.Vector3(x,1.1,z));
      for(const [ox,oy,oz,scale] of [[0,0,0,[1.15,1.25,1.1]],[-.62,-.18,.04,[.82,.9,.82]],[.62,-.2,-.08,[.86,.94,.87]],[0,.58,.05,[.82,.83,.82]]])canopies.push({position:new THREE.Vector3(x+ox,2.65+oy,z+oz),scale:new THREE.Vector3(...scale),color:d.season==='Night'?0x425749:(i%3===0?0x58774c:0x4c7046)});
      if(i%2===0)bushes.push(new THREE.Vector3(side*(6.4+(i%3)*.3),.42,z-.7));
      this.solids.push({kind:'tree',x,y:1.1,z,sx:.58,sy:2.2,sz:.58});
    }
    const bark= new THREE.InstancedMesh(new THREE.CylinderGeometry(.2,.3,2.25,10),mat(0xffffff,.98,'bark'),trees.length),barkMat=new THREE.Matrix4();
    trees.forEach((v,i)=>{barkMat.compose(v,new THREE.Quaternion(),new THREE.Vector3(1,1,1));bark.setMatrixAt(i,barkMat);});bark.castShadow=true;bark.receiveShadow=true;this.scene.add(bark);
    const leaf=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,2),mat(0xffffff,.96,'grass'),canopies.length),dummy=new THREE.Object3D();
    const leafMotion=canopies.map((c,i)=>({position:c.position.clone(),scale:c.scale.clone(),rotation:new THREE.Euler(.08*i,.37*i,.04*i),phase:i*1.71}));
    leafMotion.forEach((c,i)=>{dummy.position.copy(c.position);dummy.scale.copy(c.scale);dummy.rotation.copy(c.rotation);dummy.updateMatrix();leaf.setMatrixAt(i,dummy.matrix);leaf.setColorAt(i,new THREE.Color(d.season==='Night'?0x82947c:(i%3===0?0xc1d2a3:0xaec596)));});leaf.castShadow=true;leaf.receiveShadow=true;this.scene.add(leaf);this.windObjects.push({mesh:leaf,instances:leafMotion,kind:'canopy'});
    const bush=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),mat(0xffffff,.98,'grass'),bushes.length*3);
    const bushMotion=[];
    bushes.forEach((v,i)=>{for(let k=0;k<3;k++){const entry={position:new THREE.Vector3(v.x+(k-1)*.34,v.y+(k%2)*.16,v.z+(k===1?.18:0)),scale:new THREE.Vector3(.48,.43,.42),rotation:new THREE.Euler(0,i*k,0),phase:i*2+k};bushMotion.push(entry);dummy.position.copy(entry.position);dummy.scale.copy(entry.scale);dummy.rotation.copy(entry.rotation);dummy.updateMatrix();const n=i*3+k;bush.setMatrixAt(n,dummy.matrix);bush.setColorAt(n,new THREE.Color(i%2?0xaac18e:0x90ad78));}});bush.castShadow=true;this.scene.add(bush);this.windObjects.push({mesh:bush,instances:bushMotion,kind:'bush'});
    const blade=new THREE.BufferGeometry();blade.setAttribute('position',new THREE.Float32BufferAttribute([-.055,0,0,.055,0,0,-.012,.22,.025,-.012,.22,.025,.012,.22,.025,0,.4,.075,0,0,-.055,0,0,.055,0,.22,-.012,0,.22,-.012,0,.22,.012,0,.4,0],3));blade.computeVertexNormals();
    const grass=new THREE.InstancedMesh(blade,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.92,side:THREE.DoubleSide}),90),grassMotion=[];
    for(let row=0;row<90;row++){const z=4-(row*1.37)%48,x=((row*37)%120)/10-6,entry={position:new THREE.Vector3(x,.08,z),scale:new THREE.Vector3(.75+(row%3)*.14,.72+(row%5)*.12,.8),rotation:new THREE.Euler(0,((row*17)%10)/10,0),phase:row*2.39};grassMotion.push(entry);dummy.position.copy(entry.position);dummy.rotation.copy(entry.rotation);dummy.scale.copy(entry.scale);dummy.updateMatrix();grass.setMatrixAt(row,dummy.matrix);grass.setColorAt(row,new THREE.Color(row%4===0?0x9dab5c:row%3===0?0x7f9951:0x607d45));}this.scene.add(grass);this.windObjects.push({mesh:grass,instances:grassMotion,kind:'grass'});
    const pole=addPart(this.scene,new THREE.CylinderGeometry(.045,.065,2.4,10),mat(0x584735,.92,'bark'),-5.3,1.2,2.3);pole.castShadow=true;
    const sign=document.createElement('canvas');sign.width=256;sign.height=160;const pen=sign.getContext('2d');pen.fillStyle='#263f35';pen.fillRect(0,0,256,160);pen.fillStyle='#d5bd79';pen.fillRect(0,0,256,12);pen.fillRect(0,148,256,12);pen.fillStyle='#f0e7ca';pen.font='bold 22px system-ui';pen.textAlign='center';pen.fillText('HUNDEPARK',128,133);pen.fillStyle='#e6d9b8';[[128,65,21],[98,90,12],[118,98,12],[138,98,12],[158,90,12]].forEach(([x,y,r])=>{pen.beginPath();pen.arc(x,y,r,0,Math.PI*2);pen.fill();});const signTexture=new THREE.CanvasTexture(sign);signTexture.colorSpace=THREE.SRGBColorSpace;
    const flagGeo=new THREE.PlaneGeometry(1.1,.68,12,8),flagBase=flagGeo.attributes.position.array.slice(),flag=new THREE.Mesh(flagGeo,new THREE.MeshStandardMaterial({color:0xffffff,map:signTexture,roughness:.9,side:THREE.DoubleSide,metalness:0}));flag.position.set(-4.75,2.05,2.3);flag.castShadow=true;this.scene.add(flag);this.flag={mesh:flag,base:flagBase};
  }
  update(t){for(const p of this.platforms){if(!p.move)continue;const phase=Math.sin(t*2*Math.PI/p.move.period)*p.move.distance;p.moveOffset={x:p.move.axis==='x'?phase:0,y:p.move.axis==='y'?phase:0,z:p.move.axis==='z'?phase:0};p.mesh.position.x=p.baseX+p.moveOffset.x;p.mesh.position.y=p.moveOffset.y;p.mesh.position.z=p.baseZ+p.moveOffset.z;}
    const dummy=new THREE.Object3D();for(const wind of this.windObjects){wind.instances.forEach((o,i)=>{dummy.position.copy(o.position);dummy.scale.copy(o.scale);dummy.rotation.copy(o.rotation);const sway=Math.sin(t*1.45+o.phase)* (wind.kind==='canopy'?.055:wind.kind==='bush'?.035:.22);dummy.rotation.z+=sway;dummy.rotation.x+=sway*.35;dummy.updateMatrix();wind.mesh.setMatrixAt(i,dummy.matrix);});wind.mesh.instanceMatrix.needsUpdate=true;}
    if(this.flag){const p=this.flag.mesh.geometry.attributes.position,base=this.flag.base;for(let i=0;i<p.count;i++){const u=(base[i*3]+.55)/1.1,v=(base[i*3+1]+.34)/.68;p.setZ(i,base[i*3+2]+Math.sin(t*3.2-u*4.4)*.13*u*v);}p.needsUpdate=true;this.flag.mesh.geometry.computeVertexNormals();}
    for(const c of this.checks){c.mesh.rotation.y=t*.85;c.mesh.scale.setScalar(1+Math.sin(t*2.5)*.055);}
    for(const w of this.items)if(w.active){w.mesh.rotation.y=t*1.5+w.index;w.mesh.position.y=w.y+Math.sin(t*2+w.index)*.12;}}
}

export class CameraRig {
 constructor(camera,canvas){this.camera=camera;this.canvas=canvas;this.yaw=0;this.pitch=.22;this.sensitivity=.85;this.first=false;this.drag=false;this.onMove=e=>{if(document.pointerLockElement===canvas||this.drag){this.yaw-=e.movementX*this.sensitivity*.002;this.pitch=THREE.MathUtils.clamp(this.pitch+e.movementY*this.sensitivity*.0015,-.35,.8);}};canvas.addEventListener('click',()=>{if(!matchMedia('(pointer:coarse)').matches)canvas.requestPointerLock?.();});document.addEventListener('mousemove',this.onMove);canvas.addEventListener('touchstart',()=>{});}
 update(target,dt,scene){const dir=new THREE.Vector3(Math.sin(this.yaw),0,Math.cos(this.yaw));const wanted=target.clone().add(this.first?new THREE.Vector3(0,.16,0):new THREE.Vector3(dir.x*5,2.35+this.pitch*1.2,dir.z*5));const ray=new THREE.Raycaster(target.clone().add(new THREE.Vector3(0,.8,0)),wanted.clone().sub(target).normalize(),0,wanted.distanceTo(target));const hits=ray.intersectObjects(scene.children,true).filter(h=>h.object.isMesh&&h.object.geometry.type!=='PlaneGeometry');let safe=wanted;if(!this.first&&hits.length)safe=ray.ray.at(Math.max(.45,hits[0].distance-.3),new THREE.Vector3());this.camera.position.lerp(safe,1-Math.exp(-dt*7));const look=this.first?target.clone().add(new THREE.Vector3(-Math.sin(this.yaw)*Math.cos(this.pitch),-Math.sin(this.pitch),-Math.cos(this.yaw)*Math.cos(this.pitch))):target.clone().add(new THREE.Vector3(0,1.05,0));this.camera.lookAt(look);}
}

export class DogPlayer {
 constructor(scene,level,breed={speed:4.5,jump:7.6,endurance:1,color:0xc98d55}){this.stats=breed;this.stamina=100;this.pos=new THREE.Vector3(level.start.x,level.start.y,level.start.z);this.velocity=new THREE.Vector3();this.yaw=0;this.grounded=true;this.jumps=0;this.coyote=.12;this.jumpBuffer=0;this.ducking=false;this.lastGround=this.pos.clone();this.animClock=0;this.catchTimer=0;this.group=new THREE.Group();this.makeDog(scene);}
 makeDog(scene){
   const fur=mat(this.stats.color??0xc98d55,.94,'fur'),dark=mat(0x32271f,.88,'fur'),cream=mat(0xe4c99f,.94,'fur'),black=mat(0x171513,.42),eyeWhite=new THREE.MeshStandardMaterial({color:0xf0e9dc,roughness:.3}),gold=new THREE.MeshStandardMaterial({color:0xd9a94f,metalness:.65,roughness:.28});
   const part=(geo,m,x,y,z)=>addPart(this.group,geo,m,x,y,z);
   this.body=part(new THREE.SphereGeometry(.46,24,16),fur,0,.56,0);this.body.scale.set(.39,.43,this.stats.form==='dachshund'?.7:.59);
   const chest=part(new THREE.SphereGeometry(.31,20,14),cream,0,.58,-.34);chest.scale.set(.82,1,.65);
   this.headRoot=new THREE.Group();this.headRoot.position.set(0,.91,-.52);this.group.add(this.headRoot);
   const facePart=(geo,m,x,y,z)=>addPart(this.headRoot,geo,m,x,y,z);
   const head=facePart(new THREE.SphereGeometry(.29,28,20),fur,0,0,0);head.scale.set(1,.88,1.05);
   const muzzle=facePart(new THREE.SphereGeometry(.16,20,14),cream,0,-.1,-.25);muzzle.scale.set(.9,.67,1.18);
   facePart(new THREE.SphereGeometry(.075,18,12),black,0,-.06,-.43);
   this.ears=[];
   for(const side of [-1,1]){
     facePart(new THREE.SphereGeometry(.047,14,10),eyeWhite,side*.17,.08,-.2);
     facePart(new THREE.SphereGeometry(.027,12,10),black,side*.18,.09,-.237);
     const ear=facePart(this.stats.form==='dachshund'?new THREE.SphereGeometry(.13,16,12):new THREE.ConeGeometry(.105,.32,12),dark,side*.22,.25,.06);
     if(this.stats.form==='dachshund'){ear.scale.set(.7,1.4,.48);ear.rotation.z=side*-.3;}else ear.rotation.z=side*-.22;this.ears.push(ear);
   }
   if(this.stats.form==='shepherd'){const saddle=part(new THREE.SphereGeometry(.3,18,12),dark,0,.77,.04);saddle.scale.set(1,.5,1.5);}
   const collar=part(new THREE.TorusGeometry(.24,.045,10,28),new THREE.MeshStandardMaterial({color:0x6d2830,roughness:.48}),0,.69,-.38);collar.rotation.x=Math.PI/2;
   part(new THREE.SphereGeometry(.065,12,10),gold,0,.61,-.39);
   this.tailRoot=new THREE.Group();this.tailRoot.position.set(0,.68,.48);this.group.add(this.tailRoot);const tailCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,0),new THREE.Vector3(0,.08,.15),new THREE.Vector3(.025,.19,.3),new THREE.Vector3(0,.25,.4)]);addPart(this.tailRoot,new THREE.TubeGeometry(tailCurve,16,.065,8,false),fur);
   this.legs=[];for(const x of [-.25,.25])for(const z of [-.36,.3]){const leg=part(new THREE.CapsuleGeometry(.09,.32,6,12),fur,x,.28,z);leg.scale.set(.82,1,this.stats.form==='dachshund'?.8:1);part(new THREE.SphereGeometry(.12,14,10),fur,x,.1,z-.035);this.legs.push(leg);}
   this.group.position.copy(this.pos);if(this.stats.form==='dachshund')this.group.scale.set(1,.84,1.22);else if(this.stats.form==='terrier')this.group.scale.set(.94,.94,.95);scene.add(this.group);
 }
 update(dt,input,camYaw,physics,hunger,speedBoost=0){this.animClock+=dt;this.catchTimer=Math.max(0,this.catchTimer-dt);const forward=new THREE.Vector3(-Math.sin(camYaw),0,-Math.cos(camYaw)),right=new THREE.Vector3(Math.cos(camYaw),0,-Math.sin(camYaw));const wish=new THREE.Vector3().addScaledVector(forward,input.z).addScaledVector(right,input.x);if(wish.lengthSq()>1)wish.normalize();this.ducking=input.duck;const sprint=input.sprint&&this.stamina>0&&wish.lengthSq()>.01;this.stamina=THREE.MathUtils.clamp(this.stamina+(sprint?-22/this.stats.endurance:12)*dt,0,100);const speed=(sprint?7.2:4.5)*(this.stats.speed/4.5)*(this.ducking?.5:1)*(.58+.42*hunger/100)*(speedBoost>0?1.32:1);this.velocity.x=THREE.MathUtils.damp(this.velocity.x,wish.x*speed,8,dt);this.velocity.z=THREE.MathUtils.damp(this.velocity.z,wish.z*speed,8,dt);if(wish.lengthSq()>.02)this.yaw=Math.atan2(-wish.x,-wish.z);
   this.jumpBuffer=Math.max(0,this.jumpBuffer-dt);if(input.jump)this.jumpBuffer=.13;if(this.grounded)this.coyote=.13;else this.coyote-=dt;if(this.jumpBuffer>0&&(this.grounded||this.coyote>0||this.jumps<2)){this.velocity.y=this.jumps?this.stats.jump*.86:this.stats.jump;this.jumps++;this.grounded=false;this.coyote=0;this.jumpBuffer=0;}if(!input.jump&&this.velocity.y>2)this.velocity.y*=.94;this.velocity.y-=19*dt;physics.move(this,this.velocity.x*dt,this.velocity.z*dt);physics.moveVertical(this,this.velocity.y*dt);if(this.grounded)this.lastGround.copy(this.pos);
   this.group.position.copy(this.pos);this.group.rotation.y=this.yaw;this.group.rotation.x=this.grounded?0:-.1;const baseScale=this.stats.form==='dachshund'?.84:this.stats.form==='terrier'?.94:1;this.group.scale.y=THREE.MathUtils.damp(this.group.scale.y,this.ducking?.68:baseScale,12,dt);const moving=wish.lengthSq()>.01,phase=this.animClock*(sprint?13:9),stride=moving?Math.sin(phase):0;this.body.position.y=.56+(moving?Math.abs(Math.sin(phase*2))*.025:Math.sin(this.animClock*2.2)*.012);this.body.scale.y=(this.stats.form==='dachshund'?.43:.43)*(1+Math.sin(this.animClock*2.2)*.018);this.headRoot.rotation.x=Math.sin(this.animClock*2.6)*.025+(this.catchTimer>0?-.18*Math.sin((this.catchTimer/.55)*Math.PI):0);this.ears.forEach((ear,i)=>{ear.rotation.x=Math.sin(phase*.5+i)*.06+(moving?Math.sin(phase+i)*.09:0);});const gait=[0,Math.PI,Math.PI,0];this.legs.forEach((l,i)=>{l.rotation.x=moving?Math.sin(phase+gait[i])*.52:Math.sin(this.animClock*1.6+i)*.025;l.rotation.z=this.ducking?-.45:0;});this.tailRoot.rotation.x=Math.sin(this.animClock*7)*(.22+(moving?.15:0));this.tailRoot.rotation.y=Math.sin(this.animClock*10)*(.33+(this.catchTimer>0?.4:0));}
 eat(){this.catchTimer=.55;}
}
