(function(){
 if(location.hash==='#lab')return
 const host=document.getElementById('shift')
 host.innerHTML=`
 <div class="topShift"><div class="brandShift"><svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="#83efd1" stroke-width="2.4"><path d="M1 17h8l5-12 5 22 5-10h7"/></svg>Pinewood 3D</div><div class="toolsShift"><button id="restart">Restart</button><button id="lab">Free lab</button></div></div>
 <div id="playArea">
 <div id="screen"><canvas id="scene" aria-label="Interactive power system. Drag to orbit."></canvas><img id="still" alt="Simulated outdoor lighting" hidden>
 <button id="compare" hidden></button><div id="stamp"></div><div id="flight" hidden></div><div id="lens"><button id="minus" aria-label="Zoom out">−</button><button id="center">Reset view</button><button id="plus" aria-label="Zoom in">+</button></div></div>
 <section id="storyPanel"><div id="track"></div><div id="chapter"></div><h1 id="headline"></h1><p id="premise"></p><div id="options"></div><a id="openMovie" href="https://pinewood-3d-night-shift.cocoa-elk-3694.chatgpt.site/trailer.html" target="_blank" rel="noopener" style="display:flex;align-items:center;justify-content:center;gap:9px;color:#83efd1;font-weight:600;min-height:40px;font-size:15px;text-underline-offset:4px"><svg width="16" height="16" aria-hidden="true" viewBox="0 0 16 16" fill="currentColor"><path d="M3 1L15 8L3 15Z"/></svg>Watch trailer · 1:22</a><div role="status" id="feedback"></div><div id="powerpath"></div><div id="telemetry"></div><p class="fine">Electrical troubleshooting · Simulation only</p></section>
 </div>`
 const $=id=>document.getElementById(id)
 let game=new Shift(),scene,mode,angle=0,pitch=0,zoom=1,drag,queued=false
 const cv=$('scene'),cache={},T=THREE
 let gpu
 try{const context=cv.getContext('webgl2',{antialias:true})
 if(context)gpu=new T.WebGLRenderer({canvas:cv,context,antialias:true})}catch{}
 if(gpu)studioRenderer(gpu,T)
 const engine=gpu||softwareView(cv,T)
 if(!gpu){const preload=new Image();preload.src=assets.moon}
 const script=[
 ['Night Shift','Seven seconds to sunset. When twenty platform lights switch on, four card readers lose their chargers. Can you keep them online until dawn?','Run to sunset','station'],
 ['Lights on. Chargers off.','The timer has switched both contactors. What is keeping the readers online?',[['mains','The AC chargers'],['battery','The battery banks'],['solar','The solar panels']],'station'],
 ['Access granted','Reader 3 accepted a test card on battery power. Its charger is off. Negative current means the battery is discharging.','Inspect the board','load'],
 ['Two separate paths','KM1 feeds the lights. KM2 has disconnected the chargers. Introduce a simulated 35 mA leak on the lighting branch.','Inject leakage','board'],
 ['The lights went out','KM1 is on, but the lights draw 0 W. Check the platform, then find the amber trip marker on the board. Which device tripped?',[['d2','QD2 · Chargers'],['r1','QF1 · Lighting breaker'],['d1','QD1 · Lighting RCBO']],'board'],
 ['Fault cleared','QD1 tripped. The simulation has removed the leak, but the mechanism is still latched.','Reset simulated QD1','board'],
 ['Reset to zero','The trip marker has cleared. QD1 is still open. Restore the simulated lighting branch.','Close simulated QD1','board'],
 ['Back in service','All twenty lights are on again. Advance through the night. One charger will fail to restart at dawn.','Advance to 09:00','station'],
 ['Find the failed charger','KM2 is back on. Three batteries are charging. Which reader is still running on its battery? Select it to restore its charger.',null,'load'],
 ['Shift complete','All four readers are online.','Explore free lab','load']
 ]
 let outside=false
 const missed=new Set()
 $('compare').onclick=()=>{outside=!outside;update()}
 function update(){
  const i=game.stage,c=game.c,s=c.s,[h,p,actions,k]=script[i]
  const inspect=k==='board'
  mode=outside&&inspect?'station':k
  fingers.clear();drag=null;if(i!==1){angle=0;pitch=0;zoom=1}
  $('compare').hidden=!inspect
  $('compare').textContent=outside?'View board':'View platform'
  const day=!c.astro.stationSky(c.ms).c1
  $('screen').classList.toggle('blackout',mode==='station'&&!s.lights&&!day)
  $('screen').classList.toggle('dusk',i===1)
  $('track').innerHTML=script.map((_,j)=>'<i class="'+(j<=i?'done':'')+'"></i>').join('')
  $('chapter').textContent=['Dusk','Dusk','Dusk','Fault test','Fault test','Recovery','Recovery','Recovery','Dawn','Debrief'][i]+'   /   '+String(i+1).padStart(2,'0')+' of 10'
  $('openMovie').hidden=i!==0&&i!==9
  if(/^https?:$/.test(location.protocol)&&['127.0.0.1','localhost','pinewood-3d-night-shift.cocoa-elk-3694.chatgpt.site'].includes(location.hostname))$('openMovie').href='trailer.html'
  $('headline').textContent=h;$('premise').textContent=p
  if(i===9){
   const u=c.units[2]
   $('premise').textContent='Reader 3 is charging again at +'+u.batI.toFixed(2)+' A. Its battery is at '+Math.round(u.percent)+'%. All four readers are online.'
  }
  $('feedback').textContent=i===9?'First-try answers: '+(3-scores.size)+' / 3':''
  if(i===9){
   $('feedback').innerHTML+='<div id="lessons">'+[[1,'At dusk','The batteries took over when KM2 opened.'],[4,'During the trip','KM1 stayed on. QD1 interrupted power to the lights.'],[8,'At dawn','Negative battery current identified the failed charger.']].map(([n,title,tip])=>'<p><b>'+(scores.has(n)?'Review · ':'✓ ')+title+'</b> '+tip+'</p>').join('')+'</div>'
  }
  const list=i===8?c.units.map((u,j)=>[String(j+1),'Reader '+(j+1)+'   ·   '+(u.batI>0?'+':'')+u.batI.toFixed(2)+' A']):typeof actions==='string'?[['next',actions]]:actions
  $('options').innerHTML=list.map(([id,text])=>'<button data-answer="'+id+'">'+text+'</button>').join('')
  $('options').className=list.length===1?'single':''
  for(const b of $('options').children)b.disabled=missed.has(b.dataset.answer)
  if(missed.size)$('feedback').textContent=game.hint
  const tag=mode==='station'?(s.lights?'20 lights on':day?'Outdoor lighting':'20 lights off'):mode==='load'?(i===8?'Reader diagnostics':'Reader 3  /  DC bay'):'DB-1  /  Distribution'
  $('stamp').textContent=s.clock+'   ·   '+tag
  $('telemetry').innerHTML=[['Supply',s.u+' V'],['KM1 / KM2',(s.k1?'On':'Off')+' / '+(s.k2?'On':'Off')],['Readers online',c.units.filter(u=>u.valid).length+' / 4'],i===8?['Charge · Reader 3',Math.round(s.percent)+'%']:['Battery 3',(s.batI>0?'+':'')+s.batI.toFixed(2)+' A']].map(([n,v])=>'<div><span>'+n+'</span><b>'+v+'</b></div>').join('')
  const circuit=(live,title,power)=>'<div class="branch '+(live?'fed':'')+'"><i></i><span>'+title+'</span><em></em><b>'+power+'</b></div>'
  const chargers=c.units.filter(u=>u.zu).length
  $('powerpath').innerHTML=circuit(s.lights,'Platform lights',s.lightW+' W')+circuit(chargers>0,'Chargers',chargers+' / '+c.count)
  const flight=$('flight')
  flight.hidden=mode!=='station'
  flight.textContent=day?'SUNSET   − 00:07':s.lights?'P1  +  P2    /    400 W':'P1  +  P2    /    0 W'
  $('screen').dataset.mode=mode
  const still=!gpu&&mode==='station'
  cv.hidden=still;$('still').hidden=!still;$('lens').hidden=still
  if(still){
   $('still').src=day?assets.sun:s.lights?assets.moon:assets.dark
   $('still').alt=day?'Pinewood station at sunset':s.lights?'Both platforms illuminated':'Both platforms without lighting'
   scene=null;return
  }
  scene=cache[mode]??=(mode==='station'?makeStation(T,true,c.m.cfg):mode==='board'?makePanel(T,'board'):makeLoad(T))
  scene.update({...s,day,dusk:day?1:0,units:c.units,index:c.index,door:true,trips:c.m.trips,connected:c.m.connected,positions:[-36,-22,26,46],ends:[-48,192],openUnits:[],shot:'lamps',azRead:s.azIn?'220 V|'+s.zuI.toFixed(2)+' A':'OFF',ah:20,amps:20})
  draw()
 }
 function draw(){
  if(!scene||!cv.clientWidth||!cv.clientHeight)return
  const w=cv.clientWidth,h=cv.clientHeight,scale=Math.min(devicePixelRatio||1,gpu?2:1.65,2280/w,Math.sqrt((gpu?3500000:1800000)/(w*h)))
  if(gpu){if(cv.width!==Math.round(w*scale)||cv.height!==Math.round(h*scale))gpu.setSize(Math.round(w*scale),Math.round(h*scale),false)}
  else {cv.width=Math.round(w*scale);cv.height=Math.round(h*scale)}
  const cam=scene.camera,a=w/h,out=mode==='station',detail=mode==='board'&&game.stage>=4
  cam.aspect=a
  if(out)cam.fov=Math.min(80,47*Math.max(1,1.43/a))
  const pivot=out?new T.Vector3(-6,2,0):mode==='board'?new T.Vector3(0,detail?69:0,98):new T.Vector3(0,0,33)
  const distance=zoom*(out?42:mode==='board'?(detail?680*Math.max(1,1.31/a):1180*Math.max(1,.79/a)):820*Math.max(1,1.24/a))
  const az=angle+(out?-Math.PI/2:.065),el=pitch+(out?.05:.07)
  cam.position.setFromSphericalCoords(distance,Math.PI/2-el,az).add(pivot)
  cam.lookAt(pivot);cam.updateProjectionMatrix();engine.render(scene.scene,cam)
 }
 function request(){if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;draw()})}}
 function magnify(x){zoom=Math.max(mode==='station'?.6:.5,Math.min(1.7,zoom*x));request()}
 const fingers=new Map()
 let span=0
 const distance=()=>{const [a,b]=[...fingers.values()];return Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))}
 cv.addEventListener('pointerdown',e=>{fingers.set(e.pointerId,[e.clientX,e.clientY]);if(fingers.size===2)span=distance()})
 cv.onpointerdown=e=>{drag=[e.clientX,e.clientY,angle,pitch];cv.setPointerCapture(e.pointerId)}
 cv.onpointermove=e=>{
  if(fingers.has(e.pointerId))fingers.set(e.pointerId,[e.clientX,e.clientY])
  if(fingers.size===2){const next=distance();magnify(span/next);span=next;drag=null;return}
  if(drag){angle=drag[2]-(e.clientX-drag[0])*.005;pitch=Math.max(-.55,Math.min(.6,drag[3]+(e.clientY-drag[1])*.005));request()}}
 cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{fingers.delete(e.pointerId);drag=null}
 cv.onwheel=e=>{e.preventDefault();magnify(e.deltaY>0?1.1:.91)}
 $('center').onclick=()=>{zoom=1;angle=pitch=0;request()}
 $('minus').onclick=()=>magnify(1.16);$('plus').onclick=()=>magnify(.86)
 $('lab').onclick=()=>{location.hash='lab';location.reload()}
 const scores=new Set()
 $('restart').onclick=()=>{game=new Shift();scores.clear();outside=false;missed.clear();update()}
 $('options').onclick=e=>{
  const b=e.target.closest('button');if(!b)return
  if(game.stage===9){$('lab').click();return}
  if(game.answer(b.dataset.answer)){
   outside=false;missed.clear();update();$('storyPanel').scrollTop=0
   if(document.documentElement.scrollTop>0)window.scrollTo(0,0)
  }
  else {scores.add(game.stage);missed.add(b.dataset.answer);$('feedback').textContent=game.hint;b.disabled=true}
 }
 new ResizeObserver(request).observe($('screen'))
 update()
})()
