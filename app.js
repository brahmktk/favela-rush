'use strict';
const $=id=>document.getElementById(id),view=$('view'),hud=$('hud'),T=THREE;
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),deg=Math.PI/180;
const options={course:0,players:2,mode:0,laps:2,difficulty:1,quality:0,layout:0,manual:false,sound:true,music:false,vibration:true,dead:.12,swap:false};
let record={};try{Object.assign(options,JSON.parse(localStorage.getItem('fr-prefs3')||'{}'));record=JSON.parse(localStorage.getItem('fr-times4')||'{}')}catch{}
function save(){try{localStorage.setItem('fr-prefs3',JSON.stringify(options));localStorage.setItem('fr-times4',JSON.stringify(record))}catch{}}
const levels=['KOLAY','NORMAL','ZOR','USTA','EFSANE','ZİRVE'];
const tracks=[0,1,2,3].map(createTrack);
const modeKeys=['race','drift','free','sprint'];
const modes=['SOKAK YARIŞI','DRİFT MÜCADELESİ','SERBEST SÜRÜŞ','YOL YARIŞI'];
// Keep saved mode numbers from 1.3 while grouping the two grid races together.
const modeOrder=[0,3,1,2];
const hasRivals=()=>options.mode===0||options.mode===3;
if(!modeOrder.includes(options.mode))options.mode=0;
if(!levels[options.difficulty])options.difficulty=1;
if(![0,1,2].includes(options.course))options.course=0;
let track=tracks[options.mode===3?3:options.course],mapBusy=false;
const carColors=[0xffab07,0x16d8f3,0xff3454,0x9350ff,0xaff238,0xffffff];
const sound=createAudio(),keys=new Set();
const cameras=[new T.PerspectiveCamera(58,1,.1,920),new T.PerspectiveCamera(58,1,.1,920)];
let scene,renderer,world,models,fx,hudDraw,game,state='loading',page='',parentPage='',countdown=0;
let manualCam=[0,0],spin=[],camData=[],physical=[],mapped=[],lastPads=new Map(),prevPadText='',padsNow=[],vibTime=[0,0],activeNav=null;
let W=0,H=0,quality=1,simTime=0,cumulative=0,perfTime=0,perfFrames=0,clock=0,latest=0;
let spareTime=0;
const isPlaying=()=>state==='go'||state==='count';
const two=()=>options.players===2;
const cut=()=>two()&&options.layout===0;
function format(sec){
  if(!Number.isFinite(sec)||sec<0)return '--:--.---';
  let ms=Math.round(sec*1000);
  return String(Math.floor(ms/60000)).padStart(2,0)+':'+String((ms/1000|0)%60).padStart(2,0)+'.'+String(ms%1000).padStart(3,0)
}
function beginQuality(){
  quality=two()?.86:1;
  spareTime=perfTime=perfFrames=0;
  resize();
}
function adaptQuality(frameTime){
  if(options.quality!==0)return;
  perfTime+=Math.min(frameTime,.1);
  perfFrames++;
  if(perfTime<1.05)return;
  const fps=perfFrames/perfTime;
  const previous=quality;
  // Back off quickly on sustained slow frames. Raise resolution only after
  // several stable windows, so the buffer stays put in a busy corner.
  spareTime=fps>56?spareTime+perfTime:0;
  if(fps<45)quality=Math.max(.60,quality-(fps<32?.13:.065));
  else if(spareTime>5&&quality<1){quality=Math.min(1,quality+.05);spareTime=0}
  if(previous!==quality)resize();
  perfTime=perfFrames=0;
}
function resize(){
  W=window.innerWidth;H=window.innerHeight;
  const max=[1360*790,960*560,1600*960,2048*1200][options.quality];
  let r=Math.min(devicePixelRatio,Math.sqrt(max/(W*H)))*(options.quality===0?quality:1);
  let w=Math.max(2,Math.round(W*r/2)*2),h=Math.max(2,Math.round(H*r/2)*2);
  if(view.width!==w||view.height!==h)renderer.setSize(w,h,false);
  const pixelScale=Math.min(options.quality===1?1:1.5,devicePixelRatio,Math.sqrt(2100000/(W*H)));
  const hw=Math.round(W*pixelScale),hh=Math.round(H*pixelScale);
  if(hud.width!==hw||hud.height!==hh){hud.width=hw;hud.height=hh}
  hud.getContext('2d').setTransform(hud.width/W,0,0,hud.height/H,0,0);
}
function mapProjector(t){
  const [x1,z1,x2,z2]=t.bounds,scale=480/Math.max(x2-x1,z2-z1);
  return s=>{const a=t.sample(s);a.x=(a.x-(x1+x2)/2)*scale;a.z=(a.z-(z1+z2)/2)*scale;return a}
}
function routeSvg(t){
  const sample=mapProjector(t),start=sample(0);let path='';
  for(let j=0;j<t.length;j+=7){const a=sample(j);path+=(j?'L':'M')+Math.round(a.x)+' '+Math.round(a.z)}
  const end=sample(t.length);
  if(t.open)path+='L'+end.x+' '+end.z;
  else path+='Z';
  const finish=t.open?'<rect x="'+(end.x-23)+'" y="'+(end.z-23)+'" width="46" height="46" fill="#ff845e" stroke="#10121d" stroke-width="7"/>':'';
  return '<path d="'+path+'" fill="none" stroke="#fff" stroke-width="16" stroke-linejoin="round"/><circle cx="'+start.x+'" cy="'+start.z+'" r="27" fill="var(--route,#d6ff32)" stroke="#10121d" stroke-width="8"/>'+finish;
}
function disposeWorld(){
  models.forEach(m=>m.removeFromParent());
  const resources=new Set();
  scene.traverse(m=>{
    if(m.geometry)resources.add(m.geometry);
    if(m.material)for(let mat of [m.material].flat()){
      resources.add(mat);for(let v of Object.values(mat))if(v?.isTexture)resources.add(v);
    }
  });
  resources.forEach(r=>r.dispose());
  scene.clear();renderer.renderLists.dispose();
}
function loadWorld(){
  scene=new T.Scene();world=makeWorld(scene,track);
  models.forEach(m=>scene.add(m));
  fx=makeFx(scene,track);hudDraw=makeHud(hud,track);
  $('mini').innerHTML=routeSvg(track);
}
const km=t=>(t.length/1000).toFixed(2).replace('.',',')+' KM';
const recordKey=()=>['1.4',track.id,modeKeys[options.mode],track.open?1:options.laps].join('-');
function chooseTrack(id,mode=tracks[id].open?3:options.mode===3?0:options.mode){
  if(mapBusy)return;
  if(track.id===id){
    options.mode=mode;
    if(page)goBack();
    save();refreshHome();return;
  }
  const restoreMode=activeNav===$('mode');
  mapBusy=true;selectNav(null);$('modal').hidden=true;
  $('loadMsg').textContent=tracks[id].name+' hazırlanıyor…';$('loading').hidden=false;
  setTimeout(()=>{
    disposeWorld();
    options.mode=mode;track=tracks[id];
    if(!track.open)options.course=id;
    loadWorld();mapBusy=false;
    save();home();
    if(restoreMode)selectNav($('mode'));
  },35)
}
function init(){
  renderer=new T.WebGLRenderer({canvas:view,antialias:true,alpha:false,powerPreference:'high-performance',stencil:false});
  renderer.autoClear=true;renderer.setScissorTest(true);
  models=carColors.map((color,i)=>createCar(color,i));
  garageInit();loadWorld();
  resize();window.addEventListener('resize',resize);
  home();latest=performance.now();requestAnimationFrame(loop);
}
function renderView(camera,x,y,w,h){
  renderer.setViewport(x,y,w,h);renderer.setScissor(x,y,w,h);
  const detail=options.quality===1?.69:options.quality===0?quality:1;
  world(camera,detail);
  renderer.render(scene,camera)
}
function orient(model,p,d,yaw){
  model.position.set(p.x+d*p.rx,p.y+.019,p.z+d*p.rz);
  model.rotation.set(Math.atan(p.grade/(1-p.k*d)),Math.atan2(-p.tx,-p.tz),0,'YXZ');
  model.rotateY(-yaw)
}
function showcase(){
  let s=[64,83,719,3364][track.id],p=track.sample(s),m=models[0],cam=cameras[0],ar=W/H,phase=clock*.19;
  m.userData.setDistant(false);
  orient(m,p,0,-.08);
  m.userData.animate(-.23,0,0,0,0,clock,0);
  let dist=(7.16+.12*Math.sin(phase))*(ar<1.76?1.76/ar:1);
  let ang=.6+.082*Math.sin(phase),long=-dist*Math.cos(ang),side=dist*Math.sin(ang);
  cam.fov=38;cam.aspect=ar;
  cam.position.set(p.x+p.rx*side+p.tx*long,p.y+1.87+long*p.grade+.145*Math.cos(phase),p.z+p.rz*side+p.tz*long);
  cam.lookAt(p.x,p.y+.95,p.z);
  cam.setViewOffset(W,H,-W*.186,0,W,H);cam.updateProjectionMatrix();
  renderView(cam,0,0,view.width,view.height)
}
function showCars(dt){
  for(let c of game.cars){
    let p=track.sample(c.s),m=models[c.id];
    orient(m,p,c.d,c.yaw);
    spin[c.id]=(spin[c.id]+c.v/.343*dt)%6.2831853;
    const bump=c.wallHit*Math.sin(c._strike*26);
    const roll=clamp(c.latAccel*.0035-c.wallSide*bump*.051,-.094,.094);
    const pitch=clamp(c.accel*.0037-.018*bump,-.052,.035);
    m.userData.animate(c.steer,spin[c.id],Math.max(c.hand?1:0,c.brake),roll,pitch,simTime,c.throttle,c.boost)
  }
  if(dt>0)fx.update(dt,game.cars,models)
}
function follow(i,dt,ar){
  let c=game.cars[i],cam=cameras[i],m=models[i],p=track.sample(c.s);
  let controls=physical[i]||{},data=camData[i],style=manualCam[i],vel=c.speed;
  let back=controls.rear||false, look=back?Math.PI:(controls.look||0)*1.36;
  let yaw=back||style===2?c.yaw:c.yaw*.67-c.drift*(c._side?.38:.25);
  let angle=Math.atan2(p.tz,p.tx)+yaw;
  let a=1-Math.exp(-dt*11);
  if(!data||data.style!==style||data.back!==back||dt===0){
    data=camData[i]={style,back,angle,grade:p.grade,look,fov:57};
  }
  data.angle+=Math.atan2(Math.sin(angle-data.angle),Math.cos(angle-data.angle))*a;
  data.grade+=(p.grade-data.grade)*a;
  data.look+=(look-data.look)*(1-Math.exp(-dt*14));
  const f=data.angle+data.look,dx=Math.cos(f),dz=Math.sin(f);
  const hood=style===2&&!back;
  let reach=(style===1?5.65:7.65)+(ar<1.18?.68:0)+vel*.012;
  let height=(style===1?2.04:3.02)+vel*.006;
  let yAim=.92;
  if(hood){reach=-.76;height=1.285;yAim=1.03}
  else if(back){reach=5.8;height=2.12;yAim=1.1}
  let grade=data.grade/(1-p.k*c.d)*Math.cos(data.look);
  let x=m.position.x-dx*reach,z=m.position.z-dz*reach;
  // Keep the boom on the track side of the concrete wall through hairpins.
  let q=track.sample(c.s-reach*Math.cos(data.look+c.yaw));
  let away=(x-q.x)*q.rx+(z-q.z)*q.rz;
  let clip=away-clamp(away,.16-q.half,q.half-.16);x-=clip*q.rx;z-=clip*q.rz;
  // A single lateral kick followed by a short, damped return. The second
  // viewport has its own suspension, so a hit only affects its driver.
  const kick=c.wallHit*Math.sin(c._strike*26),rub=c.scrape*Math.sin(simTime*71);
  const shock=hood?.45:1;
  const lateral=shock*c.wallSide*(.18*kick+.014*rub);
  const bump=shock*(.076*kick+.012*rub+.042*Math.max(0,c.hit-c.wallHit)*Math.sin(simTime*43));
  cam.position.set(x+p.rx*lateral,m.position.y+height-grade*reach+bump,z+p.rz*lateral);
  let ahead=hood?13:style===1?4.65:4.4;
  let preview=back||hood||Math.abs(data.look)>.18?0:clamp(track.sample(c.s+9).k*18,-.8,.8);
  cam.lookAt(m.position.x+dx*ahead+p.rx*preview,m.position.y+yAim+grade*ahead,m.position.z+dz*ahead+p.rz*preview);
  cam.rotateZ(-.014*c.wallSide*kick*shock);
  let target=(hood?70:style===1?57:54)+Math.min(10,vel*.23)+Math.min(10,Math.max(0,(1.3-ar)*15))-(ar>2.25?9:0)+c.boost*6;
  data.fov+=(target-data.fov)*(dt?1-Math.exp(-dt*4):1);
  cam.clearViewOffset();cam.aspect=ar;cam.fov=data.fov;cam.updateProjectionMatrix();
  return cam;
}
function drawRace(dt){
  showCars(dt);
  let w=view.width/(cut()?2:1),h=view.height/(two()&&!cut()?2:1);
  for(let i=0;i<options.players;i++){
    const cam=follow(i,dt,w/h);
    for(const car of game.cars){
      const m=models[car.id],pos=m.position;
      const near=(pos.x-cam.position.x)**2+(pos.z-cam.position.z)**2;
      m.visible=car.id===i||(near<350*350&&(near>9||cam.position.y-pos.y>2.55));
      m.userData.setDistant(car.id!==i&&near>(options.quality===1?34:two()?44:56)**2);
    }
    renderView(cam,cut()?i*w:0,two()&&!cut()?(1-i)*h:0,w,h)
  }
  hudDraw()
}
function home(){
  if(state==='garage')garageExit();
  state='home';page='';selectNav(null);game=null;quality=1;resize();fx.clear();
  hud.getContext('2d').clearRect(0,0,W,H);
  $('home').hidden=false;$('modal').hidden=true;$('pauseBtn').hidden=true;
  models.forEach((m,i)=>m.visible=!i);
  sound.update(false);refreshHome();showcase();$('loading').hidden=true;
}
function refreshHome(){
  $('oneP').classList.toggle('chosen',!two());$('twoP').classList.toggle('chosen',two());
  $('modeName').textContent=modes[options.mode];
  $('play').firstChild.nodeValue=['YARIŞA BAŞLA','DRİFTE BAŞLA','SÜRÜŞE BAŞLA','YARIŞA BAŞLA'][options.mode];
  $('level').hidden=!hasRivals();
  $('levelName').textContent=levels[options.difficulty];
  $('trackName').textContent=track.name.toUpperCase();
  $('courseCount').textContent=track.open?'YOL YARIŞI':'PİST 0'+(track.id+1)+' / 03';
  $('courseInfo').textContent=km(track)+'  ·  '+(track.open?'A → B':options.mode===2?'SERBEST':options.laps+' TUR');
  $('bindings').innerHTML='<span><b>P1</b>　'+binding(0)+'</span>'+(two()?'<span><b class="p2">P2</b>　'+binding(1)+'</span>':'');
  $('volume').setAttribute('href',options.sound?'#speakers':'#muted')
}
function start(){
  if(mapBusy)return;
  if(state==='garage')garageExit();
  sound.init();save();keys.clear();page='';selectNav(null);
  $('home').hidden=$('modal').hidden=true;$('pauseBtn').hidden=false;
  game=createRace(track,options.players,options.laps,modeKeys[options.mode],options.difficulty,options.cars);
  for(const car of game.cars)fitCar(car.id,car);
  beginQuality();
  camData=[];spin=models.map(()=>0);physical=[];fx.clear();vibTime=[0,0];
  models.forEach((m,i)=>{m.visible=i<game.cars.length;m.userData.fxHit=0});
  state='count';countdown=3;simTime=cumulative=0;perfFrames=perfTime=0;latest=performance.now();
  sound.beep(false);drawRace(0)
}
function pause(){
  if(!isPlaying()||page)return;
  sound.update(false);keys.clear();openDialog('pause')
}
function resume(){
  page='';$('modal').hidden=true;$('pauseBtn').hidden=false;
  keys.clear();activeNav=null;latest=performance.now();resize();drawRace(0);
}
function finish(){
  state='results';sound.update(false);sound.win();
  const humans=game.cars.slice(0,options.players);
  let k=recordKey();
  let score=options.mode===1?Math.max(...humans.map(c=>c.driftScore)):Math.min(...humans.map(c=>c.time));
  if(!record[k]||(options.mode===1?score>record[k]:score<record[k]))record[k]=score;save();
  openDialog('results')
}
function goBack(){
  if(mapBusy)return;
  if(state==='garage')home();
  else if(page==='pause')resume();
  else if(page==='results')home();
  else if(page){
    if(state==='home'){page='';activeNav=null;$('modal').hidden=true;refreshHome()}
    else openDialog('pause')
  }else if(isPlaying())pause()
}
function openDialog(name,focus){
  let dlg=$('dialog');$('modal').hidden=false;$('pauseBtn').hidden=true;page=name;
  dlg.classList.toggle('wide',page==='help');dlg.classList.toggle('routes',page==='tracks');selectNav(null);
  const row=(id,label,val)=>'<button id="'+id+'" class="row">'+label+' <span>'+val+'</span></button>';
  const action=(id,label)=>'<button id="'+id+'" class="primary">'+label+'</button>';
  const yn=x=>x?'AÇIK':'KAPALI';
  let html='';
  if(name==='tracks'){
    const types=['ŞEHİR','SAHİL','DAĞ','YOL YARIŞI'],colors=['#d6ff32','#5de8ff','#ffae76','#caa6ff'];
    const notes=['Geniş yokuşlar ve birbirine bağlanan sokak virajları','Hızlı sahil düzlükleri ve kıvrılan koy yolları','Dağ geçitleri ve ritmik S virajları','Zirveyi aş ve göl kıyısındaki finişe ilk ulaş'];
    html='<h2>PİST SEÇ</h2><div class="tiles">'+tracks.map((t,i)=>
      '<button id="pick'+i+'" class="tile '+(i===track.id?'picked':'')+'" style="--route:'+colors[i]+'"><div><b>'+(t.open?'A → B':'0'+(i+1))+'</b>'+types[i]+'</div><svg viewBox="-285 -285 570 570">'+routeSvg(t)+'</svg><strong>'+t.name.toUpperCase()+'</strong><small>'+km(t)+(t.open?' · TEK ETAP':' · PİST')+'</small><p>'+notes[i]+'</p></button>').join('')+'</div>'+action('back','GERİ');
    focus='pick'+track.id;
  }else if(name==='help'){
    html='<h2>KONTROLLER</h2><table><tr><th>HAREKET</th><th>P1</th><th>P2</th><th>XBOX</th></tr>';
    for(let r of [['Gaz','W','↑','RT'],['Fren / geri','S','↓','LT'],['Direksiyon','A · D','← · →','Sol analog'],['El freni','Boşluk','Sağ Shift','A'],['Nitro','Sol Shift','O','LB'],['Kamera','C','K','B'],['Arkaya bak','V','L','RB'],['Aracı düzelt','R','P','View'],['Vites − / +','Q · E','J · I','X · Y'],['Duraklat','Esc','Esc','Menu']]){
      html+='<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>'
    }
    html+='</table><p>Kolu tanıtmak için herhangi bir tuşuna bas. İki kişilik oyunda tek kol varsayılan olarak P2’ye atanır.</p><p><b>Drift</b> için 60–90 km/sa hızla viraja gir. Gaz ve el frenini basılı tutarken viraja doğru çevir. Dönüşü daraltmak için direksiyonu biraz daha kır. Çıkışta el frenini bırakıp direksiyonu ortala. Kısa bir kontra da verebilirsin. Sert çarpışmalarda seri silinir.</p><p><b>Nitro</b> için viraj çıkışında aracı düzelt, gazla birlikte nitro tuşunu basılı tut. Depo zamanla dolar. Drift yaparak daha hızlı doldurabilirsin.</p>'+action('back','GERİ')
  }else if(name==='settings'){
    html='<h2>AYARLAR</h2>'+
      (state==='home'&&!track.open&&options.mode!==2?row('laps','Tur sayısı',options.laps+' TUR'):'')+
      (state==='home'&&hasRivals()?row('difficulty','Rakiplerin zorluğu',levels[options.difficulty]):'')+
      row('quality','Görüntü kalitesi',['OTOMATİK','PERFORMANS','DENGELİ','YÜKSEK'][options.quality])+
      (two()?row('layout','Bölünmüş ekran',cut()?'YAN YANA':'ALT ALTA')+row('swap','Tek kol ataması',options.swap?'P1':'P2'):'')+
      row('manual','Vites',options.manual?'MANUEL':'OTOMATİK')+
      row('dead','Analog ölü bölgesi','%'+Math.round(options.dead*100))+
      row('vibration','Kol titreşimi',yn(options.vibration))+
      row('sounds','Oyun sesi',yn(options.sound))+row('music','Müzik',yn(options.music))+action('back','KAYDET VE DÖN')
  }else if(name==='pause'){
    html='<h2>DURAKLATILDI</h2><p>'+track.name.toUpperCase()+'　 /　'+modes[options.mode]+'</p>'+action('resume','DEVAM ET')+row('restart','Baştan başla','↻')+row('guide','Kontroller','›')+row('config','Ayarlar','›')+row('quit','Ana menü','›')
  }else{
    let order=game.cars.slice().sort((a,b)=>a.place-b.place);
    let winner=order[0],metric=record[recordKey()];
    let title=winner.id<options.players?(two()?winner.name+' KAZANDI':'KAZANDIN!'):'YARIŞ BİTTİ';
    html='<h2>'+title+'</h2><table class="standings"><tr><th>SIRA</th><th>SÜRÜCÜ</th><th>ARAÇ</th><th>SÜRE</th><th>DRİFT</th></tr>';
    for(const c of order){
      const style=c.persona<0?'':'<small>'+driverStyles[c.persona]+'</small>';
      const result=c.finished?format(c.time):'+'+Math.ceil(game.distance-c.s)+' m';
      html+='<tr class="'+(c.id>=options.players?'':c.id?'friend':'you')+'"><td>'+c.place+'</td><td>'+c.name+style+'</td><td>'+c.spec.name+'</td><td>'+result+'</td><td>'+c.driftScore+'</td></tr>';
    }
    const label=track.open?'Etap rekoru':options.laps+' turluk kişisel rekor';
    html+='</table><p>'+label+'　'+(options.mode===1?metric+' puan':format(metric))+'</p>'+action('restart','TEKRAR YARIŞ')+row('quit','Ana menü','›')
  }
  dlg.innerHTML=html;
  const actions={pick0:()=>chooseTrack(0),pick1:()=>chooseTrack(1),pick2:()=>chooseTrack(2),pick3:()=>chooseTrack(3),back:goBack,resume,restart:start,guide:()=>openDialog('help'),config:()=>openDialog('settings'),quit:home};
  for(let b of dlg.querySelectorAll('button'))b.onclick=()=>{sound.click();if(actions[b.id])actions[b.id]();else change(b.id,1)};
  if(focus)selectNav($(focus))
}
function change(k,d){
  if(k==='mode'){
    const mode=modeOrder[(modeOrder.indexOf(options.mode)+d+modeOrder.length)%modeOrder.length];
    chooseTrack(mode===3?3:options.course,mode);
    return;
  }
  else if(k==='laps'){options.laps=1+(options.laps-1+d+5)%5}
  else if(k==='difficulty'){options.difficulty=(options.difficulty+levels.length+d)%levels.length}
  else if(k==='quality'){options.quality=(options.quality+4+d)%4;beginQuality()}
  else if(k==='layout'){options.layout=1-options.layout}
  else if(k==='dead'){let v=[.06,.09,.12,.16,.2,.25];options.dead=v[(v.indexOf(options.dead)+d+v.length)%v.length]}
  else if(k==='sounds'||k==='audio')options.sound=!options.sound;
  else if(k==='oneP'||k==='twoP')options.players=k==='oneP'?1:2;
  else options[k]=!options[k];
  save();updateMapping();refreshHome();
  if(page==='settings')openDialog('settings',k==='audio'?'sounds':k)
}
function full(){
  try{let p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();if(p)p.catch(()=>{})}catch{}
}
$('fullscreen').onclick=full;
$('oneP').onclick=$('twoP').onclick=e=>change(e.currentTarget.id);
$('mode').onclick=e=>change('mode',e.clientX&&e.clientX<$('mode').getBoundingClientRect().left+$('mode').offsetWidth*.3?-1:1);
$('play').onclick=start;
$('openGarage').onclick=garageOpen;
$('choose').onclick=$('course').onclick=()=>openDialog('tracks');
$('level').onclick=()=>change('difficulty',1);
$('audio').onclick=()=>change('audio');
$('help').onclick=()=>openDialog('help');
$('settings').onclick=()=>openDialog('settings');
$('pauseBtn').onclick=pause;
document.addEventListener('pointerdown',()=>{sound.init();sound.click();selectNav(null)});
window.addEventListener('blur',()=>{keys.clear();pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
function selectNav(b){
  activeNav?.classList.remove('nav');activeNav=b;
  if(b){b.classList.add('nav');b.scrollIntoView({block:'nearest'})}
}
function nav(action){
  if(action==='cancel'){goBack();return}
  if(!page&&state!=='home')return;
  let list=page?[...$('dialog').querySelectorAll('button')]:['oneP','twoP','mode','openGarage','choose','play','help','settings','level','audio','fullscreen'].map($).filter(b=>!b.hidden);
  let index=list.indexOf(activeNav);
  if(index<0)index=page?0:list.indexOf($('play'));
  let curr=list[index],d=action==='up'||action==='left'?-1:1;
  if(action==='ok'){curr.click();return}
  if(action==='left'||action==='right'){
    if(curr.id==='level'){change('difficulty',d);return}
    if(curr.id==='mode'||page==='settings'&&curr.id!=='back'){change(curr.id,d);selectNav($(curr.id));return}
    if(['oneP','twoP'].includes(curr.id)){change(two()?'oneP':'twoP',d);selectNav($(two()?'twoP':'oneP'));return}
  }
  selectNav(list[(index+d+list.length)%list.length])
}
function camNext(i){if(i<options.players){manualCam[i]=(manualCam[i]+1)%3;camData[i]=null}}
function reset(i){if(i<options.players){game.reset(i);camData[i]=null}}
const handled='KeyW KeyA KeyS KeyD KeyQ KeyE KeyC KeyV KeyR KeyK KeyL KeyP KeyI KeyJ KeyO ShiftLeft Space ArrowUp ArrowDown ArrowLeft ArrowRight ShiftRight Escape Enter KeyF KeyM'.split(' ');
window.addEventListener('keydown',e=>{
  let k=e.code;
  if(!handled.includes(k)||e.metaKey||e.altKey)return;
  e.preventDefault();if(e.repeat)return;
  sound.init();keys.add(k);
  if(k==='Escape'){goBack();return}
  if(k==='KeyF'){full();return}
  if(k==='KeyM'){change('audio');return}
  if(mapBusy)return;
  if(state==='garage'){garageKey(k);return}
  if(state==='home'||page){
    if(k==='Enter'&&document.activeElement?.matches('button:focus-visible')&&!activeNav){document.activeElement.click();return}
    const act={Enter:'ok',Space:'ok',ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}[k];
    if(act){sound.click();nav(act)}
  }else if(isPlaying()){
    let i=two()?1:0;
    if(k==='KeyC')camNext(0);if(k==='KeyK')camNext(i);
    if(k==='KeyR')reset(0);if(k==='KeyP')reset(i);
  }
});
window.addEventListener('keyup',e=>keys.delete(e.code));
function binding(i){return (i?'Ok tuşları':'WASD')+(mapped[i]?' + Kol '+(mapped[i].index+1):'')}
function updateMapping(){
  mapped=[null,null];
  if(padsNow.length>=2&&two()){mapped[0]=padsNow[0];mapped[1]=padsNow[1]}
  else if(padsNow.length)mapped[two()&&!options.swap?1:0]=padsNow[0]
}
const button=(p,i)=>p?.buttons[i]?.value||0;
function poll(){
  try{padsNow=Array.from(navigator.getGamepads?.()||[]).filter(p=>p&&p.connected)}catch{padsNow=[]}
  let key=padsNow.map(p=>p.index).join('-')+'x';
  if(key!==prevPadText){
    if(prevPadText&&padsNow.length<mapped.filter(Boolean).length)pause();
    prevPadText=key;$('padState').textContent=padsNow.length?padsNow.length+' KOL BAĞLI':'KOL BEKLENİYOR';
    $('padStatus').classList.toggle('on',!!padsNow.length);
    for(let i of lastPads.keys())if(!padsNow.some(p=>p.index===i))lastPads.delete(i)
  }
  const changed=(mapped[0]?.index??-1)+'/'+(mapped[1]?.index??-1);
  updateMapping();
  if(changed!==(mapped[0]?.index??-1)+'/'+(mapped[1]?.index??-1))refreshHome();
  for(let p of padsNow){
    let last=lastPads.get(p.index),down=p.buttons.map(b=>b.pressed);
    down[12]||=p.axes[1]<-.64;down[13]||=p.axes[1]>.64;down[14]||=p.axes[0]<-.64;down[15]||=p.axes[0]>.64;
    lastPads.set(p.index,down);if(!last||mapBusy)continue;
    let tap=i=>down[i]&&!last[i];
    if(state==='garage'){
      const i=mapped.indexOf(p);
      if(i!==-1)garagePad(i,tap);continue
    }
    if(tap(9)){sound.init();if(page==='pause')resume();else if(!page&&state==='home')start();else if(!page)pause();continue}
    if(page||state==='home'){
      for(let [i,act] of [[0,'ok'],[1,'cancel'],[12,'up'],[13,'down'],[14,'left'],[15,'right']])if(tap(i)){sound.init();sound.click();nav(act);break}
    }else if(isPlaying()){
      let j=mapped.indexOf(p);if(j===-1)continue;
      if(tap(1))camNext(j);if(tap(8))reset(j)
    }
  }
}
function input(i){
  let p=mapped[i],has=k=>keys.has(k),k=(a,b)=>Number(i?has(b):has(a)||(!two()&&has(b)));
  let axis=n=>{let x=p?.axes[n]||0;return Math.sign(x)*Math.max(0,Math.abs(x)-options.dead)/(1-options.dead)};
  return {gas:Math.max(k('KeyW','ArrowUp'),button(p,7)),brake:Math.max(k('KeyS','ArrowDown'),button(p,6)),
    steer:k('KeyD','ArrowRight')-k('KeyA','ArrowLeft')||axis(0),hand:!!(k('Space','ShiftRight')||button(p,0)),
    shift:(k('KeyE','KeyI')||button(p,3))-(k('KeyQ','KeyJ')||button(p,2)),manual:options.manual,
    nitro:!!(k('ShiftLeft','KeyO')||button(p,4)),rear:k('KeyV','KeyL')||button(p,5),look:axis(2)}
}
function rumble(i,c){
  let a=mapped[i]?.vibrationActuator;
  if(!options.vibration||!a?.playEffect)return;
  const impulse=c.impactCounter!==c._rumbleCount&&c.hit>.13;
  c._rumbleCount=c.impactCounter;
  if(!impulse&&(simTime<vibTime[i]||c.hit<.2&&c.slip<.4&&c.scrape<.18))return;
  const ms=impulse?115:72;
  vibTime[i]=simTime+ms/1000;
  try{a.playEffect('dual-rumble',{startDelay:0,duration:ms,strongMagnitude:Math.min(1,c.hit*(impulse?1:.54)+.1*c.scrape),weakMagnitude:Math.min(1,c.slip*.2+c.hit+.35*c.scrape)}).catch(()=>{})}catch{}
}
function loop(now){
  requestAnimationFrame(loop);
  let raw=Math.max(0,(now-latest)/1000),dt=Math.min(.1,raw);latest=now;clock+=dt;
  poll();
  if(page||mapBusy){sound.update(false);return}
  if(state==='garage'){garageDraw(dt);return}
  if(state==='home'){
    showcase();
    sound.update(false);return
  }
  if(!isPlaying())return;
  physical=Array.from({length:options.players},(_,i)=>input(i));
  const prev=countdown;
  countdown-=dt;
  if(prev>0&&Math.ceil(prev)!==Math.ceil(countdown))sound.beep(countdown<=0);
  if(countdown<=0)state='go';
  if(state==='go'){
    cumulative+=prev>0?-countdown:dt;
    while(cumulative>=1/120){game.step(1/120,physical);cumulative-=1/120;simTime+=1/120}
    for(let i=0;i<options.players;i++)rumble(i,game.cars[i])
  }
  sound.update(true,game.cars,options.players);drawRace(dt);
  if(game.cars[0].finished&&(!two()||game.cars[1].finished)){finish();return}
  adaptQuality(raw);
}
Promise.all([document.fonts.load('900 60px BCond','FAVELA İŞ'),document.fonts.load('700 20px BCond','RİO'),document.fonts.load('800 18px Barlow','ÜÇ'),document.fonts.load('600 16px Barlow','Şehir')]).then(init).catch(err=>{
  console.error(err);$('loadMsg').textContent='3B görüntü başlatılamadı. Edge veya Chrome’da donanım hızlandırmayı açıp tekrar dene. '+err.message
});
