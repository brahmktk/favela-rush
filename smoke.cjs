// Run from any directory with Node.js. No npm dependencies.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8');
const page = read('index.html');
const code = new vm.Script(['track.js','rivals.js','physics.js'].map(read).join('\n'));
const {createTrack, createRace} = (() => {
  const ctx = vm.createContext({Math, Float32Array});
  code.runInContext(ctx);
  return ctx;
})();
const assets = [...page.matchAll(/(?:src|href)="([^"#]+\.(?:css|js))"/g)];
assert.equal(assets.length, 15, 'Expected 12 scripts and 3 stylesheets');
for (const [, name] of assets) {
  const contents = read(name);
  if (name.endsWith('.js')) new vm.Script(contents, {filename:name});
}
for (const id of [0,1,2,3]) {
  const track = createTrack(id);
  const at = track.sample(0), end = track.sample(track.length);
  const gap = Math.hypot(at.x-end.x, at.z-end.z);
  assert(id === 3 ? track.open && gap > 100 : gap < .001);
  for (let s=0; s<track.length; s+=5) {
    const {x,y,z,k,grade,half} = track.sample(s);
    assert([x,y,z,k,grade,half].every(Number.isFinite) && half>=6.95);
  }
  const game = createRace(track, 2, 2, track.open ? 'sprint' : 'race', 5, [{body:5},{body:2}]);
  assert.equal(game.cars.length, 6);
  for(let j=0;j<175;j++) game.step(1/120, [{gas:1,nitro:true},{gas:1}]);
  const [a,b] = game.cars;
  assert(a.s > 0 || a.speed > 0);
  assert(b.speed > 0 && a.nitro < 1 && b.nitro === 1);
  assert(a.spec.speed > b.spec.speed && b.spec.grip > a.spec.grip);
  assert.equal(new Set(game.cars.map(c=>c.model)).size, 6);
  for (const car of game.cars) assert(Number.isFinite(car.speed));
  if (track.open) {
    assert.equal(game.distance,track.length);
    assert.equal(game.signedDistance(track.length),track.length);
    Object.assign(a,{s:track.length-.02,speed:40,v:40,gear:4});
    game.step(1/120);
    assert(a.finished && !b.finished);
    const time=a.time;
    for(let j=0;j<900;j++)game.step(1/120);
    assert.equal(a.time,time);
    assert(a.s>track.length && a.s<track.roadEnd);
  }
  console.log(track.name, track.length + ' m', 'OK');
}

// Straight-line recovery must work while holding the throttle, with no brake.
const flat = {length:5000,width:500,halfAt:()=>250,sample:()=>({k:0,grade:0,half:250})};
for (let model=0;model<6;model++) {
  for (const handbrake of [false,true]) {
    const sim = createRace(flat,1,1,'free',1,[{body:model}]);
    const car=sim.cars[0];
    const v=handbrake?25:160/3.6;
    Object.assign(car,{v,speed:v,gear:handbrake?2:4,throttle:1});
    let peak=0;
    for(let i=0;i<(handbrake?42:180);i++){
      sim.step(1/120,[{gas:1,steer:1,hand:handbrake}]);
      peak=Math.max(peak,Math.abs(car.drift));
    }
    assert(handbrake?peak>.35:peak<.15,'Unexpected slip, model '+model);
    for(let i=0;i<60;i++)sim.step(1/120,[{gas:1}]);
    assert(Math.abs(car.drift)<.04 && !car.drifting,'Recovery, model '+model);
  }
}
console.log('6 models: steering, drift and recovery OK');
