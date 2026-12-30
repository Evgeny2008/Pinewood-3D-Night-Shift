// Run with Node.js. These are behavior checks for a teaching model.
const A=require('node:assert/strict')
require('./astro.js');require('./model.js')
const time=Date.parse('2026-12-26T12:00:00+06:00')
const make=(night=false,count=4)=>{
 let c
 const a=makeAstro(null,null,()=>c.compute(0))
 c=new Kal.Circuit(a,null,time+(night?11:0)*3600000);c.setCount(count);c.step(7);return c
}
let cases=0,errors=0
function test(name,fn){cases++;try{fn()}catch(e){errors++;console.log('FAIL',name,e.message,e.stack.split('\n').filter(x=>x.includes('equipment-test')).slice(0,1))}}
const map={supply:'grid',shortI:'i1',reserve:'i3',cable:'i2',shortB:'q',ctrl:'r3',short1:'r1',short2:'r2',shortV:'vq',shortD:'dc',shortD1:'d1',shortD2:'d2'}
for(const [f,id] of Object.entries(map))test('fault '+f,()=>{
 const c=make(f==='short1');if(f==='reserve')c.toggle('i3')
 c.m.f[f]=true;c.compute(0);A.ok(c.m.trips[id]);A.equal(c.m.sw[id],false)
 if(['vq','dc'].includes(id))A.ok(c.units.slice(1).every(u=>!u.trips[id]))
 c.toggle(id);A.ok(!c.m.sw[id]&&!c.m.trips[id]);c.toggle(id);A.ok(c.m.trips[id])
 c.m.f[f]=false;c.compute(0);A.ok(c.m.trips[id]);c.toggle(id);c.toggle(id);A.ok(c.m.sw[id])
})
for(const id of Object.keys(Kal.fresh().sw))for(const night of [true,false])test(id+' switch '+night,()=>{
 const c=make(night),prev=c.m.sw[id];c.toggle(id);A.equal(c.m.sw[id],!prev)
 if(['grid','qs','i1','i2','q','r3'].includes(id))A.ok(!c.s.lights&&!c.s.line&&!c.s.ta)
 if(['d1','r1'].includes(id))A.ok(!c.s.lights&&c.s.line===!night)
 if(['d2','r2'].includes(id))A.ok(!c.s.line&&c.s.lights===night)
 if(['az','zu','vq'].includes(id))A.ok(!c.s.zu&&c.units.slice(1).every(u=>u.zu===!night))
 if(id==='val')A.ok(!c.s.vpower&&!c.s.valid)
 if(id==='dc')A.ok(!c.s.link)
 c.toggle(id);A.equal(c.m.sw[id],prev)
})
for(const id of [1,2]){
 for(const after of [true,false])for(const night of [true,false])for(const leak of [0,1,29,30,31,1000])test('leak '+[id,after,night,leak],()=>{
  const c=make(night);c.m.after[id-1]=after;c.m.leaks[id-1]=leak;c.compute(0)
  A.equal(!!c.m.trips['d'+id],leak>=30&&(!after||night===(id===1)));A.ok(!c.m.trips['d'+(3-id)])
 })
 for(const on of [true,false])test('RCBO test '+[id,on],()=>{let c=make();if(!on)c.toggle('qs');c.test(id);A.equal(!!c.m.trips['d'+id],on)})
 for(const [f,night] of [['coil',id===1],['weld',id!==1]])test(f+id,()=>{let c=make(night);c.m.f[f+id]=true;c.compute(0);A.equal(c.s['closed'+id],f==='weld');A.equal(c.s['k'+id],false);A.equal(id===1?c.s.lights:c.s.line,f==='weld')})
}
test('overload',()=>{let c=make(true);c.m.f.over=true;c.compute(0);A.equal(c.s.lightW,4900);c.step(130);A.ok(c.m.trips.r1||c.m.trips.d1);A.ok(!c.s.lights)})
test('spd',()=>{let c=make();c.m.f.spd=true;c.compute(0);A.ok(!c.s.spd&&c.s.meter&&c.s.bus)})
test('charger',()=>{let c=make();c.m.f.charger=true;c.compute(0);A.ok(!c.s.zu&&c.s.valid&&c.units[1].zu)})
for(let frame=0;frame<6;frame++)test('meter '+frame,()=>{const c=make();c.m.frame=frame;c.compute(0);A.equal(c.s.meterUnit,['kWh','V','A','kW','T1','T2'][frame]);A.ok(Number.isFinite(+c.s.meterText));if(frame===1)A.equal(+c.s.meterText,220)})
for(let n=1;n<=12;n++)test('bank '+n,()=>{
 let c=make(false,n);for(let i=0;i<n;i++){c.select(i);c.m.cfg.ah=100+i;c.m.cfg.load=1+i;c.m.cfg.az[1]=241+i;c.m.connected[i%4]=false;c.compute(0)}
 c=new Kal.Circuit(makeAstro(null,null),JSON.parse(JSON.stringify(c.m)),c.ms)
 for(let i=0;i<n;i++){c.select(i);A.equal(c.m.cfg.ah,100+i);A.equal(c.m.cfg.load,1+i);A.equal(c.m.cfg.az[1],241+i);A.equal(c.s.n,3);A.equal(c.m.connected[i%4],false)}
 c.setCount(1);A.equal(c.index,0);A.equal(c.count,1);A.equal(c.setCount(13),12);A.equal(c.setCount(0),1)
})
for(let mask=0;mask<16;mask++)for(const top of [true,false])for(const dc of [true,false])for(const night of [true,false])test('DC '+[mask,top,dc,night],()=>{
 const c=make(night,1);c.m.connected=[0,1,2,3].map(i=>!!(mask&(1<<i)));c.m.sw.dc=dc;c.m.cfg.side=top?'top':'bottom';c.compute(0)
 A.equal(c.s.n,c.m.connected.filter(Boolean).length)
 A.equal(c.s.vpower,!!((mask&&(dc||!top))||(!night&&(dc||top))))
 if(!mask||(!dc&&top))A.equal(c.s.batI,0)
 if(mask&&!top&&!dc)A.ok(c.s.batI<0&&c.s.dcI===0)
})
for(const count of [1,24])for(const count2 of [1,24])for(const v of [80,170,220,270,320])for(const cos of [.5,.95,1])test('mains '+[count,count2,v,cos],()=>{
 const c=make(true);Object.assign(c.m.cfg,{n1:count,n2:count2,light:20*(count+count2),u:v,cos});c.compute(0)
 A.equal(c.s.lightW,c.s.light1+c.s.light2);A.ok(Math.abs(c.s.amp*v*cos-c.s.watts)<1e-6)
})
for(const amps of [20,30])for(const ah of [1,500])for(const load of [1,240])for(const cut of [1,30])for(const soc of [0,1,30,100])test('battery '+[amps,ah,load,cut,soc],()=>{
 const c=make(true,1);Object.assign(c.m.cfg,{amps,ah,load,cut});c.m.soc=soc;c.compute(0)
 A.equal(c.s.protect,soc<=cut);c.step(100);A.ok(c.m.soc>=0&&c.m.soc<=soc)
 c.astro.manual(1,false);c.step(10);A.ok(c.s.ampsOut<=amps&&c.s.zu);A.ok(c.m.soc<=100)
})
for(const dir of ['U >','U <','I >'])for(const limit of [0.1,1,2.7,30])for(const retry of [1,30,500])test('AZM '+[dir,limit,retry],()=>{
 const c=make(false,1),m=c.m,a=m.cfg.az,high=dir==='U >',current=dir==='I >',k=high?4:current?11:8
 a[k]=limit;a[k-1]=retry
 if(current)a[9]=1;else m.cfg.u=high?271:169
 c.compute(0);c.step(limit-.01);A.equal(c.s.az,true);c.step(.01);A.equal(c.s.az,false);A.equal(m.az.err,dir)
 if(!current){m.cfg.u=high?266:174;c.compute(0);c.step(retry+1);A.ok(!c.s.az);m.cfg.u=high?265:175}
 else a[9]=40
 c.compute(0);c.step(retry-.01);A.equal(c.s.az,false);c.step(.01);A.equal(c.s.az,true)
})
for(let start of [1,5,500])test('startup '+start,()=>{const c=make(false,1);c.m.cfg.az[0]=start;c.toggle('az');c.toggle('az');c.step(start-.01);A.ok(!c.s.az);c.step(.01);A.ok(c.s.az)})
test('card',()=>{const c=make(true);A.ok(c.tap());A.ok(!c.tap());c.select(1);A.ok(!c.s.scan);c.select(0);c.step(2.3);A.ok(!c.s.scan);c.toggle('val');A.ok(!c.tap());c.toggle('val');A.ok(!c.tap());c.step(4);A.ok(c.tap())})
for(let ch of [1,2])for(let night of [true,false])test('C'+ch+night,()=>{const c=make(night),a=c.astro,k='c'+ch,v=c.s[k];a.press('C'+ch,2000);A.equal(c.s[k],!v);a.press('C'+ch,2000);A.equal(c.s[k],v);a.manual(ch,true);A.ok(c.s[k]);a.manual(ch,false);A.ok(!c.s[k]);a.auto(ch);A.equal(c.s[k],v);c.toggle('r3');A.ok(!c.s.c1&&!c.s.c2)})
for(let k of [0,1])for(const date of [null,'2026-12-26'])test('program '+[k,date],()=>{
 const a=makeAstro(null,{astro:[false,false],programs:[{k,time:720,on:true,days:127,date},{k,time:721,on:false,days:127,date}]})
 const key='c'+(k+1);A.ok(!a.tick(time-1,true)[key]);A.ok(a.tick(time,true)[key]);A.ok(!a.tick(time+60000,true)[key])
})
for(const n of [-120,-1,0,1,120])test('offset '+n,()=>{const t=makeAstro(null,{cor:[n,n]});t.tick(time,true);for(const key of ['rise','set']){const event=t.solarTime(key);A.equal(t.tick(event-1,true).c1,key==='rise');A.equal(t.tick(event,true).c1,key==='set')}})
for(let lat of [-90,-70,0,70,90])for(let lon of [-180,0,180])test('solar extremes '+[lat,lon],()=>{const a=makeAstro(null,{lat,lon});for(let m=0;m<12;m++){const s=a.tick(Date.UTC(2026,m,21),true);A.equal(typeof s.c1,'boolean');A.ok(!JSON.stringify(s).includes('NaN'))}})
test('holiday and reset',()=>{const a=makeAstro(null,{vac:[{from:'2026-12-25',to:'2026-12-26',on:true},null]});A.equal(a.tick(time,true).mode1,'Holiday');a.auto(1);A.equal(a.tick(time,true).mode1,'Auto');a.press('RESET',4000);A.ok(a.save().setup);a.reset();A.ok(!a.save().setup&&a.save().astro[0])})
require('./flow.js')
for(let section of [0,1,2,3,4])for(let sub=0;sub<[5,3,3,4,3][section];sub++)test('TA80 menu '+[section,sub],()=>{
 const a=makeAstro(null,null)
 a.tick(time,true)
 a.press('MENU',2000)
 for(let i=0;i<section;i++)a.press('UP')
 a.press('OK')
 for(let j=0;j<sub;j++)a.press('UP')
 const path=a.display()
 A.ok(!['END','undefined'].includes(path.value))
 a.press('OK')
 for(let i=0;i<12;i++){
   const o=a.display();A.ok(o.title&&o.value&&!/NaN|undefined/.test(JSON.stringify(o)))
   if(o.title===path.title||o.path==='Clock screen')break
   a.press('OK')
 }
 a.reset()
})
for(const [mode,steps,value] of [[0,0,'Auto'],[1,1,'Manual'],[2,7,'Holiday'],[3,6,'Random']])test('Mode '+value,()=>{
 const a=makeAstro(null,null);a.tick(time,true);a.press('MENU',2000)
 for(let i=0;i<3;i++)a.press('UP')
 a.press('OK');for(let i=0;i<mode;i++)a.press('UP')
 a.press('OK');a.press('OK');for(let i=0;i<steps;i++)a.press('OK')
 A.equal(a.tick(time,true).mode1,value)
})
for(const speed of [1,10,60,600,3600])test('playback '+speed,()=>{
 const c=make(false),ref=make(false)
 const delta=0.25*speed
 for(let j=0;j<4;j++)c.step(delta)
 ref.step(speed)
 A.equal(c.ms,ref.ms);A.ok(Math.abs(c.m.wh-ref.m.wh)<.01)
})
for(let count of [1,4,12])for(let night of [true,false])for(let top of [true,false])test('power balance '+[count,night,top],()=>{
 const c=make(night,count)
 for(let i=0;i<count;i++){c.select(i);c.m.cfg.side=top?'top':'bottom';c.compute(0)}
 const f=Kal.flow(c)
 A.ok(Math.abs(f.grid-f.r3-f.d1-f.d2-f.green)<1e-8)
 A.ok(Math.abs(f.lights+f.blue-f.d1)<1e-8)
 A.ok(Math.abs(f.d2-f.units.reduce((a,u)=>a+u.vq,0))<1e-8)
 for(let u of f.units){A.ok(Math.abs(u.output-u.val-u.bat)<1e-8);A.ok(Math.abs(u.cells.reduce((x,y)=>x+y,0)-u.bat)<1e-8)}
})
test('overcurrent recovery under fast playback',()=>{
 const init=()=>{let c=make(false,1);c.m.cfg.az[9]=1;c.m.cfg.az[11]=.1;c.m.cfg.az[10]=3;c.compute(0);c.step(.1);A.equal(c.m.az.err,'I >');return c}
 const c=init(),ref=init()
 c.step(10);for(let j=0;j<100;j++)ref.step(.1)
 A.equal(c.m.az.run,ref.m.az.run);A.ok(Math.abs(c.m.az.wait-ref.m.az.wait)<1e-5);A.ok(Math.abs(c.m.wh-ref.m.wh)<.001)
})
console.log({cases,errors});if(errors)process.exitCode=1
