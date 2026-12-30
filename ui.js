(function(){
if(location.hash!=='#lab')return;
document.body.classList.remove('story');
'use strict';
const $=id=>document.getElementById(id),put=(id,val)=>{const a=$(id);if(a&&a._last!==val){a.innerHTML=val;a._last=val}},
 esc=s=>String(s).replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v])),
 n=(num,d=1)=>Number(num).toFixed(d),local=ms=>new Date(ms+astro.stationZone(ms)*60000).toISOString(),
 dateAt=ms=>{const dt=local(ms);return dt.slice(5,10).split('-').reverse().join('.')+' '+dt.slice(11,19)};
const icons={sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',moon:'M20 15A9 9 0 0 1 9 3a9.3 9.3 0 1 0 11 12Z',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2',warn:'M12 3 2 21h20L12 3Zm0 6v5m0 3v.4',gear:'M5 7h16M3 17h17M6 4v6m11 4v6',help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3v.1',play:'M7 4v16l13-8Z',pause:'M8 5v14m8-14v14',target:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',full:'M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5',station:'M3 7l9-5 9 5v10l-9 5-9-5V7Zm0 0 9 5 9-5M12 12v10',input:'M4 3h16v18H4zM7 6h10v6H7zM8 16h1m4 0h3',board:'M3 3h18v18H3zM7 8v8m5-8v8m5-8v8M6 10h2m3 4h2m3-4h2',load:'M6 2h12v20H6zM9 5h6v5H9zm1 10q3 1 0 3m3-5q4 3 0 7',diagram:'M3 3h6v6H3zM15 15h6v6h-6zM9 6h9v9M4 18h11M7 15l-3 3 3 3',book:'M5 2h11l4 4v16H5zM9 10h7m-7 4h7m-7 4h5',power:'M14 2 4 14h7l-1 8 10-13h-7z',lights:'M9 18c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9H9Zm0 3h6',bat:'M2 6h17v12H2zM22 10v4M6 10v4m4-4v4m4-4v4',log:'M3 4h18v16H3zM7 8h2m3 0h5M7 12h2m3 0h5M7 16h2m3 0h5',chart:'M2 14h4l3-10 5 16 3-10 2 4h3'};
function ico(k){return '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'}
const btn=(a,t,cls='outline',i='')=>'<button data-a="'+a+'" class="'+cls+'">'+(i?ico(i):'')+t+'</button>',
 kv=(t,val)=>'<div class="kv"><span>'+t+'</span><b>'+val+'</b></div>',caption=t=>'<div class="caption">'+t+'</div>',chip=(t,cl='on')=>'<span class="chip '+cl+'">'+t+'</span>',
 block=t=>'<div class="block">'+t+'</div>',flex=t=>'<div class="flex">'+t+'</div>',sec=(t,cl='')=>'<div class="sectionhead"><h2>'+t+'</h2>'+cl+'</div>';
