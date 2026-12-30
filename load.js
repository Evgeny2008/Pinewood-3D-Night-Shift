window.makeLoad=function(T){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(39,1.6,1,7000),target=new T.Vector3(0,0,33);
 camera.position.set(45,76,760);camera.lookAt(target);scene.background=new T.Color(0x0b1c2a);
 const amb=new T.HemisphereLight(0xf4faff,0x7899bb,1.08);scene.add(amb);
 const sun=new T.DirectionalLight(0xfff6e8,2.28);sun.position.set(-5,9,7);scene.add(sun);
 const sun2=new T.DirectionalLight(0x98d6ff,1.15);sun2.position.set(7,4,3);scene.add(sun2);
 const mats={};function mat(col){if(col.isMaterial)return col;return mats[col]||(mats[col]=new T.MeshStandardMaterial({color:col,roughness:.48,metalness:.12}))}
 const white=0xe6e9e9,steel=0x9caeb7,black=0x182634,navy=0x093d5d,blue=0x096ab2,red=0xc42f24;
 function mesh(geo,x,y,z,c,id){let a=new T.Mesh(geo,mat(c));a.position.set(x,y,z);a.userData.id=id||'';scene.add(a);return a}
 function b(x,y,z,w,h,d,c,id){return mesh(new T.BoxGeometry(w,h,d),x,y,z,c,id)}
 function round(x,y,z,w,h,d,r,c,id){
   let p=new T.Shape(),i=w/2,j=h/2;p.moveTo(-i+r,-j);p.lineTo(i-r,-j);p.quadraticCurveTo(i,-j,i,-j+r);p.lineTo(i,j-r);p.quadraticCurveTo(i,j,i-r,j);p.lineTo(-i+r,j);p.quadraticCurveTo(-i,j,-i,j-r);p.lineTo(-i,-j+r);p.quadraticCurveTo(-i,-j,-i+r,-j);return mesh(new T.ExtrudeGeometry(p,{bevelEnabled:true,bevelSegments:2,bevelSize:.8,bevelThickness:.8,depth:d}),x,y,z-d/2,c,id)
 }
 function disc(x,y,z,r,c,id){let d=mesh(new T.CylinderGeometry(r,r,2,24),x,y,z,c,id);d.rotation.x=Math.PI/2;return d}
 function wire(c,r,...points){return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),Math.max(14,points.length*5),r,8,false),0,0,0,c)}
 function tag(x,y,z,w,h,text,bg,fg,id,size=0,spacing=1.25){
   const can=document.createElement('canvas');can.width=w*5;can.height=h*5;const ctx=can.getContext('2d',{willReadFrequently:true}),tex=new T.CanvasTexture(can);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
   const o=mesh(new T.PlaneGeometry(w,h),x,y,z,new T.MeshBasicMaterial({map:tex}),id);
   let cache;function draw(str,back=bg,color=fg){if(cache===str+back+color)return;cache=str+back+color;
     let arr=str.split('|');ctx.fillStyle=back;ctx.fillRect(0,0,w*5,h*5);ctx.textAlign='center';ctx.textBaseline='middle';
     ctx.fillStyle=color;let fs=(size||Math.min(h*.7/arr.length,(w-3)/Math.max(...arr.map(t=>t.length))*1.56))*5;
     ctx.font='bold '+fs+'px Arial';arr.forEach((s,i)=>ctx.fillText(s,w*2.5,h*2.5+(i-(arr.length-1)/2)*fs*spacing,w*4.85));tex.needsUpdate=true
   }draw(text);draw.mesh=o;return draw
 }
 function screw(x,y,z,id){disc(x,y,z,3.8,0x596a70,id);disc(x,y,z+1,2.9,steel,id);b(x,y,z+2.2,5,.75,.3,black,id).rotation.z=.82}
 // Enlarged cutaway of one validator. The enclosure, hood, mounting plate,
 // lower band and base continue to the reader panel.
 const frontBlue=0x0857a0,capBlue=0x074b90,baseGreen=0x00805c;
 round(0,0,-23,568,397,22,12,baseGreen);
 round(0,73,-15,568,256,17,12,capBlue);
 round(0,-114,-15,568,145,17,9,baseGreen);
 round(-72,0,-3,411,346,10,7,0x899aa6);
 b(-72,0,1,402,337,7,0xbac7cd);
 for(let x of [-279,279]){
   b(x,63,25,12,231,78,frontBlue);
   b(x,-115,25,12,125,78,baseGreen);
 }
 round(0,189,25,568,33,81,6,capBlue);
 round(0,206,25,577,7,97,3,frontBlue);
 round(0,-188,25,568,33,81,6,baseGreen);
 round(0,-209,25,577,9,96,3,0x485d69);
 for(const x of [-272,272])for(const y of [-188,189])screw(x,y,67);
 const enclosureName=tag(6,189,67,370,23,'VALIDATOR   /   POWER COMPARTMENT','#145687','#ffffff','',14);
 const batteryName=tag(0,-188,67,405,23,'BATTERY   /   4 blocks in parallel','#12694f','#ffffff','bat',13);
 // Service cover hinges and joint between the power bay and the reader.
 for(const y of [114,-113]){
   round(110,y,9,32,55,8,2,0x667882);
   for(const dy of [-18,18])screw(102,y+dy,15);
   for(const dy of [-18,0,18])mesh(new T.CylinderGeometry(6.5,6.5,17,16),119,y+dy,18,steel);
   b(125,y,18,12,16,6,steel);
 }
 for(let x of [-268,84])for(let y of [162,-160])screw(x,y,7);
 for(const x of [-262,-182,-92,-2,76])for(const y of [26,-165])b(x,y,5,14,4,1,0x737f86);
 b(-92,94,12,342,36,9,0x798a93);b(-92,96,18,342,28,5,steel);
 const arms=[];
 function breaker(x,id,lbl,nom){
  for(let s of [-1,1]){b(x+14*s,93,33,27.5,91,36,white,id);for(let y of [58,129])screw(x+s*14,y,52,id)}
  round(x,93,57,55,59,17,2,0xf5f6f7,id);tag(x,111,67,51,13,lbl,'#f3f5f6','#152838',id);b(x,88,67,44,23,4,black,id);
  const a=b(x,93,76,49,12,14,0x3c505e,id),v=tag(x,93,83.5,45,9,'I','#384c53','#ffffff',id);
  tag(x,70,67,50,10,nom,'#f3f5f6','#0f3347',id);
  arms.push(s=>{a.position.y=s[id]?94:82;v.mesh.position.y=a.position.y;v(s.trips?.[id]?'RESET':s[id]?'I     I':'0     0',s.trips?.[id]?'#b33329':s[id]?'#12614e':'#42515c');});
 }
 breaker(-233,'vq','QF1','C10  2P');breaker(43,'dc','DC MCB','40 A   2P');
 for(let i of [0,1]){let c=i?blue:0x654032;wire(c,2,[-251+i*22,174,11],[-247+i*28,156,30],[-247+i*28,137,32]);
 wire(c,2,[-247+i*28,49,31],[-229+i*18,36-i*7,23],[-193+i*6,39-i*7,29],[-191+i*6,138,26],[-158+i*24,151,35],[-158+i*24,138,34]);}
 for(const x of [-251,-229]) {
   b(x,170,11,11,7,9,0x273b49);b(x,165,11,8,3,7,0x728a92)
 }
 round(-146,93,46,62,90,46,3,white,'az');tag(-146,126,70,58,14,'AZM-40ARD','#f2f4f3','#b0332a','az');
 const azText=tag(-146,95,71,52,40,'220 V|1.5 A','#13252e','#63efbc','az',12);
 for(let i=0;i<4;i++)disc(-166+13*i,62,70,4,i===3?red:navy,'az');
 for(let i=0;i<2;i++)wire(i?blue:0x785643,2,[-158+i*24,48,32],[-125+i*12,32+i*5,35],[-106+i*7,39,22],[-104+i*7,119,24],[-72+i*20,144+i*6,29],[-65+i*20,126,30]);
 round(-54,96,40,65,68,39,4,white,'az');disc(-54,96,61,24,steel,'az');disc(-54,96,63,21,0x293a41,'az');disc(-54,96,66,17,black,'zu');wire(black,3.5,[-54,96,67],[-54,85,88],[-54,46,86],[-66,20,48],[-92,-12,32]);
 b(82,162,8,17,14,9,0x118649);
 screw(86,162,14);b(79,162,13,4,13,2,0xf6d126);
 wire(0x298f49,2,[-47,129,20],[-36,150,22],[55,156,10],[84,162,9]);
 round(-109,-14,40,218,58,43,5,0x045c9a,'zu');
 for(let i=0;i<23;i++)b(-211+i*9,-14,62,3,52,5,0x157ab4,'zu');
 round(-108,-14,65,204,38,3,3,navy,'zu');
 const chargerName=tag(-140,-14,68,132,33,'Charger   /   LiFePO₄|12 V','#e9f2f8','#104f79','zu',12);
 const chargeText=tag(-40,-14,68,61,33,'14.2 V|20 A','#13252e','#66e4ff','zu');
 for(let i=0;i<2;i++){
   let c=i?blue:red,x=29+28*i;
   wire(c,2.4,[1,-12-i*14,28],[10+i*6,11,22],[9+i*6,142,24],[x,155-i*7,34],[x,138,35]);
   wire(c,2.5,[x,48,38],[60+i*15,21,37],[61+i*14,-39,36],[53+i*9,-52-i*8,46]);
   let end=i?-203:-249,start=53+i*9; b((start+end)/2,-52-i*8,46,start-end,4.7,4.7,c);
 }
 const batLabels=[],batLinks=[],batBars=[],batRates=[];
 for(let i=0;i<4;i++){
   let x=-226+i*88,id='b'+i;
   round(x,-123,43,77,73,55,4,0x153950,id);round(x,-89,43,78,12,57,2,0x0d293e,id);
   const leads=[];batLinks.push(leads);
   for(let j=0;j<2;j++){let xx=x+(j?23:-23);b(xx,-81,48,14,8,15,j?blue:red,id);leads.push(wire(j?blue:red,2.1,[xx,-80,49],[xx,-67,50],[xx,-52-j*8,46]));disc(xx,-52-j*8,49,3.2,j?blue:red);screw(xx,-81,57,id)}
   tag(x,-102,72,65,11,'Block '+(i+1),'#153950','#f0f8ff',id,9);
   batRates.push(tag(x,-113,72,70,9,'12 V · 20 Ah','#153950','#d9eef7',id,9));
   batLabels.push(tag(x,-130,72,65,23,'72 %','#157969','#ffffff',id,13));
   b(x,-148,72,65,4,1,0x0b2433,id);
   const bar=b(x,-148,73,65,4,1,new T.MeshBasicMaterial(),id);
   batBars.push((v,on)=>{
     bar.visible=!!on&&v>0;
     bar.scale.x=v*.01;
     bar.position.x=x-32.5*(1-bar.scale.x);
     bar.material.color.setHex(v<15?0xfc7244:0x42dbb4);
   });
 }
 // The front face sits beside the power compartment. Front edge radii
 // are defined by horizontal sections of the painted steel shell.
 function fascia(y0,y1,back,front,w,r,color,id='val'){
   const p=new T.Shape(),x=w/2;
   p.moveTo(-x,-back);p.lineTo(-x,r-front);
   p.quadraticCurveTo(-x,-front,r-x,-front);p.lineTo(x-r,-front);
   p.quadraticCurveTo(x,-front,x,r-front);p.lineTo(x,-back);p.closePath();
   const g=new T.ExtrudeGeometry(p,{depth:y1-y0-1.6,bevelSize:.7,bevelThickness:.8,bevelSegments:3});
   g.rotateX(-Math.PI/2);
   return mesh(g,207,y0+.8,0,color,id)
 }
 function shellProfile(points,width,color,id='val',r=1){
   const path=new T.Shape(points.map(([y,z])=>new T.Vector2(-z,y)));
   const casing=new T.ExtrudeGeometry(path,{depth:width-2*r,bevelEnabled:true,bevelOffset:-r,bevelSize:r,bevelThickness:r,bevelSegments:5});
   casing.translate(0,0,-width/2+r);casing.rotateY(Math.PI/2);
   return mesh(casing,207,0,0,color,id)
 }
 const enamel=new T.MeshStandardMaterial({color:0x0960b4,roughness:.43,metalness:.12});
 const glass=new T.MeshStandardMaterial({color:0x0c1016,roughness:.19,metalness:.1});
 fascia(-173,159,-12,27,149,10,baseGreen);
 fascia(-173,-66,21,81,149,13,baseGreen);
 fascia(-65,16,24,91,147,13,enamel);
 fascia(15,159,24,49,147,11,enamel);
 shellProfile([[119,35],[151,22],[171,56],[171,100],[168,105],[142,105],[120,56]],146,enamel,'val',5);
 shellProfile([[118,44],[121,53],[144,104],[140,104],[117,57]],124,glass,'tap');
 // Recessed vertical display behind dark protective glass.
 round(207,85,54,123,78,10,4,glass,'tap');
 round(207,90,60,54,60,3,3,0x151f26,'tap');
 const lcdHeader=tag(207,103,63,49,26,'PINEWOOD','#253846','#c7d9de','tap',6.9);
 const valText=tag(207,76,63,49,28,'Ready','#263d49','#d7eeed','tap',9.4,1.08);
 const led=round(246,67,61,4,4,1,1.85,new T.MeshBasicMaterial(),'tap');
 tag(207,55,61,66,12,'✓          ×','#10151c','#dadfdf','tap',13);
 // Black reader tray with contactless symbol and two recessed screws.
 // There is no separate vertical reader target.
 shellProfile([[3,26],[47,26],[47,58],[17,94],[4,91]],147,enamel,'tap',3);
 const aTilt=-Math.atan2(39,31);
 const pad=round(207,32.5,78.5,125,49,3,5,0x111823,'tap');pad.rotation.x=aTilt;
 const icon=document.createElement('canvas');icon.width=960;icon.height=360;
 const ctx=icon.getContext('2d');ctx.scale(8,8);
 const gradient=ctx.createLinearGradient(36,0,65,46);
 gradient.addColorStop(0,'#1d242f');gradient.addColorStop(.63,'#121822');gradient.addColorStop(1,'#19202a');
 ctx.fillStyle=gradient;ctx.fillRect(0,0,120,45);
 ctx.strokeStyle='#e7e9e9';ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=1.65;
 ctx.save();ctx.translate(55,23);ctx.rotate(-.29);
 ctx.strokeRect(-12,-9,24,18);ctx.fillStyle='#e7e9e9';ctx.fillRect(-12,-5.7,24,3.8);ctx.restore();
 for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(64,21,7+i*4.4,-.79,.79);ctx.stroke()}
 for(const xx of [9,111]){
   ctx.fillStyle='#88929a';ctx.beginPath();ctx.arc(xx,11,2.4,0,2*Math.PI);ctx.fill();
   ctx.strokeStyle='#343d42';ctx.lineWidth=.9;ctx.beginPath();ctx.moveTo(xx-1.3,10);ctx.lineTo(xx+1.3,12);ctx.stroke()
 }
 const symbol=new T.CanvasTexture(icon);symbol.colorSpace=T.SRGBColorSpace;symbol.anisotropy=8;
 const mark=mesh(new T.PlaneGeometry(120,45),0,0,0,new T.MeshBasicMaterial({map:symbol}),'tap');
 mark.quaternion.copy(pad.quaternion);mark.position.set(0,0,4.05).applyQuaternion(mark.quaternion).add(pad.position);
 // Cutaway indicator at the base beside the batteries.
 round(207,-119,83,100,84,4,3,0x163638,'val');
 const readerNumber=tag(207,-99,86,95,34,'№','#e7f2ef','#153748','val',24);
 const sourceLabel=tag(207,-138,86,95,42,'Battery|13.1 V','#063d3d','#adffcd','val',14);
 for(const x of [149,265])screw(x,-119,81,'val');
 // Two-wire reader supply. The two tap options connect to opposite sides
 // of the local DC MCB. There is no common DC bus.
 const beforeDC=[],afterDC=[];
 for(let j=0;j<2;j++){
   const color=j?blue:red,h=6-j*12;
   const x=10+j*6;
   beforeDC.push(wire(color,2.35,[x,11,22],[x+5,10-j*6,37],[35,h,58],[75,h,58],[97,h,42]));
   beforeDC.push(disc(x,11,24,3.2,color));
   afterDC.push(wire(color,2.35,[53+j*9,-52-j*8,46],[69+j*9,-47-j*8,51],[79+j*7,-17-j*9,55],[86+j*6,h,49],[97,h,42]));
   afterDC.push(disc(53+j*9,-52-j*8,49,3.2,color));
   wire(color,2.5,[97,h,42],[115,h-2,41],[133,h-2,40],[151,h,39]);
   b(129,h,41,10,9,11,black);
 }
 tag(109,22,44,42,16,'+12 V','#932d20','#ffffff','',10);
 tag(109,-22,44,42,16,'GND','#155386','#ffffff','',10);
 const card=new T.Group();scene.add(card);card.position.set(207,41,86);card.rotation.set(aTilt,0,-.08);
 card.add(round(0,0,0,82,51,2,6,0xe3f6ec,'tap'),
          tag(0,9,2,80,17,'PINEWOOD','#04735c','#ffffff','tap',10).mesh,
          round(-25,-11,2,14,10,1,1,0xd4a15b,'tap'),
          b(10,-11,2,42,3,1,0x729396,'tap'));
 function update(s){
   const no=1+Number(s.index??0),ah=s.ah??s.cfg?.ah??20,amps=s.amps??s.cfg?.amps??20;
   const bottom=(s.side??s.cfg?.side)==='bottom';
   beforeDC.forEach(o=>o.visible=!bottom);afterDC.forEach(o=>o.visible=bottom);
   enclosureName('VALIDATOR #'+no+'   /   POWER COMPARTMENT');
   const connected=s.connected.filter(Boolean).length;
   batteryName('Battery #'+no+'   /   '+connected+' × '+ah+' Ah = '+(Math.round(connected*ah*10)/10)+' Ah   /   in parallel');
   batteryName.mesh.userData.pack={number:no,capacityAh:ah*connected,connected};
   chargerName('Charger #'+no+'   /   LiFePO₄|12 V   /   '+amps+' A');
   readerNumber('#'+no);
   sourceLabel(s.vpower?(s.source==='Battery'?'Battery':s.source==='Mains + battery'?'Chg. + bat.':'Charger')+'|'+(s.dcV||0).toFixed(1)+' V':'OFF',s.vpower?'#063d3d':'#294653',s.source==='Battery'?'#ffdb87':'#ccffdf');
   for(let fn of arms)fn(s);
   azText(!s.azIn?'—':s.azRead||s.azErr||'—','#13252e',s.azErr?'#ff9576':'#63efbc');
   chargeText(s.zu?(s.dcVout??s.dcV).toFixed(1)+' V|'+s.ampsOut.toFixed(1)+' A':'OFF');
   batRates.forEach((draw,i)=>{
     draw('12 V · '+ah+' Ah');
     draw.mesh.userData.battery={index:i,unit:no,capacityAh:ah,nominalV:12,connected:!!s.connected[i]};
   });
   batLinks.forEach((links,i)=>links.forEach(link=>link.visible=!!s.connected[i]));
   batBars.forEach((draw,i)=>draw(s.percent,s.connected[i]));
   batLabels.forEach((draw,i)=>draw(s.connected[i]?s.percent.toFixed(1)+' %':'OFF',!s.connected[i]?'#596573':s.percent<15?'#a83726':'#157969'));
   lcdHeader(s.vpower?'PINEWOOD':'',s.vpower?'#253846':'#10151b');
   valText(s.scan?'Access|granted':s.valid?'Ready':s.vpower?'Loading|…':'',s.scan?'#007a50':s.valid?'#263d49':'#10151b',s.scan?'#ffffff':s.valid?'#d7eeed':'#84ffe4');
   led.material.color.setHex(s.scan?0xabff62:s.valid?0x49ffce:s.vpower?0xffbe22:0x233d48);
   card.visible=!!s.scan
 }
 // A directional shadow map keeps wires, toggles and DIN rails separated at close range.
  prepareStudio(T,scene,sun)
  return {scene,camera,target,update}
};
