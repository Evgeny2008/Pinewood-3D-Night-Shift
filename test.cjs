// Run with Node.js 18 or newer, from the project directory.
'use strict';
const assert = require('node:assert/strict');
require('./astro.js');
require('./model.js');
const date = Date.parse('2026-12-26T00:00:00+06:00');
function start(instant) {
  let sim;
  const timer = makeAstro(null, null, () => sim.compute(0));
  sim = new Kal.Circuit(timer, null, instant);
  sim.setCount(4);
  return sim;
}
function outputs(c, night) {
  assert.deepEqual([c.s.c1,c.s.k1,c.s.k2,c.s.lights,c.s.line],
                   [night,night,!night,night,!night]);
  assert.equal(c.s.lightW, night ? 400 : 0);
}
const schedule = makeAstro(null, null);
const {lat,lon,zone,dst,cor} = schedule.save();
assert.deepEqual([lat,lon,zone,dst,cor], [42.8746,74.5698,360,0,[0,0]]);
const reference = schedule.tick(date + 12 * 3600000, true);
assert.deepEqual([reference.rise,reference.set], ['08:31','17:33']);
let events = 0;
// Use a separate timer to find the test windows. This tests switching against
// the programmed times, not the accuracy of the solar formula for every date.
for (let d=0; d<365; d++) {
  schedule.tick(Date.UTC(2026,0,1+d,6), true);
  for (const edge of ['rise','set']) {
    const when = schedule.solarTime(edge);
    assert.ok(Number.isFinite(when));
    const morning = edge === 'rise';
    const c = start(when-11000);
    c.step(10);
    outputs(c,morning);
    c.step(1);
    outputs(c,!morning);
    assert.ok(c.units.every(u => u.valid && !u.zu));
    c.step(4.99);
    assert.ok(c.units.every(u => !u.zu));
    c.step(0.01);
    assert.ok(c.units.every(u => u.valid && u.zu===morning));
    events++;
  }
}
assert.equal(events,730);
for (const hour of [12,23]) {
  const c = start(date + hour*3600000);
  c.step(6);
  const night = hour===23;
  outputs(c,night);
  c.astro.press('UP');
  assert.equal(c.s.mode1,'Manual');
  outputs(c,!night);
  c.astro.press('UP');
  assert.equal(c.s.mode1,'Auto');
  outputs(c,night);
}
const day = start(date+12*3600000);
day.step(6);
day.select(2);
day.m.f.charger = true;
day.compute(0);
assert.deepEqual(day.units.map(u=>u.zu), [true,true,false,true]);
assert.ok(day.units.every(u=>u.valid));
day.toggle('r2');
assert.ok(day.units.every(u=>!u.zu && u.valid));
for (const id of [1,2]) {
  const c = start(date+12*3600000);
  c.test(id);
  assert.ok(c.m.trips['d'+id]);
  assert.ok(!c.m.trips['d'+(3-id)]);
}
const midnight = start(Date.parse('2026-12-22T00:00:00+06:00'));
midnight.step(86400);
assert.ok(Math.abs(midnight.m.wh/1000 - 11.32355) < 0.00001);
console.log('PASS | Bishkek | 730 solar transitions | C1 | chargers | QF2 | RCBO tests | 24-hour meter');

// Station time and the relay agree for every offset offered by Settings.
const fixed = Date.parse('2026-12-26T14:30:27Z');
for (let zone=-720; zone<=840; zone+=15) {
  const timer = makeAstro(null, {lat:0,lon:0,zone});
  const wall = fixed+zone*60000;
  const local = new Date(wall).toISOString();
  const state = timer.tick(fixed,true);
  assert.equal(state.clock,local.slice(11,19));
  assert.equal(state.date,local.slice(0,10));
  assert.equal(timer.stationZone(fixed),zone);
  assert.equal(timer.fromWall(wall),fixed);
}
const west = makeAstro(null,{lat:40.7128,lon:-74.006,zone:-300,dst:2});
assert.equal(west.stationSky(fixed).c1,false);
assert.equal(west.zoneLabel(fixed),'UTC-05:00');
assert.equal(west.zoneLabel(Date.UTC(2026,6,1)),'UTC-04:00');
assert.ok(Number.isNaN(west.fromWall(Date.UTC(2026,2,8,2,30))));
const overlap = Date.UTC(2026,10,1,1,30);
for (const n of [4,5]) {
  const instant = overlap + n*3600000;
  assert.equal(west.fromWall(overlap,instant),instant);
}
const adjusted = makeAstro(null, {zone:345,shift:3600000});
const c = new Kal.Circuit(adjusted,null,Date.UTC(2026,11,26,1,14,59));
c.step(1);
assert.equal(c.m.dayWh,0);
c.step(1);
assert.ok(c.m.dayWh>0);
console.log('PASS | 105 time zone offsets | summer time | daylight | local tariffs');
