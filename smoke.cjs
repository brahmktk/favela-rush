// Run from any directory with Node.js. No npm dependencies.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8');
const page = read('index.html');
const code = new vm.Script(read('track.js') + '\n' + read('physics.js'));
const {createTrack, createRace} = (() => {
  const ctx = vm.createContext({Math, Float32Array});
  code.runInContext(ctx);
  return ctx;
})();
const assets = [...page.matchAll(/(?:src|href)="([^"#]+\.(?:css|js))"/g)];
assert.equal(assets.length, 14, 'Expected 11 scripts and 3 stylesheets');
for (const [, name] of assets) {
  const contents = read(name);
  if (name.endsWith('.js')) new vm.Script(contents, {filename:name});
}
for (const id of [0,1,2]) {
  const track = createTrack(id);
  const at = track.sample(0), end = track.sample(track.length);
  assert(Math.hypot(at.x-end.x, at.z-end.z) < .001);
  for (let s=0; s<track.length; s+=5) {
    const {x,y,z,k,grade,half} = track.sample(s);
    assert([x,y,z,k,grade,half].every(Number.isFinite) && half>3);
  }
  const game = createRace(track, 2, 1, 'race', 4);
  assert.equal(game.cars.length, 6);
  for(let j=0;j<175;j++) game.step(1/120, [{gas:1,nitro:true},{gas:1}]);
  const [a,b] = game.cars;
  assert(a.s > 0 || a.speed > 0);
  assert(b.speed > 0 && a.nitro < 1 && b.nitro === 1);
  console.log(track.name, track.length + ' m', 'OK');
}
