// Pinewood single-line diagram. Poles of the same device are mechanically linked.
// Keep contact pivots and current markers in the DOM between recalculations.
(function(){
'use strict';
const W=1240,H=590;
const dec=(n,d=2)=>Number(n).toFixed(d);
const amp=(i,sign=false)=>((sign&&i>0)?'+':'')+(Math.abs(i)>1e-8&&Math.abs(i)<.1?dec(i*1000,1)+' mA':dec(i)+' A');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function draw(sim){
 const m=sim.m,s=sim.s,sw=m.sw,f=Kal.flow(sim),u=f.units[sim.index],tr=m.trips;
 let bg='',wires='',nodes='',labels='';
 const rect=(x,y,w,h,cls,r=7)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" class="'+cls+'"/>';
 const t=(x,y,v,cls='',anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" class="'+cls+'">'+esc(v)+'</text>';
 const circ=(x,y,r,cls)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" class="'+cls+'"/>';
 const path=(d,cls)=>'<path d="'+d+'" class="'+cls+'"/>';
 const tone=(on,kind)=>on?kind:'dead';
 const fmt=(n)=>Number(n.toFixed(7));
 const sum=list=>list.reduce((a,b)=>a+b,0);
 const point=(x,y,on=true,kind='ac')=>{wires+=circ(x,y,4.6,'linkdot '+tone(on,kind))};
 const track=(id,d,on,amps,kind='ac')=>{
   const live=on&&Math.abs(amps)>1e-8;
   return '<g data-line="'+id+'" data-voltage="'+(+!!on)+'" data-amps="'+fmt(amps)+'" class="trace '+tone(on,kind)+(live?' running':'')+(amps<0?' backwards':'')+'"><title>'+amp(amps)+'</title>'+path(d,'rail')+path(d,'runner')+'</g>'
 };
 function wire(...args){wires+=track(...args)}
 function node(id,title,draw,cls='',action=id){
   const desc=(tr[id]?tr[id]+' • Click to reset. ':'')+title;
   nodes+='<g data-id="'+id+'" data-a="'+action+'" class="part '+cls+(tr[id]?' trip':'')+'" tabindex="0" role="button" aria-label="'+esc(desc)+'"><title>'+esc(desc)+'</title>'+draw+'</g>'
 }
 const terminal=(x,y)=>circ(x,y,3.8,'terminal');
 // Contacts run left to right in local coordinates around a fixed pivot.
 function blades(id,x,y,closed,poles,on,amps,vertical=false,kind='ac',span=34){
   const d=span/2;
   let a='<g transform="translate('+x+' '+y+')'+(vertical?' rotate(90)':'')+'">';
   const gap=poles===2?(vertical?25:22):0;
   for(let j=0;j<poles;j++){
     const off=j===0?0:gap;
     const moving=closed&&on&&Math.abs(amps)>1e-8,polar=j===0?amps:-amps;
     a+='<g data-contact="'+id+'" data-pole="'+(j+1)+'" data-closed="'+(+closed)+'" data-amps="'+fmt(polar)+'" transform="translate('+(-d)+' '+off+')" class="switch '+tone(on,kind)+(gap?' coupled':'')+(moving?' carrying':'')+(polar<0?' backwards':'')+'">';
     a+='<g class="blade">'+path('M0 0H'+span,'arm')+path('M0 0H'+span,'runner')+'</g>';
     a+=terminal(0,0)+'<g class="'+tone(on&&closed,kind)+'">'+terminal(span,0)+'</g></g>'
   }
   if(gap)a+=path('M0 0V'+gap,'tie');
   return a+'</g>'
 }
 function headDevice(id,x,name,spec,input,poles=1){
   const a=f[id],closed=sw[id],v=tr[id]?spec+' · !':spec;
   const body=rect(x-58,33,116,76,'hit')+t(x,48,name,'big')+blades(id,x,76,closed,poles,input,a)+t(x,poles===2?116:107,v,'t2');
   node(id,Kal.name(id)+' • '+spec+' • '+(closed?'Closed':'Open')+' • '+amp(a),body)
 }
 function vert(id,x,y,name,spec,input,closed,amps,poles=1,kind='ac',width=170,extra=''){
   const note=spec;
   let detail=extra||amp(amps);
   if(tr[id])detail='Reset → 0';
   let body=rect(x-32,y-34,width+7,68,'hit')+blades(id,x,y,closed,poles,input,amps,true,kind)+t(x+38,y-14,name,'big','start')+t(x+38,y+5,note,'t2','start')+t(x+38,y+24,detail,'value '+(tr[id]?'danger':tone(Math.abs(amps)>1e-8,kind)),'start');
   node(id,Kal.name(id)+' • '+spec+' • '+(closed?'Closed':'Open')+' • '+amp(amps),body)
 }
 const warning=(x,y,txt)=>{labels+=t(x,y,txt,'danger')};
 // Incoming supply and two branches. The SPD and spare can be live at zero current.
 bg+=rect(6,5,654,150,'zone')+rect(666,5,136,150,'zone')+rect(6,162,796,421,'zone')+rect(811,5,423,578,'zone local');
 bg+=t(21,25,'MSB-1   /   SUPPLY AND METERING','heading','start')+t(734,25,'DB-1','heading')+t(648,25,'AVVG-Png(A)-LS 3×6 mm²','small','end');
 const y=76;
 wire('supply','M16 76H44',m.cfg.u>0,f.grid);
 headDevice('grid',61,'Supply','125 A',m.cfg.u>0);
 wire('grid','M78 76H129',s.grid,f.grid);point(129,y,s.grid);
 wire('toQS','M129 76H182',s.grid,f.qs);
 headDevice('qs',199,'QS1','32 A · 2P',s.grid,2);
 wire('qs','M216 76H277',s.meter,f.qs);
 node('meter','CE208 • Meter display • '+s.meterText+' '+s.meterUnit,
   rect(269,34,132,76,'hit')+t(335,48,'CE208','big')+rect(277,57,116,35,'meterFace',5)+t(335,81,s.meter?amp(f.meter):'—','lcd')+t(335,107,'5(100) A','t2'));
 wire('meter','M393 76H448',s.meter,f.meter);
 headDevice('i1',465,'QF1','C32 · 1P',s.meter);
 wire('i1','M482 76H528',s.ib,f.i1);point(528,y,s.ib);
 wire('toI2','M528 76H580',s.ib,f.i2);
 headDevice('i2',597,'QF2','C25 · 1P',s.ib);
 wire('i2','M614 76H717',s.feeder,f.i2);
 headDevice('q',734,'QF','C20 · 1P',s.feeder);
 wire('spd','M129 76V133H111',s.grid,0);
 node('spd','SPD • '+(s.spd?'OK':'replace')+' • 440 V • 20 / 40 kA',
   rect(12,115,365,36,'hit')+rect(78,123,33,20,s.spd?'spdOK':'spdBad',3)+path('M80 141L108 125M78 133H56V140M46 140H66M50 145H62M54 150H58','plain')+
   t(149,139,s.spd?'SPD · 440 V · 20 / 40 kA':'SPD · fault','t2','start'));
 wire('reserve','M528 76V134H555',s.ib,0);
 node('i3','MSB-1 / QF3 • Spare, no load • 0 A',
    rect(390,114,264,38,'hit')+t(515,139,'QF3 · C25','t2','end')+blades('i3',572,134,sw.i3,1,s.ib,0)+t(607,139,tr.i3?'TRIP':'0 A','t2','start'));
 labels+=t(380,139,'Spare','small');
 wire('i3','M589 134H601',s.ib&&sw.i3,0);
 wire('q','M751 76H780V180H731',s.bus,f.q);
 labels+=t(721,138,amp(f.q),'value '+tone(f.q>0,'ac'));
 bg+=t(19,179,'DB-1','heading','start');
 wire('green','M731 180V195',s.bus,f.green);
 nodes+=circ(731,206,11,s.bus?'greenLamp':'unlit')+path('M724 199L738 213M724 213L738 199','cross')+t(750,210,'HL','t2','start');
 wire('bus-r2','M731 180H578',s.bus,f.r3+f.d1+f.d2);
 wire('bus-r1','M578 180H367',s.bus,f.r3+f.d1);
 wire('bus-control','M367 180H82',s.bus,f.r3);
 [578,367,731].forEach(x=>point(x,180,s.bus));
 // Astronomical timer. Show the terminal states, coil voltage and coil status separately.
 wire('toR3','M82 180V215',s.bus,f.r3);
 vert('r3',82,232,'QF3','C6 · 1P',s.bus,sw.r3,f.r3,1,'ac',148);
 wire('r3','M82 249V269',s.ta,f.r3);
 point(82,269,s.ta);
 wire('c1','M82 269H29V337H70V371H88',s.ta,f.c1,'control');
 wire('ta','M82 269V278',s.ta,f.ta,'control');
 bg+=rect(23,278,192,226,'clockBox',10);
 let face=t(42,305,'TA80','big','start')+t(203,301,s.ta?s.clock.slice(0,5):'No supply','value','end')+t(119,321,'A1–A2  /  16 A','t2');
 face+=track('ta-supply','M82 278V286H109',s.ta,f.ta,'control');
 // Changeover contacts use the terminal numbers on the TA80.
 for(let k=1;k<=2;k++){
   const id='c'+k,a=!!s[id],v=k===1&&s.ta,i=f[id],z=k===1?371:455;
   const common=k*10+5;
   face+=t(37,z+5,'C'+k,'big','start')+t(88,z-12,common,'pin')+t(176,z-25,common+3,'pin')+t(176,z+34,common+1,'pin');
   face+='<g transform="translate(88 '+z+')" data-contact="'+id+'" data-closed="'+(+a)+'" data-amps="'+fmt(i)+'" class="switch changeover '+tone(v,'control')+(i>0?' carrying':'')+'">';
   face+='<g class="blade">'+path('M0 0H62.64','arm')+path('M0 0H62.64','runner')+'</g>'+terminal(0,0);
   face+='<g class="'+tone(v&&a,'control')+'">'+terminal(60,-18)+'</g><g class="'+tone(v&&!a,'control')+'">'+terminal(60,18)+'</g></g>';
   if(k===2)face+=t(92,495,'C2 unused','small');
 }
 face+=t(93,415,s.ta?s.mode1:'No power','mode');
 node('ta','TA80 • Open C1 and C2 settings • '+amp(f.ta),rect(22,278,192,226,'hit')+face);
 for(let k=1;k<=2;k++){
   const z=k===1?353:389,coil=s['k'+k],on=s['cmd'+k],broken=m.f['coil'+k],i=f['coil'+k];
   wire('coil'+k,'M148 '+z+'H231',on,i,'control');
   wire('coilN'+k,'M289 '+z+'H312',coil,i,'control');
   nodes+='<g data-coil="'+k+'" data-on="'+(+coil)+'"><title>KM'+k+' • A1–A2 • '+amp(i)+'</title>'+
    rect(231,z-13,58,26,broken?'faultCoil':coil?'coilHot':'coil',3)+t(260,z+5,'KM'+k,coil?'coilText':'pin')+'</g>';
   if(broken)warning(260,z+(k===1?-20:27),'Open')
 }
 nodes+=path('M312 353V389','neutral')+t(312,340,'N','t2');
 labels+=t(261,295,'Coils','small')+t(261,313,'A1 – A2','t2');
 labels+=t(30,538,'15–18   KM1  /  lights','legend','start')+t(30,562,'15–16   KM2  /  chargers','legend','start');
 labels+=t(284,538,amp(f.coil1),'value '+tone(s.k1,'control'),'end')+t(284,562,amp(f.coil2),'value '+tone(s.k2,'control'),'end');
 // Two matching columns of power devices.
 for(let k=1;k<=2;k++){
   const x=k===1?367:578,D='d'+k,M='k'+k,R='r'+k;
   const coil=s[M],closed=s['closed'+k],supplied=s['b'+k],feed=s['feed'+k];
   wire('toD'+k,'M'+x+' 180V215',s.bus,f[D]);
   vert(D,x,232,'QD'+k,'C16 · 30 mA',s.bus,sw[D],f[D],2);
   node('test'+k,'Test QD'+k,rect(x+107,194,30,27,'testKey',12)+t(x+122,213,'T','testLetter'));
   wire(D,'M'+x+' 249V308',supplied,f[D]);
   vert(M,x,325,'KM'+k,'16 A · 2P',supplied,closed,f[M],2);
   if(m.f['weld'+k]&&!coil)warning(x+84,288,'Welded');
   wire(M,'M'+x+' 342V398',feed,f[M]);
   vert(R,x,415,'QF'+k,k===1?'C16 · 1P':'C10 · 1P',feed,sw[R],f[R]);
   labels+=t(x-27,298,'3','terminalText')+t(x+11,298,'1','terminalText')+t(x-27,360,'4','terminalText')+t(x+11,360,'2','terminalText')
 }
 wire('r1','M367 432V483',s.lights,f.r1);point(367,483,s.lights);
 wire('blue','M367 483H488V497',s.lights,f.blue);
 nodes+=circ(488,509,12,s.lights?'blueLamp':'unlit')+path('M481 502L495 516M481 516L495 502','cross')+t(488,538,'HL','t2');
 wire('lights','M367 483V495',s.lights,f.lights);
 let lamps='';
 for(let i=0;i<2;i++){
   const x=321+92*i,platform=i+1,count=m.cfg['n'+platform];
   const draw=s['light'+platform]/(Math.max(s.u,1)*m.cfg.cos);
   wire('lamp'+platform,'M367 495H'+x+'V506',s.lights,draw);
   lamps+=circ(x,516,10,s.lights?'yellowLamp':'unlit')+path('M'+(x-6)+' 510l12 12m0 -12l-12 12','cross')+
     t(x,545,'P'+platform+' × '+count,'t2')
 }
 point(367,495,s.lights);
 if(s.overloadW){wire('extra','M367 495V507',true,s.overloadW/(s.u*m.cfg.cos));lamps+=t(367,523,'!','big')}
 node('lights','20 W floodlights • platforms 1 and 2 • '+amp(f.lights)+' • open 3D view',rect(282,489,170,87,'hit')+lamps+t(368,567,dec(s.lightW,0)+' W','big'),'','lamps');
 wire('r2','M578 432V533H817',s.line,f.r2);
 labels+=t(603,485,'QF2 feeder','big','start')+t(603,507,'Chargers  '+sim.units.filter(o=>o.zu).length+' / '+sim.count+'  ·  '+amp(f.r2),'value '+tone(f.r2>0,'ac'),'start');
 labels+=t(686,562,'AVVG-Png(A)-LS 3×6 mm²','small');

 // Current in each feeder segment is the sum of currents in the remaining branches.
 bg+=t(876,28,'QF2','heading')+t(1080,28,'VALIDATOR #'+(sim.index+1),'heading');
 const N=sim.count,ys=sim.units.map((_,j)=>N===1?101:97+j*378/(N-1)),compact=N>6;
 for(let j=N-1;j>=0;j--){
   const y=ys[j],o=sim.units[j],cur=f.units[j].vq,selected=j===sim.index;
   const source=!o.vpower?'Off':o.source,fail=Object.keys(o.trips).length||Object.values(o.faults).some(Boolean);
   wire('group'+j,'M817 '+(ys[j+1]||533)+'V'+y,s.line,sum(f.units.slice(0,j+1).map(v=>v.vq)));
   point(817,y,s.line);wire('unit'+j,'M817 '+y+'H836',s.line,cur);
   const ht=N<=4?82:compact?30:62;
   let b=rect(836,y-ht/2,89,ht,'branchFace '+(fail?'bad':o.source==='Battery'?'backup':o.zu?'mains':'')+(selected?' chosen':''));
   if(compact)b+=t(880,y+5,'#'+(j+1)+' · '+(fail?'!':o.zu?'Chg.':o.vpower?'Bat.':'0'),'pin');
   else b+=t(880,y-(N<=4?21:10),'#'+(j+1)+(fail?'  !':''),'big')+t(880,y+(N<=4?4:13),fail?'Fault':source==='No power'?'No supply':source==='Mains + battery'?'AC + batt.':source,'t2')+
        t(880,y+28,N<=4?amp(cur):'','value '+tone(cur>0,'ac'));
   node('branch'+j,'Validator #'+(j+1)+' • '+source+' • '+amp(cur)+' • Battery '+dec(o.percent,1)+' %',b,'','choose-'+j)
 }
 const n=sim.index;
 wire('selected','M925 '+ys[n]+'H941V47H986V79',s.line,u.vq);
 vert('vq',986,96,'QF1','C10 · 2P',s.line,sw.vq,u.vq,2,'ac',254);
 wire('vq','M986 113V164',s.azIn,u.vq);
 vert('az',986,181,'AZM-40ARD','40 A · '+(!s.azIn?'No supply':!sw.az?'Off':s.az?'On':m.az.err||Math.ceil(m.az.wait)+' s'),s.azIn,s.az,u.zu,1,'ac',254);
 wire('az','M986 198V247',s.az,u.zu);
 vert('zu',986,264,'Charger #'+(n+1),'12 V · '+m.cfg.amps+' A',s.az,sw.zu,u.zu,1,'ac',254);
 labels+=t(1210,98,dec(s.azIn?s.u:0,0)+' V','small','end')+t(1210,269,m.f.charger?'Fault':s.zu?s.phase:'Off',m.f.charger?'danger':'small','end');
 const top=m.cfg.side==='top',hi=s.zu||s.link&&s.viewBat,lo=s.viewBat||s.link&&s.zu;
 wire('output','M986 281V315',s.zu,u.output,'dc');
 const teeY=top?315:418;
 point(986,teeY,top?hi:lo,'dc');
 wire('dc-in','M986 315V348',hi,u.dc,'dc');
 vert('dc',986,365,'DC MCB','40 A · 2P',hi,sw.dc,u.dc,2,'dc',164,amp(u.dc,true));
 wire('dc','M986 382V418',lo,u.dc,'dc');
 wire('reader-in',top?'M986 315H1159V348':'M986 418H1218V315H1159V348',top?hi:lo,u.val,'dc');
 node('val','Reader #'+(n+1)+' • '+s.source+' • '+amp(u.val),
    rect(1115,331,100,81,'hit')+blades('val',1159,365,sw.val,1,top?hi:lo,u.val,true,'dc')+
    t(1160,404,'Reader','pin'));
 labels+=t(1059,307,'12 V · '+amp(u.output),'small')+t(1215,305,amp(u.val),'small','end');
 wire('bat','M986 418V477',lo,u.bat,'dc');
 labels+='<g class="batDirection '+(Math.abs(u.bat)>0?'active':'')+'" transform="translate(986 452) rotate('+(u.bat<0?180:0)+')">'+path('M-7 -6L0 6L7 -6Z','direction')+'</g>';
 const state=s.protect?'Cutoff':u.bat>0?'Charging':u.bat<0?'Discharging':'Idle';
 node('bat','Battery #'+(n+1)+' • '+state+' • '+amp(u.bat,true)+' • Settings',
    rect(1005,431,214,44,'hit')+t(1015,447,'Bat.   '+dec(s.percent,1)+' %  ·  '+state,'pin','start')+t(1015,469,dec(s.batV)+' V    '+amp(u.bat,true),'value '+tone(u.bat!==0,'dc'),'start'));
 const xx=[962,1041,1118,1194];point(986,477,lo,'dc');
 wire('rail0','M986 477H962',lo,u.cells[0],'dc');
 for(let j=1;j<4;j++)wire('rail'+j,'M'+(j===1?986:xx[j-1])+' 477H'+xx[j],lo,sum(u.cells.slice(j)),'dc');
 for(let j=0;j<4;j++){
   const x=xx[j],cl=m.connected[j],i=u.cells[j];
   if(j===1||j===2)point(x,477,lo,'dc');
   wire('cell'+j,'M'+x+' 477V494',lo,i,'dc');
   const b=rect(x-25,484,65,90,'hit')+blades('b'+j,x,507,cl,1,lo,i,true,'dc',26)+path('M'+x+' 520v9m-13 0h26m-21 7h16','cellLine '+tone(cl&&lo,'dc'))+
    t(x,558,'B'+(j+1),'pin')+t(x,575,cl?amp(i,true):'Off','cellValue');
   node('b'+j,'Block '+(j+1)+' • '+m.cfg.ah+' Ah • '+(cl?amp(i,true):'Disconnected'),b)
 }
 labels+=t(876,563,'Validators','small');
 return bg+wires+nodes+labels
}
// Patch individual elements to retain focus and keep the animation running.
function patch(current,next){
 if(current.nodeType!==next.nodeType||current.nodeName!==next.nodeName){
   current.replaceWith(next.cloneNode(true));return
 }
 if(current.nodeType===3){if(current.nodeValue!==next.nodeValue)current.nodeValue=next.nodeValue;return}
 for(const a of next.attributes)if(current.getAttribute(a.name)!==a.value)current.setAttribute(a.name,a.value);
 if(current.attributes.length!==next.attributes.length)
   for(const a of Array.from(current.attributes))if(!next.hasAttribute(a.name))current.removeAttribute(a.name);
 const src=next.childNodes,dst=current.childNodes;
 for(let i=0;i<src.length;i++){
   if(!dst[i])current.append(src[i].cloneNode(true));
   else patch(dst[i],src[i])
 }
 while(dst.length>src.length)current.lastChild.remove()
}
window.makeLiveDiagram=function(host){
 let last='',magnify=1,show=true;
 try{show=localStorage.getItem('pinewood.flow')!=='0'}catch{}
 host.innerHTML='<div class="schemeBar"><button type="button" class="flowKey" data-a="showCurrent" aria-pressed="true"><i></i><span>Show current</span></button><span class="keys"><i></i>220 V <i></i>Control <i></i>12 V</span><button data-a="schemeHelp" title="About this diagram">?</button><div class="schemeOps"><button data-a="manual">C1 on</button><button data-a="manualOff">C1 off</button><button data-a="auto">Auto</button><button data-a="faults">Faults</button></div><div class="zoomBar"><button data-a="schemeMinus" title="Zoom out">−</button><button data-a="schemeFit" title="Fit to view">100%</button><button data-a="schemePlus" title="Zoom in">+</button><button data-a="schemeFull" title="Expand diagram">Expand</button></div></div><div class="schemeScroll"><svg xmlns="http://www.w3.org/2000/svg" class="live-svg" viewBox="0 0 '+W+' '+H+'" aria-label="Interactive single-line diagram"></svg></div>';
 const sc=host.querySelector('.schemeScroll'),svg=host.querySelector('svg'),key=host.querySelector('.flowKey'),fit=host.querySelector('[data-a=schemeFit]'),full=host.querySelector('[data-a=schemeFull]');
 function power(){
   host.classList.toggle('showFlow',show);
   key.setAttribute('aria-pressed',String(show));key.querySelector('span').textContent=show?'Current shown':'Show current';
   key.title=show?'Hide current flow without changing the power supply':'Show current flow along the lines'
 }
 function zoom(z){
   magnify=Math.min(3,Math.max(1,z));
   const x=(sc.scrollLeft+sc.clientWidth/2)/Math.max(sc.scrollWidth,1),y=(sc.scrollTop+sc.clientHeight/2)/Math.max(sc.scrollHeight,1);
   svg.style.width=(100*magnify)+'%';svg.style.height=(100*magnify)+'%';
   fit.textContent=Math.round(100*magnify)+'%';sc.scrollLeft=x*sc.scrollWidth-sc.clientWidth/2;sc.scrollTop=y*sc.scrollHeight-sc.clientHeight/2
 }
 function expand(active){document.body.classList.toggle('schemeFull',active);full.textContent=active?'Collapse':'Expand'}
 function handle(a){
   if(a==='showCurrent'){show=!show;power();try{localStorage.setItem('pinewood.flow',show?'1':'0')}catch{}}
   if(a==='schemePlus')zoom(magnify+.25);
   if(a==='schemeMinus')zoom(magnify-.25);
   if(a==='schemeFull')expand(!document.body.classList.contains('schemeFull'));
   if(a==='schemeFit'){zoom(1);sc.scrollLeft=sc.scrollTop=0}
 }
 power();
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))expand(false)});
 function update(sim){
   const manual=sim.astro.save().manual[0];
   const active=manual==null?'auto':manual?'manual':'manualOff';
   for(const b of host.querySelectorAll('.schemeOps button'))b.classList.toggle('sel',b.dataset.a===active);
   const parts=draw(sim);
   if(parts===last)return;
   if(!last||svg.dataset.units!==String(sim.count)){
     svg.innerHTML=parts;svg.dataset.units=String(sim.count)
   }else{
     const fresh=svg.cloneNode(false);fresh.innerHTML=parts;patch(svg,fresh)
   }
   last=parts
 }
 return {update,handle,exit:()=>expand(false)}
};
})();
