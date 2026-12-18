function makeWorld(scene,track) {
  const T=THREE,L=track.length,sample=track.sample;
  const beach=track.id===1,alps=track.id===2||track.open;
  const {roadStart,roadEnd}=track;
  let seed=64103;
  function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  const fog=scene.fog=new T.FogExp2(beach?0xbceaf0:track.open?0xc1e5e2:alps?0xf4b9a1:0xffceac,beach?.00395:alps?.00455:.0052);
  scene.add(new T.HemisphereLight(beach?0xedfaff:alps?0xffe9de:0xfff6ec,beach?0xa5bac9:0xbc99a1,beach?2:1.85));
  let sun=new T.DirectionalLight(beach?0xfffaee:alps?0xffcf94:0xffebc6,alps?2.58:2.35);sun.position.set(-.52,.65,-.55);scene.add(sun);
  function canvas(w,h,fn){
    let a=document.createElement('canvas');a.width=w;a.height=h;fn(a.getContext('2d'),w,h);
    let t=new T.CanvasTexture(a); t.colorSpace=T.SRGBColorSpace;
    t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;
    return t;
  }
  function mesh(geo,mat){
    let m=new T.Mesh(geo,mat);scene.add(m);return m;
  }
  const sky=new T.Mesh(new T.SphereGeometry(700,48,28),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false, fog:false,
    vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`#define COURSE ${track.id}
    varying vec3 ray;
    float hash(vec2 v){vec3 p=fract(vec3(v.xyx)*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
    void main(){
      vec3 d=normalize(ray),sun=normalize(vec3(-.79,.205,-.61));
      float h=clamp(d.y,0.,1.), ds=length(d-sun);
      vec3 c=mix(vec3(1.,.81,.68),vec3(1.,.694,.52),smoothstep(0.,.10,h));
      c=mix(c,vec3(.265,.66,.82),smoothstep(.09,.55,h));
      c=mix(c,vec3(.07,.32,.58),smoothstep(.45,1.,h));
      #if COURSE == 1
      c=mix(vec3(.78,.94,.99),vec3(.048,.63,.95),smoothstep(.0,.34,h));
      c=mix(c,vec3(.03,.235,.56),smoothstep(.32,1.,h));
      ds=length(d-normalize(vec3(-.68,.5,-.49)));
      #elif COURSE == 2
      c=mix(vec3(1.,.62,.36),vec3(.94,.395,.46),smoothstep(.0,.18,h));
      c=mix(c,vec3(.29,.29,.57),smoothstep(.08,.51,h));
      c=mix(c,vec3(.075,.080,.205),smoothstep(.46,1.,h));
      ds=length(d-normalize(vec3(-.71,.154,-.62)));
      #elif COURSE == 3
      c=mix(vec3(1.,.85,.66),vec3(.48,.83,.89),smoothstep(.0,.19,h));
      c=mix(c,vec3(.045,.29,.57),smoothstep(.16,.75,h));
      ds=length(d-normalize(vec3(-.48,.227,-.78)));
      #endif
      vec2 p=d.xz/(h+.035)*vec2(1.6,2.5);
      float n=.55*noise(p)+.27*noise(p*2.2)+.13*noise(p*4.5)+.05*noise(p*9.);
      #if COURSE == 1 || COURSE == 3
      c=mix(c,mix(vec3(.84,.94,.99),vec3(1.),smoothstep(.48,.60,n)),smoothstep(.52,.66,n)*.93*smoothstep(.03,.18,h));
      #else
      c=mix(c,mix(vec3(.985,.694,.68),vec3(1.,.886,.765),smoothstep(.43,.62,n)),smoothstep(.51,.67,n)*.84*smoothstep(.03,.2,h));
      #endif
      c+=vec3(.52,.27,.11)*exp(-3.8*ds)+vec3(.32,.38,.23)*exp(-12.*ds);
      c=mix(c,vec3(1.,1.,.9),1.-smoothstep(.056,.06,ds));
      gl_FragColor=vec4(c+((hash(gl_FragCoord.xy)-.5)/255.),1.);
    }`
  }));sky.renderOrder=15;sky.frustumCulled=false;scene.add(sky);
  const colorCache=new Map();
  const rgb=c=>{if(c.isColor)return c;if(!colorCache.has(c))colorCache.set(c,new T.Color(c));return colorCache.get(c)};
  function batch(){
    const pos=[],col=[],uv=[],idx=[];
    function vertex(p,c,v=1){
      c=rgb(c);pos.push(p[0],p[1],p[2]);col.push(c.r*v,c.g*v,c.b*v);
    }
    function quad(a,b,c,d,color,uvs=[0,0,1,0,1,1,0,1],vs=[1,1,1,1]){
      const i=pos.length/3;vertex(a,color,vs[0]);vertex(b,color,vs[1]);vertex(c,color,vs[2]);vertex(d,color,vs[3]);uv.push(...uvs);idx.push(i,i+1,i+2,i,i+2,i+3)
    }
    function done(material){
      let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      g.setIndex(idx);g.computeBoundingSphere();return mesh(g,material);
    }
    return {quad,done}
  }
  const basic=(map=null,fog=true)=>new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,map,fog});
  const solid=basic();
  // Distant serrated granite peaks, layers fading towards the sea
  let ridge=batch();
  for(let j=0;j<3;j++){
    const point=i=>{
      let a=i*Math.PI/160;
      let v=Math.sin(a*7+j*23)*.45+Math.sin(a*13+3*j)*.28+Math.sin(a*21-j*8)*.115+Math.sin(a*63-j*5)*.039;
      let r=540+105*j+43*Math.sin(a*9);
      let h=(170+48*j+v*146)*(.18+.82*(.5+.5*Math.cos(a+.78)));
      h+=106*Math.exp(-Math.pow((a-3.65)*10,2))+126*Math.exp(-Math.pow((a-2.73)*14,2));
      if(beach)h*=.16+.39*(1+Math.cos(3*a+2))*.5;
      if(alps){
        // Backlit ridgelines with broken summits and overlapping foothills.
        const spine=22*Math.sin(a*5+j*8)+15*Math.cos(a*11-j)+8*Math.sin(a*21+j)+4*Math.sin(a*53+j*6);
        h=121+j*61+spine*(1+j*.23)+Math.abs(Math.sin(4*a+j*3.6))*31+Math.sin(a*121+j)*3;
      }
      return [r*Math.cos(a),h,r*Math.sin(a)]
    };
    for(let i=0;i<320;i++){
      let a=point(i),b=point(i+1);
      const f=clamp((b[1]-a[1])*.014,-.12,.12);
      if(alps){
        const c=(track.open?[0x366274,0x659699,0xa6beba]:[0x665d7e,0x9f758c,0xe79588])[j],shade=1+f*.65;
        const foot=p=>[p[0]*.9-p[2]*.04,p[1]*.53,p[2]*.9+p[0]*.04];
        const l=foot(a),r=foot(b);
        ridge.quad(l,r,b,a,c,undefined,[1.6,1.6,shade,shade]);
        ridge.quad([l[0],-50,l[2]],[r[0],-50,r[2]],r,l,c,undefined,[2.9,2.9,1.6,1.6]);
      }else ridge.quad([a[0],-50,a[2]],[b[0],-50,b[2]],b,a,(beach?[0x659cae,0x92c5cd,0xb5e1e2]:[0xb48690,0xe7aca3,0xffc6aa])[j],undefined,[1.8,1.8,1+f,1+f])
    }
  }
  const peaks=ridge.done(basic(null,false));
  const ocean=mesh(new T.PlaneGeometry(3300,3300),new T.ShaderMaterial({
    vertexShader:`varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
    fragmentShader:`varying vec3 wp;void main(){vec3 ray=wp-cameraPosition;float d=length(ray);
    float a=sin(wp.z*1.8+sin(wp.x*.6)+sin(wp.x*1.1+wp.z*2.1))*sin(wp.z*3.2+wp.x*.44);
    vec3 c=mix(${beach?'vec3(.02,.79,.81),vec3(.65,.9,.97)':alps?'vec3(.09,.385,.49),vec3(.91,.6,.55)':'vec3(.13,.60,.70),vec3(1.,.78,.675)'},smoothstep(40.,555.,d)*.93);
    c+=.055*a+pow(max(0.,dot(normalize(ray.xz),normalize(vec2(-.79,-.61)))),18.)*(.22+.42*smoothstep(.45,.8,a))*vec3(1.,.72,.38);
    gl_FragColor=vec4(c,1.);}`
  }));ocean.rotation.x=-Math.PI/2;ocean.renderOrder=12;if(alps)ocean.position.y=24;
  // The distant waterfront has no per-building draw calls.
  const shore=batch(),sails=batch();
  for(const [cx,cz,angle] of track.id?[]:[[-374,27,1.35],[-341,-127,1.64],[-168,386,.035]]){
    const at=(x,h,d)=>[cx+Math.cos(angle)*x-Math.sin(angle)*d,h,cz+Math.sin(angle)*x+Math.cos(angle)*d];
    for(let i=0;i<27;i++){
      const x=i*7.6-100,d=random()*40-22;
      const w=5+random()*4.4,h=9+Math.pow(random(),1.8)*48*Math.sin(Math.PI*(i+1)/28);
      const a=at(x,-1,d),b=at(x+w,-1,d),c=at(x+w,h,d),e=at(x,h,d);
      shore.quad(a,b,c,e,0xc7b2ab,undefined,[.6,.6,1.12,1.12]);
      shore.quad(a,at(x,-1,d+8),at(x,h,d+8),e,0x927d8c);
      shore.quad(b,at(x+w,-1,d+8),at(x+w,h,d+8),c,0x8a8094);
      shore.quad(e,c,at(x+w,h,d+8),at(x,h,d+8),0xffe5cb);
      for(let f=4;f<h-2;f+=3.2)shore.quad(at(x+.6,f,d-.09),at(x+w-.6,f,d-.09),at(x+w-.6,f+1.85,d-.09),at(x+.6,f+1.85,d-.09),0x776f89);
      shore.quad(at(x-4,-2,-25),at(x+12,-2,-25),at(x+9,3,-25),at(x-1,3,-25),0xab927f);
    }
  }
  for(let i=0;i<(alps?0:beach?74:26);i++){
    let angle=random()*1.28+1.85,r=305+random()*68,x=r*Math.cos(angle),z=r*Math.sin(angle);
    if(beach){
      const s=sample(i*L/74),off=79+random()*82;x=s.x-s.rx*off;z=s.z-s.rz*off;
      angle=Math.atan2(-s.rz,-s.rx);
    }else if(track.ground(x,z)>-1)continue;
    const v=(d,h)=>[x+d*Math.sin(angle),h,z-d*Math.cos(angle)];
    sails.quad(v(-2,0),v(2,0),v(3,.91),v(-2.6,.91),0x665166);
    sails.quad(v(-2.38,1.2),v(-.12,1.2),v(-.12,9),v(-.14,9),0xfff8e3);
    sails.quad(v(.13,1.2),v(2.83,1.2),v(.13,8),v(.12,8),i%3?0xfce4d0:0xe95334);
  }
  shore.done(solid);sails.done(solid);
  const groundMat=basic(canvas(256,256,(c,w,h)=>{
    c.fillStyle='#f6f5ef';c.fillRect(0,0,w,h);
    for(let i=0;i<2100;i++){
      c.fillStyle=i%2?'#39452d33':'#efe49555';c.fillRect(random()*w,random()*h,1+random()*7,random()*5)
    }
  }));
  const patches=[];
  const nx=beach?9:alps?10:6,nz=beach?13:nx,segments=beach?20:28;
  for(let tx=0;tx<nx;tx++)for(let tz=0;tz<nz;tz++){
    const terrain=new T.PlaneGeometry(140,140,segments,segments);terrain.rotateX(-Math.PI/2);
    terrain.translate((tx+.5-nx*.5)*140,0,(tz+.5-nz*.5)*140);
    const ps=terrain.attributes.position,cl=[];
    for(let i=0;i<ps.count;i++){
      let x=ps.getX(i),z=ps.getZ(i),y=track.ground(x,z);
      ps.setY(i,y-.53);let c=rgb(beach?(y<4.16?0xffdb93:0x9cba60):alps?(y<30?0xbba185:y<100?0x52705a:0x3c6355):y<2?0xf5bc82:y<35?0x87964b:0x69804a);
      let v=.95+.11*Math.sin(z*2.3+x*.95)+.18*Math.cos(z*.25+x*.12);
      cl.push(c.r*v,c.g*v,c.b*v);
      terrain.attributes.uv.setXY(i,x/16,z/16)
    }
    terrain.setAttribute('color',new T.Float32BufferAttribute(cl,3));terrain.computeBoundingSphere();
    patches.push(mesh(terrain,groundMat))
  }
  const asphalt=canvas(1024,1024,(c,w,h)=>{
    let pix=c.createImageData(w,h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      let i=4*(x+w*y), k=(random()-.5)*26+(random()-.5)*13+Math.sin(x*.05+y*.018)*1.6;
      let edge=Math.min(x,w-x)/w;
      let wheel=Math.sin(x*.018+Math.sin(y*.008)*.2)**6;
      let r=82+k+wheel*4-19*Math.exp(-edge*24);
      pix.data[i]=r+3;pix.data[i+1]=r+1;pix.data[i+2]=r+5;pix.data[i+3]=255
    }c.putImageData(pix,0,0);
    for(let i=0;i<640;i++){
      c.fillStyle=random()<.5?'#29253120':'#dcc29c1a';c.fillRect(random()*w,random()*h,1+random()*2,random()*75)
    }
    for(let i=0;i<15;i++){
      let x=random()*w,y=random()*h;c.beginPath();c.moveTo(x,y);
      for(let j=0;j<15;j++)c.lineTo(x+=(random()-.43)*26,y+=(random()-.22)*17);
      c.strokeStyle='#1e172561';c.lineWidth=1.5;c.stroke()
    }
    for(let x of [42,982]){
      c.fillStyle='#18131c88';c.fillRect(x-1,0,2,1024);
      c.fillStyle='#e1c69922';c.fillRect(x+1,0,1,1024)
    }
  });
  const roadMat=basic(asphalt);
  const roadPatches=[];
  let road=batch(),trim=batch(),arrows=batch();
  let pos=(p,d,h=0,a=0)=>[p.x+p.rx*d+p.tx*a,p.y+h+p.grade*a,p.z+p.rz*d+p.tz*a];
  let chevronTex=canvas(128,128,(c)=>{
    c.fillStyle='#1b1822';c.fillRect(0,0,128,128);c.fillStyle='#ffdc36';c.fillRect(4,4,120,120);
    c.fillStyle='#201926';c.beginPath();c.moveTo(15,4);c.lineTo(70,4);c.lineTo(116,64);c.lineTo(70,124);c.lineTo(15,124);c.lineTo(64,64);c.fill()
  });
  let arrowMat=basic(chevronTex);
  const strip=(a,b,d,e,h,c,H=h,shade)=>trim.quad(pos(a,d,h),pos(a,e,H),pos(b,e,H),pos(b,d,h),c,undefined,shade);
  const districtPaint={'VILA SOL':0xff7735,'SANTA LUZIA':0x16b3a3,'MIRANTE':0xffc638,'MORRO AZUL':0x598ef4,'BEIRA-MAR':0xf46777};
  const kerbPos=(p,q,d,h)=>pos(p,q*(p.half+d),h);
  const bendThreshold=beach?.006:alps?.009:.011;
  for(let i=roadStart;i<roadEnd;i++){
    let s=i+1,a=sample(i),b=sample(s), k=(a.k+b.k)*.5;
    let light=p=>p.vista?.99:.79+.19*Math.sin(p.z*.12+p.x*.09);
    let v=light(a),w=light(b);
    const band=Math.abs(k)>bendThreshold, paint=beach?0x00c3dc:track.open?0x29ddb5:alps?0xff982e:districtPaint[track.district(i)];
    // Triangulate each lane independently to keep markings and tyres on
    // the asphalt where a steep grade meets a tight hairpin.
    for(let q of [-1,1]){
      const edge=(d,e,y,h,c,shade)=>trim.quad(kerbPos(a,q,d,y),kerbPos(a,q,e,h),kerbPos(b,q,e,h),kerbPos(b,q,d,y),c,undefined,shade);
      road.quad(pos(a,0),pos(a,q*a.half),pos(b,q*b.half),pos(b,0),0xfff6ef,
        [.5,i/14,.5+q*a.half/14,i/14,.5+q*b.half/14,s/14,.5,s/14],[v,.78*v,.78*w,w]);
      edge(-.46,-.35,.021,.021,0xfff1cd);
      edge(-.22,.14,.01,.17,band?(i%4<2?0xfb5236:0xfff0db):0xc4b4a2);
      edge(.14,2.25,.17,.17,i%4?0xc19e85:0xb69988,[.94,.67,.67,.94]);
      edge(2.24,2.24,.17,-5,0x877169);
      const h=band?.77:a.vista?.66:.48;
      edge(.12,.12,.15,h,i%5?0x9e9189:0x978681,[.48,1,1,.48]);
      edge(.12,.41,h,h,0xe6cba6);
      edge(.41,.41,.17,h,0x968277);
      edge(.11,.11,h-.195,h-.042,band?(i%4<2?0xffb528:0x342839):i%6<2?paint:0xe7c1a4);
      if(i%5===0&&band)edge(.10,.10,h-.115,h-.07,0xfff2c3);
      if(i%(beach?14:10)===0&&q*k< -bendThreshold){
        let right=k>0?1:-1,d=q*(a.half+.64);
        let panel=(from,to,lo,hi)=>[pos(a,d+from*right,lo),pos(a,d+to*right,lo),pos(a,d+to*right,hi),pos(a,d+from*right,hi)];
        trim.quad(...panel(-.065,.065,.2,1.38),0x403846);
        arrows.quad(...panel(-.59,.59,.98,2.16),0xffffff);
      }
    }
    if(beach){
      if(i%13<7)for(let q of [-1,0,1])strip(a,b,q*4.85-.085,q*4.85+.085,.02,0xfffdeb);
    }else{
      strip(a,b,-.148,-.04,.018,0xffc45d);strip(a,b,.04,.148,.018,0xffc45d);
    }
    if(!beach&&a.half>6.25&&i%10<4)for(let q of [-1,1])strip(a,b,q*3.26,q*3.36,.02,0xe8dcc7);
    if((s-roadStart)%156===0||s===roadEnd){
      roadPatches.push(road.done(roadMat),trim.done(solid),arrows.done(arrowMat));
      road=batch();trim=batch();arrows=batch();
    }
  }
  const tarmac=canvas(512,256,(c,w,h)=>{
    c.clearRect(0,0,w,h);c.fillStyle='#1b1527';
    for(let i=0;i<4;i++){c.fillRect(0,36+i*28,512,3)}
    c.fillRect(212,36,9,88);
    for(let i=0;i<10;i++){let x=i*55+random()*20;c.beginPath();c.ellipse(x,160+random()*55,65,27+random()*35,-.24,0,Math.PI*2);c.fill()}
  });
  let shadows=batch();
  for(let s=15;s<L;s+=27+random()*17){
    if(sample(s).vista)continue;
    if(Math.abs(sample(s).k)>.015)continue;
    // Drape the cable and leaf shadows over the same facets as the road.
    for(let j=0;j<13;j++){
      const a=sample(Math.floor(s)+j),b=sample(Math.floor(s)+j+1);
      for(let q of [-1,1]){
        const u=.5+q*.5,v=j/13,w=(j+1)/13;
        shadows.quad(pos(a,0,.026),pos(a,q*a.half,.026),pos(b,q*b.half,.026),pos(b,0,.026),0xffffff,
          [.5,v,u,v,u,w,.5,w])
      }
    }
  }
  const sm=basic(tarmac);sm.transparent=true;sm.opacity=.225;sm.depthWrite=false;sm.forceSinglePass=true;shadows.done(sm);
  for(let s of [-5,-13,-24])for(let q of [-1,1]){
    let front=s+2.35-(q===1?1:0);
    strip(sample(front-.12),sample(front),q*2.5-1.32,q*2.5+1.32,.023,0xfff4dc);
    for(let d of [-1.32,1.22])strip(sample(front-.92),sample(front),q*2.5+d,q*2.5+d+.095,.023,0xfff4dc);
  }
  function raceGate(s,finish){
    const gate=batch(),p=sample(s),gw=p.half;
    const accent=finish?0x53f3db:0xd5ff25;
    for(let j=0;j<3;j++){
      const row=sample(s-.75+j*.5),next=sample(s-.25+j*.5);
      for(let i=0;i<28;i++){
        strip(row,next,(i/14-1)*gw,((i+1)/14-1)*gw,.035,(i+j)%2?0xfff7e6:0x252230);
      }
    }
    const a=sample(s-.44),b=sample(s+.44);
    for(const q of [-1,1]){
      strip(a,b,q*(gw+.09),q*(gw+.09),.12,0x211c30,7.3);
      for(const m of [-.45,.45]){
        trim.quad(pos(p,q*gw,.12,m),pos(p,q*(gw+.84),.12,m),pos(p,q*(gw+.84),7.33,m),pos(p,q*gw,7.33,m),0x171526);
        for(let h=1;h<5;h+=.65)trim.quad(pos(p,q*gw,h,m*1.02),pos(p,q*(gw+.84),h+.5,m*1.02),pos(p,q*(gw+.84),h+.81,m*1.02),pos(p,q*gw,h+.31,m*1.02),accent)
      }
      gate.quad(pos(p,-(gw+.85)*q,5.4,-.47*q),pos(p,(gw+.85)*q,5.4,-.47*q),pos(p,(gw+.85)*q,7.35,-.47*q),pos(p,-(gw+.85)*q,7.35,-.47*q),0xffffff);
    }
    strip(a,b,-gw-.8,gw+.8,5.4,0x191829);
    const gateTex=canvas(2048,256,(c,w,h)=>{
      c.fillStyle='#161427';c.fillRect(0,0,w,h);
      c.fillStyle=finish?'#53f3db':'#e4ff30';
      for(let i=0;i<7;i++)for(let j=0;j<4;j++)if((i+j)%2===0){
        c.fillRect(i*64,j*64,64,64);c.fillRect(w-(i+1)*64,j*64,64,64)
      }
      c.transform(1,0,-.18,1,19,0);c.font='900 217px BCond,Impact';c.fillStyle='white';
      if(finish){
        c.textAlign='center';c.fillText('FİNİŞ',w*.5,202);
      }else{
        c.textAlign='right';c.fillText('FAVELA',1115,202);c.textAlign='left';c.fillStyle='#dcff31';c.fillText('RUSH',1150,202);
      }
    });
    gate.done(basic(gateTex));
  }
  raceGate(0,false);
  if(track.open)raceGate(L,true);
  trim.done(solid);
  const cityCull=buildCity(scene,track);
  const baseDensity=fog.density;
  return (camera,detail=1)=>{
    // Keep the racing surface in view after the distant scenery fades out.
    const reduction=clamp((1-detail)/.4,0,1);
    const roadRange=(beach?460:alps?395:320)*(1-.19*reduction);
    const terrainRange=515-100*reduction;
    fog.density=baseDensity*(1+.27*reduction);
    sky.position.copy(camera.position);
    if(track.id){peaks.position.x=camera.position.x;peaks.position.z=camera.position.z}
    for(const m of roadPatches){
      const b=m.geometry.boundingSphere;
      m.visible=b.center.distanceToSquared(camera.position)<(roadRange+b.radius)**2;
    }
    for(const m of patches)m.visible=m.geometry.boundingSphere.center.distanceToSquared(camera.position)<terrainRange*terrainRange;
    cityCull(camera,260-85*reduction)
  }
}
