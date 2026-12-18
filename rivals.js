// Planner for computer-controlled drivers. Distances are metres and speeds
// are m/s. Decisions use the same steering, pedals and boost as the players.
function createPilot(track, cars, difficulty, random = Math.random) {
  const { abs, atan, min, max, sign, sqrt, tanh } = Math;
  const clamp = (value, low, high) => max(low, min(value, high));
  const sat = value => clamp(value, 0, 1);
  const length = track.length;
  const count = Math.ceil(length);
  const cell = length / count;
  const index = track.open
    ? i => clamp(i, 0, count - 1)
    : i => (i % count + count) % count;
  const at = s => index(Math.floor(s / cell));
  const separation = track.open ? ds => ds : ds => ds - length * Math.round(ds / length);
  const level = clamp(difficulty, 0, 5);
  const lateralLimit = [10.7, 14.3, 16.6, 19.6, 22.2, 23.35][level];
  const braking = [8.4, 11.5, 12.8, 13.65, 14.3, 14.85][level];
  const speedLimit = [45, 52, 57, 61, 65, 68][level];
  const launchDelay = [.45, .21, .125, .08, .04, .02][level];
  const preview = [.29, .26, .235, .215, .19, .17][level];
  const error = [.09, .072, .052, .04, .024, .012][level];
  const interval = [.17, .135, .11, .095, .085, .075][level];
  const boostMargin = [6, 3.4, 2.65, 1.9, 1, .65][level];
  const boostLaunch = [20, 8, 5.9, 4.5, 2.8, 2.8][level];
  const curve = new Float32Array(count);
  const grade = new Float32Array(count);
  const space = new Float32Array(count);
  const line = new Float32Array(count);
  const apex = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const s = i * cell;
    const p = track.sample(s);
    grade[i] = p.grade;
    space[i] = (p.half || track.width / 2) - 1.7;
    curve[i] = (track.sample(s - 3).k + 2 * p.k + track.sample(s + 3).k) / 4;
  }

  // On a short bend the whole width is available to flatten the turn.
  // On long sweepers, keep the inside to save distance and protect the line.
  for (let i = 0; i < count; i++) {
    const near = (curve[index(i - 10)] + 2 * curve[i] + curve[index(i + 10)]) / 4;
    const next = curve[index(i + 44)];
    const last = curve[index(i - 38)];
    const inside = tanh(near * 230);
    const setup = tanh(100 * (near - .62 * next - .38 * last));
    line[i] = space[i] * (.58 * inside + .32 * setup);
    apex[i] = abs(.45 * curve[i] + .55 * near);
  }

  // Late braker, corner specialist, attacking starter, defender, sprinter.
  // Different drivers can take advantage of different sections of a route.
  const styles = [
    { brake: 1.055, turn: .99,  line: .86, start: 1.05, reserve: .28, gap: 2.31 },
    { brake: .976,  turn: 1.03, line: 1,   start: 1.23, reserve: .26, gap: 2.48 },
    { brake: 1,     turn: 1,    line: .82, start: .57,  reserve: .15, gap: 2.26 },
    { brake: 1.012, turn: 1,    line: .9,  start: .85,  reserve: .35, gap: 2.43 },
    { brake: .99,   turn: .995, line: .72, start: 1.12, reserve: .45, gap: 2.55 }
  ];
  const drivers = cars.map(car => {
    const persona = car.persona >= 0 ? car.persona : 0;
    const style = styles[persona];
    const grip = car.spec.grip;
    const composure = 1 - random() * error;
    const cornering = lateralLimit * style.turn * grip * composure;
    const decel = braking * style.brake * grip * composure;
    const vmax = speedLimit * car.spec.speed * composure;
    const pace = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pace[i] = min(vmax, sqrt(cornering / max(.0001, apex[i])));
    }
    // Backward braking pass. A loop needs a second pass through the seam,
    // whereas a sprint can carry full speed across the finish.
    for (let j = (track.open ? count - 1 : 2 * count) - 1; j >= 0; j--) {
      const i = j % count;
      const next = pace[(i + 1) % count];
      pace[i] = min(pace[i], sqrt(max(1, next * next + 2 * cell * (decel + 9.81 * grade[i]))));
    }
    return {
      style, persona, pace,
      launch: launchDelay * style.start + random() * error * 3,
      offset: (random() - .5) * .74,
      commitment: 0, passSide: 0, nextPlan: 0, lane: car.d, defending: false,
      sector: -1, caution: 0, targetCaution: 0,
      boosting: false, controls: {}
    };
  });

  // Predict traffic at the time we will catch each car. Keep a chosen
  // passing side briefly to avoid feinting left and right in a close pack.
  const traffic = cars.map(() => ({}));
  function planLane(car, driver, target, room, requested, nextBend) {
    let used = 0;
    let closest = Infinity;
    let behind = false;
    let passSide = 0;
    for (const other of cars) {
      if (other === car || other.finished) continue;
      const ds = separation(other.s - car.s);
      if (ds < -6) {
        if (ds > -19 && other.speed > car.speed + .4) behind = true;
        continue;
      }
      const closing = max(0, car.speed - other.speed, min(4, .42 * (requested - other.speed)));
      if (ds > max(19, 10 + 1.7 * closing)) continue;
      if (car.time < 1 && ds > 6 && other.speed > car.speed - .65) continue;
      const lead = clamp((ds - 4) / max(10, closing), 0, .42);
      const entry = traffic[used++];
      entry.side = other.d - car.d;
      entry.near = ds < 6;
      entry.d = other.d + clamp((other.yaw - other.drift) * other.speed * lead, -1, 1);
      entry.width = driver.style.gap + min(.65, 1.35 * abs(other.yaw));
      entry.weight = entry.near ? 2 : sat(1 - (ds - 6) / max(13, 8 + closing * 1.7));
      if (ds > 0 && ds < closest && closing > .75 && car.speed > 9) {
        closest = ds;
        passSide = abs(entry.side) > 1.25 ? -sign(entry.side)
          : abs(nextBend) > .003 ? sign(nextBend) : entry.d > 0 ? -1 : 1;
      }
    }
    if (passSide && driver.commitment <= 0) {
      driver.passSide = passSide;
      driver.commitment = driver.persona === 2 ? 1.6 : 1.12;
    }
    driver.defending = behind && driver.persona === 3 && driver.commitment <= 0;
    if (driver.commitment > 0) target = driver.passSide * room * .7;
    else if (driver.defending && abs(nextBend) > .002) {
      target = sign(nextBend) * room * .76;
    }
    if (!used) return target;

    // Evaluate clear gaps. Adjacent cars always retain their side of the road.
    let best = Infinity, lane = target;
    const steps = Math.ceil(room * 2);
    for (let i = -steps; i <= steps + 1; i++) {
      const d = i > steps ? target : i * room / steps;
      let cost = .52 * abs(d - target) + .29 * abs(d - car._lane) + .13 * abs(d - car.d);
      for (let j = 0; j < used; j++) {
        const entry = traffic[j];
        if (entry.near && abs(entry.side) > 1.25 && entry.side * (entry.d - d) < 0) cost += 25;
        const overlap = max(0, entry.width - abs(d - entry.d));
        cost += entry.weight * (overlap * overlap * 4 + min(1, overlap * 4) * 6);
      }
      if (cost < best) { best = cost; lane = d; }
    }
    return lane;
  }

  const idle = {};
  return function pilot(car, dt) {
    const driver = drivers[car.id];
    if (car.time < driver.launch && !car.finished) return idle;
    const speed = max(2.6, car.speed);
    const i = at(car.s);
    const lead = 1 + .22 * speed;
    const bend = .58 * curve[at(car.s + lead * .55)] + .42 * curve[at(car.s + lead * 1.25)];
    const ahead = at(car.s + speed * .56);
    const room = min(space[i], space[ahead], space[at(car.s + speed * .92 + 3)]);
    const heading = car.yaw - car.drift;
    // Reassess each sector once, with a gentle transition in preferred speed.
    // Different laps can play out differently even on a clear road.
    const sector = Math.floor(max(0, car.s) / 280);
    if (sector !== driver.sector) {
      driver.sector = sector;
      driver.targetCaution = random() * error * .55;
    }
    driver.caution += (driver.targetCaution - driver.caution) * dt * 1.4;
    let requested = car.finished ? 13 : driver.pace[at(car.s + speed * preview + 1)] * (1 - driver.caution);
    driver.commitment -= dt;
    driver.nextPlan -= dt;
    if (driver.nextPlan <= 0) {
      const aim = line[ahead] * driver.style.line * (.5 + .1 * level) + driver.offset;
      driver.lane = car.finished ? 0 : planLane(car, driver, car.time < 1.8 ? car._lane : aim,
        room, requested, curve[at(car.s + speed * 1.1)]);
      driver.nextPlan = interval;
    }
    car._lane += clamp(clamp(driver.lane, -room, room) - car._lane, -5.4 * dt, 5.4 * dt);
    let block = Infinity;
    for (const other of cars) {
      if (other === car || other.finished || car.finished) continue;
      const ds = separation(other.s - car.s);
      const closing = max(0, car.speed - other.speed);
      if (ds <= 0 || ds > max(16, closing * 1.6 + 10)) continue;
      if (abs(other.d - car.d) > 2.18 + min(.6, abs(other.yaw))) continue;
      const dist = ds - 5.35;
      const clearance = max(0, dist - .18 * closing);
      const safe = other.speed + min(dist * 1.25, sqrt(20 * clearance));
      block = min(block, max(4.8, safe));
    }

    // Feed forward the upcoming curvature and close the lateral/heading
    // error over a longer distance as speed rises.
    const grip = car.spec.grip;
    const radiusInv = bend / max(.65, 1 - bend * car.d);
    const look = clamp(speed * .5, 3.5, 27);
    const correction = 2.1 * (car._lane - car.d) / (look * look) - 2.48 * heading / look;
    // The front tyres require increasingly more steering near saturation.
    const demand = clamp(speed * speed * radiusInv / grip, -14, 14);
    const tyreAngle = demand * (.00185 + .000015 * demand * demand);
    const steerLimit = min(.578, .109 + atan(60 / (speed * speed + 31))) * car.spec.agility;
    let steer = clamp((atan(2.65 * radiusInv) + tyreAngle + 2.65 * correction) / steerLimit, -1, 1);
    requested *= clamp(1 - bend * car.d * .48, .88, 1.065);
    const edge = space[i] + .62 - abs(car.d);
    if (edge < .63 && heading * car.d > 0) requested *= .84;
    if (abs(heading) > .35) requested *= .73;
    const gap = min(requested, block) - speed;
    let brake = sat(-gap * (level > 1 ? .44 : .36));
    let gas = brake ? 0 : sat(.29 + grade[i] * 1.55 + gap * .56) * (level === 0 ? .89 : 1);
    let hand = false;
    const desired = radiusInv + correction;
    const load = abs(bend) * speed * speed / grip;
    if (!car.finished && level >= 3 && speed > 13 && !car._wall && !car._rebound) {
      const side = car._side || sign(bend);
      const limit = min(1.23, (15.8 + .22 * speed) / speed) * grip;
      const start = !car._side && side * desired > 0 && load > (level === 3 ? 15.9 : 13.8)
        && abs(desired) * speed * speed > 15 * grip && gap > -1.85 && edge > 1
        && abs(heading) < .2 && block > speed - 1.2;
      if (car._side || start) {
        hand = start || car._handTime > 0 && ((load > 19.5 && side * desired > 0) ||
          (brake > .14 && car._handTime < .27));
        const arc = sat(side * curve[at(car.s + speed * .17)] * speed / limit);
        // Invert the handbrake steering curve while the rear hooks back up.
        const carry = hand
          ? clamp(.12 + .41 * arc - 1.1 * side * heading, 0, .55)
          : sat((1 - car._release) / .84) * clamp(.05 + .95 * arc - 1.45 * side * heading, 0, .93);
        const goal = clamp(side * desired * speed / limit, -1, 1);
        const press = (goal - carry) / (goal > carry ? 1 - carry : 1 + carry);
        steer = side * (start ? max(.55, press) : clamp(press, -1, 1));
        if (goal > .55 && gap > -.6) { brake = 0; gas = max(.54, gas); }
        if (goal < .04 && car._side) { gas = 0; steer = -side * .65; }
      }
    }
    const attacking = driver.commitment > 0 || driver.defending || (track.open && car.s > length - 165);
    const reserve = attacking ? .03 : driver.style.reserve + (5 - level) * .073;
    const threshold = driver.boosting ? min(.09, reserve) : reserve;
    const nitro = !car.finished && !hand && !car._side && gas > .86
      && speed > boostLaunch * driver.style.start
      && gap > boostMargin && block > speed + 5 && abs(heading) < .14
      && load < 7 + level * 1.1 && abs(steer) < .53
      && driver.pace[at(car.s + speed * .69)] > speed + boostMargin
      && car.nitro > threshold;
    driver.boosting = nitro;
    const controls = driver.controls;
    controls.gas = gas;
    controls.brake = brake;
    controls.steer = steer;
    controls.hand = hand;
    controls.nitro = nitro;
    return controls;
  };
}
