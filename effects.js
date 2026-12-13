function makeFx(scene,track){
  const T=THREE;
  // Recycled ribbons for skid marks. Always sample the local road plane.
  const segments=1180, buf=new Float32Array(segments*18);
  const geom=new T.BufferGeometry(),attr=new T.BufferAttribute(buf,3).setUsage(T.DynamicDrawUsage);
  geom.setAttribute('position',attr);
  const marks=new T.Mesh(geom,new T.MeshBasicMaterial({color:0x2d2731,transparent:true,opacity:.57,side:T.DoubleSide,depthWrite:false}));
  marks.frustumCulled=false;scene.add(marks);
  let count=0,cursor=0,last={},pool=[],next=0;
  const can=document.createElement('canvas');can.width=can.height=64;
  const ctx=can.getContext('2d'),g=ctx.createRadialGradient(32,32,1,32,32,32);
  g.addColorStop(0,'#fff');g.addColorStop(.35,'#ffffffad');g.addColorStop(.72,'#ffffff42');g.addColorStop(1,'#fff0');
  ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
  let smoke=new T.CanvasTexture(can);
  for(let i=0;i<64;i++){
    let mesh=new T.Sprite(new T.SpriteMaterial({map:smoke,transparent:true,depthWrite:false,color:0xffefdf}));
    mesh.visible=false;pool.push(mesh);scene.add(mesh)
  }
  function puff(p,spark,strength){
    let m=pool[next++%pool.length];m.position.copy(p);m.visible=true;
    let data=m.userData;data.age=0;data.len=spark?.28:.83;data.spark=spark;data.str=strength;
    data.dx=(Math.random()-.5)*(spark?10:1.75);data.dz=(Math.random()-.5)*(spark?11:1.75);data.dy=spark?Math.random()*5:1.48;
    m.material.color.set(spark?0xffaa39:0xffefdf);
    m.material.rotation=Math.random()*3;m.material.blending=spark?T.AdditiveBlending:T.NormalBlending;
    m.scale.setScalar(.33);m.material.opacity=Math.min(1,strength)
  }
  // Wall sparks are crossed, tapered streaks in world space. They remain at
  // the rail as the car moves past it, and both cameras see the same shower.
  const sparks=Array.from({length:112},()=>({ttl:0})), contacts=[];
  const trails=new T.BufferGeometry();
  function stream(name){
    const a=new T.BufferAttribute(new Float32Array(sparks.length*6*3),3).setUsage(T.DynamicDrawUsage);
    trails.setAttribute(name,a);return a
  }
  const xyz=stream('position'),rgb=stream('color');
  const glow=new T.Mesh(trails,new T.MeshBasicMaterial({vertexColors:true,transparent:true,
    blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false,fog:false}));
  glow.material.forceSinglePass=true;
  glow.frustumCulled=false;glow.visible=false;scene.add(glow);
  let first=0;
  function throwSparks(c,hit,dt){
    const side=c.wallSide, rub=c.scrape||0, speed=c.speed;
    let contact=contacts[c.id]||(contacts[c.id]={frac:0});
    if(!side||(!hit&&rub<.045)){contact.frac=0;return}
    const s=c.s+(c.wallPoint||0);
    const run=(contact.side===side&&Math.abs(s-contact.s)<5)?s-contact.s:0;
    contact.s=s;contact.side=side;
    contact.frac+=Math.min(52,speed*1.9)*rub*dt;
    const spray=Math.floor(contact.frac);contact.frac-=spray;
    const burst=hit?Math.ceil(5+17*hit):0;
    const dir=Math.sign(c.v*Math.cos(c.yaw)-c.lateral*Math.sin(c.yaw))||1;
    for(let j=0;j<burst+spray;j++){
      const a=sparks[first++%sparks.length],strength=j<burst?hit:rub*.52;
      const p=track.sample(s-(j<burst?0:run*Math.random()));
      const vx=dir*(Math.min(11,speed*.32)*Math.random()-1.6);
      const vz=-side*(.9+Math.random()*(1.5+strength*4.8));
      a.x=p.x+p.rx*side*(p.half+.08);a.z=p.z+p.rz*side*(p.half+.08);
      a.y=p.y+.34+.24*Math.random();
      a.dx=p.tx*vx+p.rx*vz;a.dz=p.tz*vx+p.rz*vz;
      a.grade=p.grade*vx;a.dy=.7+Math.random()*(1.35+strength*3.5);
      a.ttl=a.life=.13+Math.random()*(.14+.14*strength);
      a.width=.014+strength*.018;
      a.tx=p.tx*dir*Math.min(18,speed*.73);a.tz=p.tz*dir*Math.min(18,speed*.73);
      a.length=.019+.032*Math.random();
    }
  }
  function advanceSparks(dt){
    let n=0;
    for(const a of sparks){
      if(a.ttl<=0)continue;
      if((a.ttl-=dt)<=0)continue;
      a.x+=a.dx*dt;a.z+=a.dz*dt;a.y+=(a.dy+a.grade)*dt-7.8*dt*dt;
      a.dy-=15.6*dt;
      const f=a.ttl/a.life,w=a.width*(.5+.5*f);
      const dx=(a.tx-a.dx)*a.length,dy=-(a.dy+a.grade)*a.length,dz=(a.tz-a.dz)*a.length;
      const length=Math.hypot(dx,dz)||1;
      for(let k=0;k<2;k++){
        const x=k?0:-dz*w/length, y=k?w:0,z=k?0:dx*w/length;
        xyz.setXYZ(n,a.x-x,a.y-y,a.z-z);xyz.setXYZ(n+1,a.x+x,a.y+y,a.z+z);
        xyz.setXYZ(n+2,a.x+dx,a.y+dy,a.z+dz);
        rgb.setXYZ(n,1.5*f,.63*f*f,.11*f*f);rgb.setXYZ(n+1,1.5*f,.63*f*f,.11*f*f);
        rgb.setXYZ(n+2,.12*f,.007*f,0);n+=3
      }
    }
    glow.visible=n>0;trails.setDrawRange(0,n);
    if(n){xyz.needsUpdate=true;rgb.needsUpdate=true}
  }
  function update(dt,cars,models){
    for(let m of pool)if(m.visible){
      let d=m.userData;d.age+=dt;
      if(d.age>=d.len){m.visible=false;continue}
      m.position.x+=d.dx*dt;m.position.z+=d.dz*dt;m.position.y+=d.dy*dt;
      if(d.spark){d.dy-=14*dt;m.scale.set(.09,.66,.12)}
      else m.scale.setScalar(.55+d.age*3.2);
      m.material.opacity=d.str*(1-d.age/d.len)
    }
    for(let c of cars){
      let m=models[c.id], p=track.sample(c.s);
      const freshHit=c.impactCounter!==m.userData.fxHit;
      m.userData.fxHit=c.impactCounter;
      throwSparks(c,freshHit&&c.wallSide?c.wallHit:0,dt);
      if(freshHit&&c.hit>.33&&!c.wallHit){
        let point=m.position.clone();point.x+=p.rx*Math.sign(c.d);point.z+=p.rz*Math.sign(c.d);point.y+=.44;
        for(let i=0;i<8;i++)puff(point,true,1.75)
      }
      if(c.slip<.18||c.speed<4){last[c.id]=null;continue}
      let prev=last[c.id];
      if(prev&&Math.abs(c.s-prev.s)<.48)continue;
      let fresh=last[c.id]={s:c.s};
      for(let q of [-1,1]){
        const wheel=x=>{
          let d=.815*q+x;
          let offset=-1.35*Math.cos(c.yaw)-d*Math.sin(c.yaw);
          let f=track.sample(c.s+offset/Math.max(.55,1-p.k*c.d));
          let dx=c.d-1.35*Math.sin(c.yaw)+d*Math.cos(c.yaw);
          return [f.x+dx*f.rx,f.y+.044,f.z+dx*f.rz]
        };
        let a=wheel(-.123),b=wheel(.123);
        fresh[q]=[a,b];
        if(prev&&Math.abs(c.s-prev.s)<5){
          let [u,v]=prev[q];buf.set([...u,...v,...a,...a,...v,...b],cursor*18);
          cursor=(cursor+1)%segments;count=Math.min(count+1,segments);
          attr.needsUpdate=true
        }
        if(Math.random()<.28+c.slip*.5)puff(new T.Vector3(a[0],a[1]+.17,a[2]),false,.23+.25*c.slip)
      }
    }
    advanceSparks(dt);geom.setDrawRange(0,count*6);
  }
  return {update,clear(){
    last={};cursor=count=0;geom.setDrawRange(0,0);pool.forEach(m=>m.visible=false);
    contacts.length=0;glow.visible=false;for(const a of sparks)a.ttl=0
  }}
}
