const assert=require('node:assert/strict')
require('./astro.js');require('./model.js');require('./mission.js')
const game=new Shift(),c=game.c
const all=fn=>assert(c.units.every(fn))
const next=(key='ok')=>assert(game.answer(key))
assert(!c.s.lights&&c.s.k2);all(u=>u.zu&&u.valid)
next();assert(c.s.lights&&!c.s.k2);all(u=>u.valid&&u.source==='Battery')
assert(!game.answer('mains'));assert.equal(game.stage,1)
next('battery');assert(c.s.scan);next();assert(!c.s.scan)
next();assert(!c.s.lights&&c.s.k1&&c.m.trips.d1&&!c.m.trips.d2);all(u=>u.valid)
assert(!game.answer('d2'));next('d1');assert(c.m.trips.d1&&!c.s.lights)
next();assert(!c.m.trips.d1&&!c.s.lights);next();assert(c.s.lights)
next();assert.deepEqual(c.units.map(o=>o.zu),[true,true,false,true]);all(u=>u.valid)
console.log(c.units.map(u=>[u.source,u.batI,u.percent]))
assert(!game.answer('2'));next('3');all(u=>u.zu&&u.valid&&u.batI>0)
assert.equal(game.errors,3);assert.equal(game.stage,9)
console.log('PASS | full night shift, 3 incorrect branches, battery continuity, trip latch, dawn recovery')

// Check the specific evidence visible to a player on a clean run.
const run=new Shift()
const watts=[0,400,400,400,0,0,0,400,0,0]
const route=['next','battery','next','next','d1','next','next','next','3']
for(let i=0;i<watts.length;i++){
  const {s,units,astro,ms}=run.c
  assert.equal(run.stage,i)
  assert.equal(s.lightW,watts[i])
  assert.equal(!!astro.stationSky(ms).c1,i>=1&&i<=7)
  assert.equal(units.filter(u=>u.valid).length,4)
  if(i>=4&&i<=6)assert(s.k1&&!s.lights)
  if(i===8)assert.deepEqual(units.map(u=>u.batI<0),[false,false,true,false])
  if(i<route.length)assert(run.answer(route[i]))
}
assert.equal(run.errors,0)
console.log('PASS | 10 stage readings, outdoor state, negative current, perfect run')
