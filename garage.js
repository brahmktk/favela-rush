// A car is owned by its driver. The same instance moves between the workshop and the race.
const finishes=[0xffab07,0xff5921,0xff244a,0xff61b0,0x9250ff,0x235aff,0x16d8f3,0x07c28c,0xb7ec26,0xffffff,0x9098af,0x202337];
const parts=[
  ['body','Model',carSpecs.map(spec=>spec.name)],
  ['paint','Renk',['Mango','Turuncu','Kırmızı','Pembe','Mor','Mavi','Turkuaz','Nane','Limon','Beyaz','Gümüş','Gece']],
  ['rims','Jant',['Çift kollu','Bronz','Beş kollu','Türbin','Grafit','Aero']],
  ['wing','Spoiler',['Fabrika','Kanatsız','Dudak','GT','Çift katlı']],
  ['tint','Cam',['Fabrika','Füme','Buz mavisi','Kehribar']]
];
const bays=[],selection=[0,0],viewAngles=[-.99,.99];
let garageDirty=true;
function garageInit(){
  const old=options.cars;
  options.cars=[0,1].map(i=>{
    const config={};
    for(const [key,,values] of parts){
      const v=old?.[i]?.[key];
      config[key]=Number.isInteger(v)&&values[v]!==undefined?v:key==='paint'&&i?6:0
    }
    return config
  });
  fitCar(0);
  if(two())fitCar(1);
  $('gBack').onclick=home;$('gPlay').onclick=start;
  window.addEventListener('resize',()=>{garageDirty=true})
}
function fitCar(i,driver){
  const rival=driver&&i>=options.players;
  const cfg=rival?{body:driver.model,rims:driver.model,wing:0,tint:1}:options.cars[i];
  const hex=rival?carColors[1+driver.persona]:finishes[cfg.paint];
  const spec=[cfg.body,cfg.rims,cfg.wing,cfg.tint].join('-');
  const old=models[i],parent=old.parent;
  if(old.userData.spec!==spec){
    old.userData.dispose();
    models[i]=createCar(hex,i,cfg);
    models[i].userData.spec=spec;
    if(parent)parent.add(models[i]);
  }else if(old.userData.hex!==hex)old.userData.setPaint(hex);
  models[i].userData.hex=hex;
  garageDirty=true
}
function makeBay(i){
  const stage=new T.Scene(),cam=new T.PerspectiveCamera(23,2,.15,80);
  const accent=i?'#5de8ff':'#d6ff32';
  const tex=document.createElement('canvas');tex.width=1536;tex.height=768;
  const ctx=tex.getContext('2d'),bg=ctx.createLinearGradient(0,0,0,768);
  bg.addColorStop(0,'#101328');bg.addColorStop(.36,'#34405c');bg.addColorStop(.68,'#91a7bb');bg.addColorStop(1,'#1e2436');
  ctx.fillStyle=bg;ctx.fillRect(0,0,1536,768);
  ctx.save();ctx.transform(1,0,-.43,1,0,0);
  for(let j=-1;j<13;j++){
    const x=j*171;
    ctx.fillStyle='#060b1a2b';ctx.fillRect(x,0,165,540);
    ctx.fillStyle='#ffffff12';ctx.fillRect(x,0,3,540);
    for(let k=0;k<7;k++){
      ctx.fillStyle='#131a2a55';ctx.fillRect(x+23,405+k*9,118,4)
    }
  }
  for(let x of [180,223,266,1524,1567,1610]){
    ctx.fillStyle=accent+'bb';ctx.fillRect(x,0,18,512)
  }
  for(let x of [380,1450]){
    ctx.shadowBlur=34;ctx.shadowColor=accent;
    ctx.fillStyle=accent;ctx.fillRect(x,0,12,510);ctx.fillStyle='#efffff';ctx.fillRect(x+3,0,5,510)
  }
  ctx.restore();
  ctx.fillStyle='#111524';ctx.fillRect(0,352,1536,416);
  ctx.fillStyle='#fff';ctx.fillRect(0,357,1536,4);
  ctx.fillStyle=accent;ctx.fillRect(0,366,1536,5);
  const floor=ctx.createLinearGradient(0,372,0,768);
  floor.addColorStop(0,'#3e485f');floor.addColorStop(.36,'#181d32');floor.addColorStop(1,'#0b0d1c');
  ctx.fillStyle=floor;ctx.fillRect(0,372,1536,396);
  ctx.strokeStyle='#ffffff1a';ctx.lineWidth=2;ctx.beginPath();
  for(let j=-8;j<=8;j++){ctx.moveTo(768+j*116,372);ctx.lineTo(768+j*373,768)}
  for(let j=0;j<7;j++){let y=372+18*j+5*j*j;ctx.moveTo(0,y);ctx.lineTo(1536,y)}
  ctx.stroke();
  const bgTex=new T.CanvasTexture(tex);bgTex.colorSpace=T.SRGBColorSpace;
  stage.background=bgTex;
  stage.add(new T.HemisphereLight(0xfffbf6,0xa4b3da,2.05));
  function beam(x,y,z,color,strength){
    const sun=new T.DirectionalLight(color,strength);sun.position.set(x,y,z);stage.add(sun);
  }
  beam(-3,5,4,0xfff7e4,2.16);beam(5,2,-4,0xd8eeff,1.9);
  const flat=(g,m,y)=>{
    let obj=new T.Mesh(g,m);obj.rotation.x=-Math.PI/2;obj.position.y=y;stage.add(obj);
  };
  flat(new T.CircleGeometry(3.54,96),new T.MeshPhongMaterial({color:0x424963,specular:0x637292,shininess:8}),0);
  for(let [a,b,c] of [[3.44,3.49,accent],[3.27,3.28,0x8c99ba],[2.77,2.79,0x2d3448]]){
    flat(new T.RingGeometry(a,b,100),new T.MeshBasicMaterial({color:c}),.005)
  }
  for(let j=0;j<2;j++)flat(new T.RingGeometry(3.02,3.20,40,1,.53+Math.PI*j,1.35),new T.MeshBasicMaterial({color:accent}),.008);
  return {stage,cam};
}
function garageOpen(){
  if(state!=='home'||mapBusy)return;
  sound.init();sound.update(false);keys.clear();selectNav(null);page='';state='garage';
  $('home').hidden=true;$('garage').hidden=false;
  $('gCourse').textContent=track.name.toUpperCase();
  $('gInfo').textContent=km(track)+'　/　'+(hasRivals()?levels[options.difficulty]:modes[options.mode]);
  $('gPlay').firstElementChild.textContent=$('play').firstChild.nodeValue;
  $('bays').classList.toggle('solo',!two());$('bays').innerHTML='';
  for(let i=0;i<options.players;i++){
    if(!bays[i])bays[i]=makeBay(i);
    fitCar(i);selection[i]=0;
    const car=models[i];car.position.set(0,.025,0);car.visible=true;car.userData.setDistant(false);
    bays[i].stage.add(car);
    const bay=document.createElement('div');bay.className='bay p'+(i+1);bay.id='bay'+i;
    const ico=k=>'<svg><use href="#'+k+'"/></svg>';
    const row=([key,label,names],j)=>{
      const name='<span class="gLabel">'+label.toLocaleUpperCase('tr-TR')+'</span>';
      let inside='<div class="gSel"><button data-d="-1" aria-label="Önceki '+label+'">'+ico('left')+'</button><button class="gName" data-d="1"></button><button data-d="1" aria-label="Sonraki '+label+'">'+ico('right')+'</button></div>';
      if(j===1)inside='<div class="swatches">'+finishes.map((v,k)=>'<button class="swatch" data-color="'+k+'" aria-label="'+names[k]+'" title="'+names[k]+'" style="--chip:#'+v.toString(16).padStart(6,'0')+'"></button>').join('')+'</div>';
      return '<div data-j="'+j+'" class="gRow '+(j===0?'gModel':j===1?'gColor':'')+'">'+(j?name:'')+inside+'</div>';
    };
    const stats='<div class="gStats" aria-live="polite"></div>';
    bay.innerHTML='<div class="stage" id="stage'+i+'"><div class="bayTag"><b>P'+(i+1)+'</b><span></span></div><div class="dragTip">↔　DÖNDÜRMEK İÇİN SÜRÜKLE</div></div><div class="gRows">'+row(parts[0],0)+stats+parts.slice(1).map((part,j)=>row(part,j+1)).join('')+'</div>';
    $('bays').appendChild(bay);
    bay.querySelector('.gRows').onclick=e=>{
      const r=e.target.closest('.gRow'),btn=e.target.closest('button');
      if(!r)return;selection[i]=+r.dataset.j;
      if(btn)garageAdjust(i,+btn.dataset.d,btn.dataset.color);
      else highlight(i)
    };
    const area=$('stage'+i);
    let startX,startAngle;
    area.onpointerdown=e=>{
      area.setPointerCapture(e.pointerId);startX=e.clientX;startAngle=viewAngles[i]
    };
    area.onpointermove=e=>{
      if(!area.hasPointerCapture(e.pointerId))return;
      viewAngles[i]=startAngle+(e.clientX-startX)*6.28/area.clientWidth;
      garageDirty=true
    };
    highlight(i)
  }
  garageDirty=true;garageDraw(0)
}
function highlight(i){
  const bay=$('bay'+i),config=options.cars[i];
  const car=carSpecs[config.body];
  const stats=bay.querySelector('.gStats');
  if(stats.dataset.model!==String(config.body)){
    stats.dataset.model=config.body;
    const meter=(label,multiplier)=>{
      const percent=Math.round((multiplier-.8)*330);
      return '<div><span>'+label+'</span><i><b style="width:'+percent+'%"></b></i></div>';
    };
    stats.innerHTML='<strong>'+car.role+'</strong><div><span>Son hız</span><b>'+Math.round(193.75*car.speed)+' km/sa</b></div>'+
      meter('Kalkış',car.power)+meter('Yol tutuşu',car.grip)+meter('Çeviklik',car.agility);
  }
  bay.querySelectorAll('.gRow').forEach((r,j)=>{
    const [key,label,names]=parts[j],v=config[key];
    r.classList.toggle('active',selection[i]===j);
    if(j===1)r.querySelectorAll('.swatch').forEach((b,k)=>{
      b.classList.toggle('sel',k===v);b.setAttribute('aria-pressed',k===v?'true':'false')
    });
    else r.querySelector('.gName').textContent=names[v];
  })
}
function garageAdjust(i,d,color){
  const [key,,names]=parts[selection[i]],cfg=options.cars[i];
  cfg[key]=color!==undefined?Number(color):(cfg[key]+names.length+d)%names.length;
  fitCar(i);highlight(i);save()
}
function garageMove(i,d){
  selection[i]=(selection[i]+parts.length+d)%parts.length;
  highlight(i)
}
function garageKey(k){
  if(k==='Enter'){start();return}
  const i=two()&&k.startsWith('Arrow')?1:0;
  if(k==='KeyW'||k==='ArrowUp')garageMove(i,-1);
  else if(k==='KeyS'||k==='ArrowDown')garageMove(i,1);
  else if(k==='KeyA'||k==='ArrowLeft')garageAdjust(i,-1);
  else if(k==='KeyD'||k==='ArrowRight')garageAdjust(i,1);
  else if(k==='KeyQ'||k==='KeyE'||k==='KeyJ'||k==='KeyI'){
    const b=two()&&(k==='KeyJ'||k==='KeyI')?1:0;
    viewAngles[b]+=(k==='KeyQ'||k==='KeyJ')?-.38:.38;garageDirty=true
  }else return;
  sound.click()
}
function garagePad(i,tap){
  if(tap(9)){start();return}
  if(tap(1)){home();return}
  if(tap(12))garageMove(i,-1);
  else if(tap(13))garageMove(i,1);
  else if(tap(14))garageAdjust(i,-1);
  else if(tap(15)||tap(0))garageAdjust(i,1);
  else return;
  sound.click()
}
function garageDraw(dt){
  for(let i=0;i<options.players;i++){
    const x=mapped[i]?.axes[2]||0;
    if(Math.abs(x)>.18){viewAngles[i]+=dt*x*3;garageDirty=true}
    const tag=mapped[i]?'SOL ANALOG · SEÇİM　 SAĞ ANALOG · DÖNDÜR':i?'↑ ↓  SEÇ　 ← →  DEĞİŞTİR':'W S  SEÇ　 A D  DEĞİŞTİR';
    const el=$('bay'+i).querySelector('.bayTag span');if(el.textContent!==tag)el.textContent=tag;
  }
  if(!garageDirty)return;
  garageDirty=false;
  renderer.setClearColor(0x0c1020,1);renderer.setScissor(0,0,view.width,view.height);renderer.clear();
  for(let i=0;i<options.players;i++){
    const {stage,cam}=bays[i],car=models[i],b=$('stage'+i).getBoundingClientRect();
    const x=Math.round(b.left*view.width/W),y=Math.round((H-b.bottom)*view.height/H);
    const w=Math.round(b.width*view.width/W),h=Math.round(b.height*view.height/H);
    if(!w||!h)continue;
    cam.aspect=w/h;cam.fov=2*Math.atan(Math.max(1.57,3.23/cam.aspect)/8.7)/deg;
    cam.position.set(0,2.56,8.45);cam.lookAt(0,.77,0);cam.updateProjectionMatrix();
    car.rotation.set(0,viewAngles[i],0);car.userData.animate(-.12,0,0,0,0,0,0);
    renderer.setViewport(x,y,w,h);renderer.setScissor(x,y,w,h);renderer.render(stage,cam)
  }
}
function garageExit(){
  $('garage').hidden=true;keys.clear();save();
  for(let i=0;i<options.players;i++)scene.add(models[i]);
  renderer.setClearColor(0x000000,1);
}
