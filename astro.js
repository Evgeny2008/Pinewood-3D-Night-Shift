/*
 * IEK KARAT TA80, MTA-A-16, training model for Pinewood.
 * Reference for front panel and menu sequences: IEK, MTA16.001.1, ed. 2, pp. 5–15
 * Solar calculation: J. Meeus, sunrise at -0.833 deg. No network or local time zone required.
 * https://gml.noaa.gov/grad/solcalc/calcdetails.html
 */
(function (scope) {
'use strict';
const DAY=86400000, MIN=60000, RAD=Math.PI/180, mod=(v,n)=>((v%n)+n)%n;
const pad=(n,w=2)=>String(n).padStart(w,'0'), fmt=m=>m==null?'–:–':pad(mod(Math.floor(m/60),24))+':'+pad(mod(m,60));
const span=m=>(m<0?'−':'+')+fmt(Math.abs(m)), wd=['Mo','Tu','We','Th','Fr','Sa','Su'];
const copy=x=>JSON.parse(JSON.stringify(x)), iso=d=>new Date(d).toISOString().slice(0,10), minute=p=>+p.slice(0,2)*60+(+p.slice(3,5));
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const defaults=()=>({lat:42.8746,lon:74.5698,zone:360,dst:0,cor:[0,0],astro:[true,false],manual:[null,null],shift:0,programs:[],vac:[null,null],hours:[0,0],lang:0,lit:0,setup:false});
function summer(ms,s){
 if(!s.dst)return 0;
 const y=new Date(ms+s.zone*MIN).getUTCFullYear(), last=m=>{let d=Date.UTC(y,m,0,1);return d-new Date(d).getUTCDay()*DAY};
 const sun=m=>{let d=Date.UTC(y,m-1,1,2)-s.zone*MIN;return d+mod(-new Date(d+s.zone*MIN).getUTCDay(),7)*DAY};
 const a=s.dst===1?last(3):sun(3)+7*DAY,b=s.dst===1?last(10):sun(11)-60*MIN;
 return ms>=a&&ms<b?60:0
}
function solar(day,s){
 function edge(dir){
  let u=720-4*s.lon, t, a, eq;
  for(let i=0;i<4;i++){
   t=(day/DAY+u/1440-10957.5)/36525;
   const M=(357.52911+t*(35999.05029-.0001537*t))*RAD, L=(280.46646+t*(36000.76983+.0003032*t))*RAD;
   const e=.016708634-t*(.000042037+.0000001267*t), om=(125.04-1934.136*t)*RAD;
   const c=Math.sin(M)*(1.914602-t*(.004817+.000014*t))+Math.sin(2*M)*(.019993-.000101*t)+Math.sin(3*M)*.000289;
   const lambda=L+(c-.00569-.00478*Math.sin(om))*RAD, eps=(23+(26+(21.448-t*(46.815+t*(.00059-.001813*t)))/60)/60+.00256*Math.cos(om))*RAD;
   const decl=Math.asin(Math.sin(eps)*Math.sin(lambda)), y=Math.tan(eps*.5)**2;
   eq=4/RAD*(y*Math.sin(2*L)-2*e*Math.sin(M)+4*e*y*Math.sin(M)*Math.cos(2*L)-.5*y*y*Math.sin(4*L)-1.25*e*e*Math.sin(2*M));
   a=Math.cos(90.833*RAD)/(Math.cos(s.lat*RAD)*Math.cos(decl))-Math.tan(s.lat*RAD)*Math.tan(decl);
   if(Math.abs(a)>1)return {time:null,night:a>1};
   u=720-4*s.lon+dir*4*Math.acos(a)/RAD-eq
  }
  return {time:Math.round(u+s.zone+summer(day+u*MIN,s))}
 }
 const a=edge(-1),b=edge(1);
 return {r:a.time,b:b.time,night:a.night}
}
function makeAstro(root,saved,onChange=()=>{},onPreview=null){
 let s=Object.assign(defaults(),saved?copy(saved):{}),utc=Date.now(),net=true,local=0,day=0,nowMin=0,W=0,live={},act=[false,false],prev=null,
     menu=[],lastKey=Date.now(),hint='',hintUntil=0,cache=new Map(),paint=null,refresh=null,frame=0;
 const sun=d=>{if(!cache.has(d)){if(cache.size>24)cache.clear();cache.set(d,solar(d,s))}return cache.get(d)};
 // The station uses the relay's location and time zone. A manual adjustment
 // of the device clock must not move the station clock or the tariff meter.
 const stationZone=ms=>s.zone+summer(ms,s);
 const presetLocation=()=>{const p=defaults();return s.lat===p.lat&&s.lon===p.lon&&s.zone===p.zone&&s.dst===p.dst};
 const zoneLabel=ms=>presetLocation()?'KGT':'UTC'+span(stationZone(ms)).replace('−','-');
 function fromWall(wall,reference=utc){
  // Resolve the target date's offset. Reject skipped times. For a repeated
  // hour prefer the occurrence matching the current side of the transition.
  const first=stationZone(reference);
  for(const z of [first,s.zone,s.zone+60]){
   const ms=wall-z*MIN;
   if(stationZone(ms)===z)return ms
  }
  return NaN
 }
 let sky,skyPlace;
 function stationSky(ms){
  // Actual daylight is independent of offsets, commands and relay power.
  const {lat,lon,zone,dst}=s;
  if(!sky||skyPlace.lat!==lat||skyPlace.lon!==lon||skyPlace.zone!==zone||skyPlace.dst!==dst){
   skyPlace={lat,lon,zone,dst};sky=makeAstro(null,skyPlace)
  }
  return sky.tick(ms,true)
 }
 // Invert the relay's wall clock, including its own clock adjustment. Keep
 // minutes on the original date even when a correction crosses midnight.
 function solarTime(which,d=day){
  const m=sun(d)[which==='rise'?'r':'b'];
  if(m==null)return null;
  const wall=d+(m+s.cor[which==='rise'?0:1])*MIN;
  const base=wall-s.zone*MIN;
  const utcTime=base-summer(base,s)*MIN;
  return utcTime-s.shift
 }
 function seek(ms,power,clearShift=false){
  // Setting the clock is not elapsed operating time.
  if(clearShift)s.shift=0;
  prev=null;return tick(ms,power)
 }
 function nextState(k){
  let last=-Infinity,val=!!(s.astro[k]&&sun(day).night),reason=s.astro[k]?'Astro':'No program';
  function event(t,v,why){if(t<=local&&t>=last){last=t;val=v;reason=why}}
  if(s.astro[k]){
   for(let j=-2;j<=1;j++){
    const d=day+j*DAY,z=sun(d);
    if(z.r!=null)event(d+(z.r+s.cor[0])*MIN,false,'Sunrise');
    if(z.b!=null)event(d+(z.b+s.cor[1])*MIN,true,'Sunset')
   }
  }
  s.programs.forEach((p,i)=>{
   if(p.k!==k)return;
   let t;
   if(p.date)t=Date.parse(p.date)+p.time*MIN;
   else{
    for(let n=p.time>nowMin?1:0;n<=7;n++){
     if(p.days&(1<<mod(W-n,7))){t=day-n*DAY+p.time*MIN;break}
    }
   }
   if(t!=null)event(t,p.on,'P–'+pad(i+1,3))
  });
  const holiday=s.vac[k],active=holiday&&day>=Date.parse(holiday.from)&&day<=Date.parse(holiday.to);
  let mode='Auto';
  if(active){
   if(holiday.random){
    // Repeatable scenario, not the manufacturer's proprietary random sequence.
    const n=Math.floor(local/(15*MIN))*29+k*1181;
    val=mod(Math.sin(n)*10000,1)>.55;mode='Random';reason='15 min interval'
   }else{val=holiday.on;mode='Holiday';reason='Date range'}
  }
  if(s.manual[k]!=null){val=s.manual[k];mode='Manual';reason='Manual command'}
  if(s.setup){val=false;mode='Setup';reason='Initial setup'}
  return {val,mode,reason}
 }
 function tick(ms,power){
  const next=+ms;
  if(!Number.isFinite(next))throw new Error('TA80 requires a UTC time in milliseconds');
  if(prev!==null&&next>prev&&next-prev<=MIN*1.1){
   for(let k=0;k<2;k++)if(net&&act[k])s.hours[k]+=(next-prev)/3600000
  }
  prev=utc=next;net=!!power;
  const zone=stationZone(utc+s.shift);
  local=utc+s.shift+zone*MIN;
  day=Math.floor(local/DAY)*DAY;nowMin=Math.floor((local-day)/MIN);W=mod(day/DAY+3,7);
  const a=nextState(0),b=nextState(1),z=sun(day);
  act=[a.val,b.val];
  const r=z.r==null?null:z.r+s.cor[0], e=z.b==null?null:z.b+s.cor[1];
  live={c1:net&&a.val,c2:net&&b.val,cmd1:a.val,cmd2:b.val,rise:fmt(r),set:fmt(e),rawRise:fmt(z.r),rawSet:fmt(z.b),date:iso(day),clock:fmt(nowMin)+':'+pad(Math.floor(mod(local,MIN)/1000)),mode1:a.mode,mode2:b.mode,reason1:a.reason,reason2:b.reason,zone,powered:net};
  if(menu.length&&!s.setup&&Date.now()-lastKey>=60000)menu=[];
  if(paint&&!frame)frame=requestAnimationFrame(()=>{frame=0;paint()});
  return live
 }
 function note(msg){hint=msg;hintUntil=Date.now()+3900}
 function commit(msg,form=true){
  cache.clear();lastKey=Date.now();
  if(msg)note(msg);
  tick(utc,net);
  if(refresh)refresh(form);
  onChange()
 }
 function manual(n,set){
  const k=n-1;if(s.setup||k<0||k>1)return;
  s.manual[k]=typeof set==='boolean'?set:!act[k];menu=[];
  commit('C'+n+' · manual '+(s.manual[k]?'ON':'OFF'),false)
 }
 function auto(n){
  const k=n-1;if(s.setup||k<0||k>1)return;
  s.manual[k]=null;s.vac[k]=null;menu=[];
  commit('C'+n+' · automatic mode',false)
 }
 // A channel shortcut is a mode change. The three explicit commands are idempotent.
 // In particular, manual OFF is a real override. On release to AUTO, tick()
 // resolves today's latest event, even if a solar boundary passed in manual.
 function channel(n){
  if(s.setup)return;
  if(s.manual[n-1]!=null)auto(n);
  else manual(n,!act[n-1])
 }
 function sync(){s.shift=0;menu=[];if(s.setup)initial();commit('TA80 synced to the simulation clock')}
 function reset(){s=defaults();menu=[];prev=null;commit('Bishkek · defaults restored')}
 function setLocal(d){
  const base=d-s.zone*MIN;
  s.shift=base-summer(base,s)*MIN-utc
 }
 // Lists and value editors form a stack. Changes take effect only after the last OK.
 const T=t=>String(t).split('|')[s.lang]||String(t).split('|')[0];
 const top=()=>menu[menu.length-1],pop=()=>{if(menu.length>1||!s.setup)menu.pop()};
 const option=(name,items,on,i=0,sub='')=>menu.push({name,items,i,on,sub});
 function list(name,items,actions,i=0){
  option(name,items.concat('END'),j=>j===actions.length?pop():actions[j](),i)
 }
 function wizard(steps,finish,base=menu.length){
  const fields={};
  function next(i){
   if(i===steps.length){menu.length=base;finish(fields);return}
   const [key,name,range,value,format,sub]=typeof steps[i]==='function'?steps[i](fields):steps[i];
   const opts=Array.isArray(range)?range:null, lo=opts?0:range.lo,hi=opts?opts.length-1:range.hi;
   let v=fields[key]??value;
   v=Math.min(hi,Math.max(lo,v));
   menu.push({name,i:v,lo,hi,sub,opts,format,on:j=>{fields[key]=j;next(i+1)}})
  }
  next(0)
 }
 const nums=(lo,hi)=>({lo,hi}),yn=['OFF','ON'],clockFields=(m=nowMin)=>[['h','HOUR',nums(0,23),Math.floor(m/60),n=>pad(n)+':'+pad(m%60)],f=>['m','MINUTE',nums(0,59),m%60,n=>pad(f.h)+':'+pad(n)]];
 const dateFields=(at=day,suffix='',section='')=>{
  let d=new Date(at);return [
   ['y'+suffix,'YEAR',nums(2000,2099),d.getUTCFullYear(),String,section],
   ['mo'+suffix,'MONTH',nums(1,12),d.getUTCMonth()+1,n=>pad(n),section],
   f=>['d'+suffix,'DAY',nums(1,new Date(Date.UTC(f['y'+suffix],f['mo'+suffix],0)).getUTCDate()),d.getUTCDate(),n=>pad(n),section]]
 };
 const dateFrom=(f,k='')=>Date.UTC(f['y'+k],f['mo'+k]-1,f['d'+k]),timeFrom=f=>f.h*60+f.m;
 const language=['lang','LANGUAGE',['ENGLISH'],0];
 function initial(){
  menu=[];wizard([[...language.slice(0,3),s.lang],...dateFields(),...clockFields()],f=>{
   s.lang=f.lang;s.setup=false;setLocal(dateFrom(f)+timeFrom(f)*MIN);commit('Clock set. Go to ASTRO → MODE.')
  })
 }
 function factory(){
  s=defaults();s.astro=[false,false];s.setup=true;
  tick(utc,net);initial();commit('Initial setup. Confirm English and set the date and time.')
 }
 const chooseChannel=fn=>option('CHANNEL',['C1','C2'],k=>{pop();fn(k)});
 function showSun(d){
  const z=sun(d),when=iso(d).split('-').reverse().join('.');
  option('SUNRISE',[fmt(z.r)],()=>{pop();option('SUNSET',[fmt(z.b)],pop,0,when)},0,when)
 }
 function position(){
  function coord(key){
   const lat=key==='lat',v=s[key],p=Math.round(60*Math.abs(v)),end=lat?90:180;
   wizard([['sign',lat?'LAT':'LONG',lat?['NORTH','SOUTH']:['EAST','WEST'],+(v<0)],
    ['a','DEGREE',nums(0,end),Math.floor(p/60),n=>n+'°'],
    f=>['b','MINUTE',nums(0,f.a===end?0:59),p%60,n=>pad(n)+'′']],f=>{
     s[key]=(f.sign?-1:1)*(f.a+f.b/60);commit('Coordinates saved')
    })
  }
  list('LOCATION',['LAT','LONG','ZONE'],[()=>coord('lat'),()=>coord('lon'),()=>wizard([['z','UTC',nums(-48,56),s.zone/15,n=>span(n*15)]],f=>{s.zone=f.z*15;commit('Time zone saved')})])
 }
 function astro(){
  list('ASTRO',['TIME','REVIEW','OFFSET','MODE','LOCATION'],[
   ()=>showSun(day),()=>wizard(dateFields(),f=>showSun(dateFrom(f))),
   ()=>wizard([['r','SUNRISE',nums(-120,120),s.cor[0],span],['b','SUNSET',nums(-120,120),s.cor[1],span]],f=>{s.cor=[f.r,f.b];commit('Offset saved')}),
   ()=>chooseChannel(k=>wizard([['a','ASTRO C'+(k+1),yn,+s.astro[k]]],f=>{s.astro[k]=!!f.a;commit('Astro C'+(k+1)+' '+(f.a?'enabled':'disabled'))})),position])
 }
 function clockMenu(){
  list('DATE/TIME',['TIME','DATE','SUM/WIN'],[
   ()=>wizard(clockFields(),f=>{setLocal(day+timeFrom(f)*MIN);commit('Time updated')}),
   ()=>wizard(dateFields(),f=>{setLocal(dateFrom(f)+local-day);commit('Date updated')}),
   ()=>wizard([['d','SUM/WIN',['NONE','EUROPE','USA'],s.dst]],f=>{s.dst=f.d;commit('Daylight saving rule saved')})])
 }
 function modes(){
  // The dialog proposes ON regardless of the previous schedule or output.
  // Only confirming with OK applies the choice.
  const manualMenu=()=>chooseChannel(k=>wizard([['a','C'+(k+1),yn,1,null,'MANUAL']],f=>manual(k+1,!!f.a)));
  const holiday=random=>chooseChannel(k=>wizard([...(random?[]:[['a','C'+(k+1),yn,0]]),...dateFields(day,'a','START'),...dateFields(day+DAY,'b','END')],f=>{
   if(dateFrom(f,'a')>dateFrom(f,'b')){note('Start date is after end date. Period not saved.');return}
   s.manual[k]=null;s.vac[k]={from:iso(dateFrom(f,'a')),to:iso(dateFrom(f,'b')),random,on:!!f.a};commit('Period for C'+(k+1)+' saved')
  }));
  list('MODES',['AUTO','MANUAL','HOLIDAY','RANDOM'],[
   ()=>chooseChannel(k=>auto(k+1)),manualMenu,()=>holiday(false),()=>holiday(true)])
 }
 function service(){
  list('SERVICE',['LANGUAGE','HOURS','LIGHT'],[
   ()=>wizard([[...language.slice(0,3),s.lang]],f=>{s.lang=f.lang;commit('Display language saved')}),
   ()=>chooseChannel(k=>option('C'+(k+1),['SHOW','RESET'],j=>{pop();if(j){s.hours[k]=0;commit('Hour counter for C'+(k+1)+' reset',false)}else option('C'+(k+1),[pad(Math.floor(s.hours[k]),6)+' h'],pop)})),
   ()=>wizard([['a','LIGHT',['2 MIN','ON'],s.lit]],f=>{s.lit=f.a;commit('Backlight setting saved',false)})])
 }
 const dayTypes=[127,31,96,63,1,2,4,8,16,32,64];
 function dayName(mask){
  if(mask===127)return 'DAILY';
  if(mask===31)return 'MO–FR';
  if(mask===96)return 'SA–SU';
  if(mask===63)return 'MO–SA';
  return wd.map((v,i)=>mask&(1<<i)?v:'').filter(Boolean).join(' ').toUpperCase()
 }
 function program(i=-1){
  if(i<0&&s.programs.length>=80){note('All 80 slots are full');return}
  const p=s.programs[i]||{k:0,time:1080,on:true,days:127}, heading='P–'+pad((i<0?s.programs.length:i)+1,3);
  const types=dayTypes.slice();if(p.days&&!types.includes(p.days))types.push(p.days);
  const base=menu.length;
  option(heading,['WEEK','YEAR'],j=>{
   const steps=[['k','CHANNEL',['C1','C2'],p.k],f=>['a','C'+(f.k+1),yn,+p.on],...(j?dateFields(p.date||day):[['w','DAYS',types.map(dayName),Math.max(0,types.indexOf(p.days))]]),...clockFields(p.time)];
   wizard(steps,f=>{
    s.programs[i<0?s.programs.length:i]={k:f.k,time:timeFrom(f),on:!!f.a,days:j?0:types[f.w],date:j?iso(dateFrom(f)):null};
    commit(heading+' · saved',false)
   },base)
  },+!!p.date)
 }
 function review(del){
  if(!s.programs.length){option('MEMORY',['EMPTY'],pop);return}
  option(del?'DELETE':'REVIEW',s.programs.map((p,i)=>'P–'+pad(i+1,3)).concat(del?['ALL']:[]),i=>{
   const p=s.programs[i];
   if(del){option('DELETE?',['NO','YES'],j=>{pop();if(j){pop();if(p)s.programs.splice(i,1);else s.programs=[];commit('Deleted',false)}})}
   else option('C'+(p.k+1)+' '+(p.on?'ON':'OFF'),[fmt(p.time)],()=>{pop();pop();program(i)},0,p.date||dayName(p.days))
  })
 }
 function programs(){list('PROGRAM',['NEW','REVIEW','DELETE'],[()=>program(),()=>review(false),()=>review(true)])}
 function main(index=0){menu=[];list('MENU',['ASTRO','PROGRAM','DATE/TIME','MODES','SERVICE'],[astro,programs,clockMenu,modes,service],index)}
 function press(key,duration=0){
  const m=top();lastKey=Date.now();hintUntil=0;
  if(key==='RESET'&&duration>=4000)factory();
  else if((key==='C1'||key==='C2')&&duration>=2000)channel(+key[1]);
  else if(key==='MENU'){
   if(m)pop();else if(duration>=2000)main();else note('Hold MENU for two seconds')
  }else if(m){
   if(key==='OK')m.on(m.i);
   else if(key==='UP'||key==='DOWN'){
    const lo=m.lo??0,hi=m.hi??(m.items.length-1);
    m.i=lo+mod(m.i-lo+(key==='UP'?1:-1),hi-lo+1)
   }
  }else if(key==='UP'||key==='DOWN')channel(key==='UP'?1:2);
  else note('Hold MENU for 2 s to open settings');
  if(paint)paint()
 }
 function display(){
  const m=top();
  if(!m)return {title:live.date.split('-').reverse().join('.'),value:live.clock.slice(0,5),path:'Clock screen'};
  return {title:T(m.name),value:T(m.items?m.items[m.i]:m.opts?m.opts[m.i]:m.format?m.format(m.i):m.i),sub:T(m.sub||''),path:menu.filter(i=>i.items&&i!==m).map(i=>T(i.items[i.i])).join(' › ')||T(m.name)}
 }
 tick(utc,net);if(s.setup)initial();
 const api={tick,seek,solarTime,stationZone,zoneLabel,fromWall,stationSky,minuteLeft:()=>MIN-mod(utc+s.shift,MIN),save:()=>copy(s),manual,auto,sync,reset,press,display};
 if(!root)return api;
 // Isolate the plate, LCD and keyboard from the station interface.
 const dom=root.shadowRoot||root.attachShadow({mode:'open'}),$=id=>dom.getElementById(id);
 function screws(labels){return '<div class="terminal">'+labels.map(x=>'<div><i></i>'+x+'</div>').join('')+'</div>'}
 function row(n){
  return `<div class="channel">
   <div class="title"><b id="cm${n}">C${n} · ${n===1?'Lights · KM1':'Unused'}</b><span id="cv${n}" aria-live="polite"></span></div>
   <div class="route"><div id="throw${n}"></div><p id="route${n}"></p></div>
   <div class="controls" role="group" aria-labelledby="cm${n}">
    <button type="button" id="mod${n}">Manual ON</button>
    <button type="button" id="off${n}">Manual OFF</button>
    <button type="button" id="auto${n}">Auto</button>
   </div>
  </div>`
 }
 function renderContact(n,closed){
  const active=n===1&&net?'#007c72':'#465b62',off='#96a8ad',up=closed?active:off,dn=closed?off:active;
  return '<svg viewBox="0 0 95 43" width="95" height="43" role="img" aria-label="Closed contacts '+n+'5 and '+n+(closed?'8':'6')+'"><g fill="none" stroke-width="2.1" stroke-linecap="round"><path stroke="'+active+'" d="M19 21H30L57 '+(closed?8:34)+'"/><path stroke="'+up+'" d="M57 8H74"/><path stroke="'+dn+'" d="M57 34H74"/><g fill="white"><circle cx="30" cy="21" r="3" stroke="'+active+'"/><circle cx="57" cy="8" r="3" stroke="'+up+'"/><circle cx="57" cy="34" r="3" stroke="'+dn+'"/></g></g><g font-size="12" font-weight="600"><text x="1" y="25" fill="'+active+'">'+n+'5</text><text x="78" y="12" fill="'+up+'">'+n+'8</text><text x="78" y="38" fill="'+dn+'">'+n+'6</text></g></svg>'
 }
 const dual=(id,a,b)=>'<label>'+a+'<input autocomplete="off" id="'+id+'" '+b+' required></label>';
 const num=(id,label,min,max,step=1)=>dual(id,label,'type="number" min="'+min+'" max="'+max+'" step="'+step+'"');
 const setting=(id,label,arr)=>'<label>'+label+'<select id="'+id+'">'+arr.map((x,i)=>'<option value="'+i+'">'+x+'</option>').join('')+'</select></label>';
 const cap=(id,name)=>'<button data-tab="'+id+'">'+name+'</button>';
 const preset=(id,name)=>'<button type="button" class="plain" id="'+id+'">'+name+'</button>';
 const key=(id,label,sub)=>'<button type="button" data-key="'+id+'" aria-label="'+label+(sub[0]==='C'?' · '+sub:'')+'"><b>'+label+'</b><i></i><span>'+sub+'</span></button>';
 const combo=(id,label)=>'<button data-combo="'+id+'">'+label+'</button>';
 dom.innerHTML=`
<style>
:host{display:block;color:#132d36;font:14px/1.36 "Segoe UI",Arial,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:normal;text-align:left;text-transform:none;--ink:#132d36;--muted:#546970;--rule:#d8e1e3;--green:#007c72}
*{box-sizing:border-box} .container{container-type:inline-size;max-width:1180px;min-height:100%;margin:auto;display:grid;align-content:center}
button,select,input{font:inherit;color:inherit;line-height:1.2;background:white;border-radius:6px;border:1px solid #bdcecf;min-width:0;max-width:100%;margin:0;padding:7px 8px;cursor:pointer}
button{font-weight:600;transition:background .1s,box-shadow .12s}
button:hover{background:#e8f4f3;border-color:var(--green)}button:active{box-shadow:inset 0 1px 5px #2244}
button:disabled,form:disabled{opacity:.42;cursor:default}
button:focus-visible,select:focus-visible,input:focus-visible{outline:2px solid #049387;outline-offset:1px}
.small,small,label{font-size:12px;color:var(--muted)}
h3,h4,p{margin:0}h3{font-size:16px;line-height:1.25}h4{font-size:14px}a{color:var(--green)}
.wrapper{display:grid;grid-template-columns:244px minmax(265px,1fr) minmax(292px,1.08fr);align-items:start;gap:14px;padding:2px}
.info,.settings{min-width:0;background:white;border:1px solid var(--rule);border-radius:11px;padding:14px}
.settings{min-height:475px}
.panel{padding:9px 10px 12px;border:1px solid var(--rule);border-radius:11px;background:linear-gradient(145deg,#e1e7e8,#f7f9fa);text-align:center}
.device{width:192px;max-width:100%;margin:0 auto 13px;border-radius:6px;color:#2a3840;background:#ecefeb;box-shadow:inset 0 2px 2px white,0 2px 2px #1a2e3b41,2px 4px 8px #2b3d4452;user-select:none;touch-action:none;font-family:Arial,sans-serif}
.terminal{display:flex;justify-content:space-around;padding:5px 9px 2px;font:bold 13px/1.2 Arial}
.terminal:last-child,.terminal:last-child>div{transform:rotate(180deg)}.terminal:last-child{flex-direction:row-reverse}
.terminal:last-child>div{display:flex;flex-direction:column-reverse}
.terminal i{display:block;background:radial-gradient(circle,#9da8aa 0%,#d1d7d4 45%,#687374 50%,#243031 60%,#788588 72%,#ffffff 79%);margin:0 auto 1px;border-radius:50%;width:24px;height:24px;position:relative}
.terminal i:after,.terminal i:before{content:"";position:absolute;background:#445054;box-shadow:1px 1px #fff7;top:11px;left:5px;width:14px;height:2px;transform:rotate(-30deg)}
.terminal i:after{transform:rotate(60deg);width:10px;left:7px}
.plate{padding:6px 9px 5px;background:linear-gradient(130deg,#f8f8f4,#e8e9e3);box-shadow:0 3px 4px #1f303539,inset 0 2px 2px white,0 -1px 1px #afbdc0;border-radius:4px;position:relative;z-index:1}
.brand,.model,.title,.controls,.axis,.status{display:flex;align-items:center;justify-content:space-between;gap:5px}
.brand b{font:bold 23px/1 Arial;letter-spacing:-1.6px}.brand{margin-bottom:3px;font-weight:bold}
.brand span{text-align:left;font-size:12px;font-weight:bold}
.model{background:#f8cc30;font-size:11px;font-weight:bold;line-height:1.2;padding:2px 5px;margin-bottom:4px}
.lcd{height:142px;overflow:hidden;padding:7px 7px 5px;background:linear-gradient(135deg,#9aa88f,#aeb89f);color:#223127;border:2px solid #657067;border-radius:4px;box-shadow:inset 2px 3px 5px #242b2580,0 1px 1px white;font:bold 14px/1.2 'Consolas','Courier New',monospace;text-align:left}
.lcd.back{background:linear-gradient(140deg,#c8d6a8,#dce7b9 86%,#d1dcaf)}
#week{font-size:13px;letter-spacing:0;display:flex;justify-content:space-between;align-items:center;padding-bottom:3px}
#week i{font-style:normal;text-align:center;width:16px;height:15px;opacity:.5}
#week .today{background:#293628;opacity:1;color:#dce7b9;border-radius:2px}
.lcdRow{display:flex;justify-content:space-between;align-items:center;gap:3px;font:700 13px/19px Consolas,monospace;white-space:nowrap}.lcdRow svg{width:15px;height:15px}.lcdRow span{flex:1}
.lcdRow b{font:700 12px/1.2 Arial,sans-serif}
#date{margin:5px 0 4px;text-align:center;font-size:19px;letter-spacing:0}
#clock{display:flex;align-items:center;justify-content:center;height:39px;font-size:23px}
#clock svg{width:128px;height:40px}
.prog{text-align:center}.prog .pr{font-size:13px;text-align:left}.prog .pHead{margin:8px 0 5px;font:bold 16px/1.25 Arial,sans-serif}
.prog .pVal{font-weight:bold;font-family:Arial,sans-serif;line-height:1.2;margin:8px 0;overflow-wrap:anywhere}
.keys{display:flex;margin-top:6px;justify-content:space-between}
.keys button{width:40px;padding:0;border:0;background:none;color:#344039;display:flex;flex-direction:column;align-items:center;font-size:11px;touch-action:none;user-select:none}
.keys i{display:block;width:29px;height:29px;border-radius:50%;background:radial-gradient(circle at 36% 25%,#ffe279,#fbc317 56%,#d79500);border:1px solid #b68b14;margin:2px auto;box-shadow:inset 1px 1px 1px #ffffffe0,1px 2px 2px #4e391951}
.keys button:hover i{filter:brightness(1.09)}
.keys button.held i{box-shadow:inset 2px 2px 4px #5c3c0d80;transform:translateY(2px)}
.keys button.held{box-shadow:none}
.combos{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.combos button{user-select:none;touch-action:none;font-size:12px;padding:7px 3px}.combos .held{background:#bfdedc}
.progress{height:3px;background:#d1dcdd;overflow:hidden;border-radius:2px;margin:9px auto 6px}
#bar{height:100%;background:var(--green);width:0}
#hint{font-size:12px;min-height:32px;text-wrap:pretty;overflow-wrap:anywhere}
.tag{color:var(--green);background:#e3f5ef;font-size:11px;border-radius:4px;font-weight:650;padding:4px 6px;white-space:nowrap}
.tag.warn{color:#8e5307;background:#fff0d6}
#when{font-size:13px;color:var(--muted);margin:6px 0 12px}.rise{display:flex;gap:12px}.rise div{flex:1;display:grid;gap:2px}
.rise b{font-size:22px;line-height:1.1}.rise .small{font-size:12px}
#sky{height:12px;position:relative;margin:10px 0 5px;border-radius:4px;background:#20465a}
#sky span{display:block;height:100%;background:#f3be50;border-radius:3px}
#sky i{position:absolute;height:20px;top:-4px;width:3px;border-radius:2px;background:#122e33;box-shadow:0 0 0 1px white}
.axis{color:#60757b;font-size:10px}
.channel{margin-top:11px;border-top:1px solid var(--rule);padding-top:10px}.channel b{font-size:13px}
.channel .title{flex-wrap:wrap}.channel .title span{font-size:12px;color:#445d65;font-weight:600}
.route{display:flex;align-items:center;gap:12px;font-size:12px;margin:4px 0 7px;min-height:44px;color:#495f66}
.route svg{display:block}.route p{white-space:pre-line}
.controls{display:grid;grid-template-columns:1fr 1.08fr .6fr;align-items:stretch}
.controls button{font-size:12px;min-height:32px;padding:5px 3px}
.controls button.selected{background:#006b62;color:white;border-color:#00534b}
.controls button.locked{background:#93440b;color:white;border-color:#793606}
.controls button[aria-pressed=true]::before{content:"✓ ";font-weight:bold}
.controls button{transition:none}
.channel .title span{border-radius:4px;padding:3px 6px}
.channel .title span[data-mode="Auto"]{color:#005c55;background:#dcf4ed}
.channel .title span[data-mode="Manual"]{color:#7a3200;background:#ffecd5}
.combos [data-combo^=C]{border-color:#638d8a;color:#065f59}
.combos [data-combo^=C].held{background:#c5e0dc}
.keys button span{font-weight:bold}
.status{margin-top:10px;border-top:1px solid var(--rule);padding-top:10px;font-size:12px}
.status button,.plain{font-size:12px;padding:6px;color:#12534e}
.nav{display:flex;gap:2px;margin:-4px -5px 12px;border-bottom:1px solid var(--rule)}
.nav button{background:transparent;flex:auto;font-size:13px;padding:7px 3px 9px;border:none;border-bottom:2px solid transparent;border-radius:0;color:#53696f}
.nav button.active{border-bottom-color:var(--green);color:var(--green)}
.trial{display:flex;align-items:center;gap:4px;padding:6px;margin:0 0 8px;border-radius:6px;background:#e6f5f0;color:#005c56}
.trial p{flex:1;min-width:0;font-size:12px;line-height:1.28;font-weight:600}
.trial button{font-size:12px;min-height:30px;color:inherit;padding:5px 7px;border-color:#94c5b9;white-space:nowrap}
.trial.warn{background:#fff1d8;color:#844408}
@container (max-width:980px){.trial{flex-wrap:wrap}.trial p{flex:1 1 100%}.trial button{flex:1}}
.fields{display:grid;grid-template-columns:1fr 1fr;gap:7px 10px;margin:9px 0}
label{display:block;min-width:0;font-weight:500;line-height:1.35}
label input,label select{display:block;width:100%;font-size:13px;font-weight:500;color:var(--ink);padding:6px;margin-top:3px;min-height:32px}
label input{cursor:text}
.submit{width:100%;background:var(--green);color:white;margin-top:4px;border-color:var(--green);font-size:13px;padding:9px 8px}
.submit:hover{background:#00645e}
.quick{border:0;padding:0;margin:0;min-width:0}
.action{display:flex;gap:5px;flex-wrap:wrap;margin:8px 0}
#out{min-height:32px;color:var(--green);font-weight:600;margin-top:10px}
#days{display:flex;gap:3px;justify-content:space-between;margin:9px 0}
#days label{flex:1;cursor:pointer;text-align:center;color:var(--ink)}
#days input{accent-color:var(--green);height:16px;min-height:0;margin:3px 0;cursor:pointer}
#list{max-height:162px;overflow:auto;margin-top:10px}
#list div{display:flex;align-items:center;font-size:12px;justify-content:space-between;gap:4px;border-bottom:1px solid var(--rule);padding:5px 0}
#list button{font-size:11px;padding:5px;white-space:nowrap}
#list span{flex:1}.desc{font-size:13px;color:#435c63;margin:6px 0 8px}
details{border-bottom:1px solid var(--rule);padding:9px 0;font-size:13px}
summary{cursor:pointer;font-weight:600}
details p{margin:6px 0}
[hidden]{display:none!important}
@media(min-width:925px) and (max-height:820px){
.panel{padding:7px 10px 6px}.device{margin-bottom:8px}.progress{margin:6px auto 4px}
.settings,.info{padding:11px 13px}.fields{margin:7px 0;gap:6px 10px}.nav{margin-bottom:9px}
.channel{margin-top:8px;padding-top:8px}.status{margin-top:9px;padding-top:8px}
#out{margin-top:7px;min-height:20px}.action{margin:6px 0}
}
@media(min-width:925px) and (max-height:750px){
.wrapper{padding:1px}.panel{padding:5px 10px}.device{margin-bottom:6px}
.plate{padding:4px 9px 3px}.combos{gap:4px}.combos button{padding:6px 3px}
.keys{margin-top:4px}.terminal{padding:3px 9px 1px}.terminal i{zoom:.88}.brand b{font-size:19px}
.lcd{height:133px;padding:5px 7px 4px}.lcdRow{line-height:18px}#date{margin:3px 0}#clock,#clock svg{height:36px}
.fields{margin:6px 0;gap:5px 9px}.settings{min-height:0}.nav{margin-bottom:6px}
.settings,.info{padding:9px 12px}.route{margin:1px 0 5px}
.status,.channel{margin-top:6px;padding-top:6px}#when{margin-bottom:6px}
.fields label input,.fields label select{padding:5px;min-height:29px}
.submit{padding:8px;margin-top:3px}.nav button{padding:6px 3px}
}
@container (max-width:850px){.wrapper{grid-template-columns:240px minmax(244px,1fr);gap:10px}.settings{grid-column:1/-1;min-height:0}.fields{grid-template-columns:repeat(4,1fr)}}
@container (max-width:570px){.wrapper{grid-template-columns:1fr}.settings{grid-column:auto}.fields{grid-template-columns:1fr 1fr}.info,.settings{padding:13px}.panel{padding:12px}.combos{max-width:290px;margin:auto}}
@container (max-width:310px){.nav button{font-size:11px}.info,.settings{padding:10px}.fields{grid-template-columns:1fr}.wrapper{padding:0}}
</style>
<div class="container">
<div class="wrapper">
<section class="panel">
<div class="device" id="device" tabindex="0" role="group" aria-label="IEK KARAT TA80. Keys M, Up, Down, Enter">
${screws(['28','25','26','A1'])}
<div class="plate">
<div class="brand"><b>IEK</b><span>C2</span></div>
<div class="model"><span>TA80 &nbsp;16 A</span><span>KARAT</span></div>
<div id="lcd" class="lcd"></div>
<div class="keys">${key('MENU','MENU','&nbsp;')+key('UP','▲','C1')+key('DOWN','▼','C2')+key('OK','OK','&nbsp;')}</div>
</div>${screws(['18','15','16','A2'])}
</div>
<div class="combos">
${combo('C1','C1 → Manual')+combo('C2','C2 → Manual')+combo('MENU','MENU · 2 s')+combo('RESET','Reset · 4 s')}
</div>
<div class="progress"><div id="bar"></div></div>
<p id="hint" aria-live="polite"></p>
</section>
<section class="info">
<div class="title"><h3>TA80 clock</h3><span class="tag" id="power"></span></div>
<p id="when"></p>
<div class="rise"><div><span class="small">Sunrise</span><b id="sr"></b><small id="ar"></small></div><div><span class="small">Sunset</span><b id="ss"></b><small id="as"></small></div></div>
<div id="sky" title="Daylight before offsets. The vertical line shows the TA80 time."></div>
<div class="axis"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>
${row(1)}
<slot name="lights"></slot>
${row(2)}
<div class="status"><span id="drift"></span><button id="sync">Sync</button></div>
</section>
<section class="settings">
<div class="nav">${cap('set','Settings')+cap('progs','Programs')+cap('help','Guide')}</div>
<div class="trial" id="trial" hidden>
<p id="trialState"></p>
<button type="button" id="testSet" title="Start one minute before the sunset command at ×10 speed">Sunset ×10</button>
<button type="button" id="testRise" title="Start one minute before the sunrise command at ×10 speed">Sunrise ×10</button>
</div>
<div id="set">
<div class="title"><h4>Location and time</h4>${preset('place','Bishkek')}</div>
<form id="settings"><fieldset class="quick" id="fields">
<div class="fields">
${num('lat','Latitude, ° (N +)',-90,90,'any')+num('lon','Longitude, ° (E +)',-180,180,'any')}
${setting('zone','Time zone',Array.from({length:105},(_,i)=>'UTC'+span((i-48)*15)))+setting('dst','Daylight saving',['None','Europe','USA'])}
</div>
<p class="small">Offsets in minutes. Positive values delay switching.</p>
<div class="fields">
${num('r','Sunrise, min',-120,120)+num('b','Sunset, min',-120,120)}
${setting('a1','Astro C1',['OFF','ON'])+setting('a2','Astro C2',['OFF','ON'])}
</div>
<button class="submit">Apply to TA80</button>
</fieldset></form>
<p class="small" id="out" role="status"></p>
<div class="action">${preset('goTime','Date and time')+preset('goMode','Modes')+preset('goService','Service')}</div>
<small>Open a menu on the display. Use ▲ and ▼ to select, then OK to save.</small>
</div>
<div id="progs" hidden>
<div class="title"><h4 id="pTitle">New program</h4><small id="count"></small></div>
<form id="progForm"><fieldset class="quick" id="pf">
<div class="fields">
${setting('ch','Channel',['C1','C2'])+setting('on','Action',['OFF','ON'])+setting('kind','Type',['Weekly','By date'])+dual('pt','Time','type="time" value="18:00"')}
</div>
<div id="days">${wd.map((l,i)=>'<label>'+l+'<input type="checkbox" checked id="d'+i+'"></label>').join('')}</div>
<div id="pDate">${dual('pd','Date','type="date" min="2000-01-01" max="2099-12-31"')}</div>
<button class="submit" id="pSubmit">Save command</button>
</fieldset></form>
<div class="action">${preset('newProg','New')+preset('pPair','Daily 18–06')}</div>
<p class="small" id="pHint"></p>
<div id="list"></div>
</div>
<div id="help" hidden>
<h4>Setting up the timer</h4>
<p class="desc">Hold MENU for 2 s. Use the arrows to change a value and press OK to confirm. Tap MENU to go back one step. The menu closes after 60 s of inactivity.</p>
<details open><summary>Manual override</summary>
<p>On the clock screen, press the yellow ▲ key marked C1 or the C1 button below the timer to switch the output manually. Press C1 again to return to Auto. The current schedule takes effect immediately. In menus, the arrows select options.</p>
<p>A check mark shows the active mode. Green indicates Auto and brown indicates a manual command. If the sun rose or set during manual operation, returning to Auto may leave the lights unchanged.</p>
<p>Manual ON closes 15–18 to energize KM1 for lighting. Manual OFF closes 15–16 to energize KM2 for the chargers. Repeating either command leaves it in effect. The relay needs power at A1–A2. C2 is unused.</p>
<p>In the device menu, select MODES → MANUAL → C1. The display shows ON. Press OK to confirm. To switch off, select OFF with an arrow key and press OK.</p>
<p>Auto resumes the schedule and clears Holiday or Random mode. On the timer, select MODES → AUTO, then choose the channel.</p>
<p>Hold ▲ and ▼ for C1 or ▼ and OK for C2 for 2 s. Click the timer to use M, ↑, ↓ and Enter on the keyboard. The simulator also lets you press the same channel key again to return to Auto.</p></details>
<details><summary>Testing sunset and sunrise</summary>
<p>For another location, enter latitude and longitude, select the standard time zone and the daylight saving rule, then press Apply to TA80. Coordinates determine sunrise and sunset. The selected time zone applies to the whole simulator.</p>
<p>In Settings, select Bishkek and press Apply to TA80. This restores the location, UTC+06, zero offsets, Astro on C1 and an unused C2. Delete any extra programs if needed. Set C1 to Auto and sync the clock.</p>
<p>Press Sunset ×10 to start one minute before the adjusted TA80 command. In about six seconds, contact 15 switches from 16 to 18. Press Sunrise ×10 to test the reverse sequence. Time continues at ×10. Press Now at the top to restore computer time and ×1 speed.</p>
<p>With power at A1–A2, contacts 15–18 close at night and 15–16 during the day. C2 has independent changeover contacts, 25–28 and 25–26, which are unused in this model.</p>
<p>ASTRO → REVIEW shows sunrise and sunset for the selected date. OFFSET shifts only the switching command. For manual entry, open ASTRO → LOCATION. The coordinates rounded to the nearest minute are 42°52′ N and 74°34′ E.</p></details>
<details><summary>Programs and priority</summary>
<p>Each command takes one slot. A time interval needs an ON command and an OFF command. Daily 18–06 adds both to the selected channel and disables Astro for that channel. Other commands stay in memory.</p>
<p>The latest event takes effect. If events coincide, the last slot wins. Holiday mode overrides the schedule. Manual control has the highest priority. A yearly program runs on its specified date. Random mode uses 15-minute intervals.</p></details>
<details><summary>Clock backup, reset and accuracy</summary>
<p>The clock keeps running without mains power. The coils lose power and the display shows the command. Other devices also affect the output circuit. Each channel records its ON time while the timer is powered and the simulation is running.</p>
<p>Hold all four keys together for 4 s to clear the programs and restart setup. Confirm English, set the date and time, then enable Astro for C1. A reset restores the Bishkek coordinates.</p>
<p>The simulator uses the Jean Meeus algorithm at a solar elevation of −0.833° and rounds sunrise and sunset to the nearest minute. Event times, setting ranges, priority rules and behavior during a power failure may differ on the actual timer.</p>
Equipment reference: IEK MTA16.001.1, second edition, pp. 7–15.</details>
</div>
</section>
</div>
</div>`;
 const txt=(id,str)=>{const el=$(id);if(el.textContent!==str)el.textContent=str};
 const val=id=>+$(id).value;
 let edit=-1,lastLCD='',lastSky='',lastContact=['',''];
 function page(id){
  dom.querySelectorAll('[data-tab]').forEach(n=>{
   const active=n.dataset.tab===id;
   n.classList.toggle('active',active);n.setAttribute('aria-pressed',String(active));$(n.dataset.tab).hidden=!active
  })
 }
 dom.querySelectorAll('[data-tab]').forEach(n=>n.onclick=()=>page(n.dataset.tab));page('set');
 function prefill(o){
  $('lat').value=(+o.lat.toFixed(5)).toString();$('lon').value=(+o.lon.toFixed(5)).toString();$('zone').value=48+o.zone/15;$('dst').value=o.dst;
  $('r').value=o.cor[0];$('b').value=o.cor[1];$('a1').value=+o.astro[0];$('a2').value=+o.astro[1]
 }
 function showDate(){const b=val('kind')===1;$('days').hidden=b;$('pDate').hidden=!b;$('pd').required=b}
 function editor(i=-1){
  edit=i;const p=s.programs[i]||{k:0,time:1080,on:true,days:127,date:null};
  txt('pTitle',i<0?'New program':'P–'+pad(i+1,3));
  txt('pSubmit',i<0?'Save command':'Save changes');
  $('ch').value=p.k;$('on').value=+p.on;$('kind').value=+!!p.date;$('pt').value=fmt(p.time);$('pd').value=p.date||live.date;
  for(let j=0;j<7;j++)$('d'+j).checked=!!((p.days||127)&(1<<j));
  showDate()
 }
 $('kind').onchange=showDate;$('newProg').onclick=()=>editor();
 $('progForm').onsubmit=e=>{
  e.preventDefault();const days=wd.reduce((bits,_,j)=>bits|($('d'+j).checked?1<<j:0),0);
  if(!val('kind')&&!days){txt('pHint','Select at least one day');return}
  if(edit<0&&s.programs.length>=80){txt('pHint','All 80 slots are full');return}
  let idx=edit<0?s.programs.length:edit;
  s.programs[idx]={k:val('ch'),time:minute($('pt').value),on:!!val('on'),date:val('kind')?$('pd').value:null,days:val('kind')?0:days};
  menu=[];commit('P–'+pad(idx+1,3)+' · saved',false);
  editor()
 };
 $('pPair').onclick=()=>{
  if(s.programs.length>78){txt('pHint','Two free slots required');return}
  const k=val('ch');
  s.programs.push(...[true,false].map(on=>({k,on,time:on?1080:360,days:127,date:null})));
  s.astro[k]=false;s.vac[k]=null;s.manual[k]=null;menu=[];
  commit('C'+(k+1)+' · added ON at 18:00 and OFF at 06:00');editor()
 };
 $('list').onclick=e=>{
  const btn=e.target.closest('button');if(!btn)return;
  if(btn.dataset.edit!=null)editor(+btn.dataset.edit);
  if(btn.dataset.del!=null){s.programs.splice(+btn.dataset.del,1);menu=[];commit('Command deleted',false);editor()}
 };
 $('settings').onsubmit=e=>{
  e.preventDefault();Object.assign(s,{lat:val('lat'),lon:val('lon'),zone:(val('zone')-48)*15,dst:val('dst'),cor:[val('r'),val('b')],astro:[!!val('a1'),!!val('a2')]});
  menu=[];commit('TA80 settings saved')
 };
 $('place').onclick=()=>{prefill(defaults());txt('out','Bishkek · press Apply to TA80')};
 [['goTime',2],['goMode',3],['goService',4]].forEach(([id,index])=>$(id).onclick=()=>{if(!s.setup){main(index);press('OK');$('device').focus({preventScroll:true})}});
 $('sync').onclick=sync;
 if(onPreview){
  $('trial').hidden=false;
  $('testRise').onclick=()=>onPreview('checkRise');
  $('testSet').onclick=()=>onPreview('checkSet');
  api.playback=(speed,paused)=>{
   let msg='';
   if(!net)msg='TA80 has no power';
   else if(s.setup)msg='Finish TA80 setup';
   else if(live.mode1!=='Auto')msg='C1 · press Auto';
   else if(!s.astro[0])msg='Enable Astro C1 in Settings';
   const rise=solarTime('rise'),set=solarTime('set');
   $('testRise').disabled=!!msg||rise==null;
   $('testSet').disabled=!!msg||set==null;
   if(!msg&&rise==null&&set==null)msg='No sunrise or sunset today';
   $('trial').classList.toggle('warn',!!msg);
   if(!msg){
    const list=[];
    for(let i=-1;i<=2;i++)for(const type of ['rise','set']){
     const t=solarTime(type,day+i*DAY);
     if(t!=null&&t>utc)list.push([t,type==='rise'?'Sunrise in':'Sunset in'])
    }
    const next=list.sort((a,b)=>a[0]-b[0])[0];
    if(paused)msg='Paused · C1';
    else if(!next)msg='C1 test';
    else{
     const sec=Math.ceil((next[0]-utc)/1000/speed);
     msg=next[1]+' '+(sec<60?sec+' s':sec<3600?Math.ceil(sec/60)+' min':Math.floor(sec/3600)+' h '+pad(Math.floor(sec/60)%60)+' min')
    }
    if(s.programs.some(p=>p.k===0))msg+=' · C1 programmed'
   }
   txt('trialState',msg);
   $('trialState').title='Time left until the solar event, adjusted for TA80 offsets and simulation speed'
  }
 }
 const shortcuts=[1,2].map(n=>dom.querySelector('[data-combo=C'+n+']'));
 for(let n=1;n<=2;n++){
  $('mod'+n).onclick=()=>manual(n,true);
  $('off'+n).onclick=()=>manual(n,false);
  $('auto'+n).onclick=()=>auto(n)
 }
 const held=new Map(),buttons=Array.from(dom.querySelectorAll('[data-key],[data-combo]'));
 let timer=0,repeat=0,fired=false,hadCombo=false,start=0,limit=0,command='',raf=0;
 const activeKeys=()=>Array.from(new Set(Array.from(held.values()).flatMap(t=>({C1:['UP','DOWN'],C2:['DOWN','OK'],RESET:['UP','DOWN','MENU','OK']})[t]||[t])));
 function updateProgress(){
  const prc=Math.min(100,(performance.now()-start)/limit*100);
  $('bar').style.width=prc+'%';
  if(prc<100&&held.size)raf=requestAnimationFrame(updateProgress)
 }
 function clearTimers(){
  clearTimeout(timer);clearInterval(repeat);cancelAnimationFrame(raf);$('bar').style.width='0%'
 }
 function highlight(){
  const keys=activeKeys();
  buttons.forEach(b=>b.classList.toggle('held',b.dataset.key?keys.includes(b.dataset.key):Array.from(held.values()).includes(b.dataset.combo)))
 }
 function down(id,keyName){
  if(held.has(id))return;
  if(!held.size){fired=false;hadCombo=false}
  clearTimers();held.set(id,keyName);highlight();lastKey=Date.now();
  if(fired)return;
  const keys=activeKeys();if(keys.length>1)hadCombo=true;
  const has=k=>keys.includes(k);
  command=keys.length===4?'RESET':keys.length===2&&has('DOWN')?(has('UP')?'C1':has('OK')?'C2':''):keys.length===1?keys[0]:'';
  start=performance.now();
  if(!command)return;
  if(['RESET','C1','C2','MENU'].includes(command)){
   limit=command==='RESET'?4000:2000;
   updateProgress();
   timer=setTimeout(()=>{fired=true;press(command,limit)},limit)
  }else if(top()&&(command==='UP'||command==='DOWN')){
   timer=setTimeout(()=>{fired=true;press(command);repeat=setInterval(()=>press(command),115)},650)
  }
 }
 function up(id,cancel=false){
  if(!held.has(id))return;
  const shortcut=held.size===1&&held.get(id)===command&&(command==='C1'||command==='C2');
  if(cancel)fired=true;
  clearTimers();held.delete(id);highlight();
  if(!held.size&&!cancel&&!fired){
   if(shortcut)press(command,2000);
   else if(!hadCombo&&command)press(command,performance.now()-start);
   else{note('Hold both keys for 2 s or all four for 4 s to reset');paint()}
  }
 }
 buttons.forEach(b=>{
  b.onkeydown=e=>{
   if(e.code==='Enter'||e.code==='Space'){e.stopPropagation();if(e.repeat)e.preventDefault()}
  };
  b.oncontextmenu=e=>e.preventDefault();
  b.onpointerdown=e=>{
   if(e.button!==0)return;
   e.preventDefault();$('device').focus({preventScroll:true});b.setPointerCapture(e.pointerId);down(e.pointerId,b.dataset.key||b.dataset.combo)
  };
  b.onpointerup=e=>up(e.pointerId);
  b.onlostpointercapture=b.onpointercancel=e=>up(e.pointerId,true);
  // Pointer input was already handled on release or by the hold timer.
  // In Chromium a touch-generated click can also have detail === 0.
  b.onclick=e=>{
   if(e.detail===0&&!e.pointerType&&!e.sourceCapabilities?.firesTouchEvents&&!held.size)
    press(b.dataset.key||b.dataset.combo,b.dataset.combo==='RESET'?4000:2000)
  }
 });
 const matches={KeyM:'MENU',ArrowUp:'UP',ArrowDown:'DOWN',Enter:'OK'};
 $('device').onkeydown=e=>{if(matches[e.code]&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();e.stopPropagation();if(!e.repeat)down(e.code,matches[e.code])}};
 $('device').onkeyup=e=>{if(matches[e.code]){e.preventDefault();e.stopPropagation();up(e.code)}};
 function cancelAll(){Array.from(held.keys()).forEach(id=>up(id,true))}
 $('device').onblur=cancelAll;
 const lost=()=>cancelAll();
 if(root.astroLost)window.removeEventListener('blur',root.astroLost);
 window.addEventListener('blur',lost);root.astroLost=lost;
 const icon=mode=>{
  const hand='M6 13V4a1.5 1.5 0 0 1 3 0v7-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v7q0 7-6 7h-1q-3 0-5-3l-4-6q1-3 4 0z';
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">'+(mode==='Manual'?'<path d="'+hand+'"/>':mode==='Holiday'?'<rect x="2" y="7" width="20" height="13" rx="2"/><path d="M8 7V4h8v3M7 7v13m10-13v13"/>':'<circle cx="12" cy="12" r="9.5"/><path d="M12 5v7l5 3"/>')+'</svg>'
 };
 function digits(time){
  const seg=['M3 0H19L16 3H6Z','M20 1V16L17 14V4Z','M20 18V33L17 30V20Z','M3 34H19L16 31H6Z','M2 18V33L5 30V20Z','M2 1V16L5 14V4Z','M3 17L6 15.5H16L19 17L16 18.5H6Z'];
  const map=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
  return '<svg role="img" aria-label="'+time+'" viewBox="0 0 104 34" fill="currentColor">'+[0,1,3,4].map((j,i)=>'<g transform="translate('+[0,24,58,82][i]+' 0)">'+seg.map((path,k)=>'<path d="'+path+'" opacity="'+(map[+time[j]].includes('abcdefg'[k])?'1':'.07')+'"/>').join('')+'</g>').join('')+'<circle cx="52" cy="10" r="1.9"/><circle cx="52" cy="24" r="1.9"/></svg>'
 }
 function lcd(){
  const d=display(),key=[d.title,d.value,d.sub,live.mode1,live.mode2,...act,s.lang,menu.length].join('/');
  $('lcd').classList.toggle('back',net&&(!!s.lit||Date.now()-lastKey<120000));
  if(key===lastLCD)return;
  lastLCD=key;
  if(menu.length){
   $('lcd').innerHTML='<div class="prog"><div class="pr">Prog &nbsp; '+esc(d.sub||'')+'</div><div class="pHead">'+esc(d.title)+'</div><div class="pVal" style="font-size:'+(d.value.length>9?13:d.value.length>6?17:22)+'px">'+esc(d.value)+'</div><small>▲ ▼ &nbsp; · &nbsp; OK</small></div></div>';return
  }
  $('lcd').innerHTML='<div id="week">'+wd.map((_,j)=>'<i class="'+(W===j?'today':'')+'">'+(j+1)+'</i>').join('')+'</div>'+[1,2].map(n=>{
   const mode=live['mode'+n],label=mode==='Manual'?'MANUAL':mode==='Auto'?'AUTO':mode==='Holiday'?'HOLIDAY':'RAND';
   return '<div class="lcdRow"><span>C'+n+' '+(act[n-1]?'ON':'OFF')+'</span>'+icon(mode)+'<b>'+T(label)+'</b></div>'
  }).join('')+'<div id="date">'+d.title+'</div><div id="clock">'+digits(d.value)+'</div>'
 }
 refresh=(form)=>{
  if(form)prefill(s);
  txt('out',s.setup?'Confirm the initial settings on the timer after a reset.':Date.now()<hintUntil?hint:presetLocation()?'Bishkek, Kyrgyzstan · default location':'Custom location · '+zoneLabel(utc));
  txt('count',s.programs.length+' / 80');
  txt('pHint',s.programs.length?'The latest command applies. Manual mode takes priority.':'No programs saved. Timed commands are optional in Astro mode.');
  $('list').innerHTML=s.programs.map((p,i)=>'<div><span><b>'+pad(i+1)+' · C'+(p.k+1)+' · '+fmt(p.time)+' '+(p.on?'ON':'OFF')+'</b><br>'+esc(p.date||T(dayName(p.days)))+'</span><button data-edit="'+i+'">Edit</button><button data-del="'+i+'" title="Delete P–'+pad(i+1,3)+'" aria-label="Delete P–'+pad(i+1,3)+'">×</button></div>').join('');
  $('pf').disabled=$('fields').disabled=$('pPair').disabled=$('place').disabled=s.setup;
  ['goService','goMode','goTime','mod1','mod2','off1','off2','auto1','auto2','sync'].forEach(id=>$(id).disabled=s.setup);
  if(edit>=s.programs.length)editor();
  if(paint)paint()
 };
 paint=()=>{
  lcd();
  const z=sun(day);
  const dialog=top();
  txt('hint',dialog?.sub==='MANUAL'
   ?'Press OK to '+(dialog.i?'switch on ':'switch off ')+dialog.name+'. Use the arrows to change.'
   :Date.now()<hintUntil?hint:menu.length?display().path+' · ▲ ▼ select, OK next':live.mode1==='Manual'?'Press C1 again to return to Auto.':'Press C1 to switch the lights manually. Press again to return to Auto.');
  txt('power',net?'A1–A2 · mains':'Clock backup');
  $('power').classList.toggle('warn',!net);
  txt('when',live.date.split('-').reverse().join('.')+' · '+live.clock+' · UTC'+span(live.zone));
  txt('sr',live.rawRise);txt('ss',live.rawSet);
  const channels=s.astro[0]?(s.astro[1]?'C1, C2':'C1'):(s.astro[1]?'C2':'');
  txt('ar',channels?channels+' OFF '+live.rise:'Astro off');txt('as',channels?channels+' ON '+live.set:'Astro off');
  const skyKey=live.date+live.clock.slice(0,5)+live.rawRise+live.rawSet;
  if(lastSky!==skyKey){
   let l=mod(z.r,1440)/14.4,r=mod(z.b,1440)/14.4;
   if(z.r==null||z.b==null){l=0;r=z.night?0:100}
   const part=(x,w)=>'<span style="position:absolute;left:'+x+'%;width:'+w+'%"></span>';
   $('sky').innerHTML=(l<=r?part(l,r-l):part(0,r)+part(l,100-l))+'<i style="left:'+nowMin/14.4+'%"></i>';
   lastSky=skyKey
  }
  for(const n of [1,2]){
   const k=n-1,closed=live['c'+n],mode=live['mode'+n],why=live['reason'+n],contact=n+'5–'+n+(closed?'8':'6');
   txt('cv'+n,mode+' · '+(act[k]?'ON':'OFF'));
   const shortcut=shortcuts[k],manualNow=mode==='Manual';
   if($('cv'+n).dataset.mode!==mode){
    $('cv'+n).dataset.mode=mode;
    shortcut.disabled=s.setup;
    shortcut.textContent='C'+n+(manualNow?' → Auto':' → Manual');
    shortcut.title='C'+n+' · '+(manualNow?'Resume schedule':'Switch output manually')+' ('+(n===1?'▲ + ▼':'▼ + OK')+', 2 s)'
   }
   const state=String(net)+closed;
   if(lastContact[k]!==state){$('throw'+n).innerHTML=renderContact(n,closed);lastContact[k]=state}
   const route=!net?'No power at A1–A2':n===1?(closed?'KM1 · lights':'KM2 · chargers'):'No load';
   const detail=mode==='Manual'?'C'+n+' again → Auto':why+' · Astro '+(s.astro[k]?'on':'off');
   txt('route'+n,contact+' → '+route+'\n'+detail+' · '+s.hours[k].toFixed(1)+' h');
   for(const [id,active] of [['mod',mode==='Manual'&&act[k]],['off',mode==='Manual'&&!act[k]],['auto',mode==='Auto']]){
    const button=$(id+n);
    if(button.getAttribute('aria-pressed')!==String(active)){
     button.setAttribute('aria-pressed',String(active));
     button.classList.toggle(id==='auto'?'selected':'locked',active)
    }
   }
  }
  txt('drift',s.shift?'Offset '+(s.shift<0?'−':'+')+Math.floor(Math.abs(s.shift)/3600000)+':'+pad(Math.floor(Math.abs(s.shift)/MIN)%60):'Simulation time')
 };
 editor();refresh(true);
 api.destroy=()=>{cancelAll();window.removeEventListener('blur',lost);cancelAnimationFrame(frame);paint=null;refresh=null};
 return api
}
scope.makeAstro=makeAstro;
})(typeof window==='undefined'?globalThis:window);
