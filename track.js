function createTrack(id=0){
  const beach=id===1,mountain=id===2;
  const name=['Morro Alto','Costa Turbo','Serra Azul'][id];
  const zones=[
    ['VILA SOL','SANTA LUZIA','MIRANTE','MORRO AZUL','BEIRA-MAR'],
    ['POSTO NOVE','IPANEMA','ARPOADOR','COPACABANA','LEME'],
    ['VALE VERDE','PEDRA ALTA','CASCATA','SERRA AZUL','LAGOA']
  ][id];
  // Closed spline through the hillside. Each control is x, z, height,
  // and drivable half-width. Interpolate all four in the same parameter.
  const nodes=beach?[
    [-420,337,6,10],[-420,108,6,10],[-420,-130,6,10],[-420,-360,5,10],
    [-362,-571,5,10],[-210,-724,7,10],[0,-780,9,10],[210,-724,10,10],
    [362,-571,8,10],[420,-360,6,10],[420,-135,4,10],[362,85,6,10],
    [395,307,9,10],[357,530,11,10],[215,705,9,10],[0,770,6,10],
    [-210,714,5,10],[-363,557,6,10]
  ]:mountain?[
    [-392,320,78,7.2],[-397,126,93,7.4],[-392,-40,101,7.6],[-276,-199,115,7.3],
    [-318,-349,136,7.1],[-197,-451,158,7.7],[-31,-392,171,7.4],[63,-258,163,7],
    [176,-369,155,7.5],[356,-397,151,7.5],[454,-246,148,7.5],[341,-94,121,7.1],
    [195,-43,105,7],[223,89,90,7.3],[401,144,68,7.5],[431,311,54,7.6],
    [275,425,45,7.7],[79,394,40,7.2],[-16,228,44,7.1],[-164,238,53,7.3],
    [-200,417,67,7.3],[-344,440,74,7.5]
  ]:[
    [-211,205,22,6],[-210,135,29,7],[-210,55,47,5.4],
    [-210,9,60,4.0],[-160,-27,63,5.3],[-181,-69,62,5.1],
    [-239,-88,48,4],[-239,-161,34,4.3],[-199,-195,30,4.9],
    [-211,-245,33,5.4],[-116,-239,44,4.4],[-72,-221,47,4.1],
    [-68,-180,50,5.5],[-108,-168,55,5.4],[-159,-137,72,4.1],
    [-151,-85,86,4.2],[-103,-78,92,5.4],[-60,-137,100,4.2],
    [-33,-215,118,4.4],[11,-248,128,5.8],[44,-205,133,5.8],
    [-18,-123,118,4.3],[-14,-79,111,5.4],[35,-85,106,5.5],
    [108,-227,136,4],[158,-249,144,5.1],[232,-236,147,5.6],
    [238,-184,140,5.45],[132,-155,118,4.1],[112,-115,109,5.5],
    [166,-83,102,5.2],[228,-109,109,4],[258,-75,110,4.9],
    [233,-24,97,4.1],[258,44,80,4.3],[215,96,68,5.2],
    [139,103,66,4.1],[86,50,76,4.1],[145,-9,91,5.5],
    [102,-45,92,5.4],[20,-10,76,4],[2,46,67,5.25],
    [81,132,38,4],[90,210,25,4.7],[12,253,17,5.45],
    [-33,217,13,4.15],[-26,146,15,3.9],[-69,79,32,4.8],
    [-115,90,37,5.2],[-137,150,24,4.05],[-122,219,13,4.2],
    [-173,259,12,5.3],[-211,235,17,6]
  ];
  const points=[], N=nodes.length;
  let length=0;
  for(let j=0;j<=N*160;j++){
    let i=Math.floor(j/160),t=j/160-i,u=1-t;
    const c=a=>(nodes[i%N][a]*u*u*u+nodes[(i+1)%N][a]*(4-6*t*t+3*t*t*t)+nodes[(i+2)%N][a]*(1+3*t+3*t*t-3*t*t*t)+nodes[(i+3)%N][a]*t*t*t)/6;
    let x=c(0),z=c(1),y=c(2),last=points[j-1];
    if(j)length+=Math.hypot(x-last.x,z-last.z);
    points.push({x,y,z,s:length,half:c(3)});
  }
  const L=Math.round(length), path=[];
  for(let n=0,j=0;n<L;n++){
    let s=n*length/L;
    while(points[j+1].s<s) j++;
    let a=points[j],b=points[j+1],f=(s-a.s)/(b.s-a.s);
    let x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f,z=a.z+(b.z-a.z)*f;
    const start=Math.min(n,L-n);
    let half=a.half+(b.half-a.half)*f;
    let ramp=Math.max(0,Math.min(1,(start-43)/55));
    if(!id)half=7+(half-7)*ramp*ramp*(3-2*ramp);
    if(!id&&(Math.abs(n-100)<42 || Math.abs(n-320)<45)) {
      let dist=Math.min(Math.abs(n-100),Math.abs(n-320));
      let weight=.5+.5*Math.cos(Math.PI*dist/(n<200?42:45));
      half+=(3.95-half)*weight;
    }
    const vista=beach?-1:mountain?(z>280||x>310||z< -309||x< -361?-1:(Math.abs(x)<250&&Math.abs(z)<300?1:0)):(x<-199&&z>183 || z<-217&&x<-108 || x>154&&z<-169 || z>229 || x>207&&z>53)?-1:0;
    path.push({x,y,z,half,vista});
  }
  for(let i=0;i<L;i++){
    const a=path[(i+L-1)%L], b=path[(i+1)%L],p=path[i], t=Math.hypot(b.x-a.x,b.z-a.z);
    p.tx=p.rz=(b.x-a.x)/t;p.tz=(b.z-a.z)/t;p.rx=-p.tz;p.grade=(b.y-a.y)/t;
  }
  for(let i=0;i<L;i++){
    let a=path[(i+L-2)%L],b=path[(i+2)%L];
    path[i].k=Math.atan2(a.tx*b.tz-a.tz*b.tx,a.tx*b.tx+a.tz*b.tz)/4;
  }
  function sample(s){
    s=(s%L+L)%L;
    const i=s|0, a=path[i],b=path[(i+1)%L],f=s-i, g=1-f;
    return {x:a.x*g+b.x*f,y:a.y*g+b.y*f,z:a.z*g+b.z*f,tx:a.tx*g+b.tx*f,tz:a.tz*g+b.tz*f,rx:a.rx*g+b.rx*f,rz:a.rz*g+b.rz*f,grade:a.grade*g+b.grade*f,k:a.k*g+b.k*f,half:a.half*g+b.half*f,vista:a.vista};
  }
  function halfAt(s){
    s=(s%L+L)%L;
    const i=s|0;
    return path[i].half+(path[(i+1)%L].half-path[i].half)*(s-i);
  }
  function district(s){
    const part=((s%L)+L)%L/L;
    return zones[part<.20?0:part<.39?1:part<.60?2:part<.81?3:4];
  }
  // Candidate lists for terrain and set dressing. A point in a cell is
  // never more than a cell diagonal farther from the nearest spline sample.
  const cells=new Map();
  function candidates(x,z){
    const a=Math.floor(x/36),b=Math.floor(z/36),key=a*10007+b;
    if(cells.has(key))return cells.get(key);
    const X=a*36+18,Z=b*36+18;
    let low=Infinity,idx=[];
    for(let i=0;i<L;i+=6){
      const p=path[i],d=(p.x-X)**2+(p.z-Z)**2;
      if(d<low)low=d;
    }
    const limit=(Math.sqrt(low)+52)**2;
    for(let i=0;i<L;i+=6){
      const p=path[i];
      if((p.x-X)**2+(p.z-Z)**2<limit)idx.push(i)
    }
    cells.set(key,idx);return idx
  }
  function nearest(x,z){
    let ds=1e20,s=0;
    for(let i of candidates(x,z)){
      let p=path[i],dx=x-p.x,dz=z-p.z,r=dx*dx+dz*dz;
      if(r<ds){ds=r;s=i}
    }
    let p=path[s];s+=Math.max(-4,Math.min(4,(x-p.x)*p.tx+(z-p.z)*p.tz));
    p=sample(s);
    return {s:(s+L)%L,dist:Math.hypot(x-p.x,z-p.z)};
  }
  function ground(x,z){
    const n=nearest(x,z),p=sample(n.s);
    if(id){
      const edge=Math.max(0,n.dist-p.half-2.4),side=Math.sign((x-p.x)*p.rx+(z-p.z)*p.rz);
      if(beach){
        if(side>0)return p.y-.68+Math.min(1,edge/35)*(5-p.y);
        const sand=3.95-edge*.076+Math.sin(n.s/49)*.24;
        return (p.y-.65)+(sand-p.y+.65)*Math.min(1,edge/11);
      }
      const down=p.vista===side;
      const rise=down?-1.1:.61+Math.sin(n.s/35)*.14;
      const base=p.y-.68+Math.max(0,edge-2)*rise;
      const far=26+35*(Math.sin(x*.023)+Math.cos(z*.017))+19*Math.sin(x*.053+z*.04);
      let t=Math.min(1,Math.max(0,edge-22)/65);t*=t*(3-2*t);
      return base+(far-base)*t;
    }
    const slope=Math.max(-0.72,Math.min(0.42,(x-p.x)*0.013-(z-p.z)*0.006));
    let a=Math.max(0,n.dist-p.half-2.5), h=p.y-.46 + a*slope;
    let base=65+x*.226-z*.19+Math.sin(x*.06+z*.033)*3;
    let w=Math.min(1, a/44);w=w*w*(3-2*w);
    if(x<-216)base=Math.min(base,43+(x+216)*.48);
    if(z>240)base=Math.min(base,20-(z-240)*.56);
    return h+(base-h)*w;
  }
  const bounds=path.reduce((b,p)=>[Math.min(b[0],p.x),Math.min(b[1],p.z),Math.max(b[2],p.x),Math.max(b[3],p.z)],[Infinity,Infinity,-Infinity,-Infinity]);
  return {id,name,bounds,length:L,width:beach?20:mountain?15:14,sample,nearest,ground,halfAt,district};
}
