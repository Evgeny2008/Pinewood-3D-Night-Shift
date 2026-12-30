const {JSDOM}=require('jsdom'),fs=require('fs'),A=require('node:assert/strict')
const {createCanvas,Path2D}=require('@napi-rs/canvas')
const root=__dirname+'/'
function session(saved){
const dom=new JSDOM(fs.readFileSync(root+'shell.html','utf8'),{url:'https://example.test/#lab',runScripts:'outside-only',pretendToBeVisual:true})
const w=dom.window,d=w.document
w.ResizeObserver=class{observe(){}}
w.setInterval=()=>0;w.requestAnimationFrame=()=>0;w.Path2D=Path2D
const ce=d.createElement.bind(d);d.createElement=(n,...a)=>n==='canvas'?createCanvas(4,4):ce(n,...a)
w.HTMLCanvasElement.prototype.getContext=function(n){if(n==='2d')return createCanvas(64,64).getContext('2d');return null}
w.HTMLDialogElement.prototype.showModal=function(){this.open=true}
w.HTMLDialogElement.prototype.close=function(){this.open=false}
w.HTMLElement.prototype.scrollIntoView=()=>{}
w.assets={};w.THREE=require('./three.min.js');if(saved)w.localStorage.setItem('pinewood.lab.nightshift.1',saved)
for(let name of ['astro','model','flow','diagram','landscape','pavilion','station','panels','load','software','ui'])w.eval(fs.readFileSync(root+name+'.js','utf8')+'\n//# sourceURL='+name+'.js')
return w
}
const w=session(),p=w.Pinewood,d=w.document,$=n=>d.getElementById(n),act=p.act,v=(n,val)=>{$(n).value=val;$(n).dispatchEvent(new w.Event('input',{bubbles:true}))}
const t=n=>$('astro').shadowRoot.getElementById(n)
function match(x,y){A.equal(JSON.stringify(x),JSON.stringify(y))}
act('day');act('pause');act('settings')
const cfg={u:245,n1:24,n2:1,load:61,ah:56,cut:9,amps:30,cos:.83}
for(const [id,val] of Object.entries({...cfg,soc:0,sideDC:'bottom'}))v(id,val)
act('apply');for(let id in cfg)A.equal(p.sim.m.cfg[id],cfg[id],id);A.equal(p.sim.m.soc,0);A.equal(p.sim.m.cfg.side,'bottom');A.equal(p.sim.m.cfg.light,500)
console.log('model settings and zero state of charge OK')
for(let id of ['u','n1','n2','ah','load','cut','soc','cos']){
 act('settings');const f=$(id)
 for(let bad of ['',+f.min-1,+f.max+1]){v(id,bad);act('apply');A.ok($('dialog').open,id)}
 for(let good of [f.min,f.max]){v(id,good);A.ok(f.checkValidity(),id)}
 act('close')
}
act('azSet');v('az1',255);v('az2',255);act('applyAZ');A.ok($('dialog').open);v('az1',260);act('applyAZ');A.ok(!$('dialog').open)
for(const which of ['min','max']){
 act('azSet');let vals=[];for(let i=0;i<12;i++){const f=$('az'+i);v(f.id,f[which]);vals.push(+f.value)}
 act('applyAZ');match(p.sim.m.cfg.az,vals)
}
act('azSet');act('defaultAZ');act('applyAZ');match(p.sim.m.cfg.az,w.Kal.defaults)
console.log('boundaries and 12 AZM fields OK')
act('layout');v('unitCount',12);$('unitCount').onchange();v('gap0',2);act('applyGaps');A.ok($('dialog').open)
for(let i=0;i<11;i++)v('gap'+i,29)
act('applyGaps');A.ok($('dialog').open);for(let i=0;i<11;i++)v('gap'+i,12)
v('poleOffset',5);act('applyGaps');A.equal(p.sim.count,12);A.equal(p.sim.m.layout.offset,5);A.equal(p.sim.m.layout.values.length,11)
act('view-astro')
for(let [n,val] of Object.entries({lat:51.5,lon:-.15,zone:48,dst:1,r:-120,b:120,a1:0,a2:1}))t(n).value=val
t('settings').requestSubmit()
let a=p.astro.save();match([a.lat,a.lon,a.zone,a.dst,a.cor,a.astro],[51.5,-.15,0,1,[-120,120],[false,true]])
t('pPair').click();A.equal(p.astro.save().programs.length,2)
t('kind').value=1;t('kind').onchange();t('ch').value=1;t('pd').value='2027-01-03';t('pt').value='12:34';t('progForm').requestSubmit();A.equal(p.astro.save().programs[2].time,754)
t('kind').value=0;t('kind').onchange();for(let i=0;i<7;i++)t('d'+i).checked=false;t('progForm').requestSubmit();A.equal(p.astro.save().programs.length,3)
console.log('layout, clock settings, weekly and dated programs OK')
p.save();const saved=w.localStorage.getItem('pinewood.lab.nightshift.1'),b=session(saved)
A.equal(b.Pinewood.sim.count,12);A.equal(b.Pinewood.sim.m.cfg.ah,56);A.equal(b.Pinewood.astro.save().programs.length,3);b.close()
act('resetOK');A.equal(p.sim.count,4);A.equal(p.sim.m.cfg.ah,20)
for(let tab of ['station','input','board','load','astro','diagram','station']){act('view-'+tab);A.equal(p.view,tab);A.ok(!/NaN|undefined|Infinity/.test($('side').textContent),tab)}
for(let a of ['lineList','view-plan','view-project','help','time','settings','azSet','faults','leaks','log','meterPage']){act(a);A.ok($('dialog').open,a);act('close')}
for(let a of ['day','night','beforeRise','beforeSet','now','advance-1','advance-6','advance-12','advance-24']){act(a);A.ok(Number.isFinite(p.sim.ms))}
console.log('reload, reset, views, dialogs and time commands OK');
act('view-diagram');const cmd=a=>d.querySelector('#diagram [data-a="'+a+'"]')
const power=p.sim.s.grid;act('showCurrent');A.equal(cmd('showCurrent').getAttribute('aria-pressed'),'false');act('showCurrent');A.equal(p.sim.s.grid,power)
for(let i=0;i<12;i++)act('schemePlus')
A.equal(cmd('schemeFit').textContent,'300%');act('schemeMinus');A.equal(cmd('schemeFit').textContent,'275%');act('schemeFit');A.equal(cmd('schemeFit').textContent,'100%')
act('schemeFull');A.ok(d.body.classList.contains('schemeFull'));act('schemeFull')
for(let speed of [1,10,60,600,3600]){$('speed').value=speed;$('speed').dispatchEvent(new w.Event('change',{bubbles:true}));A.equal(+$('speed').value,speed)}
for(let i=1;i<=2;i++){act('view-astro');t('mod'+i).click();A.equal(p.astro.save().manual[i-1],true);t('off'+i).click();A.equal(p.astro.save().manual[i-1],false);t('auto'+i).click();A.equal(p.astro.save().manual[i-1],null)}
act('time');v('dateInput','2026-12-26T17:32');act('setTime');A.equal(p.sim.s.clock,'17:32:00')
for(let id of ['supply','shortI','reserve','cable','shortB','ctrl','short1','short2','shortV','shortD','shortD1','shortD2','over','coil1','coil2','weld1','weld2','charger','spd']){
 act('faults')
 const item=d.querySelector('#dbody [data-fault="'+id+'"]')
 A.ok(item,id);item.click();A.equal(p.sim.m.f[id],true,id)
 act('clear');A.ok(!p.sim.m.f[id]);act('restore')
}
console.log('Diagram controls, speeds, C1/C2, date, all 19 fault toggles, clear and restore OK')

w.close()
