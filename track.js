function createTrack(id=0){
  const beach=id===1,mountain=id===2,open=id===3;
  const name=['Morro Alto','Costa Turbo','Serra Azul','Serra Livre'][id];
  const zones=[
    ['VILA SOL','SANTA LUZIA','MIRANTE','MORRO AZUL','BEIRA-MAR'],
    ['POSTO NOVE','IPANEMA','ARPOADOR','COPACABANA','LEME'],
    ['VALE VERDE','PEDRA ALTA','CASCATA','SERRA AZUL','LAGOA'],
    ['ALTO DA SERRA','PICO NORTE','PINHEIROS','BREJO','PORTO LUZ']
  ][id];
  // Spline controls in metres: x, z, elevation and drivable half-width.
  // The first and last triples on the open road are collinear. Its grid
  // and runoff can then follow the end tangents without a kink.
  const nodes=open?[
    [-424,573,129,8.6],[-424,420,136,8.6],[-424,267,143,8.6],
    [-302,138,163,7.9],[-417,-26,180,7.6],[-447,-202,179,7.5],
    [-347,-376,162,7.8],[-140,-437,149,8.2],[7,-323,136,7.9],
    [197,-425,139,8.3],[408,-360,124,8],[468,-203,110,7.6],
    [327,-91,101,7.7],[158,-158,92,8.2],[-25,-135,79,8.3],
    [-162,-193,73,7.9],[-241,-38,65,7.7],[-91,90,44,7.9],
    [64,-4,43,8.2],[228,55,51,7.9],[331,160,58,7.8],
    [195,308,75,7.9],[42,241,78,8.1],[-117,265,68,7.7],
    [-189,406,58,7.6],[-54,501,53,8.4],[127,501,48,8.4],[308,501,43,8.4]
  ]:beach?[
    [-400,360,6,10],[-400,151,6,10],[-400,-58,7,10],
    [-289,-232,17,9.5],[-414,-410,32,9],[-331,-611,36,8.9],
    [-134,-751,21,9.4],[94,-735,8,9.8],[248,-564,6,10],
    [420,-481,8,9.7],[486,-305,12,9.4],[374,-110,23,9.6],
    [190,40,32,8.8],[431,222,22,9.6],[422,462,9,10],
    [259,668,6,9.4],[75,695,7,9.1],[-98,542,15,9.2],
    [-259,663,11,9.7],[-417,589,7,10]
  ]:mountain?[
    [-392,320,78,7.2],[-397,126,93,7.4],[-392,-40,101,7.6],[-276,-199,115,7.3],
    [-318,-349,136,7.1],[-197,-451,158,7.7],[-31,-392,171,7.4],[63,-258,163,7],
    [176,-369,155,7.5],[356,-397,151,7.5],[454,-246,148,7.5],[341,-94,121,7.1],
    [195,-43,105,7],[223,89,90,7.3],[401,144,68,7.5],[431,311,54,7.6],
    [275,425,45,7.7],[79,394,40,7.2],[-16,228,44,7.1],[-164,238,53,7.3],
    [-200,417,67,7.3],[-344,440,74,7.5]
  ]:[
    [-252,273,18,8.5],[-252,138,28,8.5],[-252,3,43,8.5],
    [-312,-105,51,7.9],[-238,-222,62,7.8],[-119,-262,82,7.8],
    [5,-197,103,7.5],[112,-297,117,7.4],[278,-262,139,7.8],
    [317,-145,128,7.8],[182,-43,106,7.4],[253,51,92,7.5],
    [313,143,79,8.1],[201,262,60,7.9],[115,250,53,8],
    [16,111,70,7.7],[145,35,82,7.8],[67,-93,99,7.5],
    [-57,-88,91,7.9],[-150,-124,79,7.6],[-197,-8,62,7.3],
    [-99,62,57,7.9],[-51,212,36,8.1],[-124,303,24,8.2]
  ];
  const points=[], N=nodes.length,segments=open?N-3:N;
  let length=0;
  for(let j=0;j<=segments*160;j++){
    let i=Math.floor(j/160),t=j/160-i,u=1-t;
    const c=a=>(nodes[i%N][a]*u*u*u+nodes[(i+1)%N][a]*(4-6*t*t+3*t*t*t)+nodes[(i+2)%N][a]*(1+3*t+3*t*t-3*t*t*t)+nodes[(i+3)%N][a]*t*t*t)/6;
    let x=c(0),z=c(1),y=c(2),last=points[j-1];
    if(j)length+=Math.hypot(x-last.x,z-last.z);
    points.push({x,y,z,s:length,half:c(3)});
  }
  const L=Math.round(length), path=[];
  for(let n=0,j=0;n<L+(open?1:0);n++){
    let s=n*length/L;
    while(points[j+1].s<s) j++;
    let a=points[j],b=points[j+1],f=(s-a.s)/(b.s-a.s);
    let x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f,z=a.z+(b.z-a.z)*f;
    const half=a.half+(b.half-a.half)*f;
    let vista=0;
    if(beach)vista=-1;
    else if(mountain)vista=z>280||x>310||z< -309||x< -361?-1:(Math.abs(x)<250&&Math.abs(z)<300?1:0);
    else if(!open&&(x< -272||z< -246||x>270||z>235))vista=-1;
    path.push({x,y,z,half,vista});
  }
  const station=s=>open?Math.max(0,Math.min(L,s)):(s%L+L)%L;
  for(let i=0;i<path.length;i++){
    const a=path[station(i-1)], b=path[station(i+1)],p=path[i], t=Math.hypot(b.x-a.x,b.z-a.z);
    p.tx=p.rz=(b.x-a.x)/t;p.tz=(b.z-a.z)/t;p.rx=-p.tz;p.grade=(b.y-a.y)/t;
    if(open&&Math.abs(p.rz)>.45)p.vista=Math.sign(p.rz);
  }
  for(let i=0;i<path.length;i++){
    let a=path[station(i-2)],b=path[station(i+2)];
    path[i].k=Math.atan2(a.tx*b.tz-a.tz*b.tx,a.tx*b.tx+a.tz*b.tz)/4;
  }
  const roadStart=open?-96:0,roadEnd=open?L+240:L;
  function extension(p,s){
    return {...p,x:p.x+s*p.tx,y:p.y+s*p.grade,z:p.z+s*p.tz,k:0};
  }
  function sample(s){
    if(open){
      if(s<=0)return extension(path[0],s);
      if(s>=L)return extension(path[L],s-L);
    }else s=station(s);
    const i=s|0, a=path[i],b=path[station(i+1)],f=s-i, g=1-f;
    return {x:a.x*g+b.x*f,y:a.y*g+b.y*f,z:a.z*g+b.z*f,tx:a.tx*g+b.tx*f,tz:a.tz*g+b.tz*f,rx:a.rx*g+b.rx*f,rz:a.rz*g+b.rz*f,grade:a.grade*g+b.grade*f,k:a.k*g+b.k*f,half:a.half*g+b.half*f,vista:a.vista};
  }
  function halfAt(s){
    s=station(s);
    const i=s|0;
    return path[i].half+(path[station(i+1)].half-path[i].half)*(s-i);
  }
  function district(s){
    const part=station(s)/L;
    return zones[part<.20?0:part<.39?1:part<.60?2:part<.81?3:4];
  }
  // Candidate lists for terrain and set dressing. A point in a cell is
  // never more than a cell diagonal farther from the nearest spline sample.
  const cells=new Map(),anchors=[];
  for(let s=roadStart;s<roadEnd;s+=6)anchors.push({s,...sample(s)});
  function candidates(x,z){
    const a=Math.floor(x/36),b=Math.floor(z/36),key=a*10007+b;
    if(cells.has(key))return cells.get(key);
    const X=a*36+18,Z=b*36+18;
    let low=Infinity,idx=[];
    for(const p of anchors){
      const d=(p.x-X)**2+(p.z-Z)**2;
      if(d<low)low=d;
    }
    const limit=(Math.sqrt(low)+52)**2;
    for(const p of anchors){
      if((p.x-X)**2+(p.z-Z)**2<limit)idx.push(p)
    }
    cells.set(key,idx);return idx
  }
  function nearest(x,z){
    let ds=1e20,best;
    for(const p of candidates(x,z)){
      const dx=x-p.x,dz=z-p.z,r=dx*dx+dz*dz;
      if(r<ds){ds=r;best=p}
    }
    const offset=(x-best.x)*best.tx+(z-best.z)*best.tz;
    let s=best.s+Math.max(-4,Math.min(4,offset));
    s=open?Math.max(roadStart,Math.min(roadEnd,s)):station(s);
    const p=sample(s);
    return {s,dist:Math.hypot(x-p.x,z-p.z)};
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
  return {id,name,zones,open,roadStart,roadEnd,bounds,length:L,width:beach?20:mountain?15:16,sample,nearest,ground,halfAt,district};
}
