function createAudio(){
  let ctx,master,noise,engines=[],mix,beat=0,next=0,music;
  const smooth=(p,x,d=.045)=>p.setTargetAtTime(x,ctx.currentTime,d);
  function node(v,to){
    let a=ctx.createGain();a.gain.value=v;a.connect(to);return a
  }
  function filter(type,f,q,to){
    let b=ctx.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.connect(to);return b
  }
  function hiss(to){
    let src=ctx.createBufferSource();src.buffer=noise;src.loop=true;src.connect(to);src.start(0,Math.random())
  }
  function motor(side,player=true){
    let pan=ctx.createStereoPanner();pan.pan.value=side;pan.connect(mix);
    let gain=node(0,pan),lp=filter('lowpass',620,.8,gain);
    let waves=[1,2,3.01,4,6.02,8,10.01,12,15.99,18].map((n,i)=>{
      let o=ctx.createOscillator();o.type='sine';o.connect(node([.38,.65,.15,.35,.17,.11,.08,.08,.05,.04][i],lp));o.start();return {n,o}
    });
    let rumble=node(.12,lp);hiss(rumble);
    let tire=node(0,pan),squeal=filter('bandpass',1400,4.2,tire);
    let whistle=node(0,pan);hiss(squeal);hiss(filter('lowpass',440,.4,whistle));
    // Continuously varying filtered friction avoids retriggering the impact
    // sound for every contact step. Only the two player cars need this bus.
    let rail,rub,grit,rush,jet;
    if(player){
      rush=node(0,pan);jet=filter('bandpass',630,.9,rush);hiss(jet);
      rail=ctx.createStereoPanner();rail.connect(mix);
      rub=node(0,rail);grit=filter('bandpass',1500,1.8,rub);
      hiss(grit);hiss(filter('bandpass',290,1.3,node(.68,rub)));
    }
    return {waves,gain,lp,tire,squeal,whistle,rail,rub,grit,rush,jet,impact:0,gear:1,lastWall:-1,contact:0,peak:0}
  }
  function init(){
    try{
      if(ctx){if(ctx.state==='suspended')ctx.resume().catch(()=>{});return}
      ctx=new AudioContext();
      let limiter=ctx.createDynamicsCompressor();limiter.connect(ctx.destination);
      master=node(options.sound?.5:0,limiter);mix=node(1,master);music=node(.48,master);
      noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
      let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
      engines=[motor(-.21),motor(.26),motor(.03,false)];
    }catch{}
  }
  function hit(f,end,vol,d,type='sine',start=0,out=master){
    if(!ctx||!out)return;
    let t=ctx.currentTime+start,g=node(0,out),o;
    if(type==='noise'){o=ctx.createBufferSource();o.buffer=noise;o.connect(filter('bandpass',f,1.1,g))}
    else{o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);o.connect(g)}
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.start(t);o.stop(t+d+.015);
  }
  function rhythm(){
    if(next<ctx.currentTime)next=ctx.currentTime;
    while(next<ctx.currentTime+.095){
      let b=beat%16,start=next-ctx.currentTime;
      if([0,3,6,10,12].includes(b))hit(145,42,.79,.27,'sine',start,music);
      if([4,11,14].includes(b)){hit(1800,0,.39,.13,'noise',start,music);hit(277,130,.21,.105,'triangle',start,music)}
      if(b%2||b===8)hit(8400,0,.125,.063,'noise',start,music);
      let n=[55,49,65.406,41.203][(beat>>4)%4];
      if([0,6,10].includes(b))hit(n,n,.44,.39,'triangle',start,music);
      if([2,5,9,15].includes(b))hit(n*(b===9?12:8),n*8,.13,.15,'triangle',start,music);
      next+=60/117/4;beat++
    }
  }
  function update(running,cars=[],players=1){
    if(!master)return;
    smooth(master.gain,options.sound?.52:0);smooth(mix.gain,running?1:0);
    smooth(music.gain,running&&options.music?.4:0);
    if(!running||!options.sound)return;
    if(options.music)rhythm();
    let nearest,dist=48;
    for(let i=players;i<cars.length;i++)for(let j=0;j<players;j++){
      let d=Math.abs(cars[i].s-cars[j].s);if(d<dist){dist=d;nearest=cars[i]}
    }
    engines.forEach((e,i)=>{
      let c=i===2?nearest:i<players?cars[i]:null;
      let f=c?(i===2?.16*(1-dist/48):players===1?.91:.61):0;
      smooth(e.gain.gain,f*(c?.shiftTime>0?.12:.19+.18*(c?.throttle||0)));
      smooth(e.tire.gain,c?f*c.slip*1.35:0);smooth(e.whistle.gain,c?f*c.speed*.009:0);
      if(e.rub){
        smooth(e.rush.gain,c?f*c.boost*.44:0,.027);
        smooth(e.jet.frequency,630+850*(c?.boost||0),.12);
        const amount=c?(c.scrape||0)*Math.min(1,c.speed/12):0;
        if(!c?.wallSide||(!c.wallHit&&amount<.05)){e.contact=0;e.peak=0}
        smooth(e.rub.gain,amount*f*.94,amount>.03?.019:.073);
        if(c&&c.wallSide){
          smooth(e.rail.pan,(players===2?(i?.33:-.33):0)+c.wallSide*.32,.012);
          smooth(e.grit.frequency,870+Math.min(c.speed,45)*38+amount*265,.034)
        }
      }
      if(!c)return;
      smooth(e.squeal.frequency,940+480*c.slip+Math.random()*105);
      smooth(e.lp.frequency,250+c.rpm*.165+c.throttle*490);
      for(let w of e.waves)smooth(w.o.frequency,w.n*c.rpm/60,.031);
      if(i<players){
        if(e.impact!==c.impactCounter&&c.hit>.07){
          if(c.wallHit&&e.rail){
            const h=c.wallHit,t=ctx.currentTime;
            if((e.contact!==c.wallSide||h>e.peak+.23)&&t-e.lastWall>.17){
              e.lastWall=t;e.contact=c.wallSide;e.peak=h;
              const gain=Math.sqrt(f*h);
              hit(115+44*h,38,gain*.88,.17+.24*h,'sine',0,e.rail);
              hit(490,0,gain*1.6,.115+.19*h,'noise',0,e.rail);
              hit(2840,0,h*gain*.61,.088,'noise',0,e.rail);
              hit(177,49,h*gain*.31,.21,'triangle',.046,e.rail)
            }
          }else{hit(130,26,.7*c.hit,.29);hit(870,0,1.3*c.hit,.24,'noise')}
        }
        if(e.gear!==c.gear){hit(118,45,.46,.12);hit(1630,0,.27,.1,'noise')}
        e.gear=c.gear;e.impact=c.impactCounter;
      }
    })
  }
  return {init,update,click(){hit(620,355,.13,.065,'triangle')},beep(go){hit(go?987:555,go?987:555,.29,go?.54:.2,'sine')},win(){[392,493.88,587.33,784].forEach((n,i)=>hit(n,n,.39,.51,'triangle',.12*i))}}
}