document.querySelectorAll('[data-icon]').forEach(e=>e.insertAdjacentHTML('afterbegin',ico(e.dataset.icon)));
const site={count:4,gaps:[14,48,20],positions:[-36,-22,26,46],ends:[-48,192],source:'Fictional layout'};
const siteN=site.count;
function qty(count=sim.count){return count+' '+(count===1?'validator':count>=2&&count<=4?'validators':'validators')}
function fromPlan(){return sim.count===siteN&&!sim.m.layout}
function currentGaps(){return fromPlan()?site.gaps:sim.m.layout?.values||null}
function currentOffset(){return fromPlan()?null:sim.m.layout?.offset||null}
const openUnits=Array(12).fill(false);
const wireModes=['cable','below','feedPost'];
function positions3D(){return {shot:stationAngle,cableView:wireModes.includes(stationAngle),showWire,openUnits,...(fromPlan()?{positions:site.positions,ends:site.ends}:{gaps:currentGaps(),offset:currentOffset()})}}
function gapSource(){return fromPlan()?site.source:currentGaps()||currentOffset()?'Custom spacing · manual entry':'Custom layout · sample spacing'}
function atPole(i){const x=site.positions[i];return meters(Math.abs(x))+(x<0?' inbound':' outbound')}
function fromEdge(i){return meters(site.positions[i]-site.ends[0])}
function stationPlan(){
 const teal='#007967',tone='#16394b',mut='#4a6778',blue='#037d9d',dim='#7793a1';
 const ac=sim.s.line?teal:'#859ca5';
 const txt=(x,y,t,s=15,c=tone,a='middle',w=600)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="'+a+'" font-size="'+s+'" font-weight="'+w+'">'+t+'</text>';
 const ln=(x,y,x2,y2,c=dim,v=1,dashed=false)=>'<path d="M'+x+' '+y+' L'+x2+' '+y2+'" fill="none" stroke="'+c+'" stroke-width="'+v+'" '+(dashed?'stroke-dasharray="5 4"':'')+'/>';
 const box=(x,y,w,h,c,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
 const hit=(id,t,inside)=>'<g class="planPick" tabindex="0" role="button" aria-label="'+t+'" data-a="'+id+'"><title>'+t+'</title>'+inside+'</g>';
 const marks=[0,12,26,48,74,94],x=m=>38+m*9.35,h=m=>38+m*(946/240);
 let svg='<svg viewBox="0 0 1024 357" xmlns="http://www.w3.org/2000/svg" class="planDrawing" role="group" aria-label="Platform 2 validator layout with distances in metres">';
 svg+=txt(38,25,'← Inbound',16,mut,'start')+txt(510,25,'PLATFORM 2   /   240 m',15,tone)+txt(984,25,'Outbound →',16,mut,'end')+
 box(38,40,946,27,'#e3edf1',4)+box(38,40,h(94)-38,27,'#c6e9e1',4)+txt(981,59,'146 m to the far end',13,mut,'end');
 for(const m of marks.slice(1))svg+=box(h(m)-3,44,6,20,m===48?tone:blue,1);
 svg+=ln(38,70,38,93,dim,1,true)+ln(h(94),70,x(94),93,dim,1,true)+
 txt(38,113,'Validator locations · 0–94 m',17,tone,'start')+txt(984,113,'Distances along the platform (m)',14,mut,'end');
 svg+=box(38,131,946,100,'#eff5f7',6)+ln(38,131,984,131,dim,2)+ln(38,141,984,141,'#efc15d',3)+ln(38,231,984,231,dim,2)+ln(38,131,38,231,dim,2);
 svg+=ln(x(12),221,x(94),221,ac,4)+ln(x(48),185,x(48),221,ac,4);
 svg+=hit('route-board','Open DB-1',box(x(48)-45,155,90,38,tone,6)+txt(x(48),180,'DB-1',18,'white'));
 for(const [i,m] of [12,26,74,94].entries()){
  const o=sim.units[i],color=!fromPlan()?blue:warned(o)||!o.valid?'#b24330':o.zu?teal:'#9a6400';
  svg+=ln(x(m),200,x(m),221,ac,3)+hit('see-'+i,'Open validator #'+(i+1),box(x(m)-17,166,34,37,color,5)+box(x(m)-12,172,24,25,'white',3)+txt(x(m),191,i+1,17,color));
 }
 for(let i=0;i<marks.length;i++){
  const a=x(marks[i]);
  svg+=ln(a,226,a,271,dim)+ln(a-4,267,a+4,259,tone,1.5);
  if(i)svg+=ln(x(marks[i-1]),263,a,263,tone)+txt((a+x(marks[i-1]))/2,254,String(marks[i]-marks[i-1]),16);
 }
 svg+=ln(x(12),266,x(12),291)+ln(x(94),266,x(94),291)+ln(x(12),287,x(94),287)+box(415,274,242,24,'white',4)+txt(536,292,'From #1 to #4 · 82 m',15,teal);
 svg+=txt(38,331,'From end',14,mut,'start')+['#1 · 12 m','#2 · 26 m','DB-1 · 48 m','#3 · 74 m','#4 · 94 m'].map((v,i)=>txt(210+i*177,331,v,16,i===2?teal:tone)).join('');
 return svg+'</svg>'
}
function planPanel(){
 panel('plan','Platform 2 · Validator layout',
 '<div class="mapHead">'+flex(btn('fleet','3D view','act')+btn('view-diagram','Chargers & batteries')+btn('layout','Edit layout'))+'</div>'+
 '<div class="mapScroll" id="mapLive">'+stationPlan()+'</div>'+
 (fromPlan()?'<p class="mapNote"><b>Select a validator or DB-1 to open the 3D view.</b> Green indicates charging power, amber indicates battery operation and red indicates a fault or a reader that is not ready.</p>':'<p class="mapNote">The plan shows the default layout. A custom layout is active in 3D. '+btn('defaultGaps','Restore defaults','act')+'</p>')+
 '<p class="sub">Validators #2 and #3 are 48 m apart, with DB-1 between them. Dimensions follow the platform centreline and exclude cable risers and slack. The platform width is schematic.</p>',true)
}
function planAside(){
 return sec('Platform 2',chip('4 units'))+'<p class="sub">Both sides of DB-1 · 240 m</p>'+
 flex(btn('plan','Validator plan','outline grow'))+
 '<div class="layoutRows mt">'+sim.units.map((u,i)=>
  (i===2?btn('route-board','<b>DB-1</b><span>48 m from end</span>'+chip(sim.s.line?'QF2 on':'No power',sim.s.line?'on':''),'visit pivot'):'')+
  btn('visit-'+i,'<b>#'+(i+1)+'</b><span>'+atPole(i)+'</span>'+chip(u.valid?u.source:'Off',!u.valid?'red':u.zu?'on':'gold'),(i===sim.index?'here ':'')+'visit')).join('')+'</div>'+
 kv('End to #'+(sim.index+1),fromEdge(sim.index))+kv('Spacing','14 / 48 / 20 m')+btn('view-diagram','Chargers & batteries','outline wide mt','chart')
}

const meters=v=>Number(v.toFixed(3)).toLocaleString('en-GB',{maximumFractionDigits:3})+' m';
function gapPanel(){
 const gaps=fromPlan()?null:currentGaps(),offset=currentOffset();
 const options=Array.from({length:12},(_,i)=>'<option value="'+(i+1)+'" '+(i+1===sim.count?'selected':'')+'>'+qty(i+1)+'</option>').join('');
 const field=(id,title,value,min,max)=>numberField(id,title,value??'',min,max,.001).replace(' required','').replace('type="number"','type="number" placeholder="Unset"');
 const gapHTML=Array.from({length:11},(_,i)=>field('gap'+i,'#'+(i+1)+' → #'+(i+2)+' · m',gaps?.[i],.55,300)).join('');
 panel('layout','Validator layout',
 '<p class="sub">Platform 2 · QF2 feeder. The default layout has four units split between the two sides of the board. A custom layout places the units in a row on one side of the pole. Select “Restore defaults” to return to the original spacing.</p>'+
 '<div class="split"><label>Units on feeder<select id="unitCount">'+options+'</select></label>'+
 field('poleOffset','Board pole → #1 · m',offset,.8,100)+'</div>'+
 '<div id="gapFields" class="split">'+gapHTML+'</div>'+
 '<div id="gapReport" class="block"></div><p class="sub">Enter all center-to-center distances or leave them all blank for sample spacing. Set the pole offset separately. The unit count affects feeder current. Restoring the default layout keeps the first four units. These distances place objects in 3D. Cable runs also include risers and slack.</p>'+
 '<p id="gapReduce" class="danger"></p><p id="gapWarning" class="danger" role="alert"></p>'+
 flex(btn('applyGaps','Apply in 3D','act')+btn('defaultGaps','Restore defaults · 4 units','outline')+btn('close','Cancel','outline')));
 const report=()=>{
   const count=+$('unitCount').value,off=+$('poleOffset').value;
   const a=[...$('gapFields').querySelectorAll('input')];
   a.forEach((e,i)=>{e.parentElement.hidden=i>=count-1;e.disabled=i>=count-1});
   const numbers=a.slice(0,count-1).map(e=>+e.value),sum=numbers.reduce((a,v)=>a+v,0),ok=numbers.every((v,i)=>v&&a[i].validity.valid);
   $('gapReport').innerHTML=kv('Feeder',count+' chargers · '+count+' battery banks')+
    (count>1?kv('Centers #1 – #'+count,ok?meters(sum):'Approx.'):'')+
    (ok&&off>0&&$('poleOffset').validity.valid?kv('Pole to #'+count,meters(sum+off)):'');
   $('gapWarning').textContent='';
   $('gapReduce').textContent=count<sim.count?'Reducing the count will delete the state of all units numbered above '+count+'.':'';
 };
 $('unitCount').onchange=report;$('gapFields').oninput=report;$('poleOffset').oninput=report;report();
}
function applyLayout(){
 const count=+$('unitCount').value,offset=+$('poleOffset').value;
 const inputs=[...$('gapFields').querySelectorAll('input')].slice(0,count-1);
 if(!Number.isInteger(count)||count<1||count>12||!$('poleOffset').reportValidity()||inputs.some(e=>!e.reportValidity()))return false;
 const values=inputs.map(e=>+e.value);
 if(values.some(Boolean)&&!values.every(Boolean)){$('gapWarning').textContent='Enter the missing distances or clear every spacing field.';return false}
 if((values.some(Boolean)?values.reduce((a,v)=>a+v,0):1.16*(count-1))+(offset||1.364)>300.000001){$('gapWarning').textContent='The offset plus all intervals cannot exceed 300 m.';return false}
 sim.setCount(count);
 sim.m.layout={};
 if(values.some(Boolean))sim.m.layout.values=values;
 if(offset)sim.m.layout.offset=offset;
 sim.note('Platform 2 · '+qty()+' · '+gapSource());return true
}
function stationsAside(){
 if(fromPlan())return planAside();
 const gaps=currentGaps(),span=gaps?gaps.reduce((a,b)=>a+b,0):0,start=currentOffset();
 let off=0;
 return sec('Platform 2',chip(sim.count+' units','on'))+'<p class="sub">'+gapSource()+'</p>'+
 flex(btn('layout','Spacing','outline grow'))+
 (start?kv('Pole → #1',meters(start)):'')+
 '<div class="layoutRows mt">'+sim.units.map((u,i)=>{
  if(i&&gaps)off+=gaps[i-1];
  return (i&&gaps?'<small class="gapRow">'+meters(gaps[i-1])+'</small>':'')+
   btn('visit-'+i,'<b>#'+(i+1)+'</b><span>'+(gaps||(!i&&start)?(start?'from pole ':'from #1 ')+meters(off+(start||0)):'Validator')+'</span>'+chip(u.valid?u.source:'Off',!u.valid?'red':u.zu?'on':'gold'),(i===sim.index?'here ':'')+'visit')
 }).join('')+'</div>'+(span?kv('Centers #1 – #'+sim.count,meters(span)):'')+
 btn('view-diagram','Chargers & batteries','outline wide mt','chart')
}

const nav=[['station','Platform','station'],['plan','Validator plan','book'],['input','MSB-1','input'],['board','DB-1','board'],['load','3D bay','load'],['astro','TA80 timer','clock'],['diagram','Circuit','diagram'],['lines','Ratings & feeders','log'],['project','Project','book']];
$('views').innerHTML='<button id=backShift>Night Shift</button>'+nav.map(([v,t,i])=>btn(v==='lines'?'lineList':'view-'+v,t,v==='project'?'right':v==='lines'?'lineNav':'',i)).join('');
$('backShift').onclick=()=>{location.hash='shift';location.reload()};
let view='station',speed=1,paused=false,live=true,door={input:true,board:true},stationAngle='wide',showWire=false,focus=false,space=false,activeDlg='',toastTimer,storeOK=true,renderKey='',saved=null;
const storageKey='pinewood.lab.nightshift.1';
try{saved=JSON.parse(localStorage.getItem(storageKey)||'null')}catch(e){storeOK=false}
if(saved){
 try{
   if(!Array.isArray(saved.m.log)||!Array.isArray(saved.m.cfg.az)||!Array.isArray(saved.m.connected)||!saved.m.sw||!saved.m.trips||!saved.m.f||!saved.m.heat||!saved.m.az||!Array.isArray(saved.m.after)||!Array.isArray(saved.m.leaks)||!Number.isFinite(saved.m.soc))throw Error()
   new Kal.Circuit(makeAstro(null,saved.astro),JSON.parse(JSON.stringify(saved.m)),Date.now())
 }catch{saved=null;toast('Saved session was unreadable. Loaded the default circuit.')}
}
let sim,lastTick=performance.now(),astro=makeAstro($('astro'),saved?.astro?{...saved.astro,shift:0}:null,()=>{if(sim){sim.compute(0);sim.note('TA80 · '+sim.s.mode1+' · C1 '+(sim.s.c1?'on':'off'));refresh();save()}},action=>act(action));
const savedCount=saved?.m?.bank?.units?.length;
sim=new Kal.Circuit(astro,saved?.m||null,Date.now());if(!savedCount)sim.setCount(siteN);
live=true;paused=false;setSpeed(1);
if(!sim.m.log.length)sim.note('Start · TA80 control');
function save(){try{localStorage.setItem(storageKey,JSON.stringify({m:sim.m,astro:astro.save(),ms:sim.ms,live,paused}));storeOK=true}catch(e){storeOK=false}}
function toast(msg){$('toast').hidden=false;$('toast').textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3200)}
const get=(id)=>id==='bat'?['Battery','4 × '+sim.m.cfg.ah+' Ah','LiFePO₄ battery']:Kal.specs[id],fields={qs:'meter',i1:'ib',i2:'feeder',i3:'reserve',q:'bus',d1:'b1',d2:'b2',r1:'lights',r2:'line',r3:'ta',vq:'azIn',dc:'link',val:'vpower',bat:'viewBat'};
function active(id){let s=sim.s;return id==='i3'?s.ib&&s.i3:s[fields[id]||id]}
function label(id){if(/^unit[0-9]+$/.test(id))return unitName(+id.slice(4))+' · open bay';return id==='meterPage'?'Meter readings':id==='door'?'Open or close door':id==='test1'||id==='test2'?'Test QD'+id.at(-1):id==='tap'?'NFC reader':/^b\d$/.test(id)?'Battery #'+(+id[1]+1)+' · toggle connection':Kal.names[id]||(!get(id)?'':unitCaption(id)+' · '+get(id)[1]+' · '+get(id)[2])}
const canvas=$('canvas'),worlds={};let renderer=null,world=null,ray,homePos,orbit,homeTarget,aspectBase,rect;
try{
 const context=canvas.getContext('webgl2',{antialias:true,preserveDrawingBuffer:true})
 if(context){
   renderer=new THREE.WebGLRenderer({canvas,context,antialias:true,preserveDrawingBuffer:true})
   studioRenderer(renderer,THREE);renderer.setPixelRatio(Math.min(2,devicePixelRatio||1))
 }else{
   renderer=Object.assign(softwareView(canvas,THREE),{cpu:true,getPixelRatio:()=>1,setSize(x,y){canvas.width=x;canvas.height=y}})
 }
 ray=new THREE.Raycaster()
}catch(e){renderer=null;console.warn('3D view unavailable',e)}
let showRoutes=true,legendOn=true, pendingLabels='', labelPose=true;
const cable='AVVG-Png(A)-LS 3×6 mm²';
function legendSpec(v){
 const c=sim.m.cfg;
 if(v==='board')return [
  [
   ['q',-84,149,61,'HL2 · green','Power after QF','control'],
   ['r3',-89,77,69,'QF3 · C6 · 1P','TA80 timer supply','control'],
   ['q',-118,51,89,'QF · C20 · 1P','DB-1 bus supply','main'],
   ['d1',-59,-3,75,'QD1 · C16 · 30 mA','Lighting RCBO → KM1','light'],
   ['k1',-29,-3,75,'KM1 · 16 A','Light contactor → QF1','light'],
   ['r1',-7,-3,75,'QF1 · C16 · 1P','Outdoor lighting','light'],
   ['i2',-106,-170,65,'From MSB-1 · QF2',cable,'main']
  ],[
   ['lights',13,149,61,'HL2 · blue','Lights after QF1','light'],
   ['ta',23,77,69,'TA80 · 16 A · 230 V','C1 → KM1 / KM2','control'],
   ['d2',63,77,69,'QD2 · C16 · 30 mA','Validators → KM2','load'],
   ['r2',122,51,89,'QF2 · C10 · 1P','To local QF1 breakers','load'],
   ['k2',93,-5,75,'KM2 · 16 A','Charger contactor → QF2','load'],
   ['r1',-38,-170,78,'QF1 → floodlights','Existing feeder','light'],
   ['r2',109,-170,75,'Validator feeder',cable,'load']
  ]];
 if(v==='input')return [
  [
   ['i1',-93,106,65,'QF1 · C32 · 1P','CE208 → MSB-1 bus','main'],
   ['spd',-119,70,89,'SPD · OPS1-C','Uc 440 V · 20 / 40 kA','control'],
   ['i2',-73,23,67,'QF2 · C25 · 1P','DB-1 supply','load'],
   ['qs',-99,-62,89,'QS1 · 32 A · 2P','Switch → CE208','main'],
   ['grid',-92,-139,69,'Grid · 220 V','Supply protection 125 A','main']
  ],[
   ['i3',-53,106,65,'QF3 · C25 · 1P','Unloaded spare','main'],
   ['meter',109,63,92,'CE208 · 5(100) A','230 V · 50 Hz → QF1','control'],
   ['busesN',84,-99,44,'N bar','Neutral','load'],
   ['busesPE',91,-128,44,'PE bar','Protective conductor','control'],
   ['i2',-18,-139,76,'QF2 → DB-1',cable,'load']
  ]];
 if(v==='load')return [
  [
   ['r2',-251,169,16,'DB-1 · QF2 · C10',cable,'load'],
   ['vq',-260,94,67,'QF1 · C10 · 2P','Incomer → AZM-40ARD','load'],
   ['az',-147,54,68,'AZM-40ARD · 40 A','Relay → charger socket','control'],
   ['zu',-213,-13,64,'Charger #'+(sim.index+1)+' · 12 V · '+c.amps+' A','LiFePO₄ → DC MCB','control'],
   ['bat',-262,-122,68,'Battery #'+(sim.index+1)+' · 4 blocks','Each '+c.ah+' Ah','light']
  ],[
   ['dc',43,140,42,'DC MCB · 40 A · 2P','Charger ↔ bank · +12 V / GND','light'],
   ['az',-54,98,80,'Socket · 220 V','AZM output → charger','control'],
   ['val',246,-15,89,unitName(),'Reader · '+c.load+' W','load'],
   ['dc',62,-53,47,'+12 V / GND','Battery busbars','light']
  ]];
 return [[],[]]
}
const tagWidth=w=>Math.min(228,Math.max(168,Math.round(w*.211)));
function routeCards(){
 const s=sim.s,c=sim.m.cfg;
 const route=(v,title,rows)=>'<button data-a="route-'+v+'" class="route route-'+v+'"><strong>'+title+'<i aria-hidden="true">→</i></strong>'+rows.map(r=>'<span>'+r+'</span>').join('')+'</button>';
 const line=(on,text,cls='')=>'<span class="out '+cls+'"><i class="'+(on?'lit':'')+'"></i>'+text+'</span>';
 return route('input','MSB-1 · Supply and metering',[
 'Grid 220 V · 125 A → QS1 32 A · 2P',
 'SPD Uc 440 V · In 20 / Imax 40 kA',
 'CE208 5(100) A → QF1 C32 → bus',
 line(s.feeder,'QF2 C25 → DB-1')+'  ·  QF3 C25 → spare',
 cable
 ])+route('board','DB-1 · Incomer QF C20',[
 line(s.ta,'QF3 C6 → TA80 16 A → KM1 / KM2'),
 'QD1 C16 / 30 mA → KM1 16 A',
 line(s.lights,'QF1 C16 → platforms 1 and 2','sv'),
 'QD2 C16 / 30 mA → KM2 16 A',
 line(s.line,'QF2 C10 → '+qty(),'vl'),
 cable
 ])+route('diagram',qty()+(fromPlan()?' · default':' · custom'),[
 'QF1 C10 2P → AZM-40ARD → socket',
 'Local 12 V charger · DC MCB 40 A · battery',
 'Chargers on <b>'+sim.units.filter(o=>o.zu).length+'/'+sim.count+'</b> · on battery <b>'+sim.units.filter(o=>o.source==='Battery').length+'/'+sim.count+'</b>'
 ])
}
function unitName(i=sim.index){return 'Validator #'+(i+1)}
function unitCaption(id){
 return Kal.groups.load.includes(id)?unitName()+' / '+get(id)[0]:Kal.name(id)
}
function warned(o){return Object.keys(o.trips).length||Object.values(o.faults).some(Boolean)}
function picker(prefix='choose'){
 return '<div class="unitPick">'+sim.units.map((o,i)=>btn(prefix+'-'+i,'#'+(i+1),'mini '+(i===sim.index?'chosen':'')+(warned(o)?' warning':''))).join('')+'</div>'
}
function eligible(){
 return legendOn&&view!=='station'&&!!world&&(view==='load'||door[view])
}
function tagFov(w,h){
 if(!eligible()||w<660||h<356)return 1;
 const free=w-2*(tagWidth(w)+30);
 return Math.max(1,(view==='load'?1.24:view==='input'?(focus?1.02:.91):(focus?1.08:.77))*h/Math.max(1,free))
}
function placeLegend(){
 const layer=$('leader'),vp=$('viewport'),w=canvas.clientWidth,h=canvas.clientHeight;
 const routes=$('routes'),near=view==='station'&&stationAngle==='near';
 routes.hidden=!(near&&showRoutes&&w>=590&&h>=356);
 if(!routes.hidden){
   routes.className=h<423?'short':h<488?'medium':h>600?'tall':'';
   put('routes',routeCards());
 }
 const close=()=>{layer.hidden=true;vp.classList.remove('labeled');pendingLabels=''};
 if(!eligible()||w<660||h<356){close();return}
 const cam=world.camera,space=cam.position.clone().sub(world.target),ratio=space.length()/homePos.distanceTo(homeTarget);
 labelPose=space.normalize().z>.70&&ratio>(view==='load'?.75:.51);
 if(!labelPose){close();return}
 const proj=(x,y,z)=>{let pt=new THREE.Vector3(x,y,z).project(cam);return [Math.round((1+pt.x)*w/2),Math.round((1-pt.y)*h/2)]};
 const cols=legendSpec(view),detail=focus||ratio<.81,tw=tagWidth(w),inset=12,top=h<410?52:57,bottom=h-(h<410?43:48);
 let shapes='',dots='',cards='',signature=[view,detail,w,h,sim.index,sim.m.cfg.ah,sim.m.cfg.amps,sim.m.cfg.load],bad=false;
 for(let side=0;side<2;side++){
   const col=cols[side].map((r,index)=>[...r,index]).filter(([,x,y,z])=>{
     const [a,b]=proj(x,y,z);
     return !detail||(b>=top-6&&b<bottom+1&&a>=tw+inset+3&&a<w-inset-tw-2)
   }),pitch=(bottom-top)/col.length,ch=Math.min(60,Math.floor(pitch-(h<410?3:5)));
   const edge=side?w-inset-tw:inset+tw,mul=side?-1:1;
   col.forEach(([id,x,y,z,title,desc,kind,i],index)=>{
     const [ax,ay]=proj(x,y,z),cy=Math.round(top+pitch*(index+.5)),uid=side+'-'+i;
     if(ax<tw+inset+2||ax>w-inset-tw-2||ay<2||ay>h-3)bad=true;
     signature.push(uid,ax,ay);
     const unit=Math.max(.15,Math.abs(proj(x,y+30,z)[1]-ay)/30),step=Math.round(Math.min(25,Math.abs(ax-edge)*.23));
     const start='M'+edge+' '+cy+' H'+(edge+mul*step);
     const turn=(off,run=44,delta=0)=>{
       const ly=Math.round(Math.max(8,Math.min(h-8,ay+off*unit)));
       const dx=Math.round(Math.min(run*unit,Math.abs(ax-edge)*.51));
       const end=delta?' H'+Math.round(ax+delta*unit)+' V'+Math.round(ay-11*unit)+' L'+ax+' '+ay:' H'+ax+' V'+ay;
       return start+' L'+(edge+mul*(step+dx))+' '+ly+end
     };
     let d=turn(0);
     if(view==='board'){
       if(!side&&i>=3&&i<=5)d=turn([13,34,56][i-3],64);
       if(id==='r3')d=turn(-8,52);
       if(id==='lights')d=turn(-19);
       if(id==='ta')d=turn(-53,34,20);
       if(id==='d2')d=turn(-7,44);
       if(id==='k2')d=turn(16);
       if(side&&i===5)d=turn(-53,52)
     }
     if(view==='input'){
       if(id==='i1'||id==='i3')d=turn(id==='i1'?-34:-15,34,id==='i1'?-12:12);
       if(id==='i2'&&!side)d=turn(21);
     }
     shapes+='<g class="lead '+kind+'" data-wire="'+uid+'"><path class="halo" d="'+d+'"/><path class="stroke" d="'+d+'"/></g>';
     dots+='<g class="lead '+kind+'" data-wire="'+uid+'"><circle cx="'+ax+'" cy="'+ay+'" r="3.6"/></g>';
     cards+='<button type="button" class="tag '+kind+'" data-anchor="'+uid+'" data-dev="'+id+'" data-a="'+(id.startsWith('buses')?'lineList':'info-'+id)+'" style="left:'+(side?w-tw-inset:inset)+'px;top:'+(cy-Math.floor(ch/2))+'px;width:'+tw+'px;height:'+ch+'px;'+(ch<40?'padding-block:0;gap:0;line-height:1.13':'')+'"><b>'+title+'</b><span>'+desc+'</span></button>'
   })
 }
 if(bad||!cards){close();return}
 layer.hidden=false;vp.classList.add('labeled');
 let sig=signature.join('|');if(pendingLabels===sig)return;pendingLabels=sig;
 layer.innerHTML='<svg width="'+w+'" height="'+h+'" aria-hidden="true">'+shapes+dots+'</svg>'+cards;
}
function highlightTags(id,uid){
 if($('leader').hidden)return;
 const ids=[];
 for(let e of $('leader').querySelectorAll('[data-anchor]')){
   const hot=uid?e.dataset.anchor===uid:!!id&&e.dataset.dev===id;
   e.classList.toggle('hot',hot);if(hot)ids.push(e.dataset.anchor)
 }
 for(let e of $('leader').querySelectorAll('[data-wire]'))e.classList.toggle('hot',ids.includes(e.dataset.wire))
}
$('leader').addEventListener('pointerover',e=>{let b=e.target.closest('[data-anchor]');if(b)highlightTags('',b.dataset.anchor)});
$('leader').addEventListener('pointerout',()=>highlightTags(''));
function lineList(){
 panel('lines','Ratings and outgoing circuits',flex(btn('route-input','MSB-1','outline','input')+btn('route-board','DB-1','outline','board')+btn('view-diagram','Circuit','outline','diagram')+btn('printLines','Print','act'))+'<div style="height:12px"></div>'+lineTable()+'<p class="sub mt">QF2 feeder · '+qty()+'. The last seven rows apply to each validator. Illustrative ratings for simulation only. Battery capacity is adjustable.</p>'+flex(btn('view-diagram','Open live circuit','act')),true)
}

