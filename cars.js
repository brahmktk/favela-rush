/* Hand-built touring coupe, in metres, nose points along -Z.
   Static submeshes are batched by finish; wheels and lights remain independent. */
function createCar(color, index=0, config=null) {
  const T=THREE, shared=createCar.assets||(createCar.assets={}), V=T.Vector3;
  const dark=0x141828, carbon=0x252a36, matte=0x10111a, alu=0xb6bdc6;
  const paintColor=value=>value===0xffffff?0xd2d4d7:value;
  const light=new T.Color(paintColor(color)), rawColor=new T.Color(color);
  light.paintFactor=1;rawColor.paintFactor=1;rawColor.rawPaint=true;
  const tau=2*Math.PI;
  // The race number and animation phase belong to the driver, independently
  // of the body, factory package or selected garage parts.
  const option=(name,max,fallback=0)=>{
    const n=config?.[name];
    return Number.isInteger(n)&&n>=0&&n<=max?n:fallback;
  };
  const model=option('body',5,index>=2&&index<=5?index-1:0);
  const rims=option('rims',5),wing=option('wing',4),tint=option('tint',3);
  const rimStyle=config?rims+1:model+1;
  const rival=model!==0, wedge=model===1, tourer=model===2, hatch=model===3, fastback=model===4, aero=model===5;
  const accent=[dark,0xffedce,0x09efff,0xeaffef,0xed2438,0x36f8da][model];
  const livery=[dark,0x151825,0x221130,0x151c29,0x2446a3,0x101525][model];
  const team=['FAVELA','SOL','PULSO','SELVA','MARÉ','AERO'][model];
  const paneTint=[0,0x080b13,0x236791,0x9d4920][tint];
  // Applied during batching so doors, apertures, glass and trim stay flush.
  // Track and wheelbase stay invariant, so the footprint is unchanged.
  let molding=false;
  function shellPoint([x,y,z]){
    const t=Math.max(0,y-.867), nose=Math.max(0,-z-1.8), tail=Math.max(0,z-1.8);
    if(aero){
      // A low glass canopy, broad rear haunches and a long splitter.
      const canopy=Math.max(0,y-.92);
      const width=1+.065*Math.min(1,Math.abs(z))-.36*canopy;
      return [x*width,y-.27*canopy-.34*nose*y,z-.33*canopy-.14*nose];
    }
    if(wedge) return [x*(1+.058*Math.max(0,1-t*2)),y-.25*t-nose*.255*y,z-.66*t-.045*Math.max(0,1-Math.abs(z))*y];
    if(tourer)return [x*(1+.09*t),y+.15*t,z+(z>.5?.22:-.07)*t*Math.min(1,Math.max(0,(2-z)*3))];
    if(hatch){
      // Long roof and steep glass over the shortened rear overhang.
      return [x*(1+.17*t),y+.44*t+.108*y*(nose+tail),z+.41*nose-.44*tail];
    }
    return [x*(1+.036*Math.min(1,Math.max(0,z+.3))),y-.05*t+.078*Math.min(1,Math.max(0,z)) * y,z+.45*t*Math.min(1,Math.max(0,(2-z)*3))];
  }
  function canvas(w,h,paint) {
    const c=document.createElement('canvas');c.width=w;c.height=h;
    paint(c.getContext('2d'));return c;
  }
  if(!shared.env) {
    // Soft horizon, bands of city buildings and strips of sky in the lacquer.
    let faces=[];
    for(let f=0;f<6;f++) faces.push(canvas(128,128,ctx=>{
      const img=ctx.createImageData(128,128);
      for(let y=0;y<128;y++)for(let x=0;x<128;x++){
        let u=(x+.5)/64-1,v=(y+.5)/64-1;
        let [a,b,c]=[[1,-v,-u],[-1,-v,u],[u,1,v],[u,-1,-v],[u,-v,1],[-u,-v,-1]][f];
        let d=Math.hypot(a,b,c); a/=d;b/=d;c/=d;
        let t=Math.atan2(c,a), k=Math.floor(t*8),
            edge=.035+Math.pow(Math.sin(k*532.43),4)*.22;
        let pale=Math.max(0,1-b), sun=Math.pow(Math.max(0,a*.79+b*.4-c*.47),21);
        let rgb=b>edge?[80+125*pale+sun*160,136+70*pale+sun*86,191+32*pale+sun*30]:
          b>-.055?[38+15*Math.cos(k),40,62+15*Math.cos(k)]:
          b>-.108?[240,178,120]:[62+b*32,55+b*22,62+b*22];
        img.data.set([...rgb,255],(y*128+x)*4);
      }
      ctx.putImageData(img,0,0);
    }));
    const env=shared.env=new T.CubeTexture(faces);env.colorSpace=T.SRGBColorSpace;env.needsUpdate=true;
    shared.paint=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x797983,shininess:48,envMap:env,reflectivity:.19,combine:T.AddOperation});
    shared.glass=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x3a3a41,shininess:66,envMap:env,reflectivity:.38,combine:T.AddOperation});
    shared.trim=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x38383f,shininess:28});
    shared.glow=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
    const map=new T.CanvasTexture(canvas(256,512,ctx=>{
      for(let i=0;i<3;i++){
        ctx.filter='blur(' + [16,8,3][i]+'px)';
        ctx.fillStyle=['rgba(7,4,22,.58)','rgba(9,6,24,.58)','rgba(16,8,24,.48)'][i];
        ctx.fillRect(46+i*6,58+i*10,164-i*12,396-i*20);
      }
      ctx.fillStyle='#070719';
      for(let x of [48,208])for(let y of [130,382])ctx.fillRect(x-13,y-16,26,32);
    }));
    shared.shadow=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
    shared.halo=new T.CanvasTexture(canvas(128,128,ctx=>{
      let g=ctx.createRadialGradient(64,64,0,64,64,64);
      g.addColorStop(0,'#ffffff');g.addColorStop(.17,'#ffffffb2');
      g.addColorStop(.44,'#ffffff44');g.addColorStop(1,'#ffffff00');
      ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
    }));
  }
  const root=new T.Group(), body=new T.Group();
  const ownedGeometry=[],paintRegions=[];
  root.userData.config={body:model,rims,wing,tint};
  root.userData.paint=color;
  body.position.y=.34;root.add(body);
  const shadow=new T.Mesh(shared.shadowGeom||(shared.shadowGeom=new T.PlaneGeometry(2.84,5.58)),shared.shadow);
  shadow.rotation.x=-Math.PI/2;shadow.position.y=.026;shadow.renderOrder=1;root.add(shadow);
  const brakeMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  let batches=new Map();
  const colors=new Map();
  function C(c) {
    if(typeof c==='object')return c;
    if(!colors.has(c))colors.set(c,new T.Color(c));
    return colors.get(c);
  }
  function face(mat,col,pts,uv,nn) {
    if(molding)pts=pts.map(shellPoint);
    let b=batches.get(mat);
    if(!b)batches.set(mat,b={v:[],c:[],u:[],n:[],paint:[]});
    const [a,p,q]=pts;
    const n=new V(p[0]-a[0],p[1]-a[1],p[2]-a[2]).cross(new V(q[0]-a[0],q[1]-a[1],q[2]-a[2])).normalize();
    const c=C(col);
    for(let j=2;j<pts.length;j++)for(let i of [0,j-1,j]) {
      let k=1;
      if(mat===paint){
        const [x,y,z]=pts[i];
        // Baked occlusion at the rockers and just under the spoiler.
        k=Math.min(1.11,.51+y*.73);
        if(z>1.77&&z<2.21&&y<1.02)k*=.84;
        if(y<.86&&y>.3&&Math.abs(x)>.87)k*=Math.min(1.18,1+(y-.5)*.62);
      }
      if(c.paintFactor)b.paint.push(b.c.length,(c.rawPaint?-1:1)*c.paintFactor*k);
      b.v.push(...pts[i]);b.c.push(c.r*k,c.g*k,c.b*k);
      if(uv)b.u.push(...uv[i]);
      const norm=nn?nn[i]:n;b.n.push(norm.x,norm.y,norm.z);
    }
  }
  function flush(parent,dy,own=true) {
    for(let [mat,b] of batches){
      let g=new T.BufferGeometry();
      for(let [key,name,size] of [['v','position',3],['c','color',3],['n','normal',3],['u','uv',2]])
        if(b[key].length) g.setAttribute(name,new T.Float32BufferAttribute(b[key],size));
      if(dy)g.translate(0,dy,0);
      if(own)ownedGeometry.push(g);
      if(b.paint.length)paintRegions.push({attribute:g.attributes.color,mask:new Float32Array(b.paint)});
      let mesh=new T.Mesh(g,mat);mesh.receiveShadow=false;mesh.castShadow=false;parent.add(mesh);
    }
    batches.clear();
  }
  let {trim,paint,glow,glass}=shared;
  if(tint){
    const key='glass'+tint;
    if(!shared[key]){
      const custom=shared[key]=glass.clone();
      custom.reflectivity=[.38,.104,.52,.32][tint];
      custom.specular.setHex([0,0x252531,0x6087ad,0xb9864b][tint]);
    }
    glass=shared[key];
  }
  function box(m,c,x,y,z,w,h,d,az=0,ax=0,ay=0) {
    let pts=[];
    for(let i=0;i<8;i++){
      const p=new V((i&1?.5:-.5)*w,(i&2?.5:-.5)*h,(i&4?.5:-.5)*d);
      if(az||ax||ay)p.applyEuler(new T.Euler(ax,ay,az));
      pts.push([p.x+x,p.y+y,p.z+z]);
    }
    for(let f of [[0,4,6,2],[1,3,7,5],[2,6,7,3],[5,4,0,1],[0,2,3,1],[4,5,7,6]])face(m,c,f.map(i=>pts[i]));
  }
  // Turned metal and rubber cross-sections, local axis X (or Z for exhausts).
  function lathe(mat,profile,n=20,base=null) {
    const p=([x,r],a)=>base?[base[0]+Math.cos(a)*r,base[1]+Math.sin(a)*r,base[2]+x]:[x,Math.cos(a)*r,Math.sin(a)*r];
    for(let j=1;j<profile.length;j++){
      let u=profile[j-1],v=profile[j];
      for(let i=0;i<n;i++) {
        let a=i*tau/n,b=(i+1)*tau/n;
        face(mat,v[2],[p(u,a),p(u,b),p(v,b),p(v,a)]);
      }
    }
  }
  const wheelKey='rim'+rimStyle;
  if(!shared[wheelKey]) {
    let wheel=shared[wheelKey]=new T.Group();
    lathe(trim,[[-.119,0],[-.119,.302,matte],[-.106,.343,0x20212a],[.09,.343,0x171820],[.114,.326,0x232530],[.117,.293,0x191b24],[.119,.267,0x22232c],[.122,.256,alu],[.117,.247,0x676f7e],[.086,.24,0x353546],[.054,.235,matte],[.054,.214,0x3e414f],[.055,.19,0x96949d],[.055,.155,0x797e89],[.055,0,carbon]],24);
    lathe(trim,[[.078,.053],[.126,.047,0x212637],[.13,.031,alu],[.13,0,dark]],12);
    const spokeCount=[0,7,10,5,14,6,8][rimStyle];
    const spokeColor=[0,0xd4d2c6,0xffb85b,0xf9e4b2,0xf2f3e9,0x3d4756,0xfafbf7][rimStyle];
    if(rimStyle===6)lathe(trim,[[.120,.163],[.132,.18,0x282e39],[.132,.222,0xfbfbff],[.121,.24,0xcdd9e6]],24);
    for(let i=0;i<spokeCount;i++){
      let a=i*tau/spokeCount;
      const coord=(r,j,d)=>[d,r*Math.cos(a+j),r*Math.sin(a+j)];
      if(rimStyle!==1){
        const width=[0,0,.078,.16,.154,.186,.12][rimStyle],sweep=rimStyle===2?.22:rimStyle===4?.18:rimStyle===6?-.33:.02;
        let p=coord(.04,-width*1.6,.106),q=coord(.246,-width+sweep,.121),u=coord(.246,width+sweep,.121),v=coord(.04,width*1.6,.106);
        face(trim,spokeColor,[p,q,u,v]);
        for(let [x,y] of [[p,q],[u,v]])face(trim,0x4c5060,[x,y,[.082,y[1],y[2]],[.082,x[1],x[2]]]);
        if(rimStyle===2||rimStyle===5)face(trim,rimStyle===5?0xd6d6d6:0xe7bc81,[coord(.23,-width+sweep,.125),coord(.247,-width+sweep,.125),coord(.247,width+sweep,.125),coord(.23,width+sweep,.125)]);
        continue;
      }
      for(let side of [-1,1]){
        let p=coord(.035,side*.24,.116),q=coord(.246,side*.23+.075,.112),u=coord(.246,side*.15+.075,.112),v=coord(.034,side*.06,.116);
        face(trim,0xd4d2c6,[p,q,u,v]);
        for(let [x,y] of [[p,q],[u,v]])face(trim,0x4c5060,[x,y,[.082,y[1],y[2]],[.082,x[1],x[2]]]);
      }
    }
    flush(wheel,0,false);
  }
  const wheels=[];
  const front=-1.361,rear=1.348;
  for(let z of [front,rear])for(let sign of [-1,1]) {
    let pivot=new T.Group(),wheel=shared[wheelKey].clone();
    wheel.scale.x=sign;
    pivot.position.set(sign*(aero?.906:wedge?.895:fastback&&z>0?.875:.848),.344,z);pivot.add(wheel);root.add(pivot);wheels.push({pivot,wheel,z});
    box(trim,0xe64228,.92*sign,.36,z+.165,.043,.178,.077);
    box(trim,0x171520,sign*.749,.425,z,.078,.69,.827);
  }
  molding=rival;
  function stripe(i,s,z,roof=false){
    const base=i===7&&!roof?shade(light,1.17):light;
    if(aero)return roof||i===1?livery:i===2?accent:base;
    if(wedge)return roof||i===5&&z>1.7?livery:i===3?accent:base;
    if(tourer)return s===1&&(i===2||i===3)?accent:z<-.73&&i<5?livery:base;
    if(hatch)return roof||i===4&&z<-.88?livery:i===3?accent:base;
    if(fastback)return s<0&&i===1?livery:i===3?accent:base;
    return i===1||i===3?dark:base;
  }
  // Width, waist and top profile.
  const sections=[
   [-2.245,.786,.688,.712],[-2.13,.907,.753,.769],[-1.94,.966,.821,.811],
   [-1.6,.982,.858,.836],[-1.36,.981,.866,.844],[-1.05,.962,.869,.85],
   [-.89,.926,.853,.851],[-.73,.916,.864,.872],[.35,.917,.88,.884],
   [.79,.952,.915,.912],[1.06,.977,.937,.923],[1.4,.994,.96,.949],
   [1.75,.986,.955,.949],[2.047,.965,.956,.967],[2.206,.905,.923,.945],
   [2.246,.83,.91,.93]];
  function profile(z) {
    let i=1;while(i<sections.length-1&&sections[i][0]<z)i++;
    let a=sections[i-1],b=sections[i],k=(z-a[0])/(b[0]-a[0]);
    return a.map((e,j)=>e+(b[j]-e)*k);
  }
  const stations=sections.map(s=>s[0]);
  for(let center of [front,rear])for(let i=0;i<=14;i++)stations.push(center+.411*Math.cos(i*Math.PI/14));
  stations.sort((a,b)=>a-b);
  const shade=(col,m)=>{
    const c=C(col),result=c.clone().multiplyScalar(m);
    if(c.paintFactor){result.paintFactor=c.paintFactor*m;result.rawPaint=c.rawPaint}
    return result;
  };
  const uniforms=[0,.114,.141,.17,.62,.798,.894,.956,1];
  function skin(z,f,sign) {
    let [,w,h,t]=profile(z);
    let y=f<.62?t+.009-.021*f:f<=.798?t-.004+(h-t+.009)*(f-.62)/.178:
      f<.895?h+.005+.119*(f-.798):f<=.956?h+.016-.498*(f-.894):h-.015-1.45*(f-.956);
    return [f*w*sign,y,z];
  }
  for(let sign of [-1,1]){
    for(let j=1;j<stations.length;j++) {
      let a=stations[j-1],b=stations[j];
      for(let i=1;i<uniforms.length;i++){
        let f=uniforms[i-1],g=uniforms[i];
        let p=[skin(a,f,sign),skin(b,f,sign),skin(b,g,sign),skin(a,g,sign)];
        const striped=a<-.73||a>=1.75;
        face(paint,striped?stripe(i,sign,a):i===7?shade(light,1.17):light,sign<0?p.reverse():p);
      }
      function arch(z,offset=0) {
        let [,w,h]=profile(z),dz=Math.min(Math.abs(z-front),Math.abs(z-rear));
        let y=.345+Math.sqrt(Math.max(0,.411**2-dz**2));
        if(Math.min(Math.abs((a+b)/2-front),Math.abs((a+b)/2-rear))>.411)y=.145;
        let x=(y>.15?w+.006:w-.026)+offset;
        return [[w*sign,h-.079,z],[sign*(w+.003),h-.105,z],[x*sign,y,z],[sign*.692,y-.004,z]];
      }
      let p=arch(a),q=arch(b);
      for(let i=1;i<4;i++){
        let arr=[p[i-1],q[i-1],q[i],p[i]];
        if(sign<0)arr.reverse();
        const normals=i===2?arr.map(v=>new V(sign,(v[1]-.5)*.34,0).normalize()):null;
        face(i===3?trim:paint,i===3?matte:i===1?(tourer||fastback?livery:shade(light,.81)):hatch&&b<-.86?livery:light,arr,null,normals);
      }
    }
    // Sculpted wheel arch edge and black inner wells.
    for(let z of [front,rear]){
      function ring(i,inset) {
        let theta=i*Math.PI/16;
        let z1=z+(.411-inset)*Math.cos(theta);
        return [sign*(profile(z1)[1]+.011),.345+(.411-inset)*Math.sin(theta),z1];
      }
      for(let i=0;i<16;i++){
        let p=ring(i,0),q=ring(i+1,0),a=ring(i,.023),b=ring(i+1,.023);
        face(trim,dark,[p,q,b,a]);face(trim,matte,[a,b,[sign*.675,b[1],b[2]],[sign*.675,a[1],a[2]]]);
      }
      for(let direction of [-1,1]){
        let start=ring(direction===-1?16:0,0);
        let end=[sign*(profile(start[2])[1]-.026),.145,start[2]];
        face(paint,light,[start,end,[sign*.69,.145,start[2]],[sign*.69,.345,start[2]]]);
      }
    }
    // Skirt and side details.
    box(paint,light,.912*sign,.176,0,.101,.132,1.866);
    box(trim,dark,.928*sign,.105,0,.116,.057,1.888);
    box(trim,dark,.964*sign,.195,0,.008,.041,1.856);
    if(rival) {
      const side=(z,y)=>[sign*(profile(z)[1]+.011+(y-.34)*.019),y,z];
      for(let j=0;j<(tourer?3:2);j++){
        const z=.19+.164*j;
        face(paint,j===0?livery:accent,[side(z,.249),side(z+.112,.249),side(z+.478,.75),side(z+.363,.75)]);
      }
      box(paint,wedge||tourer?accent:livery,.968*sign,.136,0,.026,.031,1.875);
      if(wedge){
        face(trim,matte,[side(.71,.269),side(.936,.332),side(.961,.722),side(.788,.59)]);
      }
      if(fastback||hatch){
        for(let z of [front,rear])for(let i=0;i<16;i++){
          let edge=(j,r,out)=>{
            let v=Math.PI*j/16,y=.342+r*Math.sin(v),x=z+r*Math.cos(v);
            return [sign*(profile(x)[1]+out),y,x];
          };
          face(trim,hatch?livery:carbon,[edge(i,.416,.039),edge(i+1,.416,.039),edge(i+1,.465,.019),edge(i,.465,.019)]);
          face(trim,carbon,[edge(i,.416,.039),edge(i+1,.416,.039),edge(i+1,.412,.007),edge(i,.412,.007)]);
        }
      }
    }
    box(trim,dark,.923*sign,.708,.478,.02,.034,.191);
    box(paint,light,.933*sign,.716,.483,.011,.017,.167);
    // Door shut lines pick up the two creases of the shoulder.
    for(let [za,zb] of [[-.648,-.589],[.632,.582]]){
      let [,w,h]=profile(za);
      let pts=[[w-.009,h-.053,za],[w+.009,h-.079,za],[w+.011,h-.105,za],[profile(zb)[1]-.017,.21,zb]];
      for(let n=1;n<pts.length;n++){
        let p=pts[n-1],q=pts[n];
        face(trim,shade(rawColor,.23),[[p[0]*sign,p[1],p[2]],[q[0]*sign,q[1],q[2]],[q[0]*sign,q[1],q[2]+.008],[p[0]*sign,p[1],p[2]+.008]]);
      }
    }
    // Sill graphics carried through to both bumpers.
    for(let end of [1,-1]){
      let zs=end===1?[1.777,2.047,2.206,2.246]:[-1.79,-1.94,-2.13,-2.245];
      const sideEdge=(z,y)=>[sign*(profile(z)[1]-.017+.05*(y-.145)),y,z];
      for(let i=1;i<zs.length;i++){
        let a=zs[i-1],b=zs[i];
        face(trim,dark,[sideEdge(a,.226),sideEdge(b,.226),sideEdge(b,.193),sideEdge(a,.193)]);
      }
    }
    face(trim,dark,[[.934*sign,.658,-.938],[.942*sign,.58,-.722],[.928*sign,.261,-.839],[.925*sign,.263,-.926]]);
    for(let i=0;i<3;i++)box(trim,0x666771,.941*sign,.54-i*.058,-.844,.014,.013,.161-i*.026);
    // Door mirrors.
    box(trim,dark,.917*sign,.919,-.572,.206,.047,.058,sign*.28);
    box(trim,dark,1.015*sign,.958,-.56,.214,.091,.142,0,0,sign*.33);
    box(paint,light,1.016*sign,.986,-.583,.213,.061,.118,0,0,sign*.33);
    box(glass,0xa0b6bd,1.031*sign,.96,-.489,.169,.058,.009,0,0,sign*.33);
  }
  box(trim,matte,0,.147,.015,1.54,.143,4.129);
  // Wraparound canopy and roof.
  const cabin=[[-.85,.806,.875,.872],[-.774,.813,.945,.912],[-.184,.702,1.303,1.258],
    [-.063,.697,1.341,1.284],[.22,.692,1.36,1.306],[.618,.695,1.35,1.299],
    [.765,.704,1.319,1.281],[1.42,.771,1.044,1.017],[1.62,.802,.973,.947]];
  if(hatch)cabin.splice(6,3,[1.403,.708,1.337,1.284],[1.73,.769,1.145,1.132],[1.925,.811,.979,.956]);
  function roof([z,w,y,h],sign,f){
    return [sign*f*w,y+(h-y)*f*f,z];
  }
  for(let s of [-1,1]){
    for(let i=1;i<cabin.length;i++) {
      let a=cabin[i-1],b=cabin[i];
      let fs=[0,.15,.19,.227,.65,.895,.946,1];
      for(let j=1;j<fs.length;j++){
        let f=fs[j-1],g=fs[j];
        let pts=[roof(a,s,f),roof(b,s,f),roof(b,s,g),roof(a,s,g)];
        let window=i===2||i===7||i===8;
        let trimBand=window&&j===6||i===1;
        let mat=trimBand?trim:window&&j<6?glass:paint;
        let col=trimBand?dark:mat===glass?(paneTint||0x122338):!window?stripe(j,s,.25,true):light;
        if(s<0)pts.reverse();
        let normals=mat===glass?pts.map(([x,y,z])=>new V(x*.13,1,(i===2?-.60:.38)+(z-a[0])*.06).normalize()):null;
        face(mat,col,pts,null,normals);
      }
    }
    function side(z,y,off=0){return [s*(.84-(y-.884)*.345+off),y,z]}
    // Side panes and pillars connect to the swept roof edge.
    for(let i=1;i<cabin.length;i++){
      let a=cabin[i-1],b=cabin[i];
      let line=p=>side(p[0],profile(p[0])[3]-.006);
      let arr=[roof(a,s,1),roof(b,s,1),line(b),line(a)];
      face(paint,light,s<0?arr.reverse():arr);
    }
    const frame=[[-.775,.882],[-.131,1.248],[.607,1.272],[.748,1.248],[1.226,1.007],[1.2,.959],[.617,.914]];
    const pane=[[-.639,.917],[-.111,1.223],[.477,1.238],[.457,.944]];
    const pane2=[[.533,.947],[.55,1.238],[.706,1.218],[1.121,1.003],[1.103,.979]];
    if(hatch){
      frame.splice(3,4,[1.29,1.256],[1.598,1.092],[1.491,.967],[.617,.914]);
      pane2.splice(2,3,[1.236,1.218],[1.484,1.086],[1.402,1.002]);
    }
    for(let arr of [frame,pane,pane2]) {
      let pts=arr.map(v=>side(...v,arr===frame?.022:.03));
      face(arr===frame?trim:glass,arr===frame?matte:(paneTint||0x162239),s<0?pts.reverse():pts);
    }
    // Rear side louvers.
    if(!hatch)for(let k=0;k<3;k++){
      let z=.809+.082*k;
      face(trim,carbon,[side(z,1.152-k*.043,.037),side(z+.043,1.135-k*.043,.037),side(z-.074,.989,.037),side(z-.114,.987,.037)]);
    }
  }
  // Front and rear panels. The mouldings have a real lower bevel.
  for(let sign of [-1,1]){
    for(let fwd of [-1,1]){
      let z=fwd>0?2.246:-2.245;
      for(let i=1;i<uniforms.length;i++){
        let p=skin(z,uniforms[i-1],sign),q=skin(z,uniforms[i],sign);
        let a=[q[0]*1.005,.144,z],b=[p[0]*1.005,.144,z];
        let pts=[p,q,a,b];
        if(sign*fwd===1)pts.reverse();
        face(paint,rival?stripe(i,sign,z):i===1||i===3?dark:light,pts);
      }
    }
  }
  function panel(mat,col,pts,z,sign=1) {
    const wrapped=pts.map(([x,y])=>[x*sign,y,z]);
    let area=0;
    for(let i=0;i<wrapped.length;i++){
      let a=wrapped[i],b=wrapped[(i+1)%wrapped.length];
      area+=a[0]*b[1]-b[0]*a[1];
    }
    if(area*z<0)wrapped.reverse();
    face(mat,col,wrapped);
  }
  function lens(x,y,r,z,red){
    for(let i=0;i<16;i++){
      const arc=(j,rad)=>[x+r*rad*Math.cos(tau*j/16),y+r*rad*Math.sin(tau*j/16),z];
      face(red?brakeMat:glow,red?0xff2441:0xf7fcff,[arc(i,1),arc(i+1,1),arc(i+1,.64),arc(i,.64)]);
      face(trim,0x311b25,[arc(i,.64),arc(i+1,.64),[x,y,z]]);
    }
  }
  if(hatch){
    // Raised rally roof scoop.
    box(trim,carbon,0,1.373,.244,.57,.087,.36,0,.072);
    box(paint,light,0,1.426,.244,.603,.041,.423,0,.104);
    box(trim,matte,0,1.393,.041,.499,.046,.042);
  }
  if(fastback||wedge){
    // Recessed cooling louvers across the rear deck.
    for(let i=0;i<6;i++){
      let z=.83+i*.11,y=1.322-i*.046;
      box(trim,matte,0,y,z,1.301+.019*i,.029,.121,0,.144);
      box(trim,wedge?carbon:livery,0,y+.011,z+.048,1.306+.019*i,.013,.024,0,.12);
    }
  }
  if(fastback){
    // Tapered shaker with a recessed, twin-slot induction opening.
    const contours=[[-1.932,.192,.894],[-1.811,.234,.949],[-1.412,.226,.944],[-.98,.183,.882]];
    for(let i=1;i<contours.length;i++){
      let [z0,w0,y0]=contours[i-1],[z1,w1,y1]=contours[i];
      for(let s of [-1,1]){
        face(paint,light,[[w0*s,y0,z0],[w1*s,y1,z1],[(w1+.025)*s,.812,z1],[(w0+.025)*s,.804,z0]]);
        for(let [lo,hi,c] of [[0,.49,s<0?livery:light],[.49,.59,light],[.59,.71,accent],[.71,1,light]]){
          face(paint,c,[[lo*s*w0,y0,z0],[lo*s*w1,y1,z1],[hi*s*w1,y1,z1],[hi*s*w0,y0,z0]]);
        }
      }
    }
    panel(trim,dark,[[-.207,.817],[.207,.817],[.192,.894],[-.192,.894]],-1.934);
    box(trim,carbon,0,.855,-1.938,.022,.079,.012);
    box(trim,alu,0,.895,-1.935,.386,.009,.011);
  }
  // Honeycomb intake, chin and nose.
  box(trim,matte,0,.111,-2.157,1.619,.079,.301);
  box(trim,dark,0,.23,-2.233,1.54,.141,.04);
  panel(trim,0x090b16,[[-.545,.15],[.545,.15],[.42,.411],[-.42,.411]],-2.263);
  for(let i=0;i<4;i++)box(trim,0x353644,0,.192+i*.047,-2.265,.956-i*.045,.011,.013);
  panel(trim,matte,[[-.43,.575],[.43,.575],[.31,.487],[-.31,.487]],-2.254);
  for(let s of [-1,1]){
    panel(trim,matte,[[.593,.174],[.754,.168],[.765,.402],[.493,.403]],-2.265,s);
    for(let i=0;i<3;i++)box(trim,carbon,s*(.683-i*.015),.22+i*.058,-2.269,.13+i*.023,.019,.011);
    panel(trim,0x191e2b,[[.228,.529],[.543,.486],[.793,.511],[.795,.652],[.48,.649],[.312,.609]],-2.257,s);
    if(tourer||fastback){
      lens(.692*s,.579,.066,-2.273,false);
      lens(.528*s,.574,.062,-2.273,false);
    }else if(wedge||hatch){
      const c=hatch?0xffdd66:0xb8efff;
      panel(glow,c,[[.364,.578],[.722,.533],[.798,.621],[.686,.595]],-2.272,s);
      panel(glow,c,[[.47,.62],[.728,.612],[.76,.645],[.538,.64]],-2.273,s);
    }else for(let i=0;i<3;i++){
      let x=.441+.105*i;
      panel(glow,0xf6fdff,[[x,.545],[x+.077,.545],[x+.119,.608],[x+.045,.607]],-2.266,s);
    }
    panel(glow,0xa4deff,[[.333,.542],[.405,.525],[.753,.522],[.775,.542],[.443,.541]],-2.277,s);
    box(glow,0xff8c30,s*.783,.577,-2.265,.019,.084,.01);
    box(glow,0xd4f6ff,s*.658,.431,-2.264,.195,.018,.011);
    // Forward fender lamps continue around the corner.
    let corner=[-2.245,-2.13,-1.956];
    for(let j=1;j<corner.length;j++){
      let a=corner[j-1],b=corner[j];
      let lamp=(z,y,extra)=>[s*(profile(z)[1]+.015+extra),y,z];
      let hi=z=>.652+(z+2.245)*.123;
      let lo=z=>.518+(z+2.245)*.571;
      face(trim,dark,[lamp(a,hi(a),0),lamp(b,hi(b),0),lamp(b,lo(b),0),lamp(a,lo(a),0)]);
      face(glow,0xdaecff,[lamp(a,lo(a),.006),lamp(b,lo(b),.006),lamp(b,lo(b)+.008,.006),lamp(a,lo(a)+.015,.006)]);
    }
    // Extractors in the bonnet.
    let hood=(z,f)=>{let [,w,h,t]=profile(z);return [f*w*s,t+.013-.021*f,z]};
    face(trim,carbon,[hood(-1.697,.268),hood(-1.677,.533),hood(-1.248,.505),hood(-1.29,.303)]);
    for(let i=0;i<4;i++){
      let z=-1.637+i*.083;
      face(trim,0x121829,[hood(z,.305),hood(z,.497),hood(z+.043,.497).map((x,k)=>k===1?x+.018:x),hood(z+.043,.305).map((x,k)=>k===1?x+.018:x)]);
    }
    box(trim,matte,.83*s,.108,-2.016,.116,.076,.44,0,0,-s*.406);
    box(paint,light,s*.781,.15,-2.307,.115,.014,.052);
    if(wedge||tourer){
      for(let j=0;j<2;j++)box(trim,livery,.852*s,.206+j*.099,-2.139,.18,.022,.314,-s*.16,-.22,-s*.46);
    }
    if(hatch)lens(.31*s,.452,.076,-2.285,false);
  }
  // Tail panel and recessed plate holder.
  panel(trim,hatch?livery:matte,[[-.831,.842],[.831,.842],[.829,.65],[.718,.591],[-.718,.591],[-.829,.65]],2.252);
  box(trim,0x30303b,0,.62,2.256,1.466,.029,.021);
  panel(trim,carbon,[[-.453,.563],[.453,.563],[.355,.306],[-.355,.306]],2.255);
  panel(trim,matte,[[-.391,.545],[.391,.545],[.323,.338],[-.323,.338]],2.259);
  box(trim,dark,0,.17,2.21,1.661,.164,.126);
  panel(trim,0x181924,[[-.821,.188],[.821,.188],[.71,.279],[.488,.289],[.349,.288],[-.349,.288],[-.488,.289],[-.71,.279]],2.278);
  for(let x of [-.36,-.181,0,.181,.36])box(trim,0x363744,x,.157,2.273,.026,.134,.147,-x*.63,-.18);
  for(let s of [-1,1]){
    panel(trim,matte,[[.229,.792],[.806,.8],[.8,.659],[.732,.62],[.346,.621]],2.266,s);
    if(aero){
      // Split tail lamps, heat vents and end fences on the diffuser.
      for(let j=0;j<2;j++){
        const h=.828-.097*j;
        panel(brakeMat,0xff223b,[[.19,h-.073],[.81,h],[.81,h-.056],[.28,h-.112]],2.279,s);
      }
      for(let j=0;j<4;j++)box(trim,carbon,s*.625,.331+.06*j,2.279,.308,.025,.03);
      box(paint,accent,s*.832,.14,2.19,.033,.21,.305,-s*.17,-.22);
    }else if(wedge){
      // Thin uninterrupted ribbon and diagonal returns.
      panel(brakeMat,0xff2235,[[0,.813],[.813,.813],[.81,.759],[0,.778]],2.274,s);
      panel(brakeMat,0xff1831,[[.697,.759],[.81,.759],[.625,.66],[.506,.66]],2.274,s);
      box(glow,0xffb19a,.403*s,.799,2.281,.806,.009,.008);
      panel(trim,dark,[[.511,.525],[.802,.567],[.779,.303],[.623,.328]],2.273,s);
      for(let i=0;i<3;i++)box(trim,0x38343d,s*(.683-i*.024),.38+i*.055,2.282,.145+i*.03,.019,.023);
    }else if(tourer){
      lens(.685*s,.721,.112,2.279,true);lens(.434*s,.72,.099,2.279,true);
      box(glow,0xffae63,.262*s,.697,2.274,.054,.062,.008);
    }else if(hatch){
      panel(trim,matte,[[.514,.866],[.811,.865],[.811,.474],[.625,.474]],2.272,s);
      panel(brakeMat,0xff1732,[[.557,.833],[.783,.833],[.783,.757],[.582,.757]],2.282,s);
      box(brakeMat,0xff1833,.756*s,.636,2.284,.064,.251,.014);
      for(let i=0;i<3;i++)box(glow,i===1?0xffdd96:0xff2444,.668*s,.695-.053*i,2.281,.065,.03,.011);
    }else if(fastback){
      for(let i=0;i<3;i++){
        let x=.342+i*.164;
        panel(brakeMat,0xff1b32,[[x,.641],[x+.083,.641],[x+.156,.818],[x+.056,.818]],2.278,s);
        panel(glow,0xffb594,[[x+.055,.669],[x+.065,.669],[x+.121,.8],[x+.106,.8]],2.281,s);
      }
      box(trim,alu,.43*s,.599,2.276,.766,.019,.019);
    }else{
      // Twin nested LED blades, a white reversing segment and wraparound marker.
      panel(brakeMat,0xff2138,[[.223,.797],[.802,.795],[.807,.755],[.326,.754]],2.272,s);
      panel(brakeMat,0xff1930,[[.802,.795],[.816,.785],[.811,.663],[.757,.633],[.741,.666],[.78,.702]],2.273,s);
      panel(brakeMat,0xff2441,[[.316,.723],[.739,.723],[.692,.682],[.373,.682]],2.274,s);
      panel(glow,0xffcc95,[[.293,.781],[.79,.78],[.787,.77],[.313,.769]],2.276,s);
      box(glow,0xfadae4,s*.462,.646,2.274,.14,.017,.009);
      for(let i=0;i<4;i++)box(glow,0xf74129,s*(.59+i*.033),.645,2.275,.022,.015,.009);
    }
    const sideP=(z,y,off=.007)=>[s*(profile(z)[1]+off),y,z];
    const zs=[2.246,2.206,2.047,1.946];
    for(let i=1;i<zs.length;i++){
      let a=zs[i-1],b=zs[i];
      face(trim,matte,[sideP(a,.833),sideP(b,.833),sideP(b,.644+.54*(2.246-b)),sideP(a,.644+.54*(2.246-a))]);
      face(brakeMat,0xff1736,[sideP(a,.803,.013),sideP(b,.803,.013),sideP(b,.757+.116*(2.246-b),.013),sideP(a,.757+.116*(2.246-a),.013)]);
    }
    panel(trim,carbon,[[.582,.504],[.813,.542],[.786,.348],[.707,.34]],2.257,s);
    panel(glow,0xae2039,[[.634,.452],[.763,.472],[.754,.435],[.661,.424]],2.263,s);
    // Titanium exhausts.
    lathe(trim,[[0,.099],[.103,.097,0x33333f],[.135,.089,0x717ab2],[.137,.073,0xe0dad8],[.105,.068,0x17131c],[.102,0,0x060817]],16,[s*.595,.208,2.214]);
    box(trim,matte,s*.882,.131,2.113,.115,.087,.306,0,0,-s*.47);
    if(rival){
      if(tourer&&!wing){
        // High carbon swan-neck wing and contrasting endplates.
        box(trim,matte,s*.533,1.176,2.017,.048,.548,.19,0,.225);
        box(trim,livery,s*1.014,1.434,2.092,.052,.21,.478,0,-.172);
        box(paint,accent,s*1.042,1.424,2.092,.013,.036,.434,0,-.34);
      }
      if(wedge||tourer)box(trim,livery,s*.817,.171,2.29,.026,.179,.193,-s*.243);
      continue;
    }
    if(wing)continue;
    box(trim,matte,s*.462,1.046,2.026,.048,.222,.136,0,.31);
    box(trim,carbon,s*.469,1.003,1.98,.116,.091,.249,0,.016);
    // Wing endplates.
    let pts=[[1.85,1.185],[1.897,1.212],[2.216,1.227],[2.205,1.104],[2.09,1.082],[1.89,1.131]];
    face(trim,matte,pts.map(([z,y])=>[s*.964,y,z]));
    face(paint,light,[[s*.968,1.139,1.915],[s*.968,1.171,1.899],[s*.968,1.193,2.15],[s*.968,1.161,2.122]]);
    box(trim,carbon,s*.954,1.153,2.049,.036,.083,.331,0,-.108);
  }
  if(aero){
    for(let side of [-1,1]){
      const base=side*.7;
      // Flying buttresses run from the roof back to the engine cover.
      face(paint,light,[[side*.649,1.288,.49],[side*.678,1.319,.72],[side*.85,.992,1.96],[base,.967,1.372]]);
      face(trim,livery,[[side*.644,1.29,.49],[base,.97,1.37],[side*.77,.979,1.83],[side*.618,1.308,.69]]);
      panel(trim,matte,[[.12,.29],[.85,.32],[.79,.17],[.38,.15]],-2.29,side);
      box(trim,carbon,side*.635,.116,-2.26,.644,.038,.22);
      box(paint,accent,side*.64,.124,-2.363,.632,.025,.026);
      // Keep the intake behind the race number, ahead of the rear arch.
      box(trim,matte,side*.946,.389,.703,.042,.282,.332,0,.12,-side*.15);
      for(let n=0;n<3;n++)box(trim,carbon,side*.976,.308+n*.079,.691,.018,.024,.24);
    }
    box(trim,matte,0,1.364,.54,.377,.13,.56,0,.045);
    box(glow,0x263754,0,1.364,.252,.348,.081,.018);
    for(let j=0;j<6;j++)box(trim,carbon,0,1.165-.045*j,1.14+.104*j,.908,.036,.102,0,.26);
  }
  if(wing){
    // Aftermarket parts use final shell coordinates. On the hatch the
    // uprights are bolted to the roof edge instead of the short boot.
    molding=false;
    const deck=[.954,.928,.98,1.525,1.03,.943][model];
    const mount=hatch?1.38:2.015;
    const carbonEdge=0x393e4e;
    if(wing===2){
      const w=hatch?.777:.918,center=mount+(hatch?.035:.091);
      const section=f=>{
        const x=f*w,y=deck-.018*f*f,z=center-.043*f*f;
        return [[x,y-.044,z-.1],[x,y+.018,z-.095],[x,y+.131,z+.118],
          [x,y+.154,z+.124],[x,y+.145,z+.155],[x,y-.032,z+.114]];
      };
      for(let n=-4;n<4;n++){
        let a=section(n/4),b=section((n+1)/4);
        for(let i=0;i<a.length;i++){
          const j=(i+1)%a.length,lip=i===2||i===3;
          face(lip?trim:paint,lip?matte:light,[a[i],b[i],b[j],a[j]]);
        }
      }
      for(let s of [-1,1])face(trim,carbonEdge,section(s));
    }else if(wing>=3){
      const twin=wing===4,span=(twin?1.018:.931)*(hatch?.938:1);
      const y=deck+(twin?.462:.268)*(hatch?.737:1),z=mount+(hatch?.213:.09);
      const h=y-deck;
      // Swept aerofoil and a thin second element on the tall variant.
      box(trim,matte,0,y,z,span*2,.058,twin?.271:.248,0,-.175);
      box(paint,light,0,y+.041,z+.128,span*2,.026,.032,0,-.18);
      if(twin){
        box(trim,carbonEdge,0,y-.097,z+.006,span*2,.038,.199,0,-.097);
        box(trim,matte,0,y-.081,z+.101,span*2,.017,.023);
      }
      for(let s of [-1,1]){
        const x=s*(twin?.534:.419),reach=z-mount;
        box(trim,matte,x,deck-.009,mount,.141,.079,.215,0,hatch?.187:0);
        box(trim,carbonEdge,x,deck+h*.485,mount+reach*.474,.05,Math.hypot(h,reach)+.016,.105,0,Math.atan2(reach,h));
        if(twin)box(trim,matte,x,deck+h*.5,mount+reach*.5+.061,.046,Math.hypot(h,reach-.012)+.014,.044,0,Math.atan2(reach-.012,h));
        const end=s*span;
        box(trim,matte,end,y-(twin?.027:0),z,.037,twin?.242:.128,twin?.43:.365,0,-.155);
        box(paint,light,end+s*.0195,y-(twin?.018:0),z,.009,twin?.083:.038,twin?.402:.348,0,-.218);
        if(twin)box(trim,carbonEdge,end+s*.024,y-.073,z,.009,.017,.386,0,-.217);
      }
    }
    molding=rival;
  }else if(aero){
    molding=false;
    for(let side of [-1,1]){
      box(trim,carbon,side*.605,1.09,2.02,.045,.315,.15,0,.23);
      box(trim,livery,side*1.01,1.24,2.04,.038,.192,.36,0,-.18);
    }
    box(trim,matte,0,1.25,2.055,2.026,.052,.318,0,-.18);
    box(paint,accent,0,1.28,2.212,2.026,.025,.034);
    molding=true;
  }else if(wedge){
    box(paint,light,0,.959,2.166,1.776,.073,.203,0,-.289);
    box(trim,dark,0,1.012,2.237,1.802,.041,.153,0,-.28);
  }else if(tourer){
    box(trim,matte,0,1.461,2.083,2.061,.065,.304,0,-.179);
    box(paint,accent,0,1.487,2.247,2.036,.022,.025);
    box(trim,carbon,0,1.39,2.075,2.03,.017,.221,0,-.07);
  }else if(hatch){
    // Roof-mounted rally wing, in final shell coordinates.
    molding=false;
    box(trim,matte,0,1.558,1.658,1.684,.063,.422,0,-.087);
    box(paint,light,0,1.582,1.859,1.697,.039,.042,0,-.09);
    for(let s of [-1,1])box(trim,carbon,s*.689,1.486,1.595,.074,.137,.333,0,-.167);
    molding=true;
  }else if(fastback){
    box(trim,livery,0,.971,2.139,1.845,.107,.13,0,-.34);
    box(paint,accent,0,1.026,2.188,1.85,.018,.041);
  }else{
    box(trim,carbon,0,1.161,2.041,1.918,.045,.24,0,-.13);
    box(trim,matte,0,1.193,2.16,1.903,.036,.037,0,-.13);
    box(paint,light,0,1.182,2.18,1.907,.018,.012);
  }
  box(brakeMat,0xfe364a,0,hatch?.993:.975,hatch?1.924:1.594,.385,.025,.043);
  box(brakeMat,0xfc2141,0,.225,2.289,.127,.043,.022);
  // Small nose badge.
  panel(trim,alu,[[-.039,.554],[.039,.554],[.019,.506],[-.019,.506]],-2.262);
  panel(glow,0xd43341,[[-.029,.545],[.029,.545],[.015,.513],[-.015,.513]],-2.266);
  // Badge and decals share one texture for the whole vehicle.
  const no=String(index+1).padStart(2,'0');
  const atlas=new T.CanvasTexture(canvas(512,512,ctx=>{
    ctx.fillStyle='#e9e5d6';ctx.fillRect(0,0,512,160);
    ctx.fillStyle='#225bad';ctx.fillRect(0,0,512,31);
    ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold 21px Arial';ctx.fillText('B R A S I L',256,24);
    ctx.fillStyle='#0c1022';ctx.font='900 121px Arial';ctx.fillText('RSH '+no,256,141,439);
    ctx.fillStyle='#171828';ctx.fillRect(0,166,512,91);
    ctx.font='900 italic 68px Arial';ctx.fillStyle='#fff';ctx.fillText(team.split('').join(' '),256,239,468);
    ctx.save();ctx.translate(0,265);
    ctx.fillStyle=rival?'#'+livery.toString(16).padStart(6,'0'):'#121622';ctx.beginPath();ctx.moveTo(60,0);ctx.lineTo(510,0);ctx.lineTo(453,246);ctx.lineTo(2,246);ctx.fill();
    ctx.fillStyle='#ffffff';ctx.font='900 italic 190px Arial';ctx.fillText(no,173,188,216);
    ctx.fillStyle=rival?'#'+accent.toString(16).padStart(6,'0'):'#ffd44c';ctx.font='900 italic 59px Arial';ctx.fillText(rival?team:'RUSH',385,116,158);
    ctx.font='bold italic 37px Arial';ctx.fillStyle='#eee';ctx.fillText('RACING',376,156,143);
    ctx.restore();
  }));
  atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=2;
  const sticker=new T.MeshBasicMaterial({map:atlas,alphaTest:.4,side:T.DoubleSide});
  function decal(points,y,h) {
    let top=1-(y+2)/512,base=1-(y+h-2)/512;
    face(sticker,0xffffff,points,[[.005,top],[.995,top],[.995,base],[.005,base]]);
  }
  decal([[-.246,.515,2.269],[.246,.515,2.269],[.246,.363,2.269],[-.246,.363,2.269]],0,160);
  decal([[-.185,.764,2.276],[.185,.764,2.276],[.185,.696,2.276],[-.185,.696,2.276]],166,91);
  decal([[.594,1.318,-.21],[-.594,1.318,-.21],[-.609,1.252,-.325],[.609,1.252,-.325]],166,91);
  for(let s of [-1,1]){
    const p=(z,y)=>[s*(.91+.039*(y-.145)+.004),y,z];
    decal([p(.487*s,.653),p(-.487*s,.653),p(-.487*s,.257),p(.487*s,.257)],265,247);
  }
  const flareStyle={side:T.DoubleSide,vertexColors:true,transparent:true,forceSinglePass:true,map:shared.halo,blending:T.AdditiveBlending,depthWrite:false};
  const rearHalo=new T.MeshBasicMaterial(flareStyle);
  for(let s of [-1,1]){
    const x=s*.547;
    face(rearHalo,0xff1924,[[x-.57,.4,2.29],[x+.57,.4,2.29],[x+.57,1.057,2.29],[x-.57,1.057,2.29]],[[0,0],[1,0],[1,1],[0,1]]);
  }
  rearHalo.opacity=.23;
  flush(body,-.34);
  molding=false;
  const outlet=rival?shellPoint([.595,.208,2.33]):[.595,.208,2.33];
  // Brief exhaust afterfire when the driver lifts off at high wheel speed.
  const burst=new T.Group(),flame=new T.MeshBasicMaterial(flareStyle);
  for(let s of [-1,1]){
    let x=outlet[0]*s;
    face(flame,0xff853c,[[x-.225,-.225,.06],[x+.225,-.225,.06],[x+.225,.225,.06],[x-.225,.225,.06]],[[0,0],[1,0],[1,1],[0,1]]);
    for(let a=0;a<3;a++){
      let dx=.124*Math.cos(Math.PI*a/3),dy=.124*Math.sin(Math.PI*a/3);
      face(flame,0xffad47,[[x-dx,-dy,0],[x+dx,dy,0],[x+dx*.3,dy*.3,.53],[x-dx*.3,-dy*.3,.53]],[[0,.44],[1,.44],[1,1],[0,1]]);
    }
  }
  flush(burst,0);body.add(burst);burst.position.set(0,outlet[1]-.34,outlet[2]);burst.visible=false;
  // The two plumes, shock diamonds, halos and blue spill all share one draw.
  const jets=new T.Group(),plasma=new T.MeshBasicMaterial(flareStyle);
  const fullUV=[[0,0],[1,0],[1,1],[0,1]];
  for(let s of [-1,1]){
    const x=outlet[0]*s;
    for(let [radius,hue,z] of [[.45,0x0855ff,.094],[.225,0x00ddff,.16],[.094,0xc8fcff,.069]]){
      face(plasma,hue,[[x-radius,-radius,z],[x+radius,-radius,z],[x+radius,radius,z],[x-radius,radius,z]],fullUV);
    }
    face(plasma,0x064aff,[[x-.55,-.179,-.3],[x+.55,-.179,-.3],[x+.55,-.179,1.9],[x-.55,-.179,1.9]],fullUV);
    for(let i=0;i<3;i++){
      const a=i*Math.PI/3;
      const point=(radius,z)=>[x+radius*Math.cos(a)+s*z*.022,radius*Math.sin(a)+.035*z,z];
      for(let [near,far,width,endWidth,hue] of [
        [.02,1.65,.174,.069,0x0747ff],
        [.01,1.30,.115,.019,0x099cff],
        [.009,.71,.078,.007,0x7beeff],
        [.46,.95,.038,.007,0x04dfff],
        [.91,1.29,.029,.003,0x18baff]
      ]){
        face(plasma,hue,[point(-width,near),point(width,near),point(endWidth,far),point(-endWidth,far)],[[0,.44],[1,.44],[1,.99],[0,.99]]);
      }
    }
  }
  flush(jets,0);jets.position.copy(burst.position);body.add(jets);jets.visible=false;
  // Beyond the nearby pack the car is only a few dozen pixels across.
  // Keep its real roof, paint and silhouette in one low-cost draw call.
  const closeParts=root.children.filter(part=>part!==shadow);
  const distant=new T.Group();
  const simple=shared.farMaterial||(shared.farMaterial=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  molding=rival;
  for(let sign of [-1,1]){
    for(let i=2;i<sections.length+1;i+=2){
      const a=sections[i-2],b=sections[Math.min(i,sections.length-1)];
      const top=p=>[p[1]*sign,p[2],p[0]];
      const low=p=>[p[1]*sign,.145,p[0]];
      face(simple,shade(light,.74),[top(a),top(b),low(b),low(a)]);
      face(simple,light,[top(a),[0,a[3],a[0]],[0,b[3],b[0]],top(b)]);
    }
    for(let i=1;i<cabin.length;i++){
      const a=cabin[i-1],b=cabin[i];
      const pane=i<=2||i>=7;
      face(simple,pane?0x233146:light,[roof(a,sign,0),roof(b,sign,0),roof(b,sign,1),roof(a,sign,1)]);
      face(simple,0x192536,[roof(a,sign,1),roof(b,sign,1),[sign*.84,.878,b[0]],[sign*.84,.874,a[0]]]);
    }
    for(let z of [front,rear])box(simple,matte,sign*.877,.34,z,.19,.67,.65);
    box(simple,0xff203d,sign*.53,.758,2.27,.613,.089,.028);
    box(simple,matte,sign*.79,.11,1.56,.295,.22,.668);
    box(simple,0xfff4da,sign*.52,.56,-2.253,.49,.092,.036);
  }
  for(const p of [sections[0],sections[sections.length-1]]){
    face(simple,shade(light,.76),[[-p[1],.14,p[0]],[p[1],.14,p[0]],[p[1],p[2],p[0]],[-p[1],p[2],p[0]]]);
  }
  // Preserve high-contrast cues even when the car is a few pixels tall.
  box(simple,matte,0,.767,2.248,1.702,.224,.016);
  box(simple,matte,0,.32,2.248,.882,.324,.024);
  box(simple,carbon,0,.175,2.249,1.765,.152,.023);
  box(simple,0xdeedff,0,.39,2.273,.466,.137,.01);
  if(wing>=3||(!wing&&(tourer||aero||!rival))){
    const h=tourer?1.458:1.26;
    box(simple,matte,0,h,2.061,1.97,.074,.25);
    for(let side of [-1,1])box(simple,matte,side*.59,(h+.91)/2,2.058,.076,h-.91,.094);
  }
  flush(distant,0);
  molding=false;
  distant.visible=false;
  root.add(distant);
  root.userData.setDistant=far=>{
    if(distant.visible===far)return;
    distant.visible=far;
    for(const part of closeParts)part.visible=!far;
  };
  // Dynamic paint masks preserve vinyl, decals, window tint and baked AO.
  // Updating a swatch requires no new buffers, materials or draw calls.
  let disposed=false;
  root.userData.setPaint=function(value) {
    if(disposed||value===root.userData.paint)return;
    root.userData.paint=value;
    light.set(paintColor(value));rawColor.set(value);
    for(const {attribute,mask} of paintRegions){
      const values=attribute.array;
      for(let i=0;i<mask.length;i+=2){
        const j=mask[i],factor=mask[i+1],c=factor<0?rawColor:light,k=Math.abs(factor);
        values[j]=c.r*k;values[j+1]=c.g*k;values[j+2]=c.b*k;
      }
      attribute.needsUpdate=true;
    }
  };
  // Car-local resources only. Rims, shadow, glass presets, environment and
  // base materials have bounded caches and remain shared by the other cars.
  root.userData.dispose=function() {
    if(disposed)return;
    disposed=true;
    root.removeFromParent();
    for(const geometry of ownedGeometry)geometry.dispose();
    for(const material of [sticker,brakeMat,rearHalo,flame,plasma])material.dispose();
    atlas.dispose();
    paintRegions.length=ownedGeometry.length=0;
    root.clear();
  };
  let lean=0,dive=0,lastPower=0,lastTime=0,lastSpin=0,flash=-10;
  root.userData.animate=function(steer,spin,brake,roll,pitch,time,throttle,nitro=0) {
    const response=time<=lastTime?1:1-Math.exp(-16.45*(time-lastTime));
    lean+=((roll||0)-lean)*response;dive+=((pitch||0)-dive)*response;
    body.rotation.z=lean;body.rotation.x=dive;
    for(let i=0;i<wheels.length;i++){
      let {wheel,pivot,z}=wheels[i];
      if(z<0)pivot.rotation.y=-steer;
      wheel.rotation.x=-spin;
    }
    brakeMat.color.setRGB(.78+brake*2.5,.40+brake*8,.47+brake*5);
    rearHalo.opacity=.23+brake*.79;
    let dt=time-lastTime;
    if(dt>.0001&&dt<.2&&lastPower>.64&&throttle<=.64&&Math.abs(spin-lastSpin)>44*dt&&time-flash>.75)flash=time;
    const t=time-flash;
    jets.visible=nitro>.01;
    if(jets.visible){
      const pulse=.90+.075*Math.sin(79*time+index)+.065*Math.sin(141*time+index);
      jets.scale.z=.21+nitro*pulse;
      jets.scale.y=.84+.15*pulse;
      plasma.opacity=Math.min(1,1.22*nitro)*pulse;
    }
    burst.visible=!jets.visible&&t>=0&&t<.165;
    if(burst.visible){
      const strength=(1-t/.165)*(.86+.14*Math.sin(t*128));
      flame.opacity=.3+strength*.7;
      burst.scale.z=.12+strength;
    }
    lastPower=throttle;lastTime=time;lastSpin=spin;
  };
  return root;
}
