function makeHud(el,track){
  const g=el.getContext('2d'),cream='#fffaf1',lime='#d6ff32',cyan='#5de8ff',dark='#0c1022';
  const path=new Path2D(),project=mapProjector(track),start=project(0);
  for(let s=0;s<track.length;s+=4){
    let p=project(s);if(s)path.lineTo(p.x,p.z);else path.moveTo(p.x,p.z)
  }
  const finish=project(track.length);
  if(track.open)path.lineTo(finish.x,finish.z);
  else path.closePath();
  // A route contains hundreds of segments. Rasterize the static base once.
  const base=document.createElement('canvas');
  base.width=base.height=432;
  const route=base.getContext('2d');
  route.translate(216,216);
  route.scale(.8,.8);
  route.lineJoin='round';route.lineCap='round';
  route.lineWidth=29;route.strokeStyle='#0a0c19b8';route.stroke(path);
  route.strokeStyle='#ffffffd9';route.lineWidth=13;route.stroke(path);
  const mapPosition=s=>project(track.open?Math.min(track.length,Math.max(0,s)):s);
  function shadow(blur=6){
    g.shadowColor=blur?'#08091a99':'transparent';g.shadowBlur=blur;g.shadowOffsetY=blur>0?2:0
  }
  function text(s,x,y,size,color=cream,align='left',face=0,lean=false){
    g.save();g.translate(x,y);if(lean)g.transform(1,0,-.13,1,0,0);
    g.font=(face===0?'900 ':face===1?'800 ':'700 ')+size+'px '+(face===1?'Barlow':'BCond');
    g.textBaseline='alphabetic';g.textAlign=align;g.fillStyle=color;g.fillText(s,0,0);g.restore()
  }
  function plate(x,y,w,h,c,lean=.14){
    g.beginPath();g.moveTo(x+lean*h,y);g.lineTo(x+w+lean*h,y);g.lineTo(x+w,y+h);g.lineTo(x,y+h);g.closePath();g.fillStyle=c;g.fill()
  }
  function dot(x,y,r,c){
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill();g.lineWidth=6;g.strokeStyle='#101320';g.stroke()
  }
  function map(c,x,y,r,accent){
    g.save();g.translate(x,y);g.scale(r/540,r/540);
    g.lineJoin='round';g.lineCap='round';
    g.drawImage(base,-270,-270,540,540);
    g.beginPath();let p=mapPosition(c.s);
    const visible=track.open?Math.min(300,track.length-c.s):260;
    g.moveTo(p.x,p.z);
    for(let j=4;j<visible;j+=9){
      const q=mapPosition(c.s+j);
      g.lineTo(q.x,q.z);
    }
    g.lineWidth=15;g.strokeStyle=accent;g.stroke();
    if(track.open)dot(start.x,start.z,15,lime);
    g.fillStyle=dark;g.fillRect(finish.x-18,finish.z-18,36,36);
    g.fillStyle=cream;g.fillRect(finish.x-18,finish.z-18,18,18);g.fillRect(finish.x,finish.z,18,18);
    for(let i=game.cars.length-1;i>=0;i--){
      let o=game.cars[i];if(c===o)continue;
      let a=mapPosition(o.s);dot(a.x,a.z,i<options.players?20:13,i<options.players?(i?cyan:lime):'#ff674e')
    }
    g.translate(p.x,p.z);g.rotate(Math.atan2(p.tz,p.tx)+c.yaw);
    g.beginPath();g.moveTo(37,0);g.lineTo(-21,-24);g.lineTo(-10,0);g.lineTo(-21,24);g.closePath();
    g.fillStyle=accent;g.fill();g.strokeStyle=dark;g.lineWidth=7;g.stroke();g.restore()
  }
  function warning(c,x,y){
    if(c.gear<0||c.finished||c.speed<13)return;
    let d=0,k=0;
    const ahead=Math.min(track.open?track.length-c.s:140,c.speed*2.6+18);
    const cornerLimit=Math.max(.0068,13*c.spec.grip/(c.speed*c.speed));
    for(let i=9;i<ahead;i+=5){
      const bend=track.sample(c.s+i).k;
      if(Math.abs(bend)>cornerLimit){d=i;k=bend;break}
    }
    if(!d)return;
    for(let i=d+5;i<d+35;i+=5){
      const b=track.sample(c.s+i).k;
      if(Math.abs(b)>Math.abs(k))k=b;
    }
    const hot=c.speed*c.speed*Math.abs(k)>20*c.spec.grip;
    g.save();g.translate(x,y);let color=hot?'#ff694b':'#ffda48';
    plate(-58,-20,112,41,'#0c1022cd');
    plate(-58,-20,42,41,color);g.save();g.translate(-34,0);g.scale(Math.sign(k),1);
    g.beginPath();g.moveTo(-8,11);g.lineTo(-8,0);g.quadraticCurveTo(-8,-5,-2,-5);g.lineTo(9,-5);g.moveTo(2,-12);g.lineTo(9,-5);g.lineTo(2,2);g.lineWidth=4;g.strokeStyle=dark;g.stroke();g.restore();
    text(d<=14?'ŞİMDİ':Math.round(d/5)*5+' m',19,7,20,cream,'center',1);
    g.restore()
  }
  // Compact overhead radar for the blind spots in each player's own view.
  function proximity(c,x,y,accent){
    if(c.finished||countdown>0||game.cars.length<2)return;
    let active=false;
    for(const other of game.cars){
      if(other===c||other.finished)continue;
      const ds=game.signedDistance(other.s-c.s);
      if(ds< -18||ds>9)continue;
      if(!active){
        g.save();g.translate(x,y);active=true;
        plate(-54,-34,102,91,'#090e21ab',.06);
        g.fillStyle='#ffffff36';
        g.fillRect(-1,-29,2,78);
        g.fillRect(-45,-1,90,2);
        g.fillStyle=accent;g.fillRect(-5,-9,10,18);
      }
      const offset=other.d-c.d;
      g.save();
      g.translate(clamp(offset*4.7,-44,44),-ds*2.64);g.rotate(other.yaw);
      g.fillStyle=Math.abs(ds)<4.8&&Math.abs(offset)<3.6?'#ff674e':other.id<options.players?(other.id?cyan:lime):cream;
      g.fillRect(-4,-7,8,14);
      g.restore();
    }
    if(active)g.restore();
  }
  function pane(i,x,y,width,height){
    const c=game.cars[i],accent=i?cyan:lime,wide=width/height>2.48;
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,width,height);g.clip();
    let scale=Math.min(width/626,height/(wide?515:744));
    const w=width/scale,h=height/scale,m=wide?24:26;
    g.scale(scale,scale);
    let grad=g.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#070e2190');grad.addColorStop(.19,'#080e1e00');grad.addColorStop(.72,'#080e1e00');grad.addColorStop(1,'#090a19a8');
    g.fillStyle=grad;g.fillRect(0,0,w,h);
    if(c.boost>.03){
      g.save();g.globalAlpha=c.boost*.32;g.strokeStyle='#d6f9ff';
      for(let j=0;j<28;j++){
        const edge=j%2?w:0,ey=((j*.4817)%1)*h;
        const t=(j*.372+simTime*(1.55+(j%4)*.19))%1;
        const a=t*.26+.74,b=a+.036+(j%3)*.018;
        g.lineWidth=j%3+1;g.beginPath();
        g.moveTo(w*.5+(edge-w*.5)*a,h*.44+(ey-h*.44)*a);
        g.lineTo(w*.5+(edge-w*.5)*b,h*.44+(ey-h*.44)*b);g.stroke();
      }
      g.restore()
    }
    if(c.wallHit>.02){
      const edge=c.wallSide>0?w:0;
      const light=g.createLinearGradient(edge,0,edge-c.wallSide*Math.min(w*.22,175),0);
      light.addColorStop(0,'rgba(255,113,44,'+c.wallHit*.51+')');light.addColorStop(1,'rgba(255,100,33,0)');
      g.fillStyle=light;g.fillRect(0,0,w,h)
    }else if(c.hit>.1){g.strokeStyle='rgba(255,69,30,'+c.hit*.56+')';g.lineWidth=20;g.strokeRect(0,0,w,h)}
    let xx=m-2,yy=wide?19:27;
    plate(xx,yy,56,37,accent);text('P'+(i+1),xx+28,yy+28,28,dark,'center',0,true);
    if(options.mode!==2&&game.cars.length>1){
      plate(xx+56,yy,88,37,'#101227df');
      text(c.place,xx+80,yy+29,30,cream,'center',0,true);
      text('/ '+game.cars.length,xx+117,yy+27,22,'#e5deec','center',2,true)
    }
    shadow(5);
    if(track.open){
      const left=Math.ceil(clamp(track.length-c.s,0,track.length));
      text(left?left+' m  KALDI':'FİNİŞ',w-m,yy+20,22,accent,'right',1);
      g.fillStyle='#0c102299';g.fillRect(w-m-159,yy+62,159,5);
      g.fillStyle=accent;g.fillRect(w-m-159,yy+62,159*(1-left/track.length),5);
    }else text(options.mode===2?'SERBEST':'TUR  '+c.lap+' / '+options.laps,w-m,yy+20,22,accent,'right',1);
    text(format(c.time),w-m,yy+52,32,cream,'right',2,true);
    if(options.mode===1||c.driftScore>0)text('DRİFT  '+c.driftScore,xx+3,yy+62,18,cream,'left',1);
    if(c.lastLap&&c.time-c._lapStart<3&&!c.finished)text('SON TUR  '+format(c.lastLap),w-m,yy+77,16,accent,'right',1);
    shadow(0);
    if(c.v*Math.cos(c.yaw)-c.lateral*Math.sin(c.yaw)<-3&&!c.finished){
      plate(w/2-80,66,160,39,'#ff6847');text('TERS YÖN',w/2,94,24,dark,'center',0,true)
    }else if(countdown<-.85&&!c.combo)warning(c,w/2,wide?77:100);
    if(c.combo>0){
      let n=Math.round(c.combo);
      let y0=wide?80:107;shadow(6);
      text('+'+n,w/2,y0,51,accent,'center',0,true);text('DRİFT  '+Math.round(Math.abs(c.drift)/deg)+'°',w/2,y0+22,16,cream,'center',1);
      shadow(0);
    }
    let size=wide?128:two()?139:160;
    map(c,m+size/2,h-m-size/2,size,accent);
    proximity(c,w/2-16,h-m-58,accent);
    shadow(5);text(track.district(Math.max(0,c.s)),m+size/2,h-m-size-8,18,cream,'center',2,true);shadow(0);
    let u=w-m,v=h-m-19;
    g.save();g.translate(u,v);g.transform(1,0,-.15,1,0,0);
    shadow(5);text(Math.round(c.speed*3.6),-69,-32,wide?65:81,cream,'right');
    text('KM/SA',-9,-33,15,cream,'right',1);shadow(0);
    plate(-60,-91,48,37,accent,0);text(c.gear<0?'R':c.gear,-36,-62,31,dark,'center');
    for(let k=0;k<23;k++){
      g.fillStyle=k<c.rpm/7600*23?(k>18?'#ff664d':accent):'#ffffff52';
      g.fillRect(-205+k*8.4,-18,6.35,13)
    }
    const fuel=c._boostLock?'#ffac62':c.boosting?'#d8ffff':cyan;
    plate(-205,1,192,20,'#101328c9',0);
    text('NİTRO',-199,16,15,fuel,'left',0);
    g.fillStyle='#435063';g.fillRect(-154,6,136,10);
    if(c.boosting){g.shadowBlur=9;g.shadowColor=cyan}
    g.fillStyle=fuel;g.fillRect(-154,6,136*c.nitro,10);
    g.shadowBlur=0;g.fillStyle='#0c1325';
    for(let j=1;j<3;j++)g.fillRect(-154+j*136/3,6,2,10);
    g.restore();
    if(c.finished){
      plate(w*.5-142,h*.29-36,276,68,'#0f1021de');text('FİNİŞ   '+c.place+'.',w*.5,h*.29+15,51,accent,'center',0,true);
      shadow();text('Diğer oyuncu bekleniyor',w*.5,h*.29+58,18,cream,'center',1);shadow(0);
    }else if(countdown>-.82){
      let go=countdown<=0,number=go?'GAZLA!':Math.ceil(countdown);
      let s=1+.17*(Math.max(0,countdown-Math.floor(countdown)))**4;
      g.save();g.translate(w/2,h*(wide?.44:.375));g.scale(s,s);
      shadow(9);text(number,0,36,go?86:132,go?accent:cream,'center',0,true);shadow(0);
      if(!go){
        for(let j=0;j<3;j++)plate(-45+j*31,54,26,6,j>=number?'#ffffff59':accent);
        const help=mapped[i]?'RT  ·  GAZ      A  ·  EL FRENİ      LB  ·  NİTRO':i?'↑  ·  GAZ      SAĞ SHIFT  ·  EL FRENİ      O  ·  NİTRO':'W  ·  GAZ      BOŞLUK  ·  EL FRENİ      SOL SHIFT  ·  NİTRO';
        plate(-210,77,420,33,'#0b1021ce');text(help,1,100,15,cream,'center',1)
      }
      g.restore()
    }
    g.restore()
  }
  return function(){
    g.clearRect(0,0,W,H);
    let w=cut()?W/2:W, h=two()&&!cut()?H/2:H;
    for(let i=0;i<options.players;i++)pane(i,cut()?w*i:0,two()&&!cut()?h*i:0,w,h);
    if(two()){g.fillStyle='#0d1121';if(cut())g.fillRect(w-2,0,4,H);else g.fillRect(0,h-2,W,4)}
  }
}