let drag=null;
function renewScene(){
 if(!renderer||!worlds.station)return;
 const drop=new Set();
 worlds.station.scene.traverse(obj=>{
   for(const a of [obj.geometry,obj.material,obj.material?.map,obj.material?.uniforms?.cloudField?.value])if(a?.dispose)drop.add(a);
   for(const v of Object.values(obj.material?.uniforms||{}))if(v?.value?.isTexture)drop.add(v.value);if(obj.isInstancedMesh)drop.add(obj)
 });
 for(const a of drop)a.dispose();
 const w=worlds.station=makeStation(THREE,true,sim.m.cfg);
 w.near={position:w.camera.position.clone(),target:w.target.clone()};w.baseFov=w.camera.fov;
 previewState='';if(view==='station'){world=w;home()}
}
const viewPhoto=document.createElement('img')
viewPhoto.id='platformPhoto';viewPhoto.hidden=true;canvas.after(viewPhoto)
const fixed=()=>renderer?.cpu&&view==='station'
function photoKey(s){
 if(!s.day)return s.lights?'moon':'dark'
 const min=t=>Number(t.slice(0,2))*60+Number(t.slice(3,5))
 return s.lights?'dayon':Math.abs(min(s.skyClock)-min(s.skySet))<30||Math.abs(min(s.skyClock)-min(s.skyRise))<30?'sun':'daylight'
}
function previewPlatform(){
 const s=sim.s,name=photoKey(s)
 if(viewPhoto.dataset.shot!==name){viewPhoto.src=assets[name];viewPhoto.dataset.shot=name}
 viewPhoto.alt=(s.day?'Day':'Night')+' · typical platform lighting'
 put('viewTools',btn('view-input','MSB-1')+btn('view-board','DB-1')+btn('view-load','3D bay')+btn('view-diagram','Circuit'))
 put('hint','Fixed view  ·  '+(s.lights?'Lights on':'Lights off')+'  ·  '+s.lightW+' W  ·  '+sim.units.filter(u=>u.valid).length+'/'+sim.count+' online')
}
function setup3(){
 if(!renderer)return;
 if(!worlds[view]){
   let w=view==='station'?makeStation(THREE,true,sim.m.cfg):view==='load'?makeLoad(THREE):makePanel(THREE,view);
   w.near={position:w.camera.position.clone(),target:w.target.clone()};w.baseFov=w.camera.fov;worlds[view]=w
 }
 world=worlds[view];home()
}
function home(){
 if(!world)return;
 if(view==='station')world.update({...sim.s,units:sim.units,index:sim.index,...positions3D()});
 const pose=world[view==='station'?stationAngle:'near']||world.near;
 homePos=pose.position.clone();homeTarget=pose.target.clone();
 if(view==='station'&&stationAngle==='stand'&&openUnits[sim.index]){
   homeTarget.y=.594;homeTarget.z+=.105;
   homePos.set(homeTarget.x+(sim.index===0?.52:.16),.69,homeTarget.z+1.62)
 }
 if(view==='station'){homePos.z*=world.dir;homeTarget.z*=world.dir}
 world.target.copy(homeTarget);
 orbit=new THREE.Spherical().setFromVector3(homePos.clone().sub(homeTarget));
 resize()
}
function resize(){
 if(!world||!renderer||$('viewport').hidden)return;
 const x=canvas.clientWidth,y=canvas.clientHeight;if(!x||!y)return;
 if(canvas.width!==Math.floor(x*renderer.getPixelRatio())||canvas.height!==Math.floor(y*renderer.getPixelRatio()))renderer.setSize(x,y,false);let c=world.camera;c.aspect=x/y;
 c.fov=2*Math.atan(Math.tan(world.baseFov*Math.PI/360)*Math.max(tagFov(x,y),view==='load'&&y>170?.91*y/(y-86):1,(view==='station'?(stationAngle==='fleet'&&(currentGaps()||currentOffset())?1.32:1.26):view==='load'?1.62:1.04)/c.aspect))*180/Math.PI;
 if(view==='station'&&fromPlan()&&((stationAngle==='stand'&&!openUnits[sim.index])||stationAngle==='front')&&x<770){
   c.fov=2*Math.atan(Math.tan(c.fov*Math.PI/360)*(x<610?1.19:1.12))*180/Math.PI
 }
 c.updateProjectionMatrix();render(true)
}
function render(force){
 if(!world||!renderer||$('viewport').hidden)return;
 const m=sim.m,s=sim.s;
 let key=[sim.index,sim.count,openUnits.join(),currentOffset(),currentGaps()?.join(','),m.cfg.side,m.cfg.amps,m.cfg.ah,m.cfg.load,view==='station'?sim.units.map(o=>[o.zu,o.source,o.valid,o.scan,o.vpower,o.az,o.link,o.sw.vq,o.connected.join(),Math.sign(o.batI),!!o.faults.charger,Math.round(o.percent)].join()).join('|'):''].join()+'@'+(view==='board'?[s.bus,s.lights,s.ta,s.mode1,s.c1,s.c2,s.closed1,s.closed2,s.clock.slice(0,5),door[view],Object.values(m.sw).join(),Object.keys(m.trips).join()].join('|'):view==='input'?[s.meter,s.spd,s.meterText,s.meterUnit,s.pulse,door[view],Object.values(m.sw).join(),Object.keys(m.trips).join()].join('|'):view==='station'?[s.day,s.skyClock?.slice(0,5),s.skyRise,s.skySet,s.lights,s.valid,s.scan,s.meter,s.bus,s.grid,s.vpower,s.meterText,s.meterUnit,s.ta,s.feeder,s.line,s.zu].join():[view,s.closed1,s.closed2,Object.keys(m.trips).join(),door[view],s.day,s.lights,s.valid,s.scan,s.vpower,s.meter,s.k1,s.k2,s.ta,s.c1,s.c2,s.bus,s.grid,s.mode1,s.spd,s.azRead,s.zu,s.ampsOut.toFixed(1),s.dcVout.toFixed(1),s.percent.toFixed(1),m.connected.join(),Object.values(m.sw).join(),view==='board'?s.clock:''].join('|'));
 if(!force&&renderKey===key)return;renderKey=key;
 let c=world.camera;c.position.setFromSpherical(orbit).add(world.target);c.lookAt(world.target);
 world.update({...s,units:sim.units,index:sim.index,...positions3D(),side:m.cfg.side,ah:m.cfg.ah,amps:m.cfg.amps,trips:m.trips,door:door[view],connected:m.connected});renderer.render(world.scene,c);placeLegend()
}
function zoom(f){if(!world)return;let r=homePos.distanceTo(homeTarget);orbit.radius=Math.min(r*3.2,Math.max(r*(view==='station'?.095:.29),orbit.radius*f));render(true)}
function pick(e){
 if(!world)return;rect=canvas.getBoundingClientRect();ray.setFromCamera({x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height},world.camera);
 for(const hit of ray.intersectObjects(world.scene.children,true)){
   let o=hit.object,id='';while(o){if(!o.visible){id='';break}if(o.userData.id&&!id)id=o.userData.id;o=o.parent}
   if(id)return id
 }
 return ''
}
const contacts=new Map()
let pinch=0
function span(){const [a,b]=[...contacts.values()];return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>contacts.delete(e.pointerId))
canvas.addEventListener('pointerdown',e=>{if(!world)return;
 contacts.set(e.pointerId,e);if(contacts.size>=2){drag=null;pinch=span();canvas.setPointerCapture(e.pointerId);return}
 drag={x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,move:false,pan:e.button===2||e.shiftKey,id:e.pointerId};canvas.setPointerCapture(e.pointerId);$('tip').hidden=true});
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onpointermove=e=>{
 if(!world)return;
 if(contacts.has(e.pointerId))contacts.set(e.pointerId,e);if(contacts.size>=2){const next=span();zoom(pinch/next);pinch=next;return}
 if(!drag){const id=pick(e),t=$('tip');highlightTags(id);t.hidden=!id;canvas.style.cursor=id?'pointer':'grab';if(id){t.textContent=label(id);t.style.left=Math.max(2,Math.min(e.clientX-rect.left+14,rect.width-t.offsetWidth-9))+'px';t.style.top=Math.max(5,e.clientY-rect.top-t.offsetHeight-9)+'px'}return}
 if(e.pointerId!==drag.id)return;
 let dx=e.clientX-drag.lastX,dy=e.clientY-drag.lastY;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>4)drag.move=true;
 drag.lastX=e.clientX;drag.lastY=e.clientY;if(!drag.move)return;
 if(drag.pan){const c=world.camera,k=orbit.radius*Math.tan(c.fov*Math.PI/360)*2/canvas.clientHeight;world.target.add(new THREE.Vector3(-dx*k,dy*k,0).applyQuaternion(c.quaternion))}
 else{orbit.theta-=dx*.006;orbit.phi=Math.max(.08,Math.min(view==='station'?1.665:2.55,orbit.phi-dy*.006))}
 render(true)
};
canvas.onpointerup=e=>{if(!drag||drag.id!==e.pointerId)return;let click=!drag.move&&!drag.pan;drag=null;if(click){let id=pick(e);if(id)act(id)}};
canvas.onpointerleave=()=>{$('tip').hidden=true;highlightTags('')};canvas.onpointercancel=()=>drag=null;
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?1.115:1/1.115)},{passive:false});
new ResizeObserver(resize).observe($('viewport'));
function change(v){
 if(v==='project'){project();return}if(v==='plan'){planPanel();return}
 if(document.fullscreenElement&&v!==view)document.exitFullscreen().catch(()=>{});
 if(renderer?.cpu&&v==='station'&&stationAngle==='stand'){v='load';stationAngle='wide'}
 if(!renderer&&!['diagram','astro'].includes(v)){v='diagram';toast('WebGL is unavailable. Use the interactive circuit to operate all devices.')}
 if(v!=='diagram')liveDiagram.exit();
 view=v;world=null;$('routes').hidden=true;$('leader').hidden=true;$('viewport').classList.remove('labeled');pendingLabels='';focus=false;renderKey='';$('tip').hidden=true;$('side').scrollTop=0;
 const digital=['astro','diagram'].includes(v);
 $('workspace').classList.toggle('expanded',v==='astro');$('viewport').hidden=digital;$('diagram').hidden=v!=='diagram';$('astro').hidden=v!=='astro';
 document.querySelectorAll('#views button').forEach(e=>e.classList.toggle('active',e.dataset.a==='view-'+v));
 liveStatus();canvas.hidden=!!fixed();viewPhoto.hidden=!fixed();$('nav3').hidden=!!fixed();if(!digital&&!fixed())setup3();
 refresh()
}
function liveStatus(){
 let s=sim.s,m=sim.m,z=m.az;
 const realSky=astro.stationSky(sim.ms);
 s.day=!realSky.c1;s.skyClock=realSky.clock;s.skyRise=realSky.rawRise;s.skySet=realSky.rawSet;s.door=door[view];s.connected=m.connected;s.azErr=z.err||s.azBad;
 s.azRead=!m.sw.az?'OFF':(z.err||n(s.u,0)+' V')+'|'+(s.az?n(s.zuI,2)+' A':z.err?'LOCK':Math.ceil(z.wait)+' s');
 s.dcVout=s.zu?(s.link&&s.n?s.batV:13.8):0;
}
function device(id,short){
 let m=sim.m,s=sim.s,w=m.sw,d=get(id),t=m.trips[id],val=active(id),a=id in w?w[id]:val;
 const text=t?'RESET':id==='meter'?'PAGE':id==='ta'?'Menu':id==='spd'?(val?'OK':'Fault'):id==='bat'?s.n+' / 4':id==='k1'||id==='k2'?(s['closed'+id[1]]?'Closed':'Open'):a?(id==='zu'&&!val?(m.f.charger?'Fault':'No power'):id==='az'&&!val?(s.azIn?'Wait':'No power'):'ON'):'OFF';
 return '<div class="dev" title="'+d[2]+'">'+btn('info-'+id,d[0],'id')+'<span class="desc">'+(t?d[1]+' · '+t:short||d[1])+'</span>'+(['d1','d2'].includes(id)?btn('test'+id[1],'T','test'):'')+btn(id,text,'state '+(t||id==='spd'&&!val?'red':val?'on':a?'gold':''))+'</div>'
}
function c1Controls(last){
 const manual=astro.save().manual[0],one=(cmd,label,on)=>btn(cmd,label,'grow mini '+(on?'act':'outline')).replace('<button ','<button aria-pressed="'+on+'" ');
 return '<div class="c1row">'+one('manual','C1 on',manual===true)+one('manualOff','C1 off',manual===false)+one('auto','Auto',sim.s.mode1==='Auto')+last+'</div>'
}
function lightReason(){
 const s=sim.s,m=sim.m,f=m.f;
 const off=(id,t)=>t+' · '+(m.trips[id]||'off');
 if(!s.grid)return m.cfg.u?off('grid','Grid supply'):'No voltage';
 if(!s.meter)return off('qs','QS1');
 if(!s.ib)return off('i1','MSB-1 / QF1');
 if(!s.feeder)return off('i2','MSB-1 / QF2');
 if(!s.bus)return off('q','DB-1 / QF');
 if(!s.b1)return off('d1','QD1');
 if(!s.r1)return off('r1','QF1 lighting');
 if(s.closed1&&!s.k1)return 'KM1 welded';
 if(!s.ta)return off('r3','QF3 / TA80');
 if(!s.c1)return 'C1 · lights off';
 if(!s.k1)return 'KM1 coil open';
 return 'KM1 → QF1 · '+n(s.lampI,2)+' A'
}
function kmStatus(){
 const s=sim.s;
 return 'KM1 '+(s.closed1?'closed':'open')+' · KM2 '+(s.closed2?'closed':'open')
}
function chargeStatus(){
 const list=sim.units,bat=list.filter(u=>u.source==='Battery').length,zu=list.filter(u=>u.zu).length;
 return 'Chargers on '+zu+'/'+list.length+' · on battery '+bat+'/'+list.length
}
let previewState='';
function livePreview(){
 const s=sim.s,preview=$('lightMini'),box=$('lampInfo'),key=[s.lights,s.day,s.skyClock?.slice(0,5),sim.count,fromPlan()].join();
 const warn=!!(s.lights!==s.c1||!s.ta||s.k1!==s.closed1||s.k2!==s.closed2||s.cmd2!==s.k2||s.closed2&&!s.line);
 box.className=warn?'blocked':s.lights?'glowing':'';
 put('lampInfo','<b>'+(s.lights?'Lights · P1 & P2':'Lights off')+' · '+(s.day?'day':'night')+'</b><span>'+lightReason()+'</span><span>'+kmStatus()+'</span><span>'+chargeStatus()+'</span>');
 if(key===previewState)return;
 previewState=key;
 const w=worlds.station;
 if(!renderer||!w){
   const image=new Image()
   image.onload=()=>{if(key===previewState){preview.hidden=false;preview.dataset.lit=String(s.lights);preview.getContext('2d').drawImage(image,0,0,336,196)}}
   image.src=assets[photoKey(s)];return
 }
 const c=w.camera,before=c.clone(),pose=w.lamps;
 try{
   renderer.setSize(336,196,false);
   c.position.copy(pose.position);c.position.z*=w.dir;const t=pose.target.clone();t.z*=w.dir;c.lookAt(t);c.aspect=336/196;c.fov=w.baseFov;c.updateProjectionMatrix();
   w.update({...s,...positions3D(),shot:'lamps',cableView:false,units:sim.units,index:sim.index});
   renderer.render(w.scene,c);
   preview.getContext('2d').drawImage(canvas,0,0,preview.width,preview.height);
   preview.dataset.lit=String(w.scene.getObjectByName('platform-2-led').userData.lit)
 }finally{c.copy(before)}
}
function standViews(){
 if(!fromPlan())return '';
 const at=stationAngle,k=sim.index;
 const options=[['fullStand','Unit'],['front','Front'],['solar','Panel']];
 const choice=options.map(([a,t])=>btn(a,t,'mini grow '+((a===at||a==='fullStand'&&at==='stand')?'act':'outline'))).join('');
 return sec('VP-01A · #'+(k+1),chip('Platform 2'))+
   flex(choice)+(at==='solar'||at==='front'?'<div class="row mt">'+sim.units.map((u,i)=>btn((at==='solar'?'pv-':'face-')+i,'#'+(i+1),'grow mini '+(sim.index===i?'sel':'outline'))).join('')+'</div>':'')
}
function panelAside(){
 const u=sim.s;
 return standViews()+
  '<p class="sub mt">The solar panel slopes toward the forest, with its higher edge facing the tracks.</p>'+
  block(kv('Model tilt','24° · illustrative')+kv('Validator supply',u.vpower?u.source:'No power')+kv('AC charger',u.zu?'On':'Off')+kv('Battery current',(u.batI>0?'+':'')+n(u.batI,2)+' A'))+
  '<p class="sub mt">The VP-01A was originally self-powered. The converted unit charges from QF2 via its own charger. Solar generation is excluded.</p>'+
  flex(btn('fullStand','View unit','act grow')+btn('hatch',(openUnits[sim.index]?'Close':'Open')+' door','outline grow'))+btn('view-diagram','Circuit diagram','wide outline mt','diagram')
}
function hatchTools(){
 const k=sim.index,u=sim.units[k],opened=openUnits[k];
 return block(sec(unitName(),chip(u.valid?u.source:'Offline',u.valid?u.zu?'on':'gold':'red'))+
    flex(btn('hatch',(opened?'Close':'Open')+' door','act grow')+btn('view-load','Close-up','outline grow'))+
    kv('Charger #'+(k+1),u.zu?n(u.ampsOut,1)+' A':u.azIn&&u.sw.az&&!u.az&&!u.azErr?'Waiting '+Math.ceil(u.azWait)+' s':'Off')+
    kv('Local battery · '+n(u.percent,1)+' %',(u.batI>0?'+':'')+n(u.batI,2)+' A')+
    (opened?'<p class="sub">The bay contains the incomer, AZM, socket, charger, DC breaker and four battery blocks. Select the bay to operate them.</p>':''))
}

