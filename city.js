// Morro streetscape. Generated once from a seed, batched by block, with a shared
// facade atlas. World-space light and local occlusion are baked into the vertices.
function buildCity(scene, track) {
  const beach=track.id===1,mountain=track.id===2||track.open,extra=beach||mountain;
  const {roadStart,roadEnd}=track;
  let seed=2284;
  function rnd() { seed=(Math.imul(1664525,seed)+1013904223)>>>0; return seed/4294967296 }
  const range=(a,b)=>a+rnd()*(b-a), pick=a=>a[Math.floor(rnd()*a.length)], TAU=Math.PI*2;
  const half=p=>p.half??track.width*.5;
  const canvas=document.createElement('canvas'); canvas.width=canvas.height=2048;
  const ctx=canvas.getContext('2d'), W=336,H=168, M=4;
  // Tiles are stroked a few px beyond their live UVs to preserve colour at a distance.
  const paint=['#ef9664','#ebc887','#5cbabb','#f6b836','#e1715e','#e5dece','#7ebbac','#dc7695',
    '#cb7551','#80b4cd','#dba972','#dbdf86','#e68d47','#e6cab6','#b5694b','#bca3c6'];
  const cloth=['#ec4839','#19a99b','#fcc630','#e9efdf','#1981bd','#f074ac','#fec257'];
  const districts=track.zones;
  const districtColors=['#e86929','#bc3342','#116e63','#087ab5','#2a6269'];
  const paintMix=[[0,1,3,4,5,8,11,12,14],[4,6,7,8,12,13,14,15],[0,1,2,5,11,12,14],[2,5,6,8,9,9,13,15],[0,1,2,3,5,6,8,12]];
  const area=s=>Math.max(0,districts.indexOf(track.district?.(s)));
  const shops=[['BOTECO DO SOL','#cf4827'],['SORVETE','#11a39a'],['OFICINA 23','#274260'],['MERCEARIA','#cc4429'],
    ['CASA DO AÇAÍ','#75479f'],['PÃO & CAFÉ','#048a85'],['BAZAR MARÉ','#d9566a'],['POSTO SUL','#005278'],
    ['OFICINA','#1c443e'],['LANCHES','#df5321'],['BORRACHARIA','#232e49'],['PRAIA BAR','#189db5']];
  function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
  function line(x,y,a,b,col,w=1){
    ctx.lineWidth=w;ctx.strokeStyle=col;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke()
  }
  function fade(y,h,c,reverse=false){
    const g=ctx.createLinearGradient(0,y,0,y+h);
    g.addColorStop(+reverse,c);g.addColorStop(1-reverse,'rgba(44,18,41,0)');rect(-M,y,W+2*M,h,g)
  }
  function label(text,x,y,col,maxW,size){
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 '+size+'px Arial';
    ctx.fillStyle=col;ctx.fillText(text,x,y,maxW)
  }
  function mural(tile){
    function disc(x,y,r,col){
      ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=col;ctx.fill()
    }
    function poly(col,...p){
      ctx.beginPath();for(let j=0;j<p.length;j+=2)ctx.lineTo(p[j],p[j+1]);
      ctx.closePath();ctx.fillStyle=col;ctx.fill()
    }
    if(tile===49){
      // A toucan among tropical fronds.
      rect(-2,-1,340,170,'#115753');
      for(let j=-2;j<9;j++){
        const x=j*47;
        poly('#188880',x,170,x+32,46,x+27,165);
        poly('#3cafa1',x,170,x+32,46,x+10,97);
        poly('#0d7775',x,-2,x-47,90,x-31,0)
      }
      disc(176,90,78,'#f4b934');
      poly('#22304a',18,169,100,56,151,99,146,170);
      disc(135,89,54,'#173244');
      disc(159,108,39,'#ffe698');
      poly('#ffe698',135,132,192,128,168,170,131,170);
      disc(144,77,20,'#f9efe4');disc(142,75,13,'#5addd4');disc(144,76,9,'#0a1835');disc(147,72,3,'#ffffff');
      poly('#f3612d',164,41,256,46,286,60,306,89,307,119,281,98,169,98);
      poly('#ff9a25',164,41,256,46,284,61,166,62);
      poly('#fbbe35',164,41,256,46,165,51);
      poly('#e2473a',170,87,294,82,281,98,169,98);
      poly('#192b45',278,56,306,85,307,119,282,98,265,91);
      poly('#168880',26,169,74,95,112,96);
      poly('#0f7066',26,169,112,96,93,166);
      for(const [x,y] of [[264,138],[236,144],[79,26]]){disc(x,y,14,'#f55670');disc(x,y,5,'#ffe895')}
    }else if(tile===67){
      rect(-2,-1,340,170,'#683091');disc(70,68,106,'#f65475');
      for(let k=0;k<6;k++){
        const y=k*10;poly(['#ffb52f','#fe6f22','#f4555c','#2249a1','#009baf','#ffeb93'][k],-4,113+y,180,50+y,340,4+y,340,23+y,179,67+y,-4,131+y)
      }
      ctx.save();ctx.transform(1,-.12,-.16,1,10,15);
      label('VIVA!',177,100,'#341e60',283,113);label('VIVA!',169,92,'#fff6df',283,113);ctx.restore();
      for(const [x,y] of [[20,23],[300,144],[324,119]]){line(x-9,y,x+9,y,'#fff8da',5);line(x,y-9,x,y+9,'#fff8da',5)}
    }else if(tile===68){
      rect(-2,-1,340,170,'#ff6839');disc(208,76,66,'#ffc83f');
      for(let j=0;j<5;j++)rect(126,49+j*16,170,4,'#ff9662');
      poly('#a84374',-4,95,45,42,94,108,126,89,159,110,268,80,339,134,337,170,-4,170);
      poly('#264672',-4,146,99,79,150,129,180,101,206,129,256,77,277,58,340,121,340,169,0,169);
      for(let j=0;j<23;j++){
        const x=j*15,y=135+14*Math.sin(j*.42);
        rect(x,y,14,61,['#f79023','#ef8358','#ffedb3','#14b7b0'][j%4]);rect(x+4,y+5,6,6,'#4d465f')
      }
      for(const [x,y] of [[166,42],[211,34],[238,57],[180,64]]){
        line(x-10,y-5,x,y,'#413853',3);line(x,y,x+10,y-5,'#413853',3)
      }
    }
    for(let x=0;x<330;x+=39)line(x,0,x,170,'#251e3312',1);
    fade(0,26,'#32192655');fade(144,24,'#331e2d55',true)
  }
  function windowFrame(x,y,w,h,style){
    let trim=pick(['#ebd7b6','#fff1cc','#604749','#d7d1c0']);
    rect(x-4,y,w+9,h+11,'rgba(52,25,32,.26)');
    rect(x-3,y-3,w+6,h+6,trim);rect(x,y,w,h,'#24273c');
    rect(x+3,y+7,w-6,h-10,pick(['#37465a','#445465','#344057','#545061','#314559','#566478']));
    if(style!==2){
      rect(x+4,y+7,w*.35,h-9,'#82919a66');
      rect(x+4,y+7,w-8,8,'#23304880');
      rect(x+w*.5-1,y,3,h,trim);
      if(style===1) for(let j=x+1;j<x+w;j+=6)rect(j,y,2,h,'#272836');
      if(style===3)rect(x+2,y+3,w*.35,h-5,'#f4c17e');
    }else for(let j=0;j<h-1;j+=5)rect(x+1,y+j,w-2,3,'#647170');
    rect(x-5,y+h,w+10,4,'#e1d7c1');
    if(rnd()<.27){
      rect(x+w-18,y+h+7,33,22,'#20193569');
      rect(x+w-20,y+h+3,33,18,'#dbd9c6');
      rect(x+w-16,y+h+6,14,12,'#454857');
      for(let j=0;j<11;j+=2)rect(x+w,y+h+6+j,11,1,'#656567')
    }
  }
  const resortPaint=['#fff3da','#ffb499','#a9e0e1','#ffe19b','#b6e4c8','#ffb3b5','#e4eff6','#f8e5bd'];
  const lakePaint=['#ebc38e','#b96338','#ae624b','#d68f55','#ecb85e','#ad6343','#8c7853','#abc5b3'];
  const beachInns=['VISTA MAR','BRISA','HOTEL LUA','PALMAS','ATLÂNTICA','AURORA','CORAL','MIRAMAR'];
  const hillInns=['POUSADA','REFÚGIO','MIRANTE','CASA DO VALE','ALTO SOL','MADEIRA','MONTANHA','ESTAÇÃO'];
  const beachShops=['COCO GELADO','SORVETES','PRAIA BAR','AÇAÍ','ONDA SURF','SUCO','CAFÉ SOL','TROPICAL'];
  const hillShops=['CAFÉ SERRA','PEDRA CAFÉ','PÃO DE MEL','DA MATA','BISTRÔ','FLORESTA','CAFÉ ALTO','LAGO AZUL'];
  const fresh=['#15799e','#f96a47','#276aaa','#eba21b','#009d93','#dd457a','#584999','#149dc0'];
  const alpine=['#244b47','#994928','#385859','#995e30','#335d46','#a74d2c','#557076','#883d32'];
  function landscapeTile(tile){
    const k=tile%8,wall=(beach?resortPaint:lakePaint)[k],accent=(beach?fresh:alpine)[k];
    rect(-2,-1,340,170,wall);
    function timber(){
      for(let y=0;y<170;y+=13){
        rect(-2,y,340,1.5,'#3e231c72');rect(-2,y+2,340,1,'#ffe6a962');
        for(let i=0;i<20;i++)rect(rnd()*340,y+range(3,12),range(6,35),.7,'#69352732')
      }
    }
    function glass(x,y,w,h){
      rect(x-3,y-3,w+6,h+6,beach?'#eee6da':'#562d24');
      const g=ctx.createLinearGradient(x,y,x+w*.22,y+h);
      const golden=mountain&&rnd()<.55;
      g.addColorStop(0,golden?'#ffcd73':beach?'#6298ae':'#63544a');
      g.addColorStop(1,golden?'#d88d3d':beach?'#255870':'#2a3e40');
      rect(x,y,w,h,g);
      rect(x,y+1,w*.34,h-2,'#fff1db29');rect(x+w*.69,y+1,w*.17,h-2,'#cfe6fa1c');
      rect(x+w*.49,y,2,h,mountain?'#6b4035':'#c5dddc');
      rect(x,y,w,h*.12,'#16223852');
      if(mountain)rect(x,y+h*.5,w,2,'#6d4030')
    }
    if(tile<8){
      if(beach){
        rect(-1,7,338,15,accent);
        for(let j=0;j<5;j++)glass(9+65*j,34,58,135);
        rect(-2,136,340,9,'#d9e9d680');
        rect(166,114,3,11,'#ead8a3');rect(159,115,3,11,'#ead8a3')
      }else{
        timber();rect(136,41,65,128,'#4f342d');rect(141,46,55,123,'#8e4e36');glass(149,53,39,45);
        rect(185,117,6,4,'#ffe8a6');
        for(let x of [43,231]){
          rect(x-19,50,105,66,accent);glass(x,51,66,64);
          rect(x-6,118,78,5,'#f0d6ac')
        }
      }
      fade(0,42,'#1e263575');fade(144,24,'#341e2b55',true)
    }else if(tile<16){
      const nx=mountain?3:5,ny=mountain?1:3;
      if(mountain)timber();
      for(let j=0;j<ny;j++){
        const y=j*H/ny;
        for(let i=0;i<nx;i++){
          const w=W/nx;
          glass(i*w+w*.15,y+H/ny*.2,w*.7,H/ny*.58)
        }
        if(beach){
          rect(-2,y+H/ny*.71,340,10,'#a8dddd75');
          rect(-2,y+H/ny*.71,340,1,'#fff5e6');rect(-2,y+H/ny*.9,340,3,'#fff9f0');
          for(let x=5;x<W;x+=22)rect(x,y+H/ny*.71,1,11,'#fff5e6');
        }
        fade(y,H/ny*.37,'#33334653')
      }
    }else if(tile<24){
      if(mountain)timber();
      rect(-2,8,340,43,accent);
      label((beach?beachShops:hillShops)[k],168,30,'#fff8db',292,37);
      rect(13,56,311,92,'#292334');rect(19,61,299,83,'#3e3544');
      for(let y=82;y<127;y+=24){
        rect(19,y,155,3,'#ab8253');
        for(let x=24;x<170;x+=10)rect(x,y-15,7,15,pick(cloth))
      }
      rect(186,62,62,71,'#846c53');rect(190,66,54,60,'#4e4836');
      for(let y=72;y<120;y+=8)rect(194,y,range(22,41),2,'#e3dac2');
      rect(260,62,52,69,accent);glass(266,72,40,52);
      rect(3,127,330,11,'#f4d8a1');rect(0,138,336,32,accent);
      for(let x=9;x<W;x+=16)rect(x,140,1,32,'#29233956')
    }else if(tile<32){
      rect(-2,-2,340,172,accent);
      for(const y of [14,146])rect(7,y,322,5,'#fff2b7');
      label((beach?beachInns:hillInns)[k],168,83,'#fffbe6',302,74)
    }else if(tile<40){
      if(beach){
        rect(-2,-1,340,170,accent);
        for(let x=0;x<W;x+=56)rect(x,0,28,H,'#fff6d9')
      }else{
        rect(-2,-1,340,170,['#924134','#b9522e','#6f5148','#5e4c4b','#9e4c37','#843f36','#894129','#ac5233'][k]);
        for(let y=2;y<170;y+=14){
          rect(-2,y,340,2,'#19102245');rect(-2,y+2,340,1,'#ffd6a136');
          for(let x=(y%28)*.66;x<338;x+=21)rect(x,y+1,1,14,'#211b2740')
        }
      }
    }else if(tile<48){
      const d=k%5;rect(-2,-2,340,172,beach?'#166278':'#2a4e43');
      ctx.strokeStyle='#f3f2dd';ctx.lineWidth=5;ctx.strokeRect(8,8,W-16,H-16);
      label(districts[d],W/2,70,'#fffbe7',296,50);rect(50,112,236,5,beach?'#ffc446':'#ffc75f');
      for(let i=-1;i<=1;i++){ctx.beginPath();ctx.arc(168+i*22,136,5,0,TAU);ctx.fillStyle='#fff7d3';ctx.fill()}
    }else if(tile<56){
      rect(-2,-1,340,170,accent);
      for(let j=0;j<3;j++){
        ctx.beginPath();
        for(let i=-2;i<339;i++)ctx.lineTo(i,55+j*31+19*Math.cos(i*2*TAU/336));
        ctx.lineWidth=11;ctx.strokeStyle=j%2?'#ffc94a':'#fff8de';ctx.stroke()
      }
    }else if(tile<63){
      // Vertical grain and small fissures on the roadside rock faces.
      rect(-2,-1,340,170,'#fff');
      for(let j=0;j<59;j++){
        let x=range(0,336),y=range(-48,126);
        line(x,y,x+range(-14,8),y+range(12,107),'#37243016',range(1,9))
      }
      fade(97,74,'#271c3085',true)
    }else if(tile===64){
      // Ceramic wave pattern along the ocean promenade.
      rect(-2,-1,340,170,'#f5e8cd');
      for(let j=-1;j<=2;j++){
        ctx.beginPath();
        for(let x=-8;x<=347;x++)ctx.lineTo(x,29+j*80+26*Math.sin((x-M)*TAU/(W-2*M)));
        ctx.strokeStyle='#484c53';ctx.lineWidth=28;ctx.stroke()
      }
      for(let i=-2;i<340;i+=5)rect(i,0,.6,H,'#847c718a');
      for(let i=0;i<H;i+=5)rect(-2,i,340,.6,'#817c7280')
    }else rect(-2,-2,340,172,'#fff')
  }
  for(let tile=0;tile<72;tile++){
    ctx.save();ctx.translate((tile%6)*340+2,Math.floor(tile/6)*170+1);
    ctx.beginPath();ctx.rect(-2,-1,340,170);ctx.clip();
    if(extra){landscapeTile(tile);ctx.restore();continue}
    const wall=paint[tile%16];
    rect(-2,-1,340,170,wall);
    if(tile===8||tile===14||tile===24||tile===30||tile===40||tile===46||tile===48||tile===49){
      rect(-2,-1,340,170,'#965941');
      for(let y=-1;y<170;y+=10)for(let x=-16+((y+1)/10%2)*14;x<340;x+=28)rect(x,y,26.4,8.6,pick(['#c96945','#d1744c','#b76147','#c77355','#bb5f43']));
      for(let x=21;x<W;x+=148)rect(x,-2,11,172,'#ac9281');
    }
    for(let j=0;j<600;j++){
      const x=range(0,W),y=range(0,H);
      rect(x,y,range(1,7),range(1,3),'rgba(65,20,28,'+rnd()*.085+')');
      if(j<14)rect(x,1,range(6,22),range(8,65),'#3e172308')
    }
    fade(0,30,'#2b172640');fade(132,36,'#411c2730',true);
    if(tile<32){
      const w=range(54,92),h=range(55,78);
      for(const x of (tile>=16&&tile%3===0?[W*.52]:[W*.255,W*.748]))windowFrame(x-w*.5,38,w,h,Math.floor(rnd()*4));
      if(tile>=16){
        let y=86;
        line(0,y,W*.52,y+12,'#463a4499',2);line(W*.52,y+12,W,y,'#463a4499',2);
        for(let j=1;j<=10;j++)if(rnd()<.8){
          let x=j*29,b=y+Math.min(x,W-x)*.068,h=range(26,51),col=pick(cloth);
          rect(x-3,b+11,24,h,'#2b213340');rect(x,b,22,h,col);rect(x+3,b,4,h,'#20203920');
          if(j%3===0)rect(x-6,b,34,14,col)
        }
      }
    } else if(tile<48){
      const door=tile%2===0?32:235,shutter=door===32?121:24;
      rect(door-5,39,76,135,'#fff3c288');rect(door,43,66,130,'#463743');
      rect(door+7,52,52,121,pick(['#346668','#e9993c','#312f40','#bf5039']));
      for(let j=0;j<5;j++)rect(door+11+j*10,52,1,118,'#231b3944');
      rect(door+47,110,6,5,'#f1d7a4');
      if(tile%3===0){
        windowFrame(shutter+37,41,100,56,1);
        label('Nº '+(21+tile),door+32,29,'#463837',42,13)
      }else{
        rect(shutter-6,25,202,150,'#d3c3ad');rect(shutter,32,190,142,'#302b31');
        rect(shutter+5,39,180,132,pick(['#817d7a','#66716e','#467475','#697988']));
        for(let y=39;y<172;y+=5)rect(shutter+5,y,180,2,'#26223a55');
        if(tile%4<2)label(['MARÉ','13','ORLA','JÁ','7','SOL','MOTO','27'][Math.floor((tile-32)/2)],shutter+95,101,'#f7dfb8aa',150,42)
      }
      rect(6,65,12,19,'#82827a');rect(8,69,8,8,'#48454f');rect(10,0,3,65,'#3e393c88')
    } else if(tile<52){
      if(tile===50||tile===51){
        rect(-2,-1,341,170,tile===50?'#36758e':'#127661');
        const sun=tile===50?'#ffbc44':'#fcc33b';
        ctx.beginPath();ctx.arc(160,82,66,0,TAU);ctx.fillStyle=sun;ctx.fill();
        for(let j=0;j<4;j++)rect(-4,94+j*10,W+8,j*2+1,tile===50?'#36758e':'#127661');
        label(tile===50?'RIO':'BRASIL',169,89,'#323455',290,100);label(tile===50?'RIO':'BRASIL',165,83,'#fff1ce',290,100)
      }
    } else if(tile<64){
      const [name,c]=shops[tile-52];
      rect(-3,0,342,171,'#daaf7d');rect(8,5,320,165,'#251e2d');
      for(let j=0;j<3;j++){
        for(let i=0;i<20;i++)rect(10+i*7,137-j*23,5,-range(6,17),pick(['#cf9b58','#864649','#399087','#d5bf8d']));
        rect(10,137-j*23,142,4,'#b7855b');
      }
      rect(157,67,6,105,'#efc897');rect(257,66,6,105,'#efc897');
      rect(165,74,90,96,'#726b6b');rect(168,78,84,89,'#464456');
      rect(265,72,56,82,'#c34535');rect(268,77,50,62,'#723741');
      label('GELO',295,86,'#fff4d8',47,16);
      rect(17,146,135,23,c);rect(16,141,135,6,'#e7bf8b');
      if([54,59,60,62].includes(tile)){
        // Metal roller shutters for the auto shops.
        rect(10,55,316,120,'#323845');rect(18,63,300,106,'#636872');
        for(let j=66;j<170;j+=6)rect(18,j,300,2,'#4c5059');
        rect(18,74,300,13,c);rect(18,138,300,9,c);
        label(tile===54?'AUTO 23':tile===60?'MOTOR':'PNEUS',166,115,'#f5d593',180,37)
      }else if([53,56,61].includes(tile)){
        rect(12,70,309,100,c);rect(21,74,292,60,'#4a3441');
        for(let x=26;x<310;x+=34){
          rect(x,87,28,34,'#dbc69a');rect(x+1,91,26,6,c)
        }
        rect(9,125,318,12,'#eee1c6');
      }
      rect(-2,3,340,52,c);rect(-2,5,340,3,'#fff1bf');rect(-2,51,340,3,'#fff1bf');
      label(name,W/2+2,34,'#32172977',292,39);label(name,W/2,31,'#ffffdf',292,39)
    }else if(tile<68){
      rect(-2,-2,340,174,['#de5344','#227e84','#f5aa32','#e0aa79'][tile-64]);
      if(tile<67) for(let j=0;j<12;j+=2)rect(j*28,0,28,H,'#fae0ba');
      fade(0,H,'#39163550')
    }else rect(-2,-2,340,174,'#fff');
    if([49,67,68].includes(tile))mural(tile);
    if(tile>=70){
      for(let n=0;n<3;n++){
        const d=(tile-70)*3+n,y=n*56;
        rect(-2,y,340,56,districtColors[d]||'#164961');
        rect(3,y+4,330,2,'#ffe5aa');rect(3,y+50,330,2,'#ffe5aa');
        for(const x of [21,315]){
          ctx.save();ctx.translate(x,y+27);ctx.rotate(Math.PI/4);rect(-8,-8,16,16,'#ffc63d');ctx.restore()
        }
        label(districts[d]||'MERCADO',169,y+32,'#251e4490',248,39);
        label(districts[d]||'MERCADO',167,y+29,'#fff9e4',248,39)
      }
    }
    ctx.restore()
  }
  const atlas=new THREE.CanvasTexture(canvas);atlas.colorSpace=THREE.SRGBColorSpace;
  atlas.anisotropy=2;
  const mat=new THREE.MeshBasicMaterial({map:atlas,vertexColors:true,side:THREE.DoubleSide});
  const group=new THREE.Group();group.name=beach?'Praia':mountain?'Serra':'Morro';scene.add(group);
  const blocks=new Map(), palette=new Map();
  // Bake the near skyline and leaf silhouettes down to a strip lightmap in
  // road coordinates. No shadow cameras, resolution stays constant up the hill.
  const shadeCanvas=document.createElement('canvas');shadeCanvas.width=128;shadeCanvas.height=8192;
  const shadowWidth=extra?13:11;
  const shade=shadeCanvas.getContext('2d'),scaleS=shadeCanvas.height/(roadEnd-roadStart),scaleD=shadeCanvas.width/(shadowWidth*2);
  const cast=(p,s,v)=>{
    const h=v[1]-p.y,x=v[0]-p.x+h*.99,z=v[2]-p.z+h*.74;
    return [(shadowWidth+x*p.rx+z*p.rz)*scaleD,(s-roadStart+x*p.tx+z*p.tz)*scaleS]
  };
  function blot(points){
    const base=points[0][1];
    for(let k=!track.open&&base>shadeCanvas.height-112?-1:0;k<=(!track.open&&base<112?1:0);k++){
      shade.beginPath();
      for(let i=0;i<points.length;i++){
        let p=points[i];shade.lineTo(p[0],p[1]+k*shadeCanvas.height)
      }
      shade.closePath();shade.fill()
    }
  }
  function roofShade(p,s,w,d,y){
    const face=h=>[[-w,-d],[w,-d],[w,d],[-w,d]].map(([x,z])=>cast(p,s,point(x,h,z)));
    const low=face(0),high=face(y);
    blot(high);
    for(let i=0;i<4;i++)blot([low[i],low[(i+1)%4],high[(i+1)%4],high[i]])
  }
  let batch,ox,oy,oz,ux,uz;
  function basis(x,y,z,u=1,v=0){
    ox=x;oy=y;oz=z;ux=u;uz=v;
    const key=(Math.floor(x/85)+50)*100+Math.floor(z/85);
    if(!blocks.has(key))blocks.set(key,{p:[],uv:[],c:[],i:[]});
    batch=blocks.get(key)
  }
  function point(x,y,z){return [ox+ux*x-uz*z,oy+y,oz+uz*x+ux*z]}
  function quad(a,b,c,d,col=0xffffff,l=1,t=69,upper=1){
    if(!palette.has(col))palette.set(col,new THREE.Color(col));
    const rgb=palette.get(col),r=rgb.r*l,g=rgb.g*l,h=rgb.b*l;
    const {p,uv,c:colors,i}=batch;
    const base=p.length/3;
    const u=(t%6*340+2+M)/2048,v=1-(Math.floor(t/6)*170+1+M)/2048;
    const w=(W-2*M)/2048,ht=(H-2*M)/2048;
    // Compact the triangular faces on crowns, pennants and palm fronds.
    if(a===b||c===d||b===c||d===a){
      const one=a===b||b===c;
      if(one)p.push(...a,...c,...d);
      else p.push(...a,...b,...c);
      colors.push(r,g,h,r*(one?upper:1),g*(one?upper:1),h*(one?upper:1),r*upper,g*upper,h*upper);
      uv.push(u,v-ht,u+w,v-ht,u+w,v);
      i.push(base,base+1,base+2);
      return
    }
    p.push(...a,...b,...c,...d);
    colors.push(r,g,h,r,g,h,r*upper,g*upper,h*upper,r*upper,g*upper,h*upper);
    uv.push(u,v-ht,u+w,v-ht,u+w,v,u,v);
    i.push(base,base+1,base+2,base,base+2,base+3)
  }
  function box(x,y,z,w,h,d,col,lit=1,tiles=null,ao=1,cap=true){
    const x0=x-w*.5,x1=x+w*.5,z0=z-d*.5,z1=z+d*.5;
    const a=point(x0,y,z0),b=point(x1,y,z0),c=point(x1,y,z1),e=point(x0,y,z1);
    const A=point(x0,y+h,z0),B=point(x1,y+h,z0),C=point(x1,y+h,z1),E=point(x0,y+h,z1);
    const side=-ux*.52-uz*.55,back=uz*.52-ux*.55;
    quad(b,a,A,B,col,lit*(.64+.62*Math.max(0,-back)),tiles?tiles[0]:69,ao);
    quad(e,c,C,E,col,lit*(.64+.62*Math.max(0,back)),tiles?tiles[2]:69,ao);
    quad(a,e,E,A,col,lit*(.64+.62*Math.max(0,-side)),tiles?tiles[1]:69,ao);
    quad(c,b,B,C,col,lit*(.64+.62*Math.max(0,side)),tiles?tiles[3]:69,ao);
    if(cap)quad(A,B,C,E,col,lit*1.06)
  }
  function tube(a,b,r,col,sz=5,end=r,light=1){
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],m=Math.hypot(dx,dz)||1,full=Math.hypot(dx,dy,dz)||1;
    const x=dz/m||(!dx?1:0),z=-dx/m;
    let p,q;
    for(let i=0;i<=sz;i++){
      const u=Math.cos(i*TAU/sz),v=Math.sin(i*TAU/sz);
      const nx=x*u-dy*z*v/full,nz=z*u+dy*x*v/full,ny=(dx*z-dz*x)*v/full;
      const l=[a[0]+r*nx,a[1]+r*ny,a[2]+r*nz],k=[b[0]+end*nx,b[1]+end*ny,b[2]+end*nz];
      if(i)quad(p,l,k,q,col,light*(.58+.73*Math.max(0,-.52*nx-.55*nz+.65*ny)));
      p=l;q=k
    }
  }

  function home(width,depth,levels,near,shop,s=0,side=1){
    const floor=range(2.85,3.38),z=-depth/2;
    const district=area(s);
    const finish=near&&rnd()<.68?pick(paintMix[district]):pick([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,0,3,5,8,12,14]);
    const alternate=rnd()<.33?pick([0,1,4,8,9,12,14]):finish;
    const weather=range(.82,1.02),wall=pick([0xe7c3a4,0xb58d78,0xce9772,0xdabda4]);
    const featured=near&&!shop&&((s>60&&s<81&&side===-1)||rnd()<.095);
    const muralTile=featured?pick([49,50,51,67,68]):0;
    const overhang=near&&rnd()<.39?range(.18,.54):0;
    const base=near?12:23;
    box(0,-base,0,width,base,depth,wall,.6,null,1.25,false);
    for(let f=0;f<levels;f++){
      const ground=f===0, tile=f===levels-1?alternate:finish;
      const face=ground?(shop?52+Math.floor(rnd()*12):muralTile||32+finish):(tile+(rnd()<.33?16:0));
      const sideTile=()=>ground&&near&&rnd()<.31?pick([49,50,51,67,68]):rnd()<.29?48:tile+(rnd()<.18?16:0);
      const tiles=[face,sideTile(),tile,sideTile()];
      const ext=ground?0:overhang;
      box(0,floor*f,-ext*.5,width,floor,depth+ext,0xffffff,weather*(ground?(near?.72:.63):.9),tiles,ground?1.3:1.09,false)
    }
    const h=floor*levels;
    if(!near){
      quad(point(-width/2,h,z),point(width/2,h,z),point(width/2,h,-z),point(-width/2,h,-z),wall);
      if(rnd()<.42)box(0,h,0,width*.52,range(1,2.5),depth*.43,pick([wall,0xcc694c,0xe8c49a,0xd78f75]));
      return
    }
    // Projecting slab, light upper trim and shaded underside.
    const trim=pick([0xe5d5c1,0xf8ead1,0xc7b4a2,0xd8b595]);
    box(0,h-.14,-overhang*.5,width+.45,.28,depth+.45+overhang,trim);
    if(overhang){
      const w=width*.5;
      quad(point(-w,floor,z-.64),point(w,floor,z-.64),point(w,floor,z),point(-w,floor,z),0x56444b);
      box(0,floor-.12,z-overhang*.5,width+.08,.19,overhang+.15,trim,.82);
      for(const x of [-1,1])box(x*(w-.076),-1,z-.09,.19,floor+.91,.22,wall)
    }
    if(rnd()<.45)box(0,h+.14,-.15,width-.2,.35,depth-.05,wall);
    const ridge=rnd()<.31;
    if(ridge){
      const tile=pick([8,14,alternate]);
      box(-.7,h+.1,.55,width*.65,2.5,depth*.65,0xffffff,.9,[tile,tile,tile,tile]);
      box(-.7,h+2.58,.55,width*.65+.3,.17,depth*.65+.28,trim)
    }
    if(rnd()<.53){
      const r=range(.61,.99),x=ridge?-.8:range(-1.5,1.5),z0=ridge?.53:range(-1.5,1.5),ht=ridge?h+2.77:h+.28;
      tube(point(x,ht-.15,z0),point(x,ht+1.12,z0),r*.85,pick([0x285991,0x284971,0x526378,0x3b879c]),9,r);
      tube(point(x,ht+1.1,z0),point(x,ht+1.24,z0),r*1.09,0x293955,9,r*1.07);
      tube(point(x,ht+1.24,z0),point(x,ht+1.36,z0),r*1.07,0x476891,9,.03);
    }
    if(rnd()<.36){
      const x=width*.37;
      tube(point(x,h,-2),point(x,h+3.3,-2),.038,0x3a3941,3);
      for(let i=0;i<3;i++)tube(point(x-.74+i*.19,h+3.25-i*.25,-2),point(x+.74-i*.19,h+3.25-i*.25,-2),.029,0x383440,3)
    }
    if(shop){
      const t=64+Math.floor(rnd()*3),w=width*.49,y=floor*.64;
      quad(point(w,y-.34,z-1.2),point(-w,y-.34,z-1.2),point(-w,y,z-.02),point(w,y,z-.02),0xffffff,1.08,t);
      quad(point(w,y-.53,z-1.2),point(-w,y-.53,z-1.2),point(-w,y-.34,z-1.2),point(w,y-.34,z-1.2),0xffffff,.81,t)
    }
    const front=z-overhang;
    if(levels>1&&(rnd()<.58||s<124)){
      const y=floor*(levels>2&&rnd()<.28?2:1), w=width*range(.32,.48);
      box(0,y-.08,front-.45,w*2+.2,.19,1.18,trim);
      const rail=pick([0x485164,0x953e2f,0xe7d2ac,0x30595a]);
      box(0,y+.92,front-1,w*2,.08,.075,rail);
      box(0,y+.23,front-1,w*2,.08,.075,rail);
      for(let i=-3;i<=3;i++)tube(point(w*i/3,y,front-1),point(w*i/3,y+.97,front-1),.036,rail,3);
      for(const x of [-w,w])tube(point(x,y+.97,front-1),point(x,y+.97,front),.045,rail,3);
      if(rnd()<.48){
        const x=range(-1,.7);
        quad(point(x+1.1,y+.29,front-1.06),point(x,y+.29,front-1.06),point(x,y+1,front-1.06),point(x+1.1,y+1,front-1.06),pick(cloth))
      }else if(rnd()<.36){
        box(-w*.37,y+.62,front-1.02,1.22,.24,.35,0xad4833);
        for(let j=-1;j<=1;j++)crown(-w*.37+j*.43,y+.94,front-1.13,.37,pick([0x5b8b36,0x7db72e,0xd82563]))
      }
    }
    if(rnd()<.52)tube(point(width*.46,-1,front-.07),point(width*.46,h,front-.07),.084,trim,4);
    if(shop&&rnd()<.71){
      const x=side*width*.38,y=floor+1.01;
      tube(point(x,y,front),point(x,y,front-1.42),.05,0x342735,4);
      box(x,y-1.09,front-.86,.13,1.07,1.01,0x332533);
      for(const sign of [-1,1]){
        const a=x+.073*sign;
        quad(point(a,y-1.04,front-.86+.46*sign),point(a,y-1.04,front-.86-.46*sign),
          point(a,y-.1,front-.86-.46*sign),point(a,y-.1,front-.86+.46*sign),0xffffff,1.12,pick([49,50,67,68]))
      }
    }
    if(levels>1&&rnd()<.29){
      const y=floor+1.71,x=width*.39;
      box(x,y,front-.16,.78,.49,.39,0xd6cfb9);
      for(let i=0;i<5;i++){
        const b=y+.1+i*.059;
        quad(point(x-.3,b,front-.363),point(x+.28,b,front-.363),point(x+.28,b+.035,front-.363),point(x-.3,b+.035,front-.363),0x645b5c)
      }
    }
  }
  function palm(height){
    const lean=range(-1.85,1.85), leanZ=range(-.55,.55);
    const middle=point(lean*.33,height*.54,leanZ*.35),top=point(lean,height,leanZ);
    tube(point(0,-4,0),middle,.27,0x775744,6,.2);
    tube(middle,top,.2,0x916644,6,.133);
    tube(point(lean*.94,height-.37,leanZ),point(lean,height+.13,leanZ),.29,0x635332,6,.34);
    const size=Math.min(1.13,.68+height*.04);
    for(let f=0;f<(extra?9:13);f++){
      const a=f*2.4+range(-.23,.23), lift=(f/12)*3.9-2.42;
      const l=size*range(2.45,3.75)*(f>10?.71:1),dx=Math.cos(a),dz=Math.sin(a);
      const col=pick([0x3c8556,0x6b9a41,0x97b741,0x4a884a,0x2e7856,0x549945]);
      let left=top,mid=top,right=top;
      for(let j=1;j<5;j++){
        const t=j*.25,w=j<4?Math.sin(t*3.32)*range(.37,.58):.015;
        const y=height+Math.sin(t*2.89)*range(.86,1.18)+t*lift;
        const x=lean+dx*l*t,z=leanZ+dz*l*t;
        const A=point(x-w*dz,y-w*.63,z+w*dx),B=point(x,y,z),C=point(x+w*dz,y-w*.63,z-w*dx);
        const light=.55+.038*f+.18*t;
        quad(left,mid,B,A,col,light);
        quad(mid,right,C,B,col,light*.69);
        left=A;mid=B;right=C
      }
    }
  }
  function clearance(x,z){
    const n=track.nearest(x,z);
    return n.dist-half(track.sample(n.s))
  }
  // Check the complete footprint against BOTH roads in switchbacks. Use
  // narrow lots and a shallow footprint on the inside of a bend.
  function lot(p,side,width,depth,setback){
    for(let k=0;k<2;k++){
      let short=0;
      for(const inset of [0,depth*.5,depth]){
        const d=side*(setback+inset);
        for(const offset of [-.5,0,.5]){
          const t=width*offset, x=p.x+p.rx*d+p.tx*t, z=p.z+p.rz*d+p.tz*t;
          const miss=(inset===0?2.15:1.76)-clearance(x,z);
          if(miss>.01&&inset>0)return null;
          short=Math.max(short,miss);
        }
      }
      if(short<.01)return setback;
      setback+=short+.06
    }
    return null
  }
  // Broad-leaved trees and patches of bougainvillea break the straight edges
  // of terraces. Their crowns use a shared faceted silhouette with graded light.
  function crown(x,h,z,r,c){
    const bottom=point(x,h-r*.81,z),top=point(x+.18,h+r*.9,z);
    const side=[];
    for(let i=0;i<6;i++){
      const a=i*TAU/6;
      side.push(point(x+r*Math.sin(a),h+range(-.2,.23)*r,z+r*Math.cos(a)))
    }
    for(let i=0;i<6;i++){
      const a=side[i],b=side[(i+1)%6],shade=range(.68,.97);
      quad(bottom,bottom,a,b,c,shade*.36,69,1.9);
      quad(a,b,top,top,c,shade*.79,69,1.51)
    }
  }
  function morro(){
  // Each side follows its own offset curve. Account for lengths of inside
  // and outside arcs independently when placing adjoining lots.
  for(const side of [-1,1]){
    for(let s=2;s<track.length;){
      const p=track.sample(s),h=half(p),view=p.vista===side&&h>4.7;
      const intro=s<59||s>track.length-56,inner=side*p.k>.023;
      const width=inner?range(4.3,5.7):range(5.12,7.38);
      const depth=inner?range(4.6,6.2):range(5.2,7.48);
      const setback=view?null:lot(p,side,width,depth,h+range(2.25,2.92));
      const d=side*((setback||h+2.7)+depth*.5), x=p.x+p.rx*d,z=p.z+p.rz*d;
      const spacing=(width+range(.05,1.15))/Math.max(.51,1-side*(h+2.9)*p.k);
      if(setback!==null&&(intro||rnd()>.052)){
        const level=p.y+range(-.24,.12);
        basis(x,level,z,p.tx*side,p.tz*side);
        const levels=Math.floor(range(intro?2.3:h<5.4?2.58:1.7,inner?4.82:5.72));
        home(width,depth,levels,true,(intro?rnd()<.51:rnd()<.26),s,side);
        roofShade(p,s,width*.5,depth*.5,levels*3.06);
      }else if(!view&&setback!==null&&Math.abs(p.k)<.028){
        // Tiled stair streets rising into the next tier of houses.
        const base=h+2.12;
        basis(p.x+p.rx*base*side,p.y,p.z+p.rz*base*side,p.tx*side,p.tz*side);
        for(let j=0;j<14;j++){
          const y=.16+j*.246, a=j*.404;
          quad(point(1.35,y-.25,a),point(-1.35,y-.25,a),point(-1.35,y,a),point(1.35,y,a),pick(cloth),.78);
          quad(point(1.35,y,a),point(-1.35,y,a),point(-1.35,y,a+.405),point(1.35,y,a+.405),0xecd6b8,.85)
        }
        for(const q of [-1,1]){
          for(let j=0;j<=3;j++)tube(point(q*1.32,j*1.06,j*1.75),point(q*1.32,j*1.06+.96,j*1.75),.04,0x36535b,4);
          tube(point(q*1.32,.96,0),point(q*1.32,4.14,5.25),.065,0x346068,5)
        }
        box(0,-5,6.8,width,8.42,2.5,0xb8816b);
        box(0,3.42,7,width,3.35,2.5,0xffffff,.69,[pick([49,50,51,68]),8,8,8]);
        box(0,6.77,7,width+.26,.24,2.95,0xf8ead3)
      }else if((view&&rnd()<.76||!view)&&s>8&&s<track.length-8){
        const gap=h+range(1.22,1.91);
        basis(p.x+p.rx*gap*side,p.y,p.z+p.rz*gap*side,p.tx*side,p.tz*side);
        const start=batch.i.length;
        palm(range(5.7,11.9));
        for(let i=start;i<batch.i.length;i+=3)blot([0,1,2].map(j=>{
          const edge=3*batch.i[i+j];return cast(p,s,batch.p.slice(edge,edge+3))
        }))
      }
      s+=view?range(8,14):spacing
    }
  }
  // The hills behind the street have independent terraces and no flat skyline.
  for(let row=-31;row<=31;row++)for(let col=-31;col<=31;col++){
    const x=col*10.7+range(-1.45,1.45),z=row*10.7+range(-1.45,1.45),n=track.nearest(x,z);
    if(n.dist<18.6||n.dist>128)continue;
    const p=track.sample(n.s),side=(x-p.x)*p.rx+(z-p.z)*p.rz;
    const vista=p.vista===Math.sign(side);
    if(vista&&(n.dist<60||x<-240||z>265))continue;
    const h=track.ground(x,z);
    if(h<4||rnd()<(n.dist>88?.58:.22))continue;
    const angle=range(-.27,.27)+.38*Math.sin((x+z)*.023);
    basis(x,h-.28,z,Math.cos(angle),Math.sin(angle));
    if(rnd()<.048&&n.dist<68)palm(range(7.5,14.5));
    else home(range(7.4,10.3),range(7.1,10.1),Math.floor(range(1.4,5.52)),false,false)
  }

  function cable(a,b,sag,r,color,festive=false){
    const n=festive?23:6;
    let prev=a;
    for(let i=1;i<=n;i++){
      const t=i/n,q=1-t, next=[a[0]*q+b[0]*t,a[1]*q+b[1]*t-4*q*t*sag,a[2]*q+b[2]*t];
      const up=v=>[v[0],v[1]+r,v[2]];
      quad(prev,next,up(next),up(prev),color);
      if(festive&&i%6!==0){
        const end=[(prev[0]+next[0])*.5+.13,(prev[1]+next[1])*.5-range(.63,.89),(prev[2]+next[2])*.5+.12];
        const corner=[.25*prev[0]+.75*next[0],.25*prev[1]+.75*next[1],.25*prev[2]+.75*next[2]];
        quad(prev,corner,end,end,pick(cloth),range(.8,1.16))
      }
      prev=next
    }
  }
  const poles=Math.floor(track.length/28);
  for(let i=0;i<poles;i++){
    const s=14+track.length*i/poles,p=track.sample(s),q=track.sample(s+track.length/poles);
    const offset=half(p)+.96;
    const root=v=>[v.x+v.rx*(half(v)+.96),v.y,v.z+v.rz*(half(v)+.96)];
    const [x,y,z]=root(p);
    basis(x,y,z,p.tx,p.tz);
    tube(point(0,-2,0),point(0,8.56,0),.147,0x9d8d80,7,.106);
    box(0,8.26,0,.13,.1,1.68,0x5c4b46);
    for(const dz of [-.65,.08,.65]){
      const j=root(q);
      cable(point(0,8.52,dz),[j[0]+q.rx*dz,q.y+8.52,j[2]+q.rz*dz],range(.62,1.15),.036,0x36323b);
      tube(point(0,8.34,dz),point(0,8.57,dz),.069,0x384043,4)
    }
    if(i%3===2){
      tube(point(.12,6.55,.32),point(.12,7.55,.32),.32,0x9f9b93,7);
      box(0,6.51,.12,.67,.13,.97,0x594947)
    }
    tube(point(0,5.89,0),point(0,6.76,-1.55),.049,0x4b4550,4);
    box(0,6.63,-1.61,.39,.167,.94,0x464550);
    box(0,6.59,-1.61,.32,.06,.81,0xffe5ae,1.55);
    if(i%3===1&&s>12&&track.length-s>12){
      cable(point(0,7.87,0),point(0,8.52,-offset*2),1.19,.037,0x40333c);
      tube(point(0,-2,-offset*2),point(0,8.55,-offset*2),.115,0x75675f,6,.082)
    }
  }
  for(let i=0;i<13;i++){
    const s=35+i*track.length/13;
    for(let j=0;j<(i%3===0?2:1);j++){
      const p=track.sample(s+10*j);
      basis(p.x,p.y,p.z,p.tx,p.tz);
      const offset=half(p)+1.15;
      for(const side of [-1,1])tube(point(0,-1.5,side*offset),point(0,8.65,side*offset),.07,0x645448,5);
      cable(point(0,8.5,-offset),point(0,8.5,offset),1.71,.031,0x5d4543,true)
    }
  }
  // Footbridges connect the terraces on opposite sides. The enamel boards
  // face passing traffic and use the same neighborhood names as the HUD.
  const bridges=[];
  for(const goal of [105,.216*track.length,.407*track.length,.62*track.length,.827*track.length]){
    let s=goal;
    while((track.sample(s).vista||Math.abs(track.sample(s).k)>.023)&&s<goal+130)s+=4;
    const p=track.sample(s),h=half(p),a=h+1.42,d=area(s),w=h+3.52;
    if(p.vista)continue;
    bridges.push(s);
    basis(p.x,p.y,p.z,p.tx,p.tz);
    box(0,6.48,0,2.19,.33,w*2,0xdbbb98);
    quad(point(-1.1,6.48,-w),point(1.1,6.48,-w),point(1.1,6.48,w),point(-1.1,6.48,w),0x785a54);
    for(const r of [-1,1]){
      box(0,-2,r*a,1.34,8.5,.46,0xcba687,.82,null,1.16);
      box(0,5.98,r*a,1.83,.51,1.52,0xb28d79);
      box(0,6.66,r*a,2.52,.34,1.1,0xf5d9aa);
      box(1.1*r,7.78,0,.086,.12,2*w,0x3e4949);
      box(1.1*r,7.22,0,.077,.08,2*w,0x616263);
      for(let z=-w;z<=w;z+=.62)tube(point(1.1*r,6.81,z),point(1.1*r,7.82,z),.038,0x474459,3)
    }
    for(let z=-w;z<=w;z+=1.64)box(0,6.34,z,2.14,.15,.21,0x66504d);
    const signW=Math.min(3.82,h*.89);
    box(-1.13,6.47,0,.12,1.36,2*signW+.16,0x373047);
    quad(point(-1.203,6.52,-signW),point(-1.203,6.52,signW),point(-1.203,7.77,signW),point(-1.203,7.77,-signW),0xffffff,1.11,70+Math.floor(d/3));
    const uv=batch.uv,edge=1-(11*170+1+56*(d%3))/2048;
    uv[uv.length-7]=uv[uv.length-5]=edge-54/2048;
    uv[uv.length-3]=uv[uv.length-1]=edge-2/2048;
    roofShade(p,s,1.15,w,6.6)
  }
  // Sagging lines of shirts and towels over the narrow lanes, above the car
  // camera. The separate sleeves and seams stay legible even at low settings.
  for(let s=69;s<track.length-50;s+=range(59,99)){
    const p=track.sample(s),offset=half(p)+1.68;
    if(p.vista||bridges.some(b=>Math.abs(s-b)<8))continue;
    basis(p.x,p.y,p.z,p.tx,p.tz);
    const height=range(7.48,9.1);
    for(const side of [-1,1])tube(point(0,-1.5,side*offset),point(0,height+.17,side*offset),.047,0x625047,4);
    const n=Math.round(offset*2.15),sag=range(.76,1.26);
    const y=z=>height-sag*(1-z*z/(offset*offset));
    cable(point(0,height,-offset),point(0,height,offset),sag,.038,0x3b353f);
    for(let j=1;j<n;j++){
      if(rnd()<.28)continue;
      const z=offset*(2*j/n-1),col=pick(cloth),len=range(.66,1.09),shirt=rnd()<.62;
      function fold(w,top,base,c,x){
        const a=z-w,b=z+w;
        quad(point(x+.11,y(a)-base,a+.045),point(x+.08,y(b)-base,b+.045),point(x,y(b)-top,b),point(x,y(a)-top,a),c,.72,69,1.43)
      }
      fold(shirt?.23:.345,0,len,col,0);
      if(shirt)fold(.414,.01,.31,col,.015);
      else fold(.343,len-.16,len-.088,0xfff0d6,-.029)
    }
  }
  for(let s=11;s<track.length;s+=range(13,28)){
    const p=track.sample(s),side=rnd()<.5?1:-1;
    if(p.vista===side)continue;
    const d=(half(p)+1.39)*side;
    basis(p.x+p.rx*d,p.y,p.z+p.rz*d,p.tx*side,p.tz*side);
    const r=range(.95,1.55),h=range(3.5,5.45);
    const c=pick([0x5a883e,0x418953,0x247654,0x70a549,0x39713e]);
    tube(point(0,-3,0),point(.1,h,0),.17,0x72513e,5,.09);
    for(let j of [-1,1]){
      tube(point(.08,h-1.86,0),point(r*.77*j,h-.16,0),.088,0x704b3b,4,.06);
      crown(r*.77*j,h-.08,0,r*.72,c)
    }
    crown(0,h+r*.52,-.22,r*.89,c);
    const pt=cast(p,s,point(0,h,0));
    shade.beginPath();shade.ellipse(pt[0],pt[1],r*5.2,r*5,0,0,TAU);shade.fill()
  }
  for(let s=4;s<track.length;s+=range(15,34)){
    const p=track.sample(s),side=rnd()<.5?1:-1;
    const d=(half(p)+1.72)*side;
    basis(p.x+p.rx*d,p.y,p.z+p.rz*d,p.tx*side,p.tz*side);
    const flower=rnd()<.32;
    for(let j=0;j<4;j++){
      const x=j*1.08-1.62,y=.48+x*side*p.grade;
      crown(x,y,0,range(.63,1.08),pick([0x558240,0x397448,0x589143,0x406c38]));
      if(flower)crown(x,y+.64,-.18,.57,pick([0xdd3173,0xed5798,0xd43978]))
    }
  }
  // Plant the steep slopes where there is too little room for a building.
  for(let s=0;s<track.length;s+=range(2.3,5.2)){
    const p=track.sample(s);
    for(let side of [-1,1]){
      const d=side*range(13,26),x=p.x+d*p.rx,z=p.z+d*p.rz,y=track.ground(x,z);
      if(track.nearest(x,z).dist<13||y<=p.y+1.1)continue;
      basis(x,y-.3,z,p.tx,p.tz);
      for(let j=0;j<4;j++){
        const r=range(1.3,3.35), col=pick([0x68a348,0x478354,0x326f4d,0x57954c,0x3c7d4e]);
        crown(range(-2,2),range(.35,1.7),range(-1,1),r,col)
      }
    }
  }
  }
  function roadside(p,side,gap,y=p.y){
    const d=side*(half(p)+gap);
    basis(p.x+p.rx*d,y,p.z+p.rz*d,p.tx*side,p.tz*side)
  }
  function behind(p,side,gap){
    const d=side*(half(p)+gap);
    return [p.x+p.rx*d,p.z+p.rz*d]
  }
  function billboard(side,y,w,h,tile,z=0,x=0){
    const a=z-w*.5*side,b=z+w*.5*side;
    quad(point(x,y,a),point(x,y,b),point(x,y+h,b),point(x,y+h,a),0xffffff,1.08,tile)
  }
  function directionSign(s,side){
    const p=track.sample(s);roadside(p,side,1.36);
    const wood=mountain?0x714634:0x657582;
    for(const z of [-.76,.76])tube(point(0,-1.8,z),point(0,2.52,z),.067,wood,4);
    box(0,1.54,0,.105,1.12,2.25,wood);
    billboard(side,1.566,2.19,1.07,40+area(s),0,-side*.064)
  }
  function treeShade(p,s,x,y,z,r){
    const a=cast(p,s,point(x,0,z)),b=cast(p,s,point(x,y,z));
    if(Math.min(a[0],b[0])>shadeCanvas.width+r*scaleD||Math.max(a[0],b[0])<-r*scaleD)return;
    shade.strokeStyle='black';shade.beginPath();shade.moveTo(...a);shade.lineTo(...b);shade.lineWidth=1.1;shade.stroke();
    if(mountain){
      shade.beginPath();shade.ellipse(b[0],b[1],r*scaleD,r*scaleS,0,0,TAU);shade.fill()
    }else{
      for(let j=0;j<9;j++){
        const angle=j*2.39,dx=Math.cos(angle)*r,dz=Math.sin(angle)*r;
        blot([b,[b[0]+(dx*.5-dz*.22)*scaleD,b[1]+(dz*.5+dx*.22)*scaleS],
          [b[0]+dx*scaleD,b[1]+dz*scaleS],[b[0]+(dx*.5+dz*.22)*scaleD,b[1]+(dz*.5-dx*.22)*scaleS]])
      }
    }
  }
  function resort(s,far=false){
    const p=track.sample(s),w=far?range(18,29):range(15,21),depth=range(12,17);
    const gap=(far?range(40,73):range(7.3,12))+depth*.5;
    const [x,z]=behind(p,1,gap),y=track.ground(x,z);
    if(y<1||clearance(x,z)<Math.hypot(w,depth)*.5+1)return;
    roadside(p,1,gap,y);
    const k=rnd()*8|0,clr=fresh[k],trim=0xfff5e3;
    const floors=far?Math.floor(range(2,8)):pick([1,1,2,2,3,4]);
    const n=!far&&s>41&&s<118?1:floors,h=4+n*8.4;
    const front=-depth*.5;
    box(0,-9,0,w,9,depth,resortPaint[k],.65);
    box(0,0,0,w,4,depth,0xffffff,.94,[k,k,k,k]);
    for(let j=0;j<n;j++){
      box(0,4+j*8.4,0,w,8.4,depth,0xffffff,.98,[k+8,k+8,k+8,k+8],1.13,false);
      if(!far){
        box(0,3.76+j*8.4,front-.28,w+.22,.39,1.27,trim);
        if(j%2===0)box(0,4.14+j*8.4,front-.31,w+.12,.14,1.25,clr)
      }
    }
    box(0,h-.11,0,w+.58,.55,depth+.42,trim);
    box(w*.11,h+.28,0,w*.38,range(1.3,3.7),depth*.6,0xeadfc9);
    if(far)return;
    for(let sign of [-1,1]){
      box(sign*w*.475,-1,front-.31,.77,h+1.8,.72,resortPaint[k]);
      box(sign*w*.47,0,front-.73,.23,h+.9,.21,trim)
    }
    box(0,3.17,front-1.42,w*.72,.39,3.15,clr);
    box(0,3.54,front-1.41,w*.72+.12,.18,3.23,trim);
    for(let sign of [-1,1])tube(point(sign*w*.31,-2,front-2.62),point(sign*w*.31,3.2,front-2.62),.18,trim,6);
    const sy=rnd()<.47?3.35:h+.08,sz=sy===3.35?front-3.08:front-.65;
    box(0,sy,sz,8.72,2,.24,0xffedc8);
    quad(point(4.28,sy+.09,sz-.135),point(-4.28,sy+.09,sz-.135),point(-4.28,sy+1.91,sz-.135),point(4.28,sy+1.91,sz-.135),0xffffff,1.18,24+k);
    if(rnd()<.51){
      const z0=front-1.06;
      box(-w*.41,4.24,z0,.36,4.93,2.17,clr);
      billboard(1,4.37,2,4.68,k+48,z0,-w*.41-.21)
    }
    roofShade(p,s,w/2,depth/2,Math.min(h,21))
  }
  function umbrella(r,col){
    const y=r*1.59;
    tube(point(0,-3,0),point(0,y+.11,0),.045,0xffecd3,4);
    const tip=point(0,y,0);
    let prev=point(r,y-.55,0);
    for(let j=1;j<=10;j++){
      const a=j*TAU/10,next=point(r*Math.cos(a),y-.55,r*Math.sin(a));
      const c=j%2?col:0xfff5de;
      quad(prev,next,tip,tip,c,.91,69,1.23);
      const low=p=>[p[0],p[1]-.21,p[2]];
      quad(low(prev),low(next),next,prev,c,.76);
      prev=next
    }
    if(r>1.65)for(let q of [-1,1]){
      const x=q*.66;
      box(x,.21,0,.79,.17,1.84,0xfff7e2);
      quad(point(x-.4,.34,.24),point(x+.4,.34,.24),point(x+.4,1.12,1.01),point(x-.4,1.12,1.01),col)
    }
  }
  function concession(s,side,rescue){
    const p=track.sample(s),gap=side===-1?5.76:4.92;
    roadside(p,side,gap,p.y-.39);
    const k=Math.floor(rnd()*8),c=rescue?0xf25239:fresh[k],h=rescue?2.36:.19,w=rescue?3.32:5.6;
    if(rescue){
      for(const q of [-1,1])for(const r of [-1,1])box(q*1.28,-6,r*1.46,.19,h+6,.19,0xe2d3b7);
      box(0,h-.28,0,4.58,.28,4.18,c);
      box(0,h,0,w,1.14,3.28,c);
      box(0,h+1.14,0,w,1.21,3.28,0x4c8291);
      box(0,h+1.12,0,w+.16,.16,3.44,0xffecd7);
      for(const q of [-1,1])for(const r of [-1,1])box(q*1.64,h+1.17,r*1.61,.1,1.33,.1,0xfff2dc);
      box(0,h+.28,-1.67,.85,.22,.08,0xffffff);
      box(0,h-.034,-1.67,.22,.85,.08,0xffffff);
      tube(point(1,h+2,0),point(1,h+5,0),.051,0xf5f4de,4);
      quad(point(1,h+4,0),point(2.7,h+3.96,.42),point(2.8,h+4.82,.49),point(1,h+5,0),0xf84a32)
    }else{
      box(0,-5,0,w,5.2,3.92,0xdbb183);
      box(0,h,0,w,2.83,3.92,0xffffff,1,[k+16,k+16,k+16,k+16]);
      box(0,h+.76,-2,w+.08,.18,.64,0xffeab8);
      const f=w*.5+.28;
      quad(point(f,h+1.86,-3.11),point(-f,h+1.86,-3.11),point(-f,h+2.17,-2),point(f,h+2.17,-2),0xffffff,1,32+k)
    }
    const y=h+(rescue?2.35:2.83);
    box(0,y,0,w+1.02,.24,4.62,0xfff3d7);box(0,y+.24,0,w+1.05,.19,4.66,c);
    roofShade(p,s,w*.52,2.34,y)
  }
  function skyWheel(s){
    const p=track.sample(s);roadside(p,1,23,p.y-1);
    const h=22,r=17,white=0xfff5db;
    box(0,-8,0,18,9,29,0x80b5bc);box(0,.9,0,18.4,.61,29.5,0xf2e7c8);
    for(const side of [-1,1]){
      for(const z of [-10,10])tube(point(side*5.2,1,z),point(side*2.3,h,0),.71,0xf95652,6,.46);
      for(let j=0;j<24;j++){
        const at=(t,rad)=>point(side*1.64,h+Math.cos(t*TAU/24)*rad,Math.sin(t*TAU/24)*rad);
        tube(at(j,r),at(j+1,r),.17,white,4);
        tube(at(j,r-1),at(j+1,r-1),.11,0x80cfcc,4);
        tube(at(j,r),at(j+1,r-1),.086,white,3);
        if(j%2===0)tube(point(side*2.12,h,0),at(j,r),.097,white,3)
      }
    }
    tube(point(-2.7,h,0),point(2.7,h,0),1.33,0xe12753,9);
    for(let j=0;j<24;j++){
      const a=j*TAU/24,y=h+Math.cos(a)*r,z=Math.sin(a)*r,c=fresh[j%8];
      box(0,y-1.89,z,3.14,.86,2.01,c);
      box(0,y-1.03,z,3.04,.91,1.92,0x316885);
      box(0,y-.12,z,3.36,.19,2.2,c)
    }
  }
  function shoreline(){
    const L=track.length;
    skyWheel(145);
    for(let s=5;s<L;s+=range(22,35))if(s<118||s>172)resort(s);
    for(let s=0;s<L;s+=range(26,59))resort(s,true);
    // Alternating Copacabana stones follow the exact roadside elevation.
    for(let s=0;s<L;s+=6){
      const p=track.sample(s),q=track.sample(s+6),side=-1;
      roadside(p,side,0);
      const at=(v,d,y)=>[v.x+side*(half(v)+d)*v.rx,v.y+y,v.z+side*(half(v)+d)*v.rz];
      quad(at(p,.55,.194),at(q,.55,.194),at(q,2.22,.194),at(p,2.22,.194),0xffffff,1,64);
      if(s%156<120){
        for(const y of [.55,1.03]){
          quad(at(p,2.12,y),at(q,2.12,y),at(q,2.12,y+.073),at(p,2.12,y+.073),y===.55?0x56a7ac:0xfffcf1)
        }
        for(const v of [p,q])tube(at(v,2.12,.16),at(v,2.12,1.13),.066,0x3095a6,4)
      }
    }
    for(let side of [-1,1]){
      for(let s=6;s<L;s+=range(12,20)){
        const p=track.sample(s),h=range(7.72,11.84);
        roadside(p,side,side===1?range(2.98,4.2):range(2.38,3.12));
        palm(h);treeShade(p,s,0,h,0,3.4)
      }
      for(let s=side===-1?31:66;s<L-24;s+=range(63,104))concession(s,side,side===-1&&rnd()<.34);
    }
    for(let s=13;s<L;s+=range(8,14)){
      const p=track.sample(s),gap=range(10,23),c=pick(fresh);
      for(let j=0;j<(rnd()<.52?2:1);j++){
        const g=gap+j*8,[x,z]=behind(p,-1,g),y=track.ground(x,z);
        if(y<.8)continue;
        roadside(p,-1,g,y-.18);umbrella(range(1.48,2.36),c)
      }
    }
    for(let s=15;s<L;s+=46){
      const p=track.sample(s),side=s%92===15?-1:1;
      roadside(p,side,1.35);
      tube(point(0,-.44,0),point(0,7.12,0),.112,0x4f8b99,5,.073);
      for(const q of [-1,1]){
        tube(point(0,6.3,0),point(q*1.2,7.07,-.1),.073,0x204659,4);
        box(q*1.24,6.93,-.1,.84,.14,.47,0xf3fbf6)
      }
      if(s%92===15){
        const col=pick(fresh);
        quad(point(0,2.68,0),point(.3,2.85,1.11),point(.11,6.3,.86),point(0,6.3,0),col);
        quad(point(.3,2.85,1.11),point(.35,3.12,1.46),point(.12,6.3,1.21),point(.11,6.3,.86),0xffedbf)
      }
    }
    for(let s=77;s<L;s+=177)directionSign(s,1)
  }
  function conifer(x,y,z,h,near=true){
    const bark=0x644238;
    const c=pick([0x215443,0x326951,0x226053,0x49825b,0x2b6f5f,0x356951,0x18564b]);
    const n=near?7:5;
    if(near)tube(point(x,y-4,z),point(x,y+h*.54,z),h*.023,bark,4,h*.012);
    else quad(point(x-.24,y-5,z-.16),point(x+.24,y-5,z+.16),point(x+.13,y+.41*h,z+.08),point(x-.13,y+.41*h,z-.08),bark);
    const size=range(.155,.222)*h;
    for(let k=0;k<(near?3:2);k++){
      const t=near?k*.5:k,low=y+h*(.19+t*.4),top=point(x,y+h*(.68+t*.32),z);
      const r=size*(1-t*.38),rot=k*1.24;
      const vertices=[];
      for(let i=0;i<n;i++){
        const a=i*TAU/n+rot,q=r*range(.86,1.08);
        vertices.push(point(x+q*Math.cos(a),low+range(-.033,.033)*h,z+q*Math.sin(a)))
      }
      for(let i=0;i<n;i++){
        const value=(.74+.27*t)*(.71+Math.max(0,-Math.sin(i*TAU/n+rot+.98))*.61);
        quad(vertices[i],vertices[(i+1)%n],top,top,c,value,69,1.34)
      }
    }
  }
  function outcrop(x,y,z,r,color,lit=1){
    const base=point(x,y-.84*r,z),peak=point(x+.17*r,y+.85*r,z),ring=[];
    for(let i=0;i<6;i++){
      const a=i*TAU/6;
      ring.push(point(x+Math.cos(a)*r,y+range(-.27,.22)*r,z+Math.sin(a)*r))
    }
    for(let i=0;i<6;i++){
      const a=ring[i],b=ring[(i+1)%6],v=lit*range(.68,1.05);
      quad(base,base,a,b,color,v*.45,69,1.58);quad(a,b,peak,peak,color,v*.85,69,1.34)
    }
  }
  function broadleaf(h){
    const c=pick([0xe28a36,0xe4af41,0xaaba4c,0xc26935,0x75a655,0x87a242]);
    tube(point(0,-3,0),point(0,h*.87,0),h*.037,0x66423a,5,.088);
    for(let sign of [-1,1]){
      tube(point(0,h*.34,0),point(sign*h*.18,h*.66,.2),.132,0x775041,3,.06);
      outcrop(sign*h*.166,h*.68,.22,h*.239,c)
    }
    outcrop(.12,h*.87,-.32,h*.254,c,1.18)
  }
  function rockFace(s,side,length){
    const n=Math.ceil(length/5.33),tone=pick([0x9d7d73,0x877b7b,0x897976,0x947560,0x746e74]);
    const height=range(10,22);
    let prev=null;
    for(let i=0;i<=n;i++){
      const t=i/n,p=track.sample(s+t*length),h=height*(.13+Math.sin(t*Math.PI)*range(.77,1.13));
      if(p.vista===side)break;
      const d=range(3.28,5.2);
      roadside(p,side,d);
      const x=range(-.83,.83),top=range(-.71,.71);
      const ring=[point(0,-4,0),point(.28*x,.11*h,.11),point(x,.48*h,range(.23,2.4)),
        point(top,.94*h,range(1.8,3.1)),point(.8*top,h,4.67),point(0,h-2,9.68),point(0,-4,11.4)];
      if(prev){
        for(let j=0;j<6;j++){
          const c=j>=3?pick([0x708844,0x819349,0x5b7b49,0x547b57]):tone;
          const tile=j>=3?69:56+(i+j)%7;
          const k=j===0?.59:j===1?.69:j===2?.84:1;
          quad(prev[j],ring[j],ring[j+1],prev[j+1],c,k*range(.86,1.12),tile,1.19)
        }
      }
      if(i>0&&i<n){
        if(rnd()<.73)conifer(0,h-1,5.7,range(6.5,13),false);
        if(rnd()<.48)outcrop(0,h-.44,3.4,range(1.2,2.24),0x60924e)
      }
      if(rnd()<.53)outcrop(0,.11,-.12,range(.68,1.87),tone);
      const v=cast(p,s+t*length,point(top,h,2.5));
      if(i>0&&i<n)blot([v,[v[0],v[1]+6.5*scaleS],cast(p,s+t*length,point(3.5,0,0)),cast(p,s+t*length,point(-3.5,0,0))]);
      prev=ring
    }
  }
  function lodge(s,side,shop){
    const p=track.sample(s),w=range(7.4,10.84),d=range(6.24,8.84),k=Math.floor(rnd()*8);
    const gap=range(3.6,6.7)+d*.5;
    const [x,z]=behind(p,side,gap);
    if(clearance(x,z)<Math.hypot(w,d)*.5+1)return;
    roadside(p,side,gap,p.y+.35);
    const base=pick([0xb8997a,0x97887e,0xb8a893]),trim=0xffdfac;
    const h=shop||rnd()<.48?6.4:3.2,r=h+range(2.46,3.83);
    box(0,-13,0,w,13,d,base,.68);
    box(0,0,0,w,3.2,d,0xffffff,1,[shop?k+16:k,k+8,k,k+8]);
    if(h>4)box(0,3.2,0,w,3.2,d,0xffffff,.91,[k+8,k+8,k+8,k+8]);
    const width=w*.5+.73,f=d*.5+.75;
    for(let side of [-1,1]){
      const corner=width*side,g=point(0,r,-f),e=point(corner,h-.34,-f);
      quad(e,point(corner,h-.34,f),point(0,r,f),g,0xffffff,side===1?1.13:.82,k+32);
      tube(e,g,.11,trim,4);
      const wall=side*d*.5;
      const a=point(-w*.5,h,wall),b=point(w*.5,h,wall),c=point(0,r,wall);
      quad(a,b,c,c,lakePaint[k],.7);
      box(side*(w/2-.075),0,-d*.5-.12,.23,h,.23,trim);
      tube(point(0,h,wall+.04*side),point(0,r,wall+.04*side),.109,0x684638,4)
    }
    box(w*.34,h-.34,1.14,.86,r-h+.81,.84,0xb97b64);
    box(w*.34,r+.41,1.14,1.06,.16,1.02,0xf4ddbd);
    box(0,-.24,-f,w*.94,.33,2.13,base);
    box(0,2.8,-f,w*.98,.22,1.95,0x64392b);
    for(let x of [-1,1])box(x*w*.434,-2,-f-.75,.16,4.89,.16,0x754631);
    if(shop){
      box(0,h-.28,-f,4.92,1.37,.22,0xffdda9);
      quad(point(2.37,h-.21,-f-.124),point(-2.37,h-.21,-f-.124),point(-2.37,h+1,-f-.124),point(2.37,h+1,-f-.124),0xffffff,1.12,k+24)
    }
    roofShade(p,s,width,f,r)
  }
  function railroadBridge(s){
    const p=track.sample(s),a=half(p)+1.52,span=a+13.8,h=8.03;
    roadside(p,1,-half(p));
    const steel=0x43545a,iron=0x974932;
    // Granite abutments and tall end piers carry the span to the hillsides.
    for(const q of [-1,1]){
      const z=q*(span-1.4);
      box(0,-29,z,5.42,h+29,2.29,0x8f7a72,.72,null,1.36);
      box(0,h-1.25,z,6.12,1.26,3.06,0xcdac8e);
      for(let x of [-1.72,1.72])box(x,-29,z,1.74,h+28,2.99,0xa49483,.67,null,1.32);
      const t=point(0,h-.3,z),b=point(0,-2,q*(a+.1));
      for(let x of [-1.3,1.3])tube([b[0]+x*ux,b[1],b[2]+x*uz],[t[0]+x*ux,t[1],t[2]+x*uz],.47,0x975b42,4)
    }
    for(const z of [-a,a]){
      box(0,-7,z,3.47,h+7,.83,0xa88d77,.84);
      box(0,h-1.4,z,4.12,1.39,2.35,0xc1aa89);
      for(let j=0;j<4;j++)box(0,h-3.9+j*.63,z,3.63,.09,1.1,0x67574e);
    }
    box(0,h-.21,0,4.04,.38,span*2,0x76514a);
    quad(point(-2,h-.24,-span),point(-2,h-.24,span),point(2,h-.24,span),point(2,h-.24,-span),steel);
    for(const sign of [-1,1]){
      const x=sign*2;
      box(x,h+.15,0,.32,.31,span*2,iron);
      box(x,h+2.81,0,.31,.31,span*2,iron);
      box(x,h+3.16,0,.18,.116,span*2,0xffd164);
      for(let j=-6;j<=6;j++){
        const z=span*j/6;
        tube(point(x,h+.19,z),point(x,h+2.94,z),.136,iron,4);
        if(j<6)tube(point(x,h+.29,z),point(x,h+2.87,z+span/6),.119,iron,4);
      }
    }
    box(-2.27,h-.4,0,.18,2.36,7.92,0xe2b472);
    billboard(1,h-.3,7.71,2.16,40+area(s),0,-2.38);
    roofShade(p,s,2,span,h)
  }
  function skyLine(s){
    const p=track.sample(s);
    roadside(p,1,-half(p));
    const m=0x374757;
    for(let side of [-1,1]){
      const end=side*34;
      for(let q of [-1,1])tube(point(2*q,-32,end),point(.76*q,23,end),.49,m,6,.18);
      box(0,22.8,end,7,.58,1.2,m)
    }
    for(const x of [-2.8,2.8]){
      const y=z=>17.4+6*(z/34)**2;
      for(let z=-34;z<34;z+=4)tube(point(x,y(z),z),point(x,y(z+4),z+4),.055,m,3);
      for(const z of (x<0?[-19,8]:[-8,19])){
        const Y=y(z)-4;
        tube(point(x,Y+2.1,z),point(x,Y+4,z),.11,m,4);
        box(x,Y,z,2.31,.98,2.49,x>0?0xf8a625:0xf35029);
        box(x,Y+.98,z,2.21,1.37,2.39,0x344c5d);
        box(x,Y+2.35,z,2.41,.24,2.55,0xffedc1);
        for(let q of [-1,1])for(let j of [-1,1])box(x+q*1.09,Y+.96,z+j*1.18,.11,1.39,.11,0xe1dbd3)
      }
    }
  }
  function highlands(){
    const L=track.length;
    const villages=track.open?[-8,L*.204,L*.487,L*.756,L-52,L+62]:[48,L*.19,L*.438,L*.618,L*.819,L*.96];
    function town(s){return villages.some(d=>Math.abs(s-d)<62)}
    for(const center of villages){
      for(let j=-3;j<=3;j++){
        const s=center+15*j,p=track.sample(s);
        const side=p.vista?-p.vista:1;
        lodge(s,side,j===0||j%3===1);
        if(p.vista===0&&rnd()<.64)lodge(s,-side,j%2===0)
      }
    }
    for(const side of [-1,1]){
      for(let s=roadStart+16;s<roadEnd;){
        const p=track.sample(s),len=range(39,103);
        if(town(s)||town(s+len*.56)||p.vista===side||rnd()<.25){s+=24;continue}
        rockFace(s,side,track.open?Math.min(roadEnd-s,len):len);s+=len+range(14,53)
      }
      for(let s=roadStart+7;s<roadEnd;s+=range(5.1,10.8)){
        const p=track.sample(s),valley=p.vista===side;
        if((valley&&rnd()<.68)||(town(s)&&!valley)||s<10&&side===-1)continue;
        const gap=range(4.2,10.8),[x,z]=behind(p,side,gap),y=track.ground(x,z)-.54;
        roadside(p,side,gap,y);
        const h=range(7.8,valley?13.2:18.68);
        if(rnd()<.24)broadleaf(range(5.21,9.57));
        else conifer(0,0,0,h);
        treeShade(p,s,0,h*.65,0,h*.18)
      }
      for(let s=roadStart+4;s<roadEnd;s+=range(3.1,7.9)){
        const p=track.sample(s),sideDrop=p.vista===side;
        if(town(s)&&rnd()<.49)continue;
        const gap=range(2.65,4.7);
        roadside(p,side,gap,p.y-.28);
        const green=pick([0x7d9d42,0xbd8e37,0x998551,0x3a6e45,0x599246,0x5f8448]);
        for(let j=0;j<3;j++)outcrop(j-1,.15,.32,range(.68,sideDrop?1.24:1.91),j===1&&rnd()<.28?0x9c8370:green);
      }
      for(let s=roadStart;s<roadEnd;s+=5){
        const p=track.sample(s),q=track.sample(s+5);
        if(p.vista!==side&&Math.sin(s*.055)>.52)continue;
        roadside(p,side,1.5);
        const v=(a,h)=>[a.x+side*(half(a)+1.5)*a.rx,a.y+h,a.z+side*(half(a)+1.5)*a.rz];
        tube(v(p,-.32),v(p,1.18),.111,0x88613e,4);
        for(let y of [.62,1.02])quad(v(p,y),v(q,y),v(q,y+.114),v(p,y+.114),0xb18a64)
      }
    }
    // Distant pine groves trail off down the slopes and leave the lake open.
    for(let s=roadStart;s<roadEnd;s+=range(4.1,8.3)){
      const p=track.sample(s);
      for(let side of [-1,1])for(let i=0;i<3;i++){
        const gap=range(12.6,26)+16.4*i,[x,z]=behind(p,side,gap),y=track.ground(x,z)-.53;
        if(y<1.5||clearance(x,z)<9.4)continue;
        roadside(p,side,gap,y);
        conifer(0,0,0,range(7,18),false)
      }
    }
    const spans=track.open?[248,.43*L,L-360]:[138,.64*L];
    for(const s of spans)railroadBridge(s);
    for(const s of [.241*L,.79*L])skyLine(s);
    for(let s=71;s<L-10;s+=152)directionSign(s,track.sample(s).vista===1?-1:1)
    if(track.open){
      // Flags lead into the finish and continue into the deceleration zone.
      for(let i=-8;i<=5;i++){
        if(!i)continue;
        const p=track.sample(L+i*12);
        for(const side of [-1,1]){
          roadside(p,side,1.08);
          tube(point(0,-.25,0),point(0,5.17,0),.065,0x303549,4);
          const fabric=i%2?0x54f4d7:0xff6b36;
          quad(point(0,1.77,0),point(.21,2.14,1.39),point(.08,5.04,1.18),point(0,5.13,0),fabric);
          quad(point(.21,2.14,1.39),point(.1,2.21,1.75),point(0,5.02,1.54),point(.08,5.04,1.18),0xfff5df)
        }
      }
    }
  }
  if(beach)shoreline();
  else if(mountain)highlands();
  else morro();
  for(const b of blocks.values()){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setIndex(b.i);g.computeBoundingSphere();
    group.add(new THREE.Mesh(g,mat))
  }
  blocks.clear();batch=null;
  const shadeTexture=new THREE.CanvasTexture(shadeCanvas);
  const shadeMat=new THREE.MeshBasicMaterial({map:shadeTexture,side:THREE.DoubleSide,transparent:true,opacity:.34,depthWrite:false,forceSinglePass:true});
  // Cull the lightmap by section like the road itself. Each view used to
  // submit the full circuit's shadow mesh even for one short visible bend.
  for(let start=roadStart;start<roadEnd;start+=156){
    const end=Math.min(start+156,roadEnd);
    const shadeGeo=new THREE.BufferGeometry(),pp=[],uv=[],indices=[];
    for(let s=start;s<=end;s++){
      const p=track.sample(s),id=pp.length/3,h=half(p);
      // Match the two road halves to prevent clipping on slopes.
      const offsets=[[0,.032],[-h,.032],[h,.032],[-h-.14,.19],[-h-2.25,.19],[h+.14,.19],[h+2.25,.19]];
      for(const [d,y] of offsets){
        pp.push(p.x+p.rx*d,p.y+y,p.z+p.rz*d);
        uv.push((shadowWidth+d)/(2*shadowWidth),1-(s-roadStart)/(roadEnd-roadStart))
      }
      if(id)for(let [a,b] of [[0,1],[0,2],[3,4],[5,6]])indices.push(id+a-7,id+b-7,id+b,id+a-7,id+b,id+a)
    }
    shadeGeo.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));
    shadeGeo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    shadeGeo.setIndex(indices);shadeGeo.computeBoundingSphere();
    const mesh=new THREE.Mesh(shadeGeo,shadeMat);mesh.renderOrder=-5;group.add(mesh);
  }
  return function cityCull(camera,range){
    for(const mesh of group.children){
      const sphere=mesh.geometry.boundingSphere;
      mesh.visible=sphere.center.distanceToSquared(camera.position)<(range+sphere.radius)**2
    }
  }
}
