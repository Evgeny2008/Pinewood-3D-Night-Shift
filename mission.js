// The same circuit powers both the guided experience and the free lab.
(function(g){
class Shift {
 constructor(){
  const timer=makeAstro(null,null)
  this.c=new Kal.Circuit(timer,null,Date.parse('2026-12-26T17:32:45+06:00'))
  this.c.setCount(4);for(let i=0;i<4;i++){this.c.select(i);this.c.m.soc=90}this.c.select(2);this.c.step(8)
  this.stage=0;this.errors=0;this.hint='';this.bad=new Set()
 }
 answer(key){
  const c=this.c,m=c.m
  const solution={1:'battery',4:'d1',8:'3'}[this.stage]
  if(solution&&solution!==key){
   if(!this.bad.has(key)){this.errors++;this.bad.add(key)}
   this.hint={1:'KM2 is open, so the chargers have no AC supply. A negative battery current means stored energy is flowing out.',4:'The lighting coil still has power. Look for an amber trip marker on the lighting branch.',8:'Three chargers are back on mains. Find the reader with negative battery current.'}[this.stage]
   return false
  }
  switch(this.stage){
   case 0:c.step(8);break
   case 1:c.tap();break
   case 2:c.step(3);break
   case 3:m.leaks[0]=35;c.compute(0);break
   case 4:m.leaks[0]=0;c.compute(0);break
   case 5:case 6:c.toggle('d1');break
   case 7:
    m.f.charger=true;c.compute(0)
    c.step((Date.parse('2026-12-27T09:00:00+06:00')-c.ms)/1000)
    break
   case 8:m.f.charger=false;c.compute(0);c.step(6);break
   default:return false
  }
  this.stage++;this.hint='';this.bad.clear();return true
 }
}
g.Shift=Shift
})(globalThis)