function relayMini(){
 let s=sim.s;
 return block('<div class="sectionhead"><b>TA80 · C1</b>'+chip(s.ta?s.mode1:'No power',s.ta?s.mode1==='Auto'?'on':'gold':'')+'</div>'+
 kv(s.ta?(s.c1?'15–18 → KM1':'15–16 → KM2'):'No line at 15',s.clock.slice(0,5))+
 kv('Sunrise / sunset',s.rise+' / '+s.set)+
 c1Controls(btn('view-astro','TA80','outline grow mini')))
}
function lightBlock(){let s=sim.s;return '<div class="sectionhead"><b>Floodlights · 20 W</b>'+chip(s.lights?'On':'Off',s.lights?'on':'')+'</div>'+[1,2].map(j=>kv('Platform '+j+' · '+sim.m.cfg['n'+j]+' units',s['light'+j]+' W')).join('')+(s.overloadW?kv('Overload',s.overloadW+' W'):'')+kv('QF1 total',s.lightW+' W')+kv('KM1 / KM2',(s.closed1?'I':'0')+' / '+(s.closed2?'I':'0'))+kv('Units',chargeStatus())+((s.c1!==s.lights||!s.ta||s.k1!==s.closed1)?'<p class="failedLine">'+lightReason()+'</p>':'')}
function battery(){
 let m=sim.m,s=sim.s,h=s.n*m.cfg.ah*Math.max(0,m.soc-m.cfg.cut)/100/Math.max(.01,Math.abs(s.batI));
 return block('<div class="sectionhead"><b>Battery · '+n(s.percent,1)+' %</b>'+chip(m.protect?'Protected':s.charge?'Charging':s.batI<0?'Discharging':'Idle',m.protect?'red':s.charge?'on':'gold')+'</div><div class="tinyline"><i style="width:'+s.percent+'%"></i></div>'+
 kv('Battery · '+s.n+' × '+m.cfg.ah+' Ah',n(s.batV,2)+' V')+kv('Connected',s.n*m.cfg.ah+' Ah')+kv('Battery current',(s.batI>0?'+':'')+n(s.batI,2)+' A')+(s.batI<0?kv('Est. to cutoff','≈ '+n(h,1)+' h'):'')+
 flex(m.connected.map((on,i)=>btn('b'+i,'#'+(i+1),'outline grow mini '+(on?'on':''))).join('')))
}
function validator(){
 let s=sim.s,m=sim.m;
 return '<div class="sectionhead"><b>'+unitName()+'</b>'+chip(s.valid?s.source:s.vpower?'Starting':'Off',!s.vpower?'red':s.source==='Battery'?'gold':'on')+'</div>'+kv('DC supply',n(s.dcV,2)+' V')+kv('Reader',s.valid?'Ready':s.vpower?'Starting':'No power')
}
function aside(){
 let s=sim.s,m=sim.m,z=m.az,t='';
 const trip=Object.keys(m.trips),fl=Object.keys(m.f).filter(k=>m.f[k]);if(trip.length||fl.length)t+=btn('faults',trip.length?'Tripped · '+trip.length:'Active faults · '+fl.length,'wide red mini','warn');

 if(fixed())return t+sec('Pinewood',chip(s.day?'Day':'Night'))+relayMini()+lightBlock()+kv('Status',lightReason())+
  block(sec('Battery banks')+sim.units.map((u,i)=>'<button data-a="unit'+i+'" class="unitGauge"><b>#'+(i+1)+'</b><meter value="'+u.percent+'" max="100"></meter><span>'+n(u.percent,1)+'%</span><b>'+(u.batI>0?'+':'')+n(u.batI,2)+' A</b></button>').join(''))+
  flex(btn('view-plan','Validator plan')+btn('layout','Custom layout'))+'<p class="sub mt">Fixed view of the standard layout. Live readings follow your settings. Outdoor orbit requires WebGL 2.</p>';
 if(view==='station'){
   if(stationAngle==='solar')return panelAside();
   if(['fleet','stand','front'].includes(stationAngle))return standViews()+hatchTools()+stationsAside();
   if(['lamps','flood'].includes(stationAngle))return t+sec('Pole lights',chip(s.day?'Day':'Night'))+relayMini()+lightBlock()+kv('Status',lightReason())+flex(btn('flood','20 W floodlight','outline grow mt')+btn('lamps','Both platforms','outline grow mt'))+'<p class="sub mt">Only pole-mounted floodlights are on this circuit. The ticket office lights operate manually. The number of pole lights is illustrative.</p>'+btn('view-astro','TA80 settings','act wide mt','clock')+flex(btn('view-board','DB-1','outline grow mt')+btn('view-diagram','Circuit','outline grow mt'))+block(validator());
   if(wireModes.includes(stationAngle)){
     const pick=Array.from({length:sim.count},(_,i)=>btn('box-'+i,'#'+(i+1),'grow mini '+(sim.index===i?'act':'outline'))).join('');
     return t+sec('QF2 route',chip(s.line?s.u+' V':'No power',s.line?'on':''))+
       '<p class="sub">The cable runs from DB-1 in a conduit along the edge of Platform 2. A branch from each junction box runs under the slab to its validator.</p>'+
       flex(btn('feedPost','From board','outline grow')+btn('cable','Junction box','outline grow')+btn('below','Under slab','outline grow'))+
       caption('Junction boxes')+flex(pick)+
       btn('wire',showWire?'Hide cable':'Show cable','act wide mt')+
       block(kv('JB-'+(sim.index+1)+' → unit #'+(sim.index+1),fromPlan()?atPole(sim.index):'Custom')+kv('Cable','AVVG-Png(A)-LS 3×6')+kv('Local QF1',s.azIn?'Live':'No power')+kv('Reader',s.vpower?s.source:'Off')+btn('inside','Open bay','outline wide mt'))+
       relayMini()+device('r2','C10 · validator supply')+'<p class="sub">Concealed sections and supports are illustrative. Cable color indicates the supply state.</p>'
   }
   if(['desk','windows'].includes(stationAngle))return t+sec('Ticket office · Platform 1')+
      '<p class="sub">Platform 1 validators have a continuous supply from the ticket office. They and the manually switched office lights are shown for context. The TA80 controls only the pole lights.</p>'+
      flex(btn('desk','Ticket office','outline grow')+btn('windows','Ticket windows','outline grow'))+
      btn('wide','Both platforms','outline wide mt')+relayMini()+lightBlock();
   if(showRoutes&&stationAngle==='near'&&canvas.clientWidth<590)t+='<div class="routeSmall">'+routeCards()+'</div>';
   t+=sec(stationAngle==='near'?'Platform 2':'Both platforms',chip(s.day?'Day':'Night',s.day?'on':''))+'<p class="sub">DB-1 supplies both platforms’ lights and the chargers on Platform 2.</p>'+flex(btn('near','Boards','act grow','board')+btn('view-diagram','Circuit','outline grow','diagram'))+flex(btn('plan','Validator plan','outline grow mt mini')+btn('fleet','Units in 3D','outline grow mt mini'))+device('grid',n(s.u,0)+' V · 125 A')+relayMini()+lightBlock()+flex(btn('lamps','Floodlights','outline grow','lights')+btn('cable','QF2 route','outline grow'))+block(validator())+''
 }else if(view==='input'){
   t+=sec('MSB-1',chip(s.ib?'Bus live':'No power',s.ib?'on':''))+'<p class="sub">Supply and energy metering</p>'+device('grid','Grid · 125 A')+Kal.groups.input.map((id,i)=>device(id,['32 A · 2P · main','440 V · 20 / 40 kA','5(100) A · 230 V','C32 · 1P · main','C25 · 1P → DB-1','C25 · 1P · spare'][i])).join('')+block('<b>CE208 · '+(s.meter?s.meterText+' '+s.meterUnit:'display off')+'</b>'+kv('Energy',n(m.wh/1000,4)+' kWh')+kv('Load current',n(s.amp,2)+' A')+kv('Active power',n(s.watts,1)+' W')+flex(btn('meter','Page','outline grow')+btn('meterPage','Readings','outline grow')))+btn('view-board','Open DB-1 →','outline wide')
 }else if(view==='board'){
   t+=sec('DB-1',chip(s.bus?'Live':'No power',s.bus?'on':''))+caption('Incoming supply and control')+device('q','C20 · 1P · main')+device('r3','C6 · 1P → TA80')+device('ta','16 A · '+s.mode1+' · C1 '+(s.c1?'I':'0'))+caption('Lighting · '+n(s.lampI,2)+' A')+device('d1','C16 · 30 mA → KM1')+device('k1','16 A → QF1')+device('r1','C16 · 1P · lighting')+caption(qty()+' · '+n(s.branchI,2)+' A')+device('d2','C16 · 30 mA → KM2')+device('k2','16 A → QF2')+device('r2','C10 · 1P · Chargers × '+sim.count)+btn('view-diagram','Chargers & batteries by unit','outline wide mini mt','chart')+c1Controls(btn('lamps','Poles','outline grow mini'))+btn('leaks','Leakage · QD1 and QD2','outline wide mt')+'<p class="sub mt">Click a lever to switch it. T tests the RCBO. The TA80 controls KM1 and KM2.</p>'
 }else if(view==='load'){
   t+=picker()+validator()+btn('inside','Show bay on platform','outline wide mini mt','station')+caption('Local charger and battery')+btn('view-diagram','Shared feeder · '+qty(),'outline wide mini','chart')+device('vq')+device('az','40 A · '+(!s.azIn?'No power':z.err||(!s.az&&m.sw.az?Math.ceil(z.wait)+' s':n(s.u,0)+' V')))+device('zu','12 V · '+m.cfg.amps+' A · '+s.phase+' · '+n(s.ampsOut,1)+' A')+device('dc','40 A · 2P ↔ battery')+device('val','12 V · '+m.cfg.load+' W*')+battery()+kv('Cards accepted',m.scans)+flex(btn('azSet','AZM settings','outline grow')+btn('settings','Settings','outline grow'))
 }else if(view==='diagram'){
   const f=Kal.flow(sim),u=f.units[sim.index],coils=[1,2].map(k=>{
     const on=s['k'+k],jam=s['closed'+k]!==on,fail=jam||s['cmd'+k]&&!on;
     return '<div class="coilRow"><b>KM'+k+'</b><span>'+(!on&&s['cmd'+k]?'Open coil':on?'Coil on':'Coil off')+'</span>'+chip(jam?'Welded':s['closed'+k]?'Closed':'Open',fail?'red':on?'on':'')+'</div>'
   }).join('');
   t+=sec('Control',btn('grid',m.trips.grid?'Reset supply':s.grid?'Grid · '+s.u+' V':'Grid on',s.grid?'mini on':'mini outline','power'))+
    relayMini()+coils+kv('Pole lights',s.lights?'P1 & P2 · '+n(s.lampI,2)+' A':'Off')+
    ((s.c1!==s.lights||!s.ta||s.k1!==s.closed1)?'<p class="failedLine">'+lightReason()+'</p>':'')+
    caption('QF2 feeder · '+qty())+picker()+
    kv('Feeder current',n(s.branchI,3)+' A')+
    kv('Unit input #'+(sim.index+1),n(u.vq,3)+' A')+
    kv('Charger output',s.zu?n(u.output,2)+' A':s.azIn&&m.sw.az&&!s.az?z.err||'Starting '+Math.ceil(z.wait)+' s':'Off')+
    kv('Battery · '+n(s.percent,1)+' %',(s.batI>0?'+':'')+n(s.batI,2)+' A')+
    kv('Reader',s.vpower?s.source+' · '+n(u.val,2)+' A':'No power')+
    flex(btn('view-load','3D bay','act grow mini mt','load')+btn('chargerFail',m.f.charger?'Restore charger':'Fail charger #'+(sim.index+1),m.f.charger?'red grow mini mt':'outline grow mini mt'))+
    
    flex(btn('faults','Faults','outline grow mini mt','warn')+btn('settings','Settings','outline grow mini mt','gear'))
 }
 return t
}

