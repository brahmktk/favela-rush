// Metres, seconds and radians. Local axes are forward and right.
function createRace(track, playerCount=1, laps=2, mode='race',difficulty=1) {
  const {sin,cos,atan,atan2,hypot,abs,sign,sqrt,tanh,min,max,exp}=Math;
  const clamp=(x,a,b)=>max(a,min(b,x)), sat=x=>clamp(x,0,1);
  const ease=(a,b,t)=>a+(b-a)*sat(t);
  const toward=(a,b,d)=>a+clamp(b-a,-d,d);
  const L=track.length, half=track.width*.5, race=mode==='race';
  const total=race?6:Math.max(1,playerCount);
  const wheelbase=2.65, top=[0,16.9,27,37.3,46.4,55.8,66], red=7600;
  const signedDistance=s=>s-L*Math.round(s/L);
  const maxSteer=v=>min(.578,.109+atan(60/(v*v+31)));
  const names=['Nina','Davi','Lua','Caio','Bia','Teo'];
  const grid=[2,3,0,1,4,5];
  const cars=Array.from({length:total},(_,i)=>{
    const p=grid[i],d=total>1?(p%2?2.5:-2.5):0;
    return {
      id:i,name:i<playerCount?'P'+(i+1):names[i],s:race?-5-(p%2)-[0,8,19][p>>1]:-5,d,yaw:0,
      nitro:1,boost:0,boosting:false,_boostLock:false,_lastBoost:0,
      v:0,lateral:0,omega:0,steer:0,rpm:950,gear:1,brake:0,hand:false,throttle:0,shiftTime:0,
      drift:0,drifting:false,driftScore:0,combo:0,hit:0,accel:0,latAccel:0,speed:0,slip:0,
      finished:false,time:0,place:race?p+1:i+1,lap:1,lastLap:0,bestLap:0,impactCounter:0,
      _lane:d,_input:0,_rev:0,_shift:0,_cool:0,_slide:0,_chain:0,_ticker:0,
      _side:0,_arc:0,_release:0,_flip:0,_handTime:0,_memo:0,_memoTime:0,_bendStart:false,
      wallSide:0,wallPoint:0,wallHit:0,scrape:0,_rebound:0,_strike:0,_rub:0,
      _lapStart:0,_impact:0,_wall:0,
      _skill:[.94,1,1.022,1.015,1.01][difficulty]-[0,.102,.034,.074,0,.047][i]*[.94,.89,.62,.44,.29][difficulty],
      _reaction:[.43,.21,.105,.06,.025][difficulty]+[0,.15,.08,.09,0,.035][i]
    };
  });
  // Share curvature, sight lines and a grade-aware braking envelope across
  // the grid. These are speed targets only. Drivers actuate the same pedals,
  // steering rack and nitro supply as the players.
  const N=Math.ceil(L), pitch=L/N;
  const roadIndex=s=>((Math.floor(s/pitch)%N)+N)%N;
  const order=cars.slice(), idle={};
  const k=new Float32Array(N), lim=new Float32Array(N), span=new Float32Array(N);
  const grade=new Float32Array(N), line=new Float32Array(N);
  const pace=[10.15,13.75,16.3,18.5,21.6][difficulty], decel=[8.15,11.4,12.75,13.35,13.9][difficulty];
  const speedCap=[47,53.5,57.4,59.6,65][difficulty];
  const turnIn=[.27,.255,.24,.225,.211][difficulty];
  for(let j=0;j<N;j++){
    const s=j*pitch,p=track.sample(s);
    grade[j]=p.grade;
    span[j]=p.half||track.width*.5;
    k[j]=(track.sample(s-3).k+2*p.k+track.sample(s+3).k)*.25;
    lim[j]=min(speedCap,sqrt(pace/(abs(k[j])+.00001)));
  }
  // A wider entry, then a slightly late apex, using curvature on both
  // sides of each sample. Limit the line change through narrow alleys.
  for(let j=0;j<N;j++){
    const h=min(2.1,span[j]-2.4);
    const corner=.5*k[j]+.25*(k[(j+N-8)%N]+k[(j+8)%N]);
    line[j]=h*tanh(36*(corner-.6*k[(j+29)%N]-.37*k[(j+N-28)%N]));
    if(track.id===1)line[j]+=tanh(corner*650)*[.3,.75,1.7,3.15,5.4][difficulty];
  }
  for(let j=2*N-1;j>=0;j--){
    const n=j%N, v=lim[(n+1)%N];
    lim[n]=min(lim[n],sqrt(max(1,v*v+2*(decel+grade[n]*9.81)*pitch)));
  }
  const profile=[
    [0,1,0],[-.35,.88,.8],[.19,1,.53],[-.38,.85,.69],[.33,1.12,.34],[-.07,1.05,.47]
  ];
  // Evaluate passing lanes against predicted occupied space. The previous
  // choice carries a small cost advantage to avoid darting between gaps.
  function chooseLane(c,target,room,cruise){
    let best=Infinity,pick=target;
    const spanSteps=Math.ceil(room*2.7);
    for(let i=-spanSteps;i<=spanSteps+1;i++){
      const d=i>spanSteps?target:i*room/spanSteps;
      let cost=.45*abs(d-target)+.34*abs(d-c._lane)+.11*abs(d-c.d);
      for(const o of cars)if(c!==o&&!o.finished){
        const ds=signedDistance(o.s-c.s),closing=max(0,c.v-o.v, .65*(cruise-o.v));
        if(ds< -5.8||ds>max(14,closing*1.75+10))continue;
        const start=c.time<1.1&&ds>6&&o.speed>c.speed-.5;
        if(start)continue;
        // When two cars have not launched, favour each outside gap
        // instead of sending both chasing cars through the middle.
        if(o.speed<2&&c.d*o.d>0&&room>abs(o.d)+2.35&&abs(o.d)>1.6&&
          ds>0&&ds<15&&sign(o.d)*(d-o.d)<2.3)cost+=9;
        const lead=sat((ds-4)/max(12,closing))*.44;
        const lateral=clamp((o.yaw-o.drift)*o.speed*lead,-.9,.9);
        const gap=abs(d-o.d-lateral);
        const side=o.d-c.d;
        // Adjacent cars own their current line. Trying to cut through it
        // is expensive even if the far side itself is clear.
        if(ds<6&&abs(side)>1.25&&side*(o.d-d)<0)cost+=25;
        const space=2.38+min(.58,abs(o.yaw)*1.35);
        const penalty=max(0,space-gap);
        const weight=ds<6?1.6:sat(1-(ds-6)/max(11,closing*1.75+8));
        cost+=weight*(penalty*penalty*4+min(1,penalty*4)*6);
      }
      if(cost<best){best=cost;pick=d}
    }
    return pick;
  }
  function pilot(c,dt) {
    if(c.time<c._reaction&&!c.finished)return idle;
    const speed=max(2.6,c.speed), i=roadIndex(c.s);
    const lead=2+.18*speed;
    const bend=.58*k[roadIndex(c.s+lead*.55)]+.42*k[roadIndex(c.s+lead*1.25)];
    const room=min(span[i],span[roadIndex(c.s+speed*.42+1)],span[roadIndex(c.s+speed*.91+3)])-1.69;
    const [bias,attack,threshold]=profile[c.id];
    const entry=roadIndex(c.s+speed*turnIn+1.2);
    let request=c.finished?13:lim[entry]*c._skill;
    let target=clamp(line[roadIndex(c.s+speed*.39)]*attack+bias,-room,room);
    if(c.time<2.4)target=c._lane;
    let nearby=false,block=Infinity;
    c._commit=max(0,(c._commit||0)-dt);
    if(!c.finished)for(const o of cars)if(c!==o&&!o.finished){
      const ds=signedDistance(o.s-c.s), lateral=abs(o.d-c.d);
      const closing=max(0,c.v-o.v);
      if(ds< -6||ds>max(20,closing*1.8+12))continue;
      nearby=true;
      // Hold a passing lane on wide straights, especially behind a driver
      // weaving under acceleration. Keep checking for cars in the next lane.
      if(!c._commit&&room>5.7&&speed>17&&ds>0&&ds<25&&o.v<request-4&&o.speed>5){
        c._passSide=abs(o.d-c.d)>1?sign(c.d-o.d):o.d>0?-1:1;
        c._commit=2.1;
      }
      if(ds<=0||lateral>2.18+min(.6,abs(o.yaw)))continue;
      const dist=ds-5.65;
      const clearance=max(0,dist-.18*closing);
      const safe=max(0,o.v)+min(dist*1.25,sqrt(2*10*clearance));
      block=min(block,max(4.8,safe));
    }
    if(c._commit>0&&room>5.7)target=c._passSide*room*.77;
    if(nearby){
      c._planTime=(c._planTime||0)-dt;
      if(c._planTime<=0){
        c._goal=chooseLane(c,target,room,request);c._planTime=.1;
      }
      target=c._goal;
    }else c._planTime=0;
    c._lane=toward(c._lane,clamp(target,-room,room),dt*(nearby?5.3:3.3));
    const curve=bend/max(.65,1-bend*c.d);
    // At 200 km/h a short look-ahead alternates corrective steering
    // left/right. Relax it smoothly as we leave the technical sections.
    const look=clamp(speed*.5,3.5,27);
    const heading=c.yaw-c.drift;
    const corr=wheelbase*(2.6*(c._lane-c.d)/(look*look)-2.24*heading/look);
    const feed=atan(wheelbase*curve)+(.055-.021*sat((speed-37)/19))*clamp(speed*speed*curve/13,-1.15,1.15);
    let steering=clamp((feed+corr)/maxSteer(speed),-1,1);
    request*=clamp(1-bend*c.d*.48,.86,1.065);
    const edge=span[i]-abs(c.d)-1.08;
    if(edge<.63&&heading*c.d>0)request*=.84;
    if(abs(heading)>.35)request*=.73;
    const cap=min(request,block), gap=cap-speed;
    let brake=sat(-gap*(difficulty>1?.44:.36));
    let gas=brake?0:sat(.29+grade[i]*1.55+gap*.56)*(difficulty===0?.89:1);
    let hand=false;
    // A short pull rotates the rear into a tight corner. Keep steering
    // along the velocity vector, unwind and let the driven wheels hook up.
    // Work in the same yaw-rate and opposite-lock coordinates as slideStep.
    const wanted=curve+corr/wheelbase;
    const demand=abs(wanted)*speed*speed;
    if(!c.finished&&difficulty>=3&&speed>13&&!c._wall&&!c._rebound){
      const side=c._side||sign(bend);
      const limit=min(1.23,(15.8+.22*speed)/speed);
      const start=!c._side&&side*wanted>0&&abs(bend)*speed*speed>(difficulty===3?15.9:14.2)&&
        demand>15.5&&gap>-1.85&&edge>1&&abs(heading)<.2&&block>speed-1.2;
      if(c._side||start){
        hand=start||brake>.14&&c._handTime>0&&c._handTime<.27;
        const arc=sat(side*k[roadIndex(c.s+speed*.17)]*speed/limit);
        const carry=clamp(.05+.95*arc-1.45*side*heading,0,.93);
        const goal=clamp(side*wanted*speed/limit,-1,1);
        const press=(goal-carry)/(goal>carry?1-carry:1+carry);
        steering=side*(start?max(.32,press):clamp(press,-1,1));
        if(goal>.55&&gap>-.6){brake=0;gas=max(.54,gas)}
        if(goal<.04&&c._side){gas=0;steering=-side*.65}
      }
    }
    const reserve=difficulty===0?.84:track.id===1&&difficulty===4?.44:max(.18,threshold*[1,1,.64,.58,.48][difficulty]);
    const margin=[6,3.4,2.65,1.9,1.15][difficulty];
    const nitro=!c.finished&&!hand&&!c._side&&gas>.86&&speed>[20,8,5.9,4.5,2.8][difficulty]&&gap>margin&&block>speed+5&&abs(heading)<.14&&
      abs(bend)*speed*speed<[6.8,7.4,8.7,10.1,11.4][difficulty]&&abs(steering)<.53&&lim[roadIndex(c.s+speed*.69)]>speed+margin&&
      c.nitro>(c._usingBoost?.01:reserve);
    c._usingBoost=nitro;
    return {gas,brake,steer:steering,nitro,hand};
  }

  // Separate, optional engine boost. Steering, grip, drift forces and
  // braking are the same with an empty tank and with a full one.
  function nitroStep(c,input,dt){
    if(c._boostLock&&c.nitro>=.16)c._boostLock=false;
    c.boosting=!!input.nitro&&!c.finished&&!c._boostLock&&c.nitro>0&&
      c.gear>0&&c.v>2.8&&input.gas>.15&&!(input.brake>.04)&&!input.hand&&
      !c._side&&!c.drifting&&!c._wall&&c.hit<.1&&c.speed<63;
    if(c.boosting){
      c.nitro=max(0,c.nitro-dt/3);
      c._lastBoost=2.5;
      if(!c.nitro)c._boostLock=true;
    }else{
      c._lastBoost=max(0,c._lastBoost-dt);
      const recharge=c.drifting?.18:c._lastBoost===0?1/16:0;
      c.nitro=min(1,c.nitro+dt*recharge);
    }
    c.boost=ease(c.boost,c.boosting?1:0,1-exp(-dt*19));
    if(c.boost<.001)c.boost=0;
  }
  function change(c,g){
    if(c.gear===g||g===0||g>6||g< -1) return;
    c.shiftTime=g<0||c.gear<0?.03:.118;
    c.gear=g;c._cool=.32;
  }
  function speedChange(c,input,road,dt){
    c.shiftTime=max(0,c.shiftTime-dt);
    c._cool=max(0,c._cool-dt);
    const sliding=!!c._side;
    const carry=sliding||c._rebound>0&&c.gear>0;
    const gas=sat(input.gas||0), brake=sat(input.brake||0), speed=carry?hypot(c.v,c.lateral):abs(c.v);
    if(c.gear>0&&brake>.15&&c.v<.52&&!gas) {
      c._rev+=dt;
      if(c._rev>.33)change(c,-1);
    } else c._rev=0;
    if(c.gear<0&&c.v>-.5&&(gas>.06||!brake))change(c,1);
    const reverse=c.gear<0;
    c.throttle=ease(c.throttle,reverse?brake:gas,dt*17);
    c.brake=ease(c.brake,reverse?gas:brake,dt*29);
    c.hand=!!input.hand;
    if(!reverse&&c._cool<=0) {
      if(input.manual) {
        if(input.shift&&!c._shift&&(input.shift>0||speed<top[c.gear-1]*.99))
          change(c,c.gear+sign(input.shift));
      } else if(speed>top[c.gear]*.942)change(c,c.gear+1);
      else if(c.gear>1&&speed<top[c.gear-1]*(c.throttle>.6?.78:.61))change(c,c.gear-1);
    }
    c._shift=input.shift||0;
    const ratio=speed/(reverse?11.9:top[c.gear]);
    const revs=max(930+c.throttle*(c.hand?5100:2190),ratio*red+c._slide*c.throttle*660);
    c.rpm=ease(c.rpm,min(7650,revs),dt*(c.shiftTime?26:13));
    const torque=(reverse?4.8:[0,8.15,6.5,5.35,4.24,3.24,2.55][c.gear])
      *(.84+.16*sin(Math.PI*min(1,ratio)))*sat((1.02-ratio)*24);
    // Under power, a locked rear axle breaks traction initially, then the
    // drive wheels spin up. Off throttle the handbrake still slows the car.
    const lock=c.hand?1:0, staging=lock&&!reverse&&!sliding&&speed>7&&c.throttle>.4;
    const transfer=sliding?.86-.10*lock:staging?.54:lock?.19:1;
    const pull=torque*c.throttle*(c.shiftTime?.05:1)*transfer*(reverse?-1:1)
      +(c.boosting?6*c.throttle*sat((64-speed)/5):0);
    const drag=sliding?.52+1.55*sat(abs(c.drift)/.52)+max(0,speed-25)*.13:0;
    const stop=13.7*c.brake+lock*(sliding?4.1-2.82*c.throttle:staging?3.35:4.1)+drag+.28+.00072*speed*speed+(1-c.throttle)*.65;
    const down=speed<.35&&!gas&&!brake?0:-9.81*road.grade*cos(c.yaw-(sliding?c.drift:0));
    const u=carry&&!reverse?speed:c.v;
    const net=toward(u+(pull+down)*dt,0,stop*dt);
    return (reverse?min(0,net):max(0,net))-u;
  }
  function impact(c,s){
    c.hit=max(c.hit,sat(s));
    if(s>.13&&c._impact<=0){c.impactCounter++;c._impact=.23}
  }
  function advance(c,road,dt,rot,alphaF,gripBlend){
    const f=cos(c.yaw),r=sin(c.yaw);
    const ds=(c.v*f-c.lateral*r)*dt/max(.45,1-road.k*c.d);
    c.s+=ds;
    c.d+=(c.v*r+c.lateral*f)*dt;
    c.yaw+=rot-road.k*ds;
    if(abs(c.yaw)>Math.PI)c.yaw-=sign(c.yaw)*2*Math.PI;
    c.speed=hypot(c.lateral,c.v);
    c.drift=atan2(-c.lateral,max(.1,abs(c.v)));
    c.slip=sat((max(abs(c.drift),abs(alphaF)*.58)-.085)*3.6+(c.hand?.65:0))*gripBlend;
  }
  function slideStep(c,road,dt,dv,intent,slip){
    // Integrate the direction of travel separately from body rotation.
    // The rear can step out without discarding the car's sideways momentum.
    const speed=hypot(c.v,c.lateral), next=max(0,speed+dv);
    let side=c._side;
    const throttle=c.throttle, hand=c.hand;
    c._flip=hand&&intent*side<-.45?c._flip+dt:0;
    if(c._flip>.19){
      side=c._side=-side;c._flip=0
    }
    const press=intent*side;
    const roadAhead=track.sample(c.s+speed*.17);
    const unwind=hand&&abs(intent)<.04&&side*roadAhead.k<.0028;
    if(unwind)c._release+=dt*2.4;
    else if(hand)c._release=0;
    else c._release+=dt*(1+4.2*(1-throttle)+4*max(0,-press-.18)+c.brake*4);
    // A deliberate opposite lock or lift should finish the slide even if
    // the driver is already back on the gas a few frames later.
    if(!hand&&(press<-.55||c.brake>.6||throttle<.16&&c._release>.42))
      c._release=max(c._release,1.67);
    const life=sat((1.74+.25*max(0,press)-c._release)/.54);
    const power=life*(hand?.7+.3*throttle:.32+.68*throttle)*sat((speed-4)/4);
    const limit=min(1.23,(15.8+.22*speed)/max(6,speed));
    // Let go of steering to widen the arc; the stick still has its full
    // range to tighten, countersteer or transfer to the other side.
    const bend=sat(side*roadAhead.k*speed/limit);
    const heading=side*(c.yaw-slip);
    if(abs(intent)>.09)c._bendStart=false;
    const carry=hand&&!c._bendStart?clamp(.12+.41*bend-1.1*heading,0,.55):
      clamp(.05+.95*bend-1.45*heading,0,.93);
    const demand=press+carry*(1-abs(press));
    const targetRate=side*limit*demand*(.87+.13*power);
    c._arc=ease(c._arc,targetRate,1-exp(-dt*(press<0?12:9.8)));
    const angle=side*power*(hand?.39:.37)*clamp(1+.48*press+.09*throttle,0,1.6)*sat(1+min(0,press)*1.8);
    const target=sat(1-c.brake*.82)*angle;
    const delta=clamp((target-slip)*(1-exp(-dt*(abs(slip)>abs(target)?6.9:6.2))),-2.45*dt,2.45*dt);
    const newSlip=slip+delta;
    const rot=c._arc*dt+delta;
    c.omega=rot/dt;
    c.v=next*cos(newSlip);c.lateral=-next*sin(newSlip);
    c.steer=ease(c.steer,clamp(intent*maxSteer(speed)-newSlip*.83,-.55,.55),dt*20);
    c.accel=ease(c.accel,clamp(dv/dt,-16,10),dt*7);
    c.latAccel=ease(c.latAccel,next*c._arc,dt*10);
    c._slide=sat(abs(newSlip)/.34);
    advance(c,road,dt,rot,0,sat((speed-3.5)/4));
    if((life<=0&&abs(newSlip)<.042)||next<4.4){
      c._side=0;c._flip=0;c._slide=0;c.omega=c._arc;
    }
  }
  function reboundStep(c,road,dt,dv,intent,slip) {
    // Velocity bounces first, then the chassis settles over several frames.
    // Steering away from the wall works from the first instant of contact.
    const speed=max(0,hypot(c.v,c.lateral)+dv);
    if(c.v<=0)slip=atan2(-c.lateral,c.v);
    const steer=intent*maxSteer(speed);
    c.steer=ease(c.steer,steer,dt*19);
    const rate=clamp(speed*Math.tan(steer)/wheelbase,-15/max(8,speed),15/max(8,speed));
    const heading=atan2(sin(c.yaw-slip),cos(c.yaw-slip));
    const settle=clamp(heading*(speed<7?4.5:2.15),-2.65,2.65);
    const turn=rate*(c._wall>0&&intent*c.wallSide>0?.38:.91)-settle*sat(c._rebound*5);
    const correction=clamp(slip*9.4,-2.9,2.9);
    c.omega=ease(c.omega,turn-correction,1-exp(-dt*24));
    const newSlip=slip+(c.omega-turn)*dt;
    c.v=speed*cos(newSlip);c.lateral=-speed*sin(newSlip);
    c.accel=ease(c.accel,clamp(dv/dt,-16,10),dt*7);
    c.latAccel=ease(c.latAccel,speed*turn,dt*10);
    c._rebound=max(0,c._rebound-dt);
    if(c._rebound<.04&&abs(newSlip)>.09&&speed>2)c._rebound=.04;
    advance(c,road,dt,c.omega*dt,0,sat((speed-3.5)/4));
  }
  function drive(c,input,dt){
    const road=track.sample(c.s), speed=abs(c.v), reverse=c.gear<0;
    c.hit=max(0,c.hit-2.9*dt);c._impact-=dt;
    c.wallHit=max(0,c.wallHit-dt*2.6);c._strike+=dt;
    c._wall=max(0,c._wall-dt);c._rub=max(0,c._rub-dt);
    if(c._rub<=0)c.scrape*=exp(-dt*18);
    if(c.scrape<.01&&!c.wallHit&&!c._wall){c.wallSide=0;c.scrape=0}
    const steer=clamp(input.steer||0,-1,1);
    const rate=(c._input*steer<0||abs(steer)<abs(c._input))?9.4:6.3;
    c._input=toward(c._input,steer,rate*dt);
    const intent=c._input, steerLimit=maxSteer(speed);
    let angle=intent*steerLimit;
    const hand=!!input.hand&&!reverse, slip=atan2(-c.lateral,max(speed,.5));
    const sideways=abs(slip), gripBlend=sat((speed-3.5)/4);
    c._memoTime=max(0,c._memoTime-dt);
    if(abs(steer)>.14){c._memo=sign(steer);c._memoTime=.23}
    if(!hand&&c._side&&c._handTime>.45)c._release=max(c._release,1.28);
    c._handTime=hand?c._handTime+dt:0;
    if(hand&&!c._side&&c.v>6.3&&!c._wall&&!c._rebound){
      let side=abs(steer)>.065?sign(steer):c._memoTime?c._memo:sideways>.08?sign(slip):0;
      // With just throttle + handbrake, a definite bend can initiate the
      // slide. Never choose a random side on a straight or steer to a lane.
      c._bendStart=!side&&input.gas>.4&&c._handTime>.09&&abs(road.k)>.012;
      if(c._bendStart)side=sign(road.k);
      if(side){
        c._side=side;c._arc=clamp(c.omega,-1.2,1.2);
        c._release=c._flip=0;
      }
    }
    const dv=speedChange(c,input,road,dt);
    if(c._rebound&&!reverse)return reboundStep(c,road,dt,dv,intent,slip);
    c._rebound=0;
    if(c._side&&!reverse)return slideStep(c,road,dt,dv,intent,slip);
    const power=sideways>.144&&abs(intent)>.72&&c.throttle>.88&&c.hit===0&&!c._wall;
    const slideGoal=gripBlend*(c._slide>.28||power?sat((sideways-.094)*6.6)*sat(.18+c.throttle):0);
    c._slide=ease(c._slide,slideGoal,dt*(slideGoal>c._slide?15:4.5));
    const slide=c._slide;
    angle+=slide*clamp(-slip*.83,-.48,.48);
    c.steer=ease(c.steer,angle,dt*25);
    const old=c.v;
    // Nonlinear front/rear axle tyre curves, with braking load transfer.
    // At walking speed blend into the no-slip (geometric) bicycle solution.
    const load=clamp(-.013*c.accel,-.085,.075);
    const front=9.1*(1+load)*(1-.19*c.brake);
    const rear=8.9*(1-load)*(1-.087*c.throttle**2)*(1-.31*slide)*(hand?.29:1);
    const alphaF=c.steer-atan2(c.lateral+1.2*c.omega,max(5,c.v));
    const alphaR=-atan2(c.lateral-1.45*c.omega,max(5,c.v));
    const fyF=front*tanh(9.7*alphaF), fyR=rear*tanh(13.1*alphaR);
    const fy=fyF*cos(c.steer)+fyR;
    const yawAccel=(1.2*fyF*cos(c.steer)-1.45*fyR)/1.38;
    const geometric=c.v*Math.tan(c.steer)/wheelbase;
    let omega=c.omega+dt*yawAccel;
    // Yaw stability controller. During a drift, balance the turning rate of
    // the velocity vector against a controllable body slip target.
    const ref=(sideways>.088?sign(slip):sign(intent||c.omega||slip));
    const target=ref*clamp((hand?.39:.105)+.33*c.throttle+.255*intent*ref,0,.85);
    const yawGoal=(fy*cos(slip)+dv/dt*sin(slip))/max(6,c.speed)+(target-slip)*3.9;
    omega=ease(omega,yawGoal,dt*14*slide);
    if(slide<.1&&sideways>.118)omega-=sign(slip)*(sideways-.118)*dt*30;
    c.omega=clamp(ease(geometric,omega,reverse?0:gripBlend),-1.85,1.85);
    // Integrate in the rotating chassis frame while preserving kinetic energy.
    const rot=c.omega*dt, cs=cos(rot), sn=sin(rot);
    const vx=c.v+dv-fyF*sin(c.steer)*dt, vy=c.lateral+fy*dt;
    c.v=ease(c.v+dv,vx*cs+vy*sn,reverse?0:gripBlend);
    c.lateral=ease(1.45*geometric,vy*cs-vx*sn,reverse?0:gripBlend);
    c.accel=ease(c.accel,clamp((c.v-old)/dt,-16,10),dt*7);
    c.latAccel=ease(c.latAccel,ease(c.v*c.omega,fy,gripBlend),dt*10);
    advance(c,road,dt,rot,alphaF,gripBlend);
  }
  function walls(c,dt){
    const side=sign(c.d), f=cos(c.yaw),r=sin(c.yaw);
    const limit=(track.halfAt?track.halfAt(c.s):half)-.99*abs(f)-2.12*abs(r);
    if(abs(c.d)<limit)return;
    c.d=side*limit;
    const normal=(c.v*r+c.lateral*f)*side, forward=c.v*f-c.lateral*r;
    const arm=side*(2.12*clamp(r*9,-1,1)*f-.99*sign(f)*r);
    const hard=max(0,normal), along=abs(forward);
    const contact=max(hard,normal+side*arm*c.omega*.72,0);
    const fresh=c.wallSide!==side||!c._wall;
    const pressure=sat(.29+along*.012+contact*.07+.28*max(0,side*c._input));
    const response=sat((contact+.022*along)/13);
    const strike=contact>.78&&(fresh||contact>4&&c._strike>.22);
    if(strike){
      c._strike=0;c.wallHit=max(c.wallHit,response);
      impact(c,response);
      c.latAccel=clamp(c.latAccel-side*response*26,-25,25);
      c.accel=max(-17,c.accel-response*13);
      c.omega=clamp(c.omega*.54-arm*side*min(.82,contact*.074),-2.7,2.7);
    }
    // Friction acts along the wall. One impulse on entry, then continuous
    // rubbing as long as the driver stays in contact.
    const rub=pressure*sat(along/10);
    const friction=dt*(2.7+along*.42)*rub;
    const tangent=toward(forward,0,hard*.265+friction);
    const out=normal<=0?normal:strike?-min(3.3,hard*(.105+.07*response)):0;
    c.v=tangent*f+side*out*r;
    c.lateral=side*out*f-tangent*r;
    c.speed=hypot(c.lateral,c.v);
    c.drift=atan2(-c.lateral,max(.1,abs(c.v)));
    c.wallSide=side;c._rub=.042;
    if(fresh||strike||!c.wallHit)c.wallPoint=arm;
    c.scrape=ease(c.scrape,rub,1-exp(-dt*24));
    c._wall=.16;c._side=0;c._arc=0;c._slide=0;c._memoTime=0;
    if(c.gear>0)c._rebound=max(c._rebound,.14+.22*response+(c.v<0?.47:0));
  }
  function collision(a,b){
    if(a.finished||b.finished)return;
    const ds=signedDistance(b.s-a.s), dy=b.d-a.d;
    if(abs(ds)>7||abs(dy)>5)return;
    const k0=track.sample(a.s+ds*.5).k, scale=max(.52,1-k0*(a.d+b.d)*.5);
    const dx=ds*scale, t=k0*ds*.5;
    const af=cos(a.yaw-t), ar=sin(a.yaw-t),bf=cos(b.yaw+t),br=sin(b.yaw+t);
    const diff=abs(af*br-bf*ar), dot=abs(af*bf+ar*br);
    // Oriented rectangles on the shared tangent plane, minimum translation axis.
    let overlap=9,nx=0,ny=0;
    function test(x,y,w,h) {
      const proj=dx*x+dy*y;
      const amount=w*(1+dot)+h*diff-abs(proj);
      if(amount<overlap){overlap=amount;nx=x*(sign(proj)||1);ny=y*(sign(proj)||1)}
      return amount>0;
    }
    if(!test(af,ar,2.18,.97)||!test(-ar,af,.97,2.18)||!test(bf,br,2.18,.97)||!test(-br,bf,.97,2.18))return;
    const pa=nx*af+ny*ar, qa=ny*af-nx*ar,pb=nx*bf+ny*br,qb=ny*bf-nx*br;
    const closing=a.v*pa+a.lateral*qa-b.v*pb-b.lateral*qb;
    const offset=(overlap+.007)*.5;
    a.s-=nx*offset/scale;b.s+=nx*offset/scale;
    a.d-=ny*offset;b.d+=ny*offset;
    if(closing<=0)return;
    const impulse=.56*closing;
    a.v-=pa*impulse;b.v+=pb*impulse;
    a.lateral-=qa*impulse;b.lateral+=qb*impulse;
    if(closing>1.1){impact(a,closing/13);impact(b,closing/13)}
  }
  function reset(i) {
    const c=cars[i]; if(!c||c.finished)return;
    let d=0;
    for(const lane of [0,-2.8,2.8,-4.7,4.7]){
      if(abs(lane)>(track.halfAt?track.halfAt(c.s):half)-1.04)continue;
      if(!cars.some(o=>o!==c&&abs(signedDistance(o.s-c.s))<6&&abs(o.d-lane)<2.4)){d=lane;break}
    }
    const v=min(10,max(0,c.v));
    Object.assign(c,{d,yaw:0,v,lateral:0,omega:0,gear:1,drift:0,steer:0,drifting:false,combo:0,
      speed:v,hit:0,_slide:0,_chain:0,_ticker:0,_input:0,_rev:0,_lane:d,boost:0,boosting:false,
      _side:0,_arc:0,_release:0,_flip:0,_handTime:0,_memo:0,_memoTime:0,_bendStart:false,
      _wall:0,_rebound:0,_strike:0,_rub:0,_impact:0,wallSide:0,wallPoint:0,wallHit:0,scrape:0});
  }
  function tick(c,dt) {
    if(c.finished)return;
    c.time+=dt;
    c.drifting=c.v>6&&abs(c.drift)>.14&&c.hit<.2&&!c._wall;
    if(c.drifting){
      c._chain=.9;c._ticker+=dt;
      c.combo+=dt*(min(.78,abs(c.drift))*c.speed*21)*(1+min(2,c._ticker*.18));
    } else c._chain-=dt;
    if(c._chain<=0||c.hit>.34||c.s>=L*laps&&mode!=='free'){
      if(c.hit<=.34)c.driftScore+=Math.floor(c.combo);
      c.combo=0;c._ticker=0;
    }
    if(c.s>=L*c.lap){
      c.lastLap=c.time-c._lapStart;c._lapStart=c.time;
      if(!c.bestLap||c.lastLap<c.bestLap)c.bestLap=c.lastLap;
      if(c.lap>=laps&&mode!=='free'){c.finished=true;c.drifting=false}
      else c.lap++;
    }
  }
  function step(dt,inputs=[]){
    for(const c of cars){
      const input=c.id>=playerCount||c.finished?pilot(c,dt):inputs[c.id]||idle;
      nitroStep(c,input,dt);
      drive(c,input,dt);
    }
    for(let i=0;i<total;i++)for(let j=i+1;j<total;j++)collision(cars[i],cars[j]);
    for(const c of cars){walls(c,dt);tick(c,dt)}
    order.sort((a,b)=>{
      if(mode==='drift'){
        const diff=(b.driftScore+b.combo)-(a.driftScore+a.combo);
        if(diff)return diff;
      }
      return a.finished?(b.finished?a.time-b.time:-1):b.finished?1:b.s-a.s;
    });
    for(let i=0;i<total;i++)order[i].place=i+1;
  }
  return {cars,step,reset};
}
