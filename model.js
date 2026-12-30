(function(global){
"use strict";
const specs={
 grid:["Grid","125 A","External supply • 220 V"],qs:["QS1","32 A • 2P","Main switch-disconnector"],spd:["SPD","Uc 440 V","Surge protective device"],meter:["CE208","5(100) A · 230 V","Energy meter"],i1:["QF1","C32 · 1P","Post-meter protection"],i2:["QF2","C25 · 1P","DB-1 feeder"],i3:["QF3","C25 · 1P","Unloaded spare"],
 q:["QF","C20 · 1P","DB-1 incomer"],r3:["QF3","C6 · 1P","TA80 and control supply"],ta:["TA80","16 A · 230 V","Astronomical time switch"],d1:["QD1","C16 • 30 mA","Lighting protection"],k1:["KM1","16 A","Lighting contactor"],r1:["QF1","C16 · 1P","Lighting circuit"],lights:["Lights","220 V","Platform 1 and 2 floodlights"],d2:["QD2","C16 • 30 mA","Validator feeder protection"],k2:["KM2","16 A","Charger contactor"],r2:["QF2","C10 · 1P","Validator feeder"],
 vq:["QF1","C10 • 2P","Validator incomer"],az:["AZM-40ARD","40 A","Voltage and current protection"],zu:["Charger","12 V","LiFePO₄ charger"],dc:["DC MCB","40 A • 2P","Battery-to-charger connection"],bat:["Battery","4 × 20 Ah","LiFePO₄ battery"],val:["Validator","12 V","Platform 2"]};
const groups={input:['qs','spd','meter','i1','i2','i3'],board:['q','r3','ta','d1','k1','r1','d2','k2','r2'],load:['vq','az','zu','dc','bat','val']};
const names={input:"MSB-1",board:"DB-1",load:"Validator"};
function name(id){const p=Object.keys(groups).find(g=>groups[g].includes(id));return (p?names[p]+' / ':'')+specs[id][0]}
const defaults=[5,270,265,30,1,170,175,30,1,40,30,1];
const ratings={grid:125,i1:32,i2:25,i3:25,q:20,r3:6,d1:16,d2:16,r1:16,r2:10,vq:10,dc:40};
const limit=(v,min,max)=>Math.max(min,Math.min(max,v));
function fresh(){
 return {scanTo:0,unitWh:0,sw:{grid:true,qs:true,i1:true,i2:true,i3:false,q:true,r3:true,d1:true,d2:true,r1:true,r2:true,vq:true,az:true,zu:true,dc:true,val:true},cfg:{u:220,light:400,n1:10,n2:10,load:45,ah:20,amps:20,side:'top',az:defaults.slice(),cos:.95,cut:5},soc:72,connected:[true,true,true,true],protect:false,wh:0,dayWh:0,scans:0,boot:0,spare:0,leaks:[0,0],after:[true,true],f:{},trips:{},heat:{},az:{run:false,wait:5,err:'',duration:0,test:''},log:[],frame:0};
}
// The selected validator is edited directly in m. Other slots carry only
// local fields. JSON.stringify(m) is always a complete, acyclic snapshot.
const unitFields=['soc','connected','protect','scans','boot','az','scanTo','unitWh'];
const unitSets={
 sw:['vq','az','zu','dc','val'],cfg:['ah','amps','load','side','az','cut'],
 f:['shortV','shortD','charger'],trips:['vq','dc'],heat:['vq','dc']
};
const ids=Object.keys(ratings),sharedIDs=ids.filter(id=>!unitSets.heat.includes(id));
function subset(src,keys){
 const out={};for(const k of keys)if(Object.hasOwn(src,k))out[k]=src[k];return out
}
function extract(m){
 const u=subset(m,unitFields);
 for(const key in unitSets)u[key]=subset(m[key],unitSets[key]);
 return u
}
function install(m,u){
 for(const key of unitFields)m[key]=u[key];
 for(const key in unitSets){
   for(const id of unitSets[key])delete m[key][id];
   Object.assign(m[key],u[key])
 }
}
// The distance to the first validator is independent of the spacing array.
function checkLayout(m,n,previous=n){
 const g=m.layout;
 if(!g||typeof g!=='object'||Array.isArray(g)){delete m.layout;return}
 if(!Number.isFinite(g.offset)||g.offset<.8||g.offset>100)delete g.offset;
 if(n<previous&&Array.isArray(g.values)&&g.values.length===previous-1)g.values=g.values.slice(0,n-1);
 if(!Array.isArray(g.values)||g.values.length!==n-1||!g.values.every(d=>Number.isFinite(d)&&d>0))delete g.values;
}
function checkBank(m){
 const b=m.bank;
 if(!Array.isArray(b?.units)||!b.units.length){m.bank={index:0,units:[null]};return}
 const n=Math.min(b.units.length,12);b.units.length=n;
 const vacant=b.units.indexOf(null);
 if(!Number.isInteger(b.index)||b.index<0||b.index>=n)b.index=vacant>=0?vacant:0;
 for(let i=0;i<n;i++){
   if(i===b.index){b.units[i]=null;continue}
   const unit=b.units[i];
   if(!unit||!unit.sw||!unit.az||!Array.isArray(unit.cfg?.az)||!Array.isArray(unit.connected)){
     b.units[i]=extract(fresh());continue
   }
   unit.scanTo??=0;unit.unitWh??=0;unit.f??={};unit.trips??={};unit.heat??={};
 }
}
class Circuit{
 constructor(astro,data,ms){
   this.astro=astro;this.m=data||fresh();this.ms=ms??Date.now();this.s=null;this.notify=null;
   const m=this.m;
   // Version 1.5 used a different lighting load.
   if(!Number.isInteger(m.cfg.n1)||!Number.isInteger(m.cfg.n2)){
     m.cfg.n1=m.cfg.n2=10;m.cfg.light=400
   }
   m.scanTo??=0;m.unitWh??=0;
   checkBank(m);checkLayout(m,this.count);
   this.units=[];
   this.compute(0);
 }
 get index(){return this.m.bank.index}
 get count(){return this.m.bank.units.length}
 get scanTo(){return this.m.scanTo}
 set scanTo(t){this.m.scanTo=t}
 _unit(i){return i===this.index?this.m:this.m.bank.units[i]}
 _activate(i){
   const m=this.m,b=m.bank;
   if(i===b.index)return;
   b.units[b.index]=extract(m);
   install(m,b.units[i]);b.units[i]=null;b.index=i;
 }
 select(i){
   i=Number(i);
   if(!Number.isInteger(i)||i<0||i>=this.count)return false;
   this._activate(i);this.compute(0);return true
 }
 setCount(n){
   const b=this.m.bank,original=this.count;
   if(typeof n==='string'&&n.trim())n=Number(n);
   if(!Number.isInteger(n))return original;
   n=limit(n,1,12);
   if(this.index>=n)this._activate(n-1);
   while(b.units.length<n)b.units.push(extract(fresh()));
   b.units.length=n;this.units.length=n;
   checkLayout(this.m,n,original);
   if(n!==original)this.note('DB-1 / QF2 · validators on feeder — '+n);
   this.compute(0);return n
 }
 clearScans(){for(let i=0;i<this.count;i++)this._unit(i).scanTo=0}
 clearUnitFaults(){
   for(let i=0;i<this.count;i++){
     const m=this._unit(i);for(const k of unitSets.f)delete m.f[k]
   }
   this.compute(0)
 }
 restoreUnits(){
   for(let i=0;i<this.count;i++){
     const m=this._unit(i),u=extract(fresh());
     Object.assign(m.sw,u.sw);m.connected=u.connected;m.az=u.az;m.az.wait=m.cfg.az[0];
     for(const key of ['trips','heat','f'])for(const k of unitSets[key])delete m[key][k]
   }
   this.clearScans();this.compute(0)
 }
 note(msg,type=''){const row={ms:this.ms,msg,type};this.m.log.unshift(row);this.m.log.length=Math.min(250,this.m.log.length);if(this.notify)this.notify(row)}
 unitNote(msg,type='',i=this.index){this.note('Validator #'+(i+1)+' · '+msg,type)}
 _label(id,i=this.index){return groups.load.includes(id)?'Validator #'+(i+1)+' / '+specs[id][0]:name(id)}
 toggle(id){
   const m=this.m;if(!(id in m.sw))return;
   if(m.trips[id]){delete m.trips[id];m.heat[id]=0;m.sw[id]=false;this.note(this._label(id)+' · reset to 0');}
   else{m.sw[id]=!m.sw[id];this.note(this._label(id)+(m.sw[id]?' · switched on':' · switched off'))}
   this.compute(0)
 }
 trip(id,reason,i=this.index){
   const m=unitSets.trips.includes(id)?this._unit(i):this.m;
   if(!m.sw[id])return;m.trips[id]=reason;m.sw[id]=false;
   this.note(this._label(id,i)+' · '+reason,'fault')
 }
 test(n){const k='d'+n;if(this.s.bus&&this.m.sw[k]){this.trip(k,'tripped by test button T');this.compute(0)}else this.note(name(k)+' · T inactive, check supply and lever position','warn')}
 tap(){
   if(!this.s.valid){this.unitNote('Card not read · '+(this.s.vpower?'starting up':'validator offline'),'fault');return false}
   if(this.ms<this.scanTo)return false;
   this.m.scans++;this.scanTo=this.ms+2300;this.unitNote('Card accepted · entry #'+this.m.scans,'good');this.compute(0);return true
 }
 step(seconds){
   if(!(seconds>0)){this.compute(0);return}
   let rem=seconds;
   while(rem>1e-7){
     // A hand-set clock can cross its minute between two model minutes.
     // Stop at both boundaries so fast playback keeps C1/C2 and billing exact.
     let chunk=Math.min(rem,30,60-(this.ms%60000)/1000,(this.astro.minuteLeft?.()??60000)/1000);
     for(let i=0;i<this.count;i++){
       const m=this._unit(i),s=this.units[i],z=m.az;
       // Stop exactly at the end of a retry, even while the previous trip is displayed.
       // Do not subdivide a sustained voltage lockout, which cannot count down yet.
       const a=m.cfg.az
       if(s.azIn&&m.sw.az&&!z.run&&z.wait>0&&s.u<=a[1]&&s.u>=a[5]&&
          !(z.err==='U >'&&s.u>a[2]||z.err==='U <'&&s.u<a[6]))chunk=Math.min(chunk,z.wait);
       if(z.run&&(s.azBad||s.zuI>m.cfg.az[9]))chunk=Math.min(chunk,0.1);
       if(m.scanTo>this.ms)chunk=Math.min(chunk,(m.scanTo-this.ms)/1000);
       if(s.batI<0&&m.soc>m.cfg.cut)chunk=Math.min(chunk,(m.soc-m.cfg.cut)*36*m.cfg.ah*s.n/(-s.batI));
       if(m.boot>0)chunk=Math.min(chunk,m.boot);
       if(Object.values(m.heat).some(v=>v>0.00001)||(i===this.index?ids:unitSets.heat).some(k=>s.curr[k]>1.13*ratings[k]))chunk=Math.min(chunk,1);
     }
     chunk=Math.min(rem,Math.max(chunk,.0001));
     this.integrate(chunk);rem-=chunk;
     this.compute(chunk);
   }
 }
 _thermal(ids,m,s,dt,i){
   for(const id of ids){
     const multiple=(s.curr[id]||0)/ratings[id];
     m.heat[id]=Math.max(0,(m.heat[id]||0)+(multiple>1.13?(multiple**2-1.13**2)*dt/85:-dt/120));
     if(m.heat[id]>=1&&m.sw[id]){this.trip(id,'overload · '+s.curr[id].toFixed(1)+' A',i);m.heat[id]=0}
   }
 }
 integrate(dt){
   const zone=this.astro.stationZone?.(this.ms)??this.s.zone??0;
   const h=new Date(this.ms+zone*60000).getUTCHours(),wh=this.s.watts*dt/3600;
   this.m.wh+=wh;if(h>=7&&h<23)this.m.dayWh+=wh;
   this.ms+=dt*1000;
   this._thermal(sharedIDs,this.m,this.s,dt);
   for(let i=0;i<this.count;i++){
     const s=this.units[i],m=this._unit(i),c=m.cfg;
     m.unitWh+=s.unitWatts*dt/3600;
     if(s.n>0)m.soc=limit(m.soc+100*dt*s.batI*(s.batI>0?.97:1)/(3600*c.ah*s.n),s.batI<0?Math.min(m.soc,c.cut):0,100);
     m.boot=Math.max(0,m.boot-dt);
     this._thermal(unitSets.heat,m,s,dt,i);
   }
 }
 // Only the AC supply to the parallel branches is shared.
 _branch(i,dt,line,u,den){
   const m=this._unit(i),w=m.sw,c=m.cfg,f=m.f,z=m.az,a=c.az,old=this.units[i];
   const n=m.connected.filter(Boolean).length;
   if(line&&w.vq&&f.shortV)this.trip('vq','Short circuit after validator incomer',i);
   if(w.dc&&f.shortD&&n&&m.soc>c.cut&&(!m.protect||m.soc>=c.cut+2))this.trip('dc','DC short circuit',i);
   const azIn=line&&w.vq;
   if(m.soc<=c.cut+1e-8){m.soc=Math.max(m.soc,0);m.protect=true;}else if(m.soc>=c.cut+2)m.protect=false;
   const badV=a[1]&&u>a[1]?'U >':a[5]&&u<a[5]?'U <':'';
   const lastI=old&&old.azIn?old.zuI:0;
   let azBad=badV||(lastI>a[9]?'I >':'');
   if(azIn&&old&&!old.azIn)dt=0;
   if(!azIn||!w.az){Object.assign(z,{run:false,wait:a[0],err:'',duration:0,test:''})}
   else if(z.run){
     if(z.test!==azBad){z.duration=0;z.test=azBad}
     if(azBad){
       z.duration+=dt;
       if(z.duration+1e-8>=(azBad==='U >'?a[4]:azBad==='U <'?a[8]:a[11])){
         z.run=false;z.err=azBad;z.wait=azBad==='U >'?a[3]:azBad==='U <'?a[7]:a[10];z.duration=0;
         this.unitNote('AZM · '+azBad+' · output disconnected','fault',i)
       }
     }else z.duration=0
   }else{
     if(badV){z.err=badV;z.wait=badV==='U >'?a[3]:a[7]}
     else if(!(z.err==='U >'&&u>a[2]||z.err==='U <'&&u<a[6])){
       z.err='';z.wait=Math.max(0,z.wait-dt);if(z.wait<1e-6){z.run=true;z.wait=0;z.test=''}
     }
   }
   const az=azIn&&w.az&&z.run,zu=az&&w.zu&&!f.charger&&!f.shortD;
   const top=c.side==='top',link=w.dc&&!f.shortD,viewBat=n>0&&!m.protect,batOn=viewBat&&(link||!top),out=zu&&(link||top)&&!f.shortD;
   const vpower=w.val&&(batOn||out&&c.load<=13.4*c.amps);
   if(old&&!old.vpower&&vpower)m.boot=4;
   if(!vpower){m.boot=0;m.scanTo=0}
   if(m.scanTo>this.ms+2300.001)m.scanTo=0; // Reopening after a jump back to the PC clock.
   const valid=vpower&&m.boot<=1e-6,scan=valid&&this.ms<m.scanTo;
   const vLoad=vpower?c.load+(scan?6:0):0;
   const vOC=11.8+1.35*Math.pow(m.soc/100,.34)+.25*m.soc/100;
   const allows=zu&&link&&n>0;
   const cv=Math.min(14.4,vOC+.32+.75*Math.max(0,(m.soc-90)/10));
   const supply=allows?Math.max(13.4,cv):13.8;
   const headroom=Math.max(0,c.amps-(out?vLoad/supply:0));
   let batI=allows&&m.soc<99.99?Math.min(headroom,Math.max(.15,c.amps*limit((100-m.soc)/8,0,1))):0;
   if(vpower&&batOn&&(!out||vLoad>c.amps*supply))batI=-(vLoad-(out?c.amps*vOC:0))/Math.max(10.5,vOC-.12);
   const batV=n?(batI>0?cv:vOC+batI*.06/n):0;
   const dcV=out&&batI>=0?supply:batOn?batV:0;
   const ampsOut=zu?Math.min(c.amps,(out&&dcV>0?vLoad/dcV:0)+Math.max(0,batI)):0,zuPower=zu?4+ampsOut*(dcV||supply)/.9:0;
   const source=!vpower?'No power':out?(batI<0?'Mains + battery':'Mains'):'Battery',zuI=zuPower/(den);

   const unitWatts=zuPower+(azIn&&w.az?1.2:0);
   const local={
     ...subset(w,unitSets.sw),azIn,az,azBad,zu,link,viewBat,batOn,out,vpower,valid,source,scan,batI,batV,ampsOut,dcV,zuI,zuPower,
     n,percent:m.soc,charge:batI>.001,phase:zu?(batI<=0?'Float':m.soc>=92?'CV':'CC'):'Off',
     sw:subset(w,unitSets.sw),trips:subset(m.trips,unitSets.trips),faults:subset(f,unitSets.f),
     connected:m.connected,scans:m.scans,cfg:{...this.m.cfg,...c},azWait:z.wait,azErr:z.err||azBad,protect:m.protect,boot:m.boot,
     unitWatts,unitI:unitWatts/den,unitWh:m.unitWh,dcI:link?Math.abs(top?batI:ampsOut):0
   };
   if(old){
     for(const [id,title] of [['az','AZM output'],['zu','Charger']])if(local[id]!==old[id])this.unitNote(title+' · '+(local[id]?'on':'off'),'',i);
     if(source!==old.source)this.unitNote(source,vpower?'':'fault',i);
     if(valid&&!old.valid)this.unitNote('Ready','good',i);
     if(m.protect&&old.viewBat&&n)this.unitNote('Battery protection · discharge stopped','fault',i)
   }
   return local
 }
 compute(dt,depth=0){
   if(depth>12)throw Error('Unstable circuit state');
   const m=this.m,w=m.sw,c=m.cfg,f=m.f,old=this.s;
   const grid=w.grid&&c.u>0, meter=grid&&w.qs, ib=meter&&w.i1, feeder=ib&&w.i2,bus=feeder&&w.q,ta=bus&&w.r3;
   const ast=this.astro.tick(this.ms,ta),c1=ta&&ast.c1,cmd1=c1,cmd2=ta&&!c1;
   const k1=cmd1&&!f.coil1,k2=cmd2&&!f.coil2,closed1=k1||!!f.weld1,closed2=k2||!!f.weld2;
   const b1=bus&&w.d1,b2=bus&&w.d2,feed1=b1&&closed1,feed2=b2&&closed2,lights=feed1&&w.r1,line=feed2&&w.r2;
   const fault=[
     [grid&&f.supply,'grid','Supply short circuit'],[ib&&f.shortI,'i1','MSB-1 busbar short circuit'],[ib&&w.i3&&f.reserve,'i3','Spare circuit short'],[feeder&&f.cable,'i2','Feeder cable short circuit'],[bus&&f.shortB,'q','DB-1 busbar short circuit'],[ta&&f.ctrl,'r3','Control circuit short'],
     [(m.after[0]?lights:b1)&&m.leaks[0]>=30,'d1','leakage '+m.leaks[0]+' mA'],[(m.after[1]?line:b2)&&m.leaks[1]>=30,'d2','leakage '+m.leaks[1]+' mA'],[b1&&f.shortD1,'d1','Short circuit after QD1'],[b2&&f.shortD2,'d2','Short circuit after QD2'],[lights&&f.short1,'r1','Lighting circuit short'],[line&&f.short2,'r2','Validator feeder short']
   ].find(r=>r[0]);
   if(fault){this.trip(fault[1],fault[2]);return this.compute(dt,depth+1)}
   const u=grid?c.u:0,den=Math.max(u,1)*c.cos;
   const loads=Array.from({length:this.count},(_,i)=>this._branch(i,dt,line,u,den));
   const chargeWatts=loads.reduce((p,o)=>p+o.unitWatts,0);
   const extra=lights&&f.over?4500:0,lightW=lights?c.light+extra:0;
   const watts=(bus?.6:0)+(ta?1.5:0)+(k1?2:0)+(k2?2:0)+lightW+(lights?.5:0)+chargeWatts;
   const amp=watts/den,lampI=(lightW+(lights?.5:0))/den,branchI=chargeWatts/den;
   const curr={grid:amp,i1:amp,i2:amp,i3:0,q:amp,r3:((ta?1.5:0)+(k1?2:0)+(k2?2:0))/den,r1:lampI,d1:lampI,r2:branchI,d2:branchI};
   const met=[[m.wh/1000,'kWh'],[meter?u:0,'V'],[amp,'A'],[watts/1000,'kW'],[m.dayWh/1000,'T1'],[(m.wh-m.dayWh)/1000,'T2']][m.frame];
   const common={light1:lights?20*c.n1:0,light2:lights?20*c.n2:0,overloadW:extra,...w,...ast,grid,meter,ib,feeder,bus,ta,c1,k1,k2,cmd1,cmd2,closed1,closed2,b1,b2,feed1,feed2,lights,line,amp,chargeWatts,lightW,watts,lampI,branchI,u,spd:!f.spd,meterText:met[0].toFixed(m.frame===1?0:m.frame===3?3:2).padStart(m.frame===0?8:1,'0'),meterUnit:met[1],pulse:amp>0&&(m.wh*2)%1<.27};
   this.units=loads.map((unit,index)=>({...common,...unit,index,curr:{...curr,vq:unit.unitI,dc:unit.dcI}}));
   this.s=this.units[this.index];
   if(old){
     for(const [id,title] of [['ta','TA80 · supply'],['k1','KM1 · coil'],['k2','KM2 · coil'],['lights','Lighting']])if(common[id]!==old[id])this.note(title+' · '+(common[id]?'on':'off'));
   }
   return this.s
 }
}
global.Kal={Circuit,fresh,defaults,ratings,groups,names,specs,name};
})(typeof window!=='undefined'?window:globalThis);