const liveDiagram=makeLiveDiagram($('diagram'));
function refresh(force=false){
 liveStatus();const m=sim.m,s=sim.s,z=m.az;
 const dt=local(sim.ms),zone=astro.zoneLabel(sim.ms);put('time',dt.slice(11,19));put('date',dt.slice(8,10)+'.'+dt.slice(5,7)+'.'+dt.slice(0,4)+' · '+zone);
 put('pause',ico(paused?'play':'pause'));$('pause').title=paused?'Resume':'Pause';
 const sync=live&&!paused&&speed===1&&!astro.save().shift;
 const syncBtn=document.querySelector('#head [data-a="now"]');
 syncBtn.classList.toggle('sel',sync);
 syncBtn.lastChild.nodeValue=sync?'Now · '+zone:'Now';
 syncBtn.title=(sync?'Synced with Windows':'Sync TA80 and simulation clocks with Windows')+' · '+zone;
 let faults=sim.units.some(warned)||Object.values(m.f).some(Boolean)||Object.keys(m.trips).length||m.leaks.some(Boolean);
 $('faults').classList.toggle('alert',!!faults);
 if(view!=='astro')put('side',aside());else{livePreview();astro.playback(speed,paused)}if(activeDlg==='plan')put('mapLive',stationPlan());
 if(view==='diagram')liveDiagram.update(sim);
 if(fixed())previewPlatform();
 if(world){
   render(force);
   const canLabel=canvas.clientWidth>=660&&canvas.clientHeight>=356;
   $('viewport').classList.toggle('vpView',view==='station'&&['stand','front','solar'].includes(stationAngle));
   const tags=btn('lineList','All feeders','')+(canLabel?btn('labels','Labels',eligible()&&!$('leader').hidden?'sel':''):'');
   put('viewTools',view==='station'?[['wide','Overview'],['stationAll','Full station'],['near','Boards'],['desk','Ticket office'],['fleet','Units'],...(fromPlan()?[['fullStand','VP-01A']]:[]),['lamps','Lights'],['flood','Pole'],['cable','Cable']].map(([id,t])=>btn(id,t,id===stationAngle||id==='fullStand'&&['stand','front','solar'].includes(stationAngle)||id==='cable'&&wireModes.includes(stationAngle)||id==='desk'&&stationAngle==='windows'?'sel':'')).join('')+(['fleet','stand','front'].includes(stationAngle)?btn('hatch',(openUnits[sim.index]?'Close':'Open')+' #'+(sim.index+1),'sel'):'')+(stationAngle==='near'&&canvas.clientWidth>=590?btn('routes','Labels',showRoutes?'sel':''):'')+btn('lineList','All feeders',''):view==='load'?btn('azSet','AZM','')+tags:btn('door',door[view]?'Close door':'Open door','sel')+btn('focus',focus?'Full board':'Devices','')+btn(view==='board'?'leaks':'meterPage',view==='board'?'Test QD':'Meter','')+tags);
   put('hint',eligible()&&!$('leader').hidden?'Select a label for device details':view==='station'?(wireModes.includes(stationAngle)?(showWire?(s.line?'Teal · QF2 live':'Orange · QF2 off'):'Choose a box number or show the cable'):stationAngle==='solar'?'Forest side · VP-01A #'+(sim.index+1):['fleet','stand','front'].includes(stationAngle)?'Select a unit for a close-up cutaway':['flood','lamps'].includes(stationAngle)?kmStatus()+' · '+(s.lights?'Lights on both platforms':'Lights off'):['windows','desk'].includes(stationAngle)?'Ticket office and equipment are for display only':stationAngle==='wide'?'Platform 1 on the left   ·   Platform 2 on the right   ·   Looking outbound':!$('routes').hidden?'Select a label to open its equipment':'Select a board or validator · Drag to rotate · Scroll to zoom'):view==='load'?'Select a battery to disconnect the block':'Click a device · Left drag to rotate · Right drag to pan · Scroll to zoom');
 }
 const card=(a,i,t,v,x,c)=>btn(a,ico(i)+'<div><small>'+t+'</small><b>'+v+'</b><small>'+x+'</small></div>',c);
 put('meters',card('view-input','power','DB-1 input',(s.bus?s.u:0)+' V',n(s.amp,2)+' A · '+n(s.watts/1000,3)+' kW',s.bus?'live':'')+
 card('lamps','lights','Lighting',s.lights?'On':'Off','KM1 · '+n(s.lampI,2)+' A',s.lights?'energy':'')+
 card('view-load','chart','Charger #'+(sim.index+1),s.zu?n(s.ampsOut,1)+' A':s.azIn&&m.sw.az&&!s.az?(z.err||'Starting '+Math.ceil(z.wait)+' s'):'Off','KM2 · '+(s.closed2?'closed':'open'),s.zu?'live':'')+
 card('settings','bat','Battery #'+(sim.index+1)+' · '+s.n+'/4',n(m.soc,1)+' %',(s.batI>0?'+':'')+n(s.batI,2)+' A · '+n(s.batV,1)+' V',s.charge?'live':'energy')+
 '<div class="readState '+(s.valid?'live':'')+'">'+ico('load')+'<div><small>'+unitName()+'</small><b>'+(s.valid?s.source:s.vpower?'Starting':'Offline')+'</b><small>'+(s.valid?'Ready · '+n(s.dcV,2)+' V':'Not ready')+'</small></div></div>');
 const e=m.log[0];put('recent',ico('log')+'<span>'+(e?dateAt(e.ms)+'  ·  '+esc(e.msg):'No events')+'</span><strong>Event log →</strong>');
 if(activeDlg==='leaks'||activeDlg==='faults')showTrips();
 if(activeDlg==='meterPage')put('meterNow',meterInfo());
 if(activeDlg==='time')put('clockReadback',clockReadings());
}
const faultsList={supply:'Supply short · 125 A',shortI:'Short after QF1 · C32',reserve:'Spare QF3 short · C25',cable:'Cable short after QF2 · C25',shortB:'DB-1 bus short · C20',ctrl:'Control short · QF3 C6',short1:'Lighting short · QF1 C16',short2:'Feeder short · QF2 C10',shortV:'Short after local QF1 · C10',shortD:'Charger short · DC 40 A',shortD1:'Short between QD1 and KM1 · C16',shortD2:'Short between QD2 and KM2 · C16',over:'Lighting overload +4.5 kW',coil1:'KM1 coil open',coil2:'KM2 coil open',weld1:'KM1 welded',weld2:'KM2 welded',charger:'Charger failure',spd:'SPD worn out'};
const dialog=$('dialog');
function panel(id,title,html,big=false){activeDlg=id;if(id!=='orig')scanFit=null;dialog.classList.toggle('scanDialog',id==='orig');dialog.classList.toggle('printable',id==='lines');$('dtitle').textContent=title;$('dbody').innerHTML=html;dialog.classList.toggle('big',big);if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
function close(){dialog.close();activeDlg='';scanFit=null}
dialog.addEventListener('close',()=>{if(!dialog.open)activeDlg=''});
dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()}});
function showTrips(){
 const m=sim.m,s=sim.s,t=Object.keys(m.trips);
 put('trips',t.length?t.map(id=>'<div class="row"><b class="danger">'+unitCaption(id)+' · '+m.trips[id]+'</b>'+btn(id,'Reset → 0')+'</div>').join(''):'<p class="sub">No tripped devices</p>');
 for(let i=0;i<2;i++){
  const id='d'+(i+1),fed=m.after[i]?(i?s.line:s.lights):(i?s.b2:s.b1);
  put('out'+i,chip(m.trips[id]?'Tripped':m.sw[id]?'On':'Offline',m.trips[id]?'red':m.sw[id]?'on':'')+' '+(fed?'Live':'No power')+' · IΔ = '+(fed?m.leaks[i]:0)+' mA');
 }
 put('tripnote',m.log.length?esc(m.log[0].msg):'');
 put('rearms',Object.keys(Kal.ratings).filter(id=>!m.sw[id]&&!m.trips[id]).map(id=>btn(id,unitCaption(id)+' · on','outline mini')).join(''));
}
function leaks(only){
 const m=sim.m;
 const boxes=[0,1].map(i=>'<div class="block"><div class="sectionhead"><b>QD'+(i+1)+' · '+(i?qty():'lighting')+'</b>'+btn('test'+(i+1),'TEST','outline')+'</div><p id="out'+i+'"></p><label>Leakage, mA <input type="number" min="0" max="1000" step="1" value="'+m.leaks[i]+'" data-leak="'+i+'"></label><label>Location<select data-place="'+i+'"><option value="1" '+(m.after[i]?'selected':'')+'>After KM and QF</option><option value="0" '+(!m.after[i]?'selected':'')+'>Just after QD</option></select></label><div class="flex mt">'+[0,10,29,30,45].map(x=>btn('leak-'+i+'-'+x,x+'','outline grow mini')).join('')+'</div></div>').join('');
 const toggles=Object.entries(faultsList).map(([k,t])=>'<label>'+(['shortV','shortD','charger'].includes(k)?'#'+(sim.index+1)+' · ':'')+t+'<input type="checkbox" data-fault="'+k+'" '+(m.f[k]?'checked':'')+'></label>');
 panel(only?'leaks':'faults',only?'RCBO test':'Faults and protection',
 '<p class="sub">Charger failure, a short after the local QF1 and a DC short affect the selected unit only. QD2, KM2 and QF2 serve the entire feeder.</p>'+picker()+'<div class="flex">'+btn('clear','Clear faults','act')+btn('restore','Restore normal circuit')+btn('log','Event log')+'</div><div id="trips" class="mt"></div><div class="flex" id="rearms"></div><p class="sub" id="tripnote"></p>'+
 '<h3>Residual current · IΔn = 30 mA</h3><div class="split">'+boxes+'</div><p class="sub">T simulates an internal imbalance when the RCBO is powered and on. External leakage applies when the selected section is live. This model uses a 30 mA threshold. Actual trip thresholds may vary.</p>'+
 (only?btn('faults','Short circuits and other faults →'):'<h3>Short circuits</h3><div class="split">'+toggles.slice(0,12).join('')+'</div><h3>Other faults</h3><div class="split">'+toggles.slice(12).join('')+'</div><h3>Supply voltage</h3>'+flex([120,160,220,230,285].map(x=>btn('volt-'+x,x+' V','outline grow')).join(''))+'<p class="sub mt">Use 120, 160 or 285 V to test the AZM. Other devices use simplified behavior at voltage extremes.</p><p class="sub">A short trips the assigned device in the model. Actual selectivity depends on fault current and ratings. “Clear faults” leaves tripped breakers open.</p>')+
 '<p class="sub">Reset the lever to 0 and then switch it on. An unresolved fault will trip the device again when power returns.</p>');
 showTrips()
}
function meterInfo(){let m=sim.m,s=sim.s;return block(kv('Active energy A+',n(m.wh/1000,5)+' kWh')+kv('T1 · 07–23',n(m.dayWh/1000,5)+' kWh')+kv('T2 · 23–07',n((m.wh-m.dayWh)/1000,5)+' kWh')+kv('U / I',n(s.meter?s.u:0,0)+' V  /  '+n(s.amp,3)+' A')+kv('P',n(s.watts,2)+' W')+kv('Display',s.meter?s.meterText+' '+s.meterUnit:'Off'))}
function log(){panel('log','Event log',flex(btn('export','Save CSV','act')+btn('refreshLog','Refresh'))+'<p class="sub mt">Last 250 events in the selected time zone, newest first.</p>'+sim.m.log.map(e=>'<div class="event '+e.type+'"><time>'+dateAt(e.ms)+'<br>'+astro.zoneLabel(e.ms)+'</time><span>'+esc(e.msg)+'</span></div>').join(''))}
function clockReadings(){
 const r=astro.stationSky(sim.ms),s=sim.s;
 return kv(astro.zoneLabel(sim.ms)+' · '+(paused?'paused':'×'+speed),dateAt(sim.ms))+
  kv('TA80 · '+s.mode1,s.clock)+kv('Local sunrise and sunset',r.rise+' / '+r.set)+
  kv('C1 · '+(s.ta?(s.c1?'15–18':'15–16'):'no power'),s.lights?'Lights on':'Lights off')+
  kv('Contactors',kmStatus())
}
function timeDialog(){panel('time','Simulation time',block('<div id="clockReadback">'+clockReadings()+'</div>')+
 '<label>Local time in the TA80 time zone<input id="dateInput" type="datetime-local" value="'+local(sim.ms).slice(0,16)+'" min="2000-01-01T00:00" max="2099-12-31T23:59"></label>'+flex(btn('setTime','Apply','act mt')+btn('now','Sync with Windows','outline mt','clock'))+
 '<h3>Watch a transition</h3>'+flex(btn('beforeRise','1 min before sunrise','outline','sun')+btn('beforeSet','1 min before sunset','outline','moon'))+'<p class="sub mt">The clock jumps to one minute before the TA80 event. At ×10 it takes six seconds to reach the event. Enable Astro C1 and select Auto. Other programs may change the result.</p>'+
 '<h3>Advance with energy and battery calculations</h3>'+flex([1,6,12,24].map(h=>btn('advance-'+h,'+'+h+' h')).join(''))+
 '<p class="sub mt">“Day”, “Night” and manual date changes keep the current speed and skip elapsed time without updating energy. “Now” restores the current date, clock sync and ×1 speed. Sync is enabled each time you open the file.</p>')}

