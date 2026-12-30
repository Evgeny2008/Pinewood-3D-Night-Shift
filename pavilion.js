/* Pinewood, Platform 1. Approximate ticket office, columns, cladding and signs.
   The ticket office and its lights are not controlled. */
function kalPavilion({T,scene,group,mat,b,cy,stroke,conduit,tex,lam,panel,flat,shade,writing,pi}){
  const shed=group(-22.60,0,5.60);
  shed.name='p1-ticket-office';
  shed.userData={platform:1,staticEquipment:true};
  const attach=(p,x,y,z,a=0)=>group(x,y,z,a,'',p);
  const beam=0xd6d5ca,iron=0x5d6567,pale=0xc4c6bf,al=0xacafab,ash=0x747979,brown=0x534842,seal=0x2d3539;
  let seed=625;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const rect=(a,x,y,w,h,t)=>{a.fillStyle=t;a.fillRect(x,y,w,h)};
  const decal=(p,x,y,z,w,h,W,H,paint)=>{
    const face=panel(p,x,y,z,w,h,lam(tex(W,H,paint)));
    face.userData.sign=true;
    return face
  };
  // The local facade Z axis points outwards. Thicknesses are in metres.
  const front=attach(shed,4.95,0,0,pi),till=attach(shed,4.95,0,0,pi/2);
  const wall=lam(tex(768,768,(a,w,h)=>{
    rect(a,0,0,w,h,'#dcd7ca');
    for(let i=0;i<16;i++){
      const y=i*48;
      for(const [dy,v,c] of [[0,3,'#837f75'],[3,5,'#ada79c'],[8,1,'#eee9df'],[9,28,'#dad6c9'],[37,2,'#efece6'],[39,6,'#a5a29b'],[45,3,'#8e8d85']])rect(a,0,y+dy,w,v,c)
    }
    for(let i=0;i<180;i++){
      const x=rand()*w,y=rand()*h;
      rect(a,x,y,1+rand()*5,11+rand()*145,'rgba(87,57,38,'+(.008+.045*rand())+')')
    }
    for(let i=0;i<2800;i++)rect(a,rand()*w,h*(1-rand()**3*.52),rand()*4,rand()*6,'#6b462830');
    for(let i=0;i<44;i++)rect(a,rand()*w,530+rand()*173,2+rand()*9,39+rand()*131,'#52372311');
    for(let y=0;y<148;y++){
      rect(a,0,y,w,1,'rgba(21,27,30,'+(.32*(1-y/148))+')');
      rect(a,0,h-1-y,w,1,'rgba(57,47,37,'+(.32*(1-y/148))+')')
    }
  }));
  b(shed,2.475,1.278,1.25,4.95,2.55,2.5,wall);
  for(const z of [0,2.50]){
    for(const x of [0,1.54,2.73,4.95])b(shed,x,1.275,z,.047,2.55,.045,al);
    for(const y of [.04,2.55])b(shed,2.475,y,z,4.99,.062,.047,al)
  }
  for(const x of [0,4.95])for(const y of [.04,2.55])b(shed,x,y,1.25,.04,.062,2.51,al);
  b(shed,2.475,2.57,1.25,5.00,.035,2.55,ash);
  shade(-20.12,6.83,7.85,4.37);
  // Door, metal handle and lock plate.
  b(front,2.63,1.051,.015,.972,2.102,.045,seal);
  b(front,2.63,1.039,.042,.86,2.04,.037,0x93989b);
  panel(front,2.63,1.04,.062,.859,2.03,lam(tex(240,560,(a,w,h)=>{
    rect(a,0,0,w,h,'#a4a9ab');
    for(let i=0;i<70;i++){
      rect(a,0,i,w,1,'rgba(39,44,55,'+(.35*(1-i/70))+')');
      rect(a,0,h-i,w,1,'rgba(94,71,41,'+(.26*(1-i/70))+')')
    }
    rect(a,1,1,w-2,3,'#cccfcf');rect(a,2,2,2,h-4,'#c6c7cb');
    for(let i=0;i<200;i++)rect(a,rand()*w,h*(1-rand()**3*.29),rand()*4,rand()*4,'#63442a18')
  })));
  for(const x of [2.16,3.10])b(front,x,1.075,.058,.068,2.15,.095,al);
  b(front,2.63,2.126,.058,1.013,.064,.095,al);
  for(let y of [.28,1.04,1.87])cy(front,3.06,y,.091,.022,.119,ash);
  b(front,2.267,.941,.064,.044,.231,.016,iron);
  for(let y of [.872,1.02])cy(front,2.267,y,.088,.022,.054,al,pi/2);
  cy(front,2.267,.946,.12,.021,.162,beam);
  cy(front,2.267,.802,.072,.034,.023,seal,pi/2);
  function rows(a,x,y,w,num,step,columns){
    for(let j=0;j<num;j++){
      rect(a,x,y+j*step,w,step,j%2?'#eeece9':'#faf9f7');
      for(let k=0;k<columns;k++)rect(a,x+8+w*k/columns,y+j*step+step*.28,((k? .67:.34)+.18*rand())*w/columns,step*.26,'#6d7172');
    }
  }
  // Two timetables and a route map. Small print is illustrative.
  b(front,1.11,1.475,.045,1.879,1.495,.069,iron);
  decal(front,1.11,1.475,.0815,1.86,1.48,1024,812,(a,w,h)=>{
    rect(a,0,0,w,h,'#424044');
    writing(a,'i',39,65,56);
    writing(a,'Pinewood Station',80,44,31,'#fff','left',500);
    writing(a,'Suburban train timetable',80,79,31,'#fff','left',500);
    writing(a,'Inbound and outbound services',80,107,17,'#e6e5e3','left',400);
    rect(a,0,130,w,43,'#c63035');
    for(const i of [0,1]){
      const x=7+i*318;
      writing(a,i?'To Lake End':'To Central',x+155,151,23,'#fff','center',500);
      rect(a,x,181,310,618,'#262b31');rect(a,x+3,213,304,16,'#c92c33');
      writing(a,'Train departures',x+156,198,13);
      rows(a,x+3,236,304,43,13,3)
    }
    rect(a,644,177,379,635,'#e2edf2');
    writing(a,'Northern Line',834,204,21,'#17436e');
    rect(a,798,238,6,529,'#135d9e');
    const stops=['Central','East Gate','Brook Lane','Waterside','Oakridge','Westmere','Haven','Parkgate','Hillside','Kingswood','Briarfield','Meadow Park','High Grove','Windmill','Willow Bend','North Cross','Baytree','The Pines','Swan Lake','Woodfield','Hawthorn','Pinewood','Fir Grove','Stonebrook','Greenhill','Mill Valley','Lake End'];
    for(let i=0;i<stops.length;i++){
      const y=238+i*20.3;
      rect(a,794,y-4,14,9,i===21?'#c32935':'#276099');rect(a,797,y-2,7,5,'#f9fcff');
      writing(a,stops[i],814,y,15,i===21?'#b61f28':'#1f3540','left',i===21?700:500)
    }
    rect(a,735,419,66,5,'#1466a0');rect(a,735,419,5,111,'#1466a0');
    for(const [y,label] of [[458,'Fairfield'],[486,'Windsor'],[526,'Oak Hill']]){
      rect(a,731,y-3,13,7,'#1466a0');writing(a,label,725,y,12,'#24445c','right')
    }
    writing(a,'Route map',729,784,15,'#556f7c')
  });
  const sign=(x,y,w,h,header,sub)=>{
    b(front,x,y,.041,w,h,.067,al);
    decal(front,x,y,.076,w-.028,h-.028,288,384,(a,W,H)=>{
      rect(a,0,0,W,H,'#dae4ed');rect(a,0,0,W,42,sub?'#a9c7d7':'#793235');writing(a,header,144,22,20,sub?'#233d4d':'#fff');
      if(!sub){rows(a,4,50,280,29,11,2);return}
      writing(a,sub,144,72,17,'#184051');
      for(let i=0;i<2;i++)for(let j=0;j<13;j++)for(let k=0;k<13;k++)if(rand()>.51)rect(a,30+i*125+j*8,150+k*8,8,8,'#283134');
      rect(a,35,303,218,49,'#088776');writing(a,'RAIL',144,326,27)
    })
  };
  sign(4.54,1.5,.57,.84,'Information');sign(3.84,1.51,.64,.87,'Fares and timetables','in the Rail app');
  // Orange wall-mounted dispensers. Reflected light is independent of the TA80.
  const machineLabel=lam(tex(224,512,(a,w,h)=>{
    rect(a,0,0,w,h,'#ea620e');rect(a,4,6,w-8,90,'#007657');
    writing(a,'GET A',112,32,28);writing(a,'SLIP',112,70,34);rect(a,6,104,212,80,'#3b9c50');
    writing(a,'If the reader fails,',112,128,19);writing(a,'take a slip',112,156,20);
    rect(a,6,189,212,97,'#faf9f2');writing(a,'PRESS THE BUTTON',112,205,15,'#142733');
    for(let j=0;j<6;j++)rect(a,18,224+j*9,188,3,'#777a74');
    rect(a,6,290,212,49,'#b52e32');writing(a,'KEEP THE SLIP',112,315,17);
    rect(a,6,343,212,158,'#009b61');writing(a,'2   TAKE THE SLIP',112,466,17)
  }));
  for(const [p,x] of [[front,3.443],[till,-1.25]]){
    b(p,x,1.311,.116,.318,.655,.228,0xe05a08);
    b(p,x,1.65,.093,.317,.055,.233,0xd9560b,.294);
    const label=panel(p,x,1.304,.232,.298,.631,machineLabel);label.userData.sign=true;
    b(p,x,1.134,.239,.158,.092,.017,0x892e1b);
    b(p,x,1.159,.251,.138,.014,.011,seal);
    cy(p,x,1.723,.091,.076,.089,seal)
  }
  // End wall with two roller shutters, a sign and a canopy.
  const roll=lam(tex(192,256,(a,w,h)=>{
    rect(a,0,0,w,h,'#a6a7a4');
    for(let j=0;j<32;j++){rect(a,0,j*8,w,1.8,'#676e71');rect(a,0,j*8+2,w,1.4,'#c5c6c1')}
    for(let i=0;i<55;i++)rect(a,0,i,w,1,'rgba(21,22,22,'+(.45*(1-i/55))+')')
  }));
  for(const x of [-1.858,-.642]){
    b(till,x,1.284,.016,.783,.927,.061,seal);
    panel(till,x,1.287,.05,.73,.874,roll);
    b(till,x,1.722,.105,.772,.163,.189,al);
    for(const s of [-1,1])b(till,x+s*.372,1.315,.096,.053,1,.153,al);
    b(till,x,.838,.103,.819,.09,.247,ash);b(till,x,.892,.115,.832,.022,.271,0x8e8e87)
  }
  b(till,-1.25,2.059,.042,1.317,.39,.069,iron);
  decal(till,-1.25,2.059,.079,1.289,.369,704,196,(a,w,h)=>{
    rect(a,0,0,w,h,'#22282f');rect(a,0,165,w,31,'#be1e29');
    writing(a,'Ticket office',388,57,52,'#fff','center',500);
    writing(a,'Suburban tickets',321,122,34,'#eee','center',400);
    a.save();a.translate(66,81);a.rotate(-.43);a.strokeStyle='#eee';a.lineWidth=5;a.strokeRect(-29,-40,58,80);rect(a,-30,4,59,35,'#fff');a.restore()
  });
  b(till,-1.25,2.449,.582,2.65,.045,1.196,brown,.112);
  for(const x of [-2.458,-1.25,-.042]){
    b(till,x,2.404,.582,.036,.055,1.193,ash,.112);
    b(till,x,1.81,.032,.069,.096,.06,iron);
    stroke(till,[x,1.81,.057],[x,2.337,1.097],.029,iron)
  }
  b(till,-1.25,2.373,1.171,2.682,.066,.048,ash);
  for(const [p,x,y,z] of [[front,1.09,2.502,.148],[till,-2.067,2.246,.112],[till,-.284,2.084,.108]]){
    b(p,x,y+.038,z*.5,.05,.048,z,iron);
    const m=attach(p,x,y,z);m.rotation.x=.675;m.name='p1-manual-floodlight';
    m.userData.staticEquipment=true;
    for(const dx of [-.091,.091])b(p,x+dx,y+.022,z*.53,.012,.024,z*.98,iron);
    b(p,x,y+.035,z*.75,.201,.015,.019,iron);
    b(m,0,0,0,.197,.104,.049,seal);
    b(m,0,0,.025,.166,.074,.006,al);
    b(m,0,0,.03,.124,.045,.009,0xe1e0cf)
  }
  // Notice holder and freestanding board by the second ticket window.
  const info=(p,x,y,z,w,h,large)=>{
    b(p,x,y,z,w,h,.04,0x354251);
    decal(p,x,y,z+.023,w-.04,h-.04,320,480,(a,W,H)=>{
      rect(a,0,0,W,H,'#edf0ef');rect(a,0,0,W,43,'#3b3f42');rect(a,0,43,W,12,'#ba2724');
      writing(a,'Information',160,23,22);
      if(large){
        rows(a,3,61,153,15,19,2);rows(a,164,61,153,21,19,2);
        rect(a,3,354,152,116,'#e1ba7d')
      }else rows(a,8,66,300,18,22,2)
    })
  };
  info(till,-2.368,1.255,.031,.208,.301,false);
  const notices=attach(shed,5.75,0,2.294,pi-.11);
  b(notices,0,1.01,0,.053,2.02,.049,iron); b(notices,0,.032,0,.244,.065,.253,seal);
  for(const s of [-1,1])stroke(notices,[0,.212,0],[s*.105,.042,0],.024,iron);
  info(notices,0,1.354,.043,.697,.929,true);
  // Precast concrete, longitudinal beams and roof trusses.
  const lo=-.731,hi=2.86,mid=(lo+hi)*.5,depth=hi-lo;
  for(const x of [.18,2.58,4.73]){
    b(shed,x,2.621,mid,.147,.162,depth-.616,ash);
    for(const z of [-.281,2.412])b(shed,x,2.693,z,.142,.077,.165,beam)
  }
  for(const x of [5.176,8.169,11.162,14.155]){
    for(const z of [-.281,2.412]){
      b(shed,x,1.388,z,.215,2.776,.215,beam);
      b(shed,x,1.27,z,.219,.225,.219,0x898783);
      b(shed,x,.145,z,.222,.29,.221,0x8e8d88);
      shade(x-22.6,z+5.60,.91,.85);
    }
  }
  for(const z of [-.281,2.412]){
    b(shed,7.094,2.849,z,14.78,.256,.205,beam);
    for(const x of [-.176,2.58,5.176,8.169,11.162,14.155]){
      b(shed,x,2.849,z,.111,.269,.226,al)
    }
  }
  for(const x of [-.05,2.532,5.176,8.169,11.162,14.155]){
    b(shed,x,3.012,mid,.096,.082,depth-.34,iron);
    for(const s of [-1,1]){
      const e=mid+s*(depth/2-.155);
      stroke(shed,[x,3.07,e],[x,3.451,mid],.085,iron);
      stroke(shed,[x,3.051,mid],[x,3.242,(mid+e)/2],.053,iron);
      b(shed,x,3.143,(mid+e)/2,.048,.193,.048,iron)
    }
    b(shed,x,3.234,mid,.053,.404,.053,iron)
  }
  for(const s of [-1,1]){
    for(let i=1;i<=3;i++)
      b(shed,7.10,3.525-.123*i,mid+s*(depth/2-.125)*i/3,14.86,.064,.071,ash);
    const roof=attach(shed,7.10,3.374,mid+s*depth*.25);
    roof.rotation.x=s*.219;
    b(roof,0,0,0,14.968,.034,1.847,0x99a3a6);
    for(let i=0;i<122;i++){
      const x=-7.431+i*.1227;
      b(roof,x,.023,0,.048,.027,1.851,0xadb8ba);
      b(roof,x,-.021,0,.049,.024,1.847,0x80898c)
    }
    b(roof,0,-.041,s*.922,14.965,.059,.051,0xadb9bb);
    cy(roof,0,-.066,s*.946,.053,14.958,0xc1cccd,0,0,pi/2)
  }
  b(shed,7.1,3.606,mid,15.005,.047,.165,0xc2cbcd);
  b(shed,9.803,.165,2.404,8.822,.331,.13,0xc3bca9);
  // Waiting area with tubular-legged benches and bins.
  for(const cx of [7.03,9.824,12.58]){
    const seat=attach(shed,cx,0,1.909,pi);
    for(const z of [-.2,-.1,0,.1,.2])b(seat,0,.445,z,1.87,.036,.091,0x806454);
    for(const x of [-.935,.935]){
      b(seat,x,.397,0,.049,.067,.482,iron);
      for(const z of [-.186,.186]){
        cy(seat,x,.313,z,.037,.626,ash);cy(seat,x,.018,z,.097,.034,iron)
      }
      stroke(seat,[x,.619,-.186],[x,.619,.186],.038,ash)
    }
    shade(cx-22.6,7.509,2.92,1.15);
    const bin=attach(shed,cx+1.189,0,1.82);
    cy(bin,0,.285,0,.29,.431,iron);b(bin,0,.042,0,.351,.084,.093,iron);cy(bin,0,.494,0,.302,.026,ash);cy(bin,0,.509,0,.256,.011,seal);
    for(const s of [-1,1])cy(bin,s*.164,.274,0,.024,.547,al);
    b(bin,0,.567,0,.344,.039,.127,ash)
  }
  // Static canopy shadow without a separate shadow map.
  const shadow=tex(256,96,(a,w,h)=>{
    for(let j=0;j<20;j++)rect(a,j,j,w-2*j,h-2*j,'rgba(24,29,39,.019)')
  });
  flat(-15.666,.009,6.39,17.146,4.06,new T.MeshBasicMaterial({map:shadow,transparent:true,opacity:.77,depthWrite:false}));
  return shed;
}
if(typeof window!=='undefined')window.kalPavilion=kalPavilion;
