// Diagram currents in amperes. Read only the latest Circuit results.
(function(global){
'use strict';
function unitFlow(u){
  const output=u.ampsOut,bat=u.batI;
  // Positive DC MCB current flows from charger to battery.
  // A top tap puts battery current through the breaker, a bottom tap puts charger current through it.
  // With the DC MCB open, the load may still have power on its side.
  const dc=u.link?(u.cfg.side==='top'?bat:output):0;
  const cells=u.connected.map(on=>on&&u.n?bat/u.n:0);
  return {
    vq:u.unitI,az:u.unitI-u.zuI,zu:u.zuI,
    output,dc,bat,val:output-bat,cells
  };
}
global.Kal.flow=function flow(sim){
  const s=sim.s,c=s.curr;
  // Use the same voltage and power factor as Circuit.compute.
  const den=Math.max(s.u,1)*sim.m.cfg.cos;
  // Coil and main contact states may differ during faults.
  const coil1=s.k1?2/den:0,coil2=s.k2?2/den:0;
  return {
    grid:c.grid,qs:s.amp,meter:s.amp,i1:c.i1,i2:c.i2,i3:c.i3,q:c.q,spd:0,
    r3:c.r3,ta:s.ta?1.5/den:0,coil1,coil2,c1:coil1+coil2,c2:0,
    d1:c.d1,k1:s.lampI,r1:c.r1,d2:c.d2,k2:s.branchI,r2:c.r2,
    green:s.bus?0.6/den:0,blue:s.lights?0.5/den:0,lights:s.lightW/den,
    units:sim.units.map(unitFlow)
  };
};
})(typeof window==='undefined'?globalThis:window);