function numberField(id,title,value,min,max,step=1){return '<label>'+title+'<input type="number" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" required value="'+value+'"></label>'}
function settings(){
 const m=sim.m,c=m.cfg;
 panel('settings','Settings · '+unitName(),'<p><b>Local settings apply only to unit #'+(sim.index+1)+'.</b> Supply voltage, lighting load and power factor apply to the entire model.</p><p>Each reader has a configurable simulated load. <span id=bankSize></span> The number of 20 W floodlights per platform is adjustable. Ticket office floodlights are excluded.</p>'+
 '<div class="split">'+numberField('u','Supply, V',c.u,80,320)+numberField('n1','Platform 1 · floodlights',c.n1,1,24)+numberField('n2','Platform 2 · floodlights',c.n2,1,24)+numberField('load','Validator, W',c.load,1,240)+numberField('ah','Each of 4 blocks, Ah',c.ah,1,500)+numberField('soc','Charge, %',+m.soc.toFixed(2),0,100,.01)+numberField('cut','Battery cutoff, %',c.cut,1,30)+numberField('cos','Power factor',c.cos,.5,1,.01)+
 '<label>Charger current<select id="amps"><option value="20">20 A</option><option value="30">30 A</option></select></label></div>'+
 '<label>Reader connection<select id="sideDC"><option value="top">Before DC MCB, at charger output</option><option value="bottom">After DC MCB, at battery</option></select></label><p class="sub mt">Select the simulated connection point. With the DC breaker open, the first option allows the charger to supply the reader. The second allows battery power. The first is the default.</p>'+
 flex(btn('apply','Apply','act')+btn('azSet','AZM settings')+btn('time','Time')+btn('view-astro','TA80 settings')+btn('layout','Custom layout'))+
 '<h3>Session state</h3><p class="sub">'+(storeOK?'This browser saves switch positions, faults, readings and settings when local storage is enabled.':'Local storage is unavailable. Changes will be lost when you close the window.')+' The clock syncs to your computer on launch. The simulation does not run while closed.</p>'+
 flex(btn('restore','Restore circuits')+btn('reset','Reset session','outline red')));
 $('amps').value=c.amps;$('sideDC').value=c.side;
 const previewBank=()=>{
   const ah=+$('ah').value
   $('bankSize').textContent=$('ah').validity.valid?'4 × '+ah+' Ah = '+(4*ah)+' Ah installed, '+(ah*sim.s.n)+' Ah connected.':'Enter a block capacity from 1 to 500 Ah.'
 }
 $('ah').oninput=previewBank;previewBank()
}
function azSet(){
 const fields=[['Startup, s',1,500],['Maximum U, V',230,300],['Reset U>, V',225,295],['Retry after U>, s',1,500],['Delay U>, s',.1,30,.1],['Minimum U, V',140,210],['Reset U<, V',145,215],['Retry after U<, s',1,500],['Delay U<, s',.1,30,.1],['Current limit, A',1,40],['Retry after I>, s',1,500],['Delay I>, s',.1,30,.1]];
 panel('azSet',unitName()+' · AZM-40ARD','<p>The protection model follows revision 6 of the Resanta manual. Adjust the settings below to experiment.</p><div class="split">'+fields.map(([title,min,max,step],i)=>numberField('az'+i,'A'+String(i+1).padStart(2,'0')+' · '+title,sim.m.cfg.az[i],min,max,step)).join('')+'</div><p class="sub mt">The trip delay starts when voltage leaves the allowed range. Reconnection requires voltage recovery past the reset threshold and expiry of the retry delay. The manual is ambiguous about A12. The model uses it for the overcurrent delay.</p>'+flex(btn('applyAZ','Apply','act')+btn('defaultAZ','Factory defaults')+btn('faults','Test a fault')));
}
function help(){
 panel('help','Using the simulator',
 '<p><b>Pinewood, platforms 1 and 2.</b> Select “VP-01A”, then “Front” or “Panel” to inspect a validator. “Overview” shows both platforms looking outbound. In “Boards”, select the desired feeder. A colored dot indicates a live output and gray means off. “Devices” zooms in with labels. Some labels disappear when you rotate or zoom in. Drag with the left button to rotate or the right button to pan. Scroll to zoom. Click a lever to switch it. “Labels” restores the labeled view. On a small screen, use “All feeders” or “Ratings & feeders” in the top menu.</p>'+
 '<h3>1. Test the timer</h3><p>On the “TA80 timer” tab, press the yellow ▲ C1 key or the C1 button below the device. Press once for manual control and again to return to the schedule. The check mark on the right shows the active mode.</p><p>Select “Manual ON”. KM1 switches on the lights and KM2 disconnects all chargers. Repeating the command keeps the lights on. “Manual OFF” turns the lights off and restores the validator feeder. Compare KM1 and KM2 with the pole preview below the buttons. Select “Auto” for solar events. Open the lights view, click the clock and select “1 min before sunset”. After six seconds at ×10, C1 closes 15–18, KM1 energizes, the lights come on and the validators switch to battery power. At sunrise, 15–16 energizes KM2. The chargers start after the AZM delay. Select “Now” to show the current time in the TA80 time zone. To change locations, open TA80 timer → Settings. Enter the coordinates, select the standard time zone and daylight saving rule, then press Apply to TA80.</p>'+
 flex(btn('beforeSet','1 min before sunset','act')+btn('beforeRise','1 min before sunrise')+btn('view-astro','Open TA80'))+
 '<h3>2. Compare the command with the actual load</h3><p>Select “Night” and switch off QF1 C16 in DB-1. The KM1 coil stays energized while the blue indicator and floodlights go out. Switching off QF3 C6 drops both coils. Changing C1 cannot close an open breaker.</p>'+
 '<h3>3. Test protection</h3><p>Press T on either powered RCBO in the ON position. In “Faults”, enter a leakage current and location. A fault downstream of an open contactor takes effect when the branch is energized. For a short, select the section. Reset the tripped lever to 0 and switch it on. A persistent fault trips it again.</p>'+
 flex(btn('leaks','Test leakage')+btn('faults','Shorts and faults')+btn('restore','Restore circuits'))+
 '<h3>4. Validators and backup power</h3><p>Open “Validator plan” and choose a numbered unit or DB-1. Use “Edit layout” to change the number and spacing of units. Select “Restore defaults” to return to the four original units.</p><p>In “Circuit”, select a unit and click “Fail charger”. Only that unit switches to its battery. The shared QF2 disconnects every charger. In “Units”, select a number, then “Open door” and “Close-up”. The “3D bay” view shows an enlarged cutaway.</p><p>Turn off the grid and watch the battery discharge. Disconnect the battery or set the charge below cutoff. The reader stops accepting cards. It takes four simulated seconds to restart once power returns. For a longer run, click the clock and select an advance interval.</p>'+
 '<h3>5. Restore initial settings</h3><p>“Restore circuits” clears faults, resets the levers and restores 220 V. Time, programs, charge and readings are retained. A full reset under Settings restores the Bishkek preset and clears the session.</p>'+
 '<p class="sub">“Project” contains the circuit, feeder list and model limitations. This simulator is for training. Work on real equipment requires approved drawings and measurements.</p>'+btn('view-project','Open project','outline wide'))
}
const schedule=[
 ['Grid','Protected','125 A · 220 V','Existing outdoor lighting feeder → MSB-1'],
 ['MSB-1','QS1','32 A · 2P','Switch-disconnector → CE208 meter'],
 ['MSB-1','SPD','Uc 440 V','OPS1-C · In 20 kA, Imax 40 kA'],
 ['MSB-1','CE208','5(100) A · 230 V','50 Hz · terminals 1, 3, 4, 6 → QF1'],
 ['MSB-1','QF1','C32 · 1P','After CE208 → MSB-1 busbars'],
 ['MSB-1','QF2','C25 · 1P','DB-1 · AVVG-Png(A)-LS 3×6 mm²'],
 ['MSB-1','QF3','C25 · 1P','Spare, no connected load'],
 ['DB-1','QF','C20 · 1P','DB-1 busbars · green HL2 “Power”'],
 ['DB-1','QF3','C6 · 1P','TA80 and control supply'],
 ['DB-1','TA80','16 A · 230 V','C1 uses 15–18 for KM1 and 15–16 for KM2. C2 is free.'],
 ['DB-1','QD1','C16 · 30 mA','Lighting protection → KM1'],
 ['DB-1','KM1','16 A','Lighting contactor → QF1'],
 ['DB-1','QF1','C16 · 1P','Platform 1 and 2 floodlights · blue HL2'],
 ['DB-1','QD2','C16 · 30 mA','Validator feeder protection → KM2'],
 ['DB-1','KM2','16 A','Shared charger contactor → QF2'],
 ['DB-1','QF2','C10 · 1P','Validators · AVVG-Png(A)-LS 3×6 mm²'],
 ['Validator','QF1','C10 · 2P','Each unit → its own AZM-40ARD'],
 ['Validator','AZM-40ARD','40 A','Voltage and current protection → charger socket'],
 ['Validator','Socket','220 V','AZM-40ARD output → charger'],
 ['Validator','Charger','12 V · 20 / 30 A','LiFePO₄ → DC MCB · adjustable charger current'],
 ['Validator','DC MCB','40 A · 2P','+12 V and GND ↔ four batteries in parallel'],
 ['Validator','Battery','12 V · 4 blocks','4 × '+sim.m.cfg.ah+' Ah in parallel, '+(sim.s.n*sim.m.cfg.ah)+' Ah connected on unit #'+(sim.index+1)],
 ['Validator','Reader','12 V','Each reader uses its own charger or battery']];
function lineTable(){return '<div style="overflow:auto"><table class="sched"><thead><tr><th>Section</th><th>Device</th><th>Rating</th><th>Outgoing circuit</th></tr></thead><tbody>'+schedule.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
let scanFit=null;
function project(){
 panel('project','Pinewood 3D · Training model',flex(btn('plan','Validator plan','act')+btn('layout','Custom layout')+btn('view-diagram','Live circuit')+btn('help','How to use'))+
 '<h3>Ratings and outgoing circuits</h3><p>Platform 2. Supply protection is 125 A at 220 V. Cable sizes are illustrative.</p>'+lineTable()+
 '<h3>Model assumptions</h3><ul><li>DB-1 uses a C10 breaker for QF2 as a model assumption.</li><li>In the default layout, each of the four VP-01A units on Platform 2 has its own QF1, AZM relay, charger, DC breaker and four 20 Ah batteries in parallel. Each standard bank provides 80 Ah at 12 V. The four banks contain 16 batteries in total. The QF2 feeder supplies two groups on either side of the board. Cable joints and risers are approximate.</li><li>The solar panels face the forest. The 24° tilt is illustrative. This model represents the conversion to mains charging and excludes solar generation. Pole locations, platform widths, concealed wiring and terrain are approximate. KM1 supplies the pole lights on both platforms through QF1. The manually operated ticket office lights and the continuously powered validators on Platform 1 are shown for context only. The indoor indicator lamps mirror the circuit states.</li><li>The TA80 defaults to the Bishkek preset (42.8746° N, 74.5698° E, UTC+6). The assumed wiring is C1 terminals 15–18 to KM1 and 15–16 to KM2, with C2 unused. Calculated sunrise and sunset times may differ from the device firmware.</li><li>The example uses ten 20 W lamps per platform, 400 W in total. The 45 W electronics load, 20 A charger current, 5% cutoff and reader connection point are adjustable. Connected batteries share a state of charge. The charger uses approximate CC/CV stages and 90% efficiency. Temperature, cell imbalance and startup transients are excluded. Card taps are simulated locally.</li><li>The CE208 integrates active power. Energy starts at zero. T1 and T2 are illustrative and the display pages are simplified. The AZM uses numerical thresholds and delays. The SPD indicator shows degradation. Communications, transient surges and insulation testing are outside the model.</li><li>For short circuits, the model assumes enough fault current to trip the selected protective device. Thermal trip times are approximate. Residual current is compared with a 30 mA threshold. The model cannot predict actual selectivity, cable impedance or installation performance during a fault.</li></ul>'+
 '<details><summary>Three.js r155 · MIT license</summary><pre style="white-space:pre-wrap">'+esc(assets.license)+'</pre></details>',true)
}
function inspect(id){
 let s=sim.s,m=sim.m;
 const g=Object.keys(Kal.groups).find(g=>Kal.groups[g].includes(id)),k=get(id);
 let rows=schedule.filter(r=>r[0]===Kal.names[g]&&r[1]===k[0]);
 const d={i2:'MSB-1 to DB-1 feeder. AVVG-Png(A)-LS 3×6 mm².',r1:'20 W floodlights on both platforms. The cable type and size are unspecified.',meter:'Rated 5(100) A, 230 V, 50 Hz. Terminals 1, 3, 4, 6. Feeds QF1 C32.',k1:'TA80 C1 via 15–18. QD1 → KM1 → QF1 → outdoor lights.',k2:'TA80 C1 via 15–16. QD2 → KM2 → QF2 → each validator QF1.',ta:'Channel C1 switches between the lighting and charger coils. C2 has no load.',grid:'External supply from the lighting network. Supply protection is rated at 125 A.',lights:'Existing outdoor lighting circuit via QD1, KM1 and QF1 in DB-1.',spd:'IEK OPS1-C SPD. Uc 440 V, In 20 kA, Imax 40 kA. The model displays the condition indicator.',zu:'Set the current limit to 20 or 30 A. Stages include CC, CV and float.',bat:'Four LiFePO₄ blocks. Select a block number to disconnect it.',val:'The simulated reader accepts cards when powered and fully started.'};
 panel('info',unitCaption(id),' <p>'+k[2]+'</p>'+block(kv('Rating / type',(id==='val'?'12 V · '+m.cfg.load+' W in model':k[1]))+(s.curr[id]!==undefined?kv('Current',n(s.curr[id],3)+' A'):'')+kv('Status',m.trips[id]||((id==='k1'||id==='k2')?(s[id]?'Coil energized':'Coil off'):(active(id)?'Active':'Inactive')))+(rows.length?'<p>'+rows[0][3]+'</p>':'')+(d[id]?'<p>'+d[id]+'</p>':''))+
 flex((id in m.sw?btn('do-'+id,m.trips[id]?'Reset':m.sw[id]?'Switch off':'Switch on','act'):'')+(['d1','d2'].includes(id)?btn('leaks','Test and leakage'):'')+(id==='ta'?btn('view-astro','Configure'):'')+(id==='az'?btn('azSet','Settings'):'')+btn('lineList','All feeders')+btn('faults','Faults')))
}

function setSpeed(k){speed=+k;$('speed').value=String(speed);lastTick=performance.now()}
function jump(a){
 let t=sim.ms,rate=speed;
 const preview=['beforeRise','beforeSet','checkRise','checkSet'].includes(a);
 if(a==='now'){t=Date.now();rate=1}
 else{
   const day=local(sim.ms).slice(0,10);
   if(a==='setTime'){
     const input=$('dateInput');
     if(!input.reportValidity()||!input.value)return;
     t=astro.fromWall(Date.parse(input.value+'Z'),sim.ms);
     if(!Number.isFinite(t)){
       input.setCustomValidity('This local time is skipped when clocks move forward. Choose another time.');
       input.reportValidity();input.setCustomValidity('');return
     }
   }
   else if(a==='day'||a==='night')t=astro.fromWall(Date.parse(day+'T'+(a==='day'?'12':'23')+':00:00Z'),sim.ms);
   else if(preview){
     const edge=astro.solarTime(a.endsWith('Rise')?'rise':'set');
     if(edge==null){close();toast('No event at these coordinates on this date.');return}
     t=edge-60000;rate=10
   }
 }
 if(!Number.isFinite(t))return;
 close();paused=false;live=a==='now';setSpeed(rate);
 sim.ms=t;sim.clearScans();astro.seek(t,sim.s.ta,live);
 if(live)astro.sync();else sim.compute(0);
 sim.note(a==='now'?'Synced with Windows':'Simulation time set');
 if(a==='beforeSet'||a==='beforeRise'){stationAngle='lamps';change('station')}
 if(sim.s.mode1!=='Auto'&&a!=='now')toast('C1 · '+sim.s.mode1+'. Select “Auto” for solar events.')
 else if(preview&&!astro.save().astro[0])toast('Astro C1 is off. Enable it in TA80 settings.');
 else if(preview&&!sim.s.ta)toast('TA80 has no power. Check the incomer and QF3.');
 else if(preview&&astro.save().programs.some(p=>p.k===0))toast('Check the C1 commands under “Programs”.');
 lastTick=performance.now()
}
function resetCircuit(){
 const m=sim.m,d=Kal.fresh();Object.assign(m,{sw:d.sw,trips:{},heat:{},f:{},leaks:[0,0],connected:d.connected,az:d.az,after:[true,true]});m.cfg.u=220;sim.restoreUnits();sim.note('Normal switch positions restored');sim.compute(0)
}
function changeLeak(i,val){
 const m=sim.m;m.leaks[i]=Math.min(1000,Math.max(0,Math.round(Number(val)||0)));const f=document.querySelector('[data-leak="'+i+'"]');if(f)f.value=m.leaks[i];sim.note('QD'+(+i+1)+' · set '+m.leaks[i]+' mA');sim.compute(0)
}
function act(a){
 const m=sim.m,s=sim.s;
 if(!a)return;
 if(a.startsWith('see-')){if(fromPlan()){sim.select(+a.split('-')[1]);close();stationAngle='stand';change('station')}else toast('Restore the default layout to open this unit.')}
 else if(a.startsWith('visit-')){sim.select(+a.split('-')[1]);stationAngle='stand';home()}
 else if(/^unit[0-9]+$/.test(a)){sim.select(+a.slice(4));legendOn=true;close();change('load')}
 else if(a.startsWith('choose-')){sim.select(+a.split('-')[1]);renderKey='';pendingLabels='';if(activeDlg==='faults'||activeDlg==='leaks')leaks(activeDlg==='leaks')}
 else if(a.startsWith('pv-')||a.startsWith('face-')){if(!fromPlan())return;sim.select(+a.split('-')[1]);stationAngle=a.startsWith('pv-')?'solar':'front';home()}
 else if(a.startsWith('box-')){sim.select(+a.slice(4));stationAngle=stationAngle==='below'?'below':'cable';home()}
 else if(a.startsWith('branch-')){const [,i,id]=a.split('-');sim.select(+i);return act(id)}
 else if(a==='chargerFail'){m.f.charger=!m.f.charger;sim.unitNote(m.f.charger?'Charger failure':'Charger OK');sim.compute(0)}
 else if(a.startsWith('route-')){
   const id=a.slice(6);if(id==='input'||id==='board')door[id]=true;legendOn=true;close();change(id)
 }
 else if(a.startsWith('view-')){close();change(a.slice(5))}
 else if(a.startsWith('info-'))inspect(a.slice(5));
 else if(a.startsWith('do-')){close();return act(a.slice(3))}
 else if(a.startsWith('leak-'))changeLeak(...a.split('-').slice(1));
 else if(a.startsWith('volt-')){m.cfg.u=Number(a.slice(5));sim.note('Grid · '+m.cfg.u+' V');sim.compute(0)}
 else if(a.startsWith('advance-')){close();live=false;sim.step(+a.slice(8)*3600);lastTick=performance.now();sim.note('Advanced by '+a.slice(8)+' h · calculations complete')}
 else if(['day','night','now','beforeSet','beforeRise','checkRise','checkSet','setTime'].includes(a))jump(a);
 else if(a in m.sw){sim.toggle(a);if(m.trips[a])toast(Kal.name(a)+' · '+m.trips[a])}
 else if(/^b[0-3]$/.test(a)){const i=+a[1];m.connected[i]=!m.connected[i];sim.unitNote('Battery block '+(i+1)+(m.connected[i]?' connected':' disconnected'));sim.compute(0)}
 else switch(a){
   case 'showCurrent':case 'schemePlus':case 'schemeMinus':case 'schemeFit':case 'schemeFull':liveDiagram.handle(a);break;
   case 'schemeHelp':
     panel('schemeHelp','Reading the circuit',
       '<p>Select a contact or its label. An angled blade indicates an open contact. A blade joining both dots indicates a closed contact. Two parallel pairs belong to one device. This single-line diagram omits separate N and PE paths.</p>'+
       '<h3>Voltage and current</h3><p>Green shows 220 V power, violet shows control circuits and orange shows DC. Enable “Show current” to see energy flow. On AC circuits, the dashes move from source to load without showing the 50 Hz reversals. Their speed is illustrative. Current is shown in A or mA. Live wires retain their color at zero current.</p>'+
       '<p>Showing current has no effect on supply. Select “Supply” or the button at the upper right to disconnect it. When QF3 loses power, C1 returns to 15–16. Terminal 15 is dead, so both coils drop out. C2 is free.</p>'+
       '<h3>Timer and protection</h3><p>“C1 on” turns on the lights, “C1 off” powers the charger feeder and “Auto” restores solar control. Compare coil and power contact states. Use T to test QD1 and QD2. After a trip, clear the fault, click the device to reset to 0 and click again to close it. The diagram shows post-trip currents. The moving dashes omit short-circuit currents, leakage and transients.</p>'+
       '<h3>Selecting a validator</h3><p>Select its number on QF2 to see local contacts and B1–B4. Positive battery current means charging and negative current means discharging. Select the battery to change settings, including the reader connection point. The model divides current equally among connected blocks. The charger, terminal and B1–B4 have simulated switches. Select “Expand” for a larger view and Esc to return.</p>');break;
   case 'close':close();break;
   case 'time':timeDialog();break;
   case 'pause':paused=!paused;live=false;lastTick=performance.now();break;
   case 'settings':settings();break;
   case 'apply':{
     if(![...$('dbody').querySelectorAll('input')].every(e=>e.reportValidity()))return;
     const redraw=m.cfg.n1!==+$('n1').value||m.cfg.n2!==+$('n2').value;
     for(let id of ['u','n1','n2','load','ah','cut','amps','cos'])m.cfg[id]=+$(id).value;
     m.cfg.light=20*(m.cfg.n1+m.cfg.n2);
     if(redraw&&renderer){previewState='';renewScene()}
     if($('soc').dataset.edited){m.soc=+$('soc').value;m.protect=m.soc<=m.cfg.cut}
     m.cfg.side=$('sideDC').value;sim.unitNote('Model and supply settings updated');close();sim.compute(0);break
   }
   case 'azSet':azSet();break;
   case 'applyAZ':{
     let inputs=[...$('dbody').querySelectorAll('input')];if(!inputs.every(e=>e.reportValidity()))return;
     let arr=inputs.map(e=>+e.value);if(arr[1]<=arr[2]||arr[5]>=arr[6]){let el=inputs[arr[1]<=arr[2]?2:6];el.setCustomValidity('Reset voltage must be within the operating range');el.reportValidity();for(const field of inputs)field.oninput=()=>el.setCustomValidity('');return}
     m.cfg.az=arr;m.az=Kal.fresh().az;m.az.wait=arr[0];sim.unitNote('AZM · settings saved');sim.compute(0);close();break
   }
   case 'defaultAZ':Kal.defaults.forEach((v,i)=>{$('az'+i).value=v;$('az'+i).setCustomValidity('')});break;
   case 'faults':leaks(false);break;
   case 'leaks':leaks(true);break;
   case 'clear':m.f={};m.leaks=[0,0];m.cfg.u=220;sim.clearUnitFaults();sim.note('Faults cleared · lever positions retained');sim.compute(0);leaks(activeDlg==='leaks');break;
   case 'restore':resetCircuit();close();break;
   case 'reset':panel('reset','Reset this session?','<p>This clears readings, events, modes, settings and programs. It restores C1 Auto, Bishkek coordinates and Windows sync.</p>'+flex(btn('resetOK','Reset','act')+btn('close','Cancel')));break;
   case 'resetOK':showWire=false;openUnits.fill(false);close();astro.reset();sim=new Kal.Circuit(astro,Kal.fresh(),Date.now());sim.setCount(siteN);live=true;setSpeed(1);paused=false;showRoutes=legendOn=door.input=door.board=true;sim.note('New session · Pinewood');stationAngle='wide';renewScene();change('station');break;
   case 'manual':astro.manual(1,true);break;
   case 'manualOff':astro.manual(1,false);break;
   case 'auto':astro.auto(1);break;
   case 'test1':case 'test2':sim.test(+a.at(-1));if(!dialog.open)toast(m.log[0].msg);break;
   case 'valInfo':inspect('val');break;
   case 'tap':if(!sim.tap()&&!s.scan)toast(m.log[0].msg);else toast('Access granted · card #'+m.scans);break;
   case 'input':case 'board':case 'load':change(a);break;
   case 'ta':change('astro');break;
   case 'lights':if(view==='station')inspect('lights');else{stationAngle='lamps';change('station')}break;
   case 'k1':case 'k2':case 'spd':inspect(a);break;
   case 'bat':settings();break;
   case 'door':door[view]=!door[view];focus=false;home();break;
   case 'inside':case 'hatch':
     openUnits[sim.index]=a==='inside'||!openUnits[sim.index];stationAngle='stand';
     if(view==='station')home();else change('station');break;
   case 'plan':planPanel();break;
   case 'layout':gapPanel();break;
   case 'applyGaps':case 'defaultGaps':{
     if(a==='applyGaps'){if(!applyLayout())return}
     else {sim.setCount(siteN);delete m.layout;sim.note('Default layout restored · 4 validators')}
     renderKey='';pendingLabels='';
     close();stationAngle='fleet';if(view==='station')home();else change('station');break;
   }
   case 'solar':case 'front':case 'fullStand':
     if(!fromPlan()){gapPanel();break}
     if(a==='fullStand')openUnits[sim.index]=false;
     stationAngle=a==='fullStand'?'stand':a;if(dialog.open)close();
     if(view!=='station')change('station');else home();break;
   case 'wire':showWire=!showWire;render(true);break;
   case 'cable':case 'below':case 'feedPost':if(!fromPlan()){toast('Restore the default layout to view the cable route.');gapPanel();break}
   case 'desk':case 'windows':case 'stationAll':case 'flood':case 'near':case 'wide':case 'fleet':case 'lamps':if(dialog.open)close();stationAngle=a;if(view!=='station'){close();change('station')}else home();break;
   case 'focus':door[view]=true;focus=!focus;home();if(focus){world.target.y+=view==='board'?34:12;zoom(view==='board'?.62:.80)}break;
   case 'home':focus=false;home();break;
   case 'printLines':window.print();break;
   case 'routes':showRoutes=!showRoutes;render(true);break;
   case 'lineList':lineList();break;
   case 'labels':
     if(eligible()&&!$('leader').hidden){legendOn=false;resize()}
     else{legendOn=true;focus=false;if(view!=='load')door[view]=true;home()}
     break;
   case 'zoomIn':zoom(.85);break;
   case 'zoomOut':zoom(1.16);break;
   case 'full':if(document.fullscreenElement)document.exitFullscreen();else if($('viewport').requestFullscreen)$('viewport').requestFullscreen().catch(()=>toast('Use browser full screen'));else toast('Use browser full screen');break;
   case 'meter':m.frame=(m.frame+1)%6;sim.compute(0);break;
   case 'meterPage':panel('meterPage','Energomera CE208','<div id="meterNow">'+meterInfo()+'</div><p>“Page” cycles through energy, voltage, current, power and two sample tariffs. Energy accumulates only during simulated time.</p>'+btn('meter','Next page','act'));break;
   case 'log':case 'refreshLog':log();break;
   case 'export':{
    const zone=astro.zoneLabel(sim.ms),mixed=m.log.some(e=>astro.zoneLabel(e.ms)!==zone);
    const csv='\ufeffDate and time ('+(mixed?'local with UTC offset':zone)+');Event\r\n'+m.log.slice().reverse().map(e=>local(e.ms).slice(0,19).replace('T',' ')+(mixed?' '+astro.zoneLabel(e.ms):'')+';"'+e.msg.replaceAll('"','""')+'"').join('\r\n');
    let t=document.createElement('a');t.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));t.download='Pinewood_log.csv';t.click();setTimeout(()=>URL.revokeObjectURL(t.href),2000);break
   }
   case 'help':help();break;

 }
 refresh();save()
}
document.addEventListener('click',e=>{const a=e.target.closest('[data-a]');if(a)act(a.dataset.a)});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('g[data-a]')){e.preventDefault();act(e.target.dataset.a)}});
document.addEventListener('input',e=>{if(e.target.id==='soc')e.target.dataset.edited=1});
document.addEventListener('change',e=>{
 const el=e.target,d=el.dataset,m=sim.m;
 if(el.id==='speed'){
   setSpeed(el.value);paused=false;live=false;
   const st=astro.save();
   if(speed>1){
     if(!sim.s.ta)toast('TA80 has no power. Check the incomer and QF3.');
     else if(sim.s.mode1!=='Auto')toast('C1 · '+sim.s.mode1+'. Select “Auto” to test the schedule.');
     else if(!st.astro[0])toast('Astro C1 is off. Check TA80 settings and programs.');
     else if(!sim.s.b1||!sim.s.r1||sim.m.f.coil1||sim.m.f.weld1)toast('Check the lighting circuit · QD1, KM1 and QF1.');
     else if(st.shift)toast('The TA80 clock has an offset. Press Sync on the timer to match the model.')
   }
 }
 if(d.fault){m.f[d.fault]=el.checked;sim.note((['charger','shortD','shortV'].includes(d.fault)?unitName()+' · ':'')+faultsList[d.fault]+(el.checked?' · set':' · cleared'));sim.compute(0)}
 if(d.leak!==undefined)changeLeak(d.leak,el.value);
 if(d.place!==undefined){m.after[+d.place]=el.value==='1';sim.compute(0)}
 refresh();save()
});
function tick(){
 const now=performance.now(),delta=(now-lastTick)*.001;lastTick=now;
 if(!paused){
   if(live){
     const ms=Date.now(),diff=(ms-sim.ms)/1000;
     if(diff<0||diff>86400){sim.ms=ms;sim.compute(0)}
     else sim.step(diff)
   }else sim.step(Math.min(delta,5)*speed)
 }else sim.compute(0);
 refresh()
}
window.addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden)save();else tick()});
window.Pinewood={get sim(){return sim},get world(){return world},get view(){return view},get live(){return live},astro,act,refresh,save};
change('station');setInterval(tick,250);setInterval(save,3000)
})();
