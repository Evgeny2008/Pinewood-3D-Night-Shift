/* Pinewood. Local 3D scene. Dimensions are illustrative unless specified.
   Metres, Y up. X=0 at DB-1. Positive X points outbound. */
window.makeStation=function(T,photo=false,cfg={}){
  const dir=photo?-1:1;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(47,1.6,.035,2400),V=T.Vector3;
  const target=photo?new V(.74,1.74,-8.163):new V(-1.7,1.69,-6.62);
  if(photo)camera.position.set(-1.29,1.85,-5.95);else camera.position.set(3.64,2.09,-3.92);camera.lookAt(target);
  
  let seed=9761737;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),rr=(a,b)=>a+r()*(b-a);
  const c=n=>new T.Color(n),pi=Math.PI,materials=new Map(),sets=new Map();
  function group(x=0,y=0,z=0,a=0,id='',p=scene){
    const g=new T.Group();p.add(g);g.position.set(x,y,z);g.rotation.y=a;if(id)g.userData.id=id;return g;
  }
  const geo={b:new T.BoxGeometry(1,1,1),p:new T.PlaneGeometry(1,1),y:new T.CylinderGeometry(.5,.5,1,12),o:new T.DodecahedronGeometry(.5,0),q:new T.ConeGeometry(.5,1,9)};
  function mat(v){if(typeof v==='object')return v;if(!materials.has(v))materials.set(v,new T.MeshLambertMaterial({color:v}));return materials.get(v)}
  function basic(v){return new T.MeshBasicMaterial({color:v})}
  function part(g,k,x,y,z,w,h,d,v,ax=0,ay=0,az=0){
    const m=new T.Mesh(geo[k]||k,mat(v));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(ax,ay,az);return m
  }
  const b=(...a)=>part(a.shift(),'b',...a),cy=(g,x,y,z,w,h,v,ax=0,ay=0,az=0)=>part(g,'y',x,y,z,w,h,w,v,ax,ay,az);
  function stroke(g,A,B,d,v){const q=new V(...A),p=new V(...B),u=p.clone().sub(q),m=cy(g,...q.lerp(p,.5).toArray(),d,u.length(),v);m.quaternion.setFromUnitVectors(new V(0,1,0),u.normalize());return m}
  function conduit(g,pts,d,v){
    let curve=new T.CatmullRomCurve3(pts.map(i=>new V(...i)));
    const m=new T.Mesh(new T.TubeGeometry(curve,Math.max(14,pts.length*5),d/2,8),mat(v));g.add(m);return m
  }
  function tex(w,h,draw,rx=1,ry=1){
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d',{willReadFrequently:true}),w,h);
    const t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
  }
  const lam=(map,opt={})=>new T.MeshLambertMaterial({map,...opt});
  const panel=(g,x,y,z,w,h,m,ax=0,ay=0)=>{
    if(photo&&Math.abs(ax)<1.36&&m.map?.repeat?.x===1)m.map.repeat.x=-1;
    return part(g,'p',x,y,z,w,h,1,m,ax,ay)
  };
  const flat=(x,y,z,w,h,m)=>panel(scene,x,y,z,w,h,m,-pi/2);
  function writing(ctx,s,x,y,n,color='#fff',a='center',weight=700){ctx.font=weight+' '+n+'px Segoe UI,Arial,sans-serif';ctx.textAlign=a;ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(s,x,y)}
  const shadow=tex(128,128,(a)=>{const j=a.createRadialGradient(64,64,0,64,64,64);j.addColorStop(0,'rgba(0,0,0,.58)');j.addColorStop(.52,'rgba(0,0,0,.26)');j.addColorStop(1,'rgba(0,0,0,0)');a.fillStyle=j;a.fillRect(0,0,128,128)});
  const ao=new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false,opacity:.88});
  function shade(x,z,w,d,y=.004){flat(x,y,z,w,d,ao)}
  const steel=0x9ca7a9,white=0xe5e8e4,light=0xc9d0ce,metal=0x535e62,dark=0x263336,rust=0x714833;
  const sky=new T.Mesh(new T.SphereGeometry(1900,28,18),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{top:{value:c(0x5ba6e5)},edge:{value:c(0xf4f5ea)}},
    vertexShader:'varying vec3 wp;void main(){wp=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 wp;uniform vec3 top;uniform vec3 edge;void main(){float v=clamp(normalize(wp).y*1.52,0.,1.);gl_FragColor=vec4(mix(edge,top,pow(v,.63)),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'
  }));sky.renderOrder=-2;scene.add(sky);
  const hemi=new T.HemisphereLight(0xe4f3ff,0xd1b795,1),sun=new T.DirectionalLight(0xfff0d7,1);
  sun.position.set(13,17,8);scene.add(hemi,sun);scene.fog=new T.FogExp2(0xdce9ee,.013);
  const tile=lam(tex(1024,1024,(a,W,H)=>{
    a.fillStyle='#755f56';a.fillRect(0,0,W,H);
    for(let i=0;i<32;i++)for(let j=-1;j<16;j++){
      const x=i*32,y=j*64+i%2*32,k=rr(-18,20);
      a.fillStyle='rgb('+(197+k)+','+(143+k)+','+(103+k)+')';a.fillRect(x+1.5,y+1.5,30,62);
      a.fillStyle='#ffe2c97f';a.fillRect(x+2,y+2,29,1.6);a.fillRect(x+2,y+3,1.7,60);
      a.fillStyle='#472f2333';a.fillRect(x+29,y+2,1.5,61)
    }
    for(let i=0;i<36000;i++){a.fillStyle=r()<.5?'#332f242a':'#ffe6c432';a.fillRect(r()*W,r()*H,rr(.3,2.5),rr(.3,2.5))}
  },23,1.25));
  function grain(base,cols,rx,ry,count=12000,size=3){
    return lam(tex(512,512,a=>{
      a.fillStyle=base;a.fillRect(0,0,512,512);
      for(let i=0;i<count;i++){a.fillStyle=cols[Math.floor(r()*cols.length)];const x=r()*512,y=r()*512,k=rr(.3,size);a.beginPath();a.moveTo(x,y);a.lineTo(x+k,y-k*.25);a.lineTo(x+k*.5,y+k*.7);a.closePath();a.fill()}
    },rx,ry))
  }
  const stone=grain('#a4a39b',['#55585340','#fffae948','#42362e22'],7,1);
  const ballast=grain('#635449',['#ac9486','#382f29','#938577','#56423d','#473a32','#89725e'],132,2,35000,12);
  const grass=grain('#6b8445',['#caca62','#3d612b','#284726','#5c8036','#9d9c54'],128,17,17000,10);
  b(scene,0,-1.7,0,820,.16,158,grass);
  const land=grass.map.clone();land.repeat.set(210,138);land.needsUpdate=true;
  flat(-116,-1.723,0,1500,1300,lam(land));
  flat(0,-1.309,0,790,8.85,ballast);
  b(scene,0,-1.49,0,800,.345,9.1,0x645346);
  const castIron=grain('#8d8479',['#553f3c55','#fefbef4f','#34333131'],1,6,22000,5);
  const crossBrick=tile.map.clone();crossBrick.repeat.set(1,1);crossBrick.needsUpdate=true;
  const gate=new T.Group(),stairs=new T.Group();
  const bay=73.6/36;
  for(let side of [-1,1]){
    let z=side*2.35;flat(76,-1.61,side*6.37,253,4.27,0x423e37);
    for(let x=-146;x<339;x+=.57){
      const shade=Math.round(rr(0,20));
      b(scene,x,-1.245,z,.235,.17,2.69,0x897e70+shade*0x010101);
      b(scene,x,-1.154,z,.247,.043,.93,0x6a5849)
    }
    for(let offset of [-.76,.76]){
      b(scene,0,-1.14,z+offset,695,.045,.15,rust);
      b(scene,0,-1.068,z+offset,695,.135,.026,0x6a4432);
      b(scene,0,-.99,z+offset,695,.052,.071,0x755545);
      b(scene,0,-.96,z+offset,695,.008,.069,0xc0c1be);
      for(let x=-80.45;x<239;x+=.57){
        b(scene,x,-1.124,z+offset,.18,.08,.28,0x644938);
        for(let l of [-1,1])b(scene,x,-1.069,z+offset+.101*l,.085,.075,.055,0x4e3b2b)
      }
    }
    for(let x=-36;x<=36;x+=3.6){
      b(scene,x,-.92,side*6.28,.43,1.46,3.8,0x414342);
      b(scene,x,-.29,side*6.28,.65,.26,4.35,0x555652)
    }
    b(scene,0,-.155,side*6.3,73.6,.299,4.34,stone);
    flat(0,0,side*6.3,73.6,4.34,tile);
    b(scene,0,.002,side*4.68,73.6,.006,.078,0xffcb53);
    b(scene,0,-.085,side*4.14,73.6,.176,.085,0xcdd1ca);
    flat(0,.001,side*8.342,73.6,.244,stone);
    for(let i=0;i<=36;i++){
      const x=-36.8+i*bay;
      b(scene,x,.56,side*8.235,.076,1.12,.071,light);
      b(scene,x,1.14,side*8.235,.088,.05,.083,white);
      if(i===36)continue;
      const rail=side<0&&i===0?gate:scene;
      b(rail,x+bay/2,1.069,side*8.235,bay-.054,.058,.058,light);
      b(rail,x+bay/2,.14,side*8.235,bay-.054,.058,.058,light);
      for(let j=1;j<=16;j++)b(rail,x+j*bay/17,.613,side*8.235,.036,.927,.038,0xc7d1d1)
    }
    const sign=lam(tex(1024,300,(a,w,h)=>{
      a.fillStyle='#424647';a.fillRect(0,0,w,h);a.fillStyle='#bf3234';a.fillRect(0,220,w,h-220);
      writing(a,'Pinewood',38,82,110,'#fff','left',600);writing(a,'Northern Line',41,176,58,'#e1e3e3','left',400);
      writing(a,side===1?'1':'2',918,112,162,'#fff','center',400);
      writing(a,side===1?'Inbound   |   To Central':'Outbound   |   To Lake End',41,260,41,'#fff','left',400)
    }));
    for(let x of [-26,side===1?-6:-3.8,22,82,140,188]){
      let h=2.35,z=8.105*side,angle=side===1?pi:0;if(x===-3.8){z=-7.93;angle=.04}let g=group(x,h,z,angle);
      for(let i of [-1,1]){b(g,i*1.39,-1.17,0,.065,2.56,.055,steel);shade(x+i*1.39,z-i*1.39*Math.sin(angle),.55,.5)}
      b(g,0,0,0,2.82,.823,.071,metal);panel(g,0,0,.037,2.784,.802,sign)
    }
    for(let x of [side===1?-29:17,side===1?2:11,25]){
      const g=group(x,0,side*7.7,side===1?pi:0);
      for(let u of [-.8,.8]){b(g,u,.24,0,.09,.47,.45,metal);b(g,u,.63,-.245,.05,.6,.055,metal,-.18)}
      for(let j=0;j<4;j++)b(g,0,.461,.195-.126*j,2.05,.05,.112,0xa87953);
      for(let j=0;j<3;j++)b(g,0,.6+j*.123,-.236-j*.022,2.05,.106,.05,0xa87953,-.18);
      shade(x,side*7.7,3,1.2)
    }
    // Steel cantilevers, brackets, insulators, wires and droppers parallel to the platform.
    const porcelain=0x493733;
    for(let x=-131;x<=319;x+=50){
      const zz=8.91*side, dot=(X,Y,Z)=>[X,Y,side*Z];
      const mast=group(x,0,zz);mast.name='Catenary mast';
      const pole=new T.CylinderGeometry(.131,.221,12.08,14);
      part(mast,pole,0,4.42,0,1,1,1,castIron);
      for(const [h,w,color] of [[.33,.43,0xc8c0b3],[.73,.41,0xa7342b],[6.36,.333,steel],[7.81,.33,metal],[9,.306,metal],[10.45,.31,steel]])cy(mast,0,h,0,w,h===.33?.75:.086,color);
      const poleTag=lam(tex(128,72,a=>{a.fillStyle='#eee4ca';a.fillRect(0,0,128,72);writing(a,String(173+Math.round((x+31)/50)),64,36,47,'#363532')}));
      panel(mast,0,3,-.196*side,.29,.16,poleTag,0,side>0?pi:0);
      b(scene,x,7.77,side*5.13,.086,.117,7.85,metal);
      b(scene,x,7.85,side*5.13,.114,.024,7.85,light);
      stroke(scene,dot(x,9.52,8.91),dot(x,7.83,1.65),.027,metal);
      for(const h of [6.24,6.69,7.27])b(scene,x,h,side*4.32,.049,.043,.37,dark);
      for(const u of [4.16,4.46])stroke(scene,dot(x,7.3,u),dot(x,5.24,u),.035,metal);
      for(const u of [4.16,4.46,2.38]){
        cy(scene,x,7.43,u*side,.042,.69,metal);
        for(let j=0;j<3;j++)cy(scene,x,7.62-j*.133,u*side,.163,.046,porcelain)
      }
      stroke(scene,dot(x,5.47,4.47),dot(x,5.56,1.97),.04,metal);
      stroke(scene,dot(x,5.53,3.98),dot(x,5.09,2.35),.032,metal);
      stroke(scene,dot(x,5.8,4.12),dot(x,5.52,3.01),.026,metal);
      for(let j=0;j<5;j++)cy(scene,x,5.475,side*(3.74+j*.049),.126,.023,porcelain,pi*.49);
      b(scene,x,8.12,side*10.99,.073,.074,4.42,metal);
      stroke(scene,dot(x,9.59,8.91),dot(x,8.14,12.68),.023,metal);
      for(const u of [9.89,11.31,12.78]){
        for(let j=0;j<3;j++)cy(scene,x,8.05-j*.124,u*side,.145,.05,porcelain);
        if(x<319)conduit(scene,[dot(x,7.77,u),dot(x+25,6.87,u),dot(x+50,7.77,u)],.026,dark)
      }
      if(x<319){
        for(const v of [-.028,.028])stroke(scene,dot(x,5.09,2.35+v),dot(x+50,5.09,2.35+v),.018,0x423e3e);
        const point=j=>dot(x+5*j,7.1-1.11*Math.sin(j*pi/10),2.35);
        for(let j=0;j<10;j++){
          stroke(scene,point(j),point(j+1),.027,dark);
          stroke(scene,point(j),dot(x+5*j,5.09,2.35),.014,dark)
        }
        conduit(scene,[point(1),[x+6,6.48,z],[x+10,5.5,z],[x+12,5.09,z]],.022,dark)
      }
    }
    // End railing with access to the steps and crossing.
    for(const xx of [-50.46,202.44]){
      const len=xx<0?2.16:3.58,z0=8.235-len;
      for(let q=0;q<3;q++)b(scene,xx,.56,side*(z0+len*q/2),.067,1.12,.068,light);
      for(let y of [.14,1.066])b(scene,xx,y,side*(z0+len/2),.065,.063,len,light);
      for(let q=1;q<len/.133;q++)b(scene,xx,.60,side*(z0+.133*q),.037,.89,.036,light)
    }
    for(let j=0;j<7;j++){
      const x=-50.7-j*.33;
      b(scene,x,-.515-.08*j,side*5.12,.33,1.026-.158*j,1.76,stone);
      b(scene,x-.133,-.006-.16*j,side*5.12,.055,.009,1.75,0xf5c24d)
    }
    for(const s of [-1,1]){
      const z=5.12*side+.86*s;
      stroke(scene,[-50.5,1.07,z],[-52.96,-.001,z],.05,steel);
      for(let q=0;q<3;q++)cy(scene,-50.5-1.17*q,.54-.512*q,z,.053,1.08,steel)
    }
    for(let x of [-32,52,119,189]){
      const z=side*5.84;
      cy(scene,x,2.34,z,.103,4.68,0xb6b8ad);
      for(let j=0;j<16;j++)cy(scene,x,.27+j*.243,z,.106,.114,0x363738,0,0,.26);
      for(const d of [-1,1]){
        b(scene,x+.104*d,4.4,z,.15,.046,.09,metal);
        const horn=part(scene,new T.CylinderGeometry(.169,.053,.31,12),x+.24*d,4.33,z,1,1,1,light,0,0,-d*1.94);
        cy(scene,x+.39*d,4.277,z,.276,.018,0x666969,0,0,-d*1.94)
      }
    }
    for(const x of [-38,35,77,116,142,171]){
      const z=side*7.69;
      for(const j of [-.85,.85]){
        for(const k of [-.21,.21])cy(scene,x+j,.26,z+k,.052,.5,metal);
        conduit(scene,[[x+j,.38,z-.26],[x+j,.71,z-.23],[x+j,.79,z],[x+j,.71,z+.23],[x+j,.38,z+.26]],.046,steel);
      }
      for(let j=-2;j<=2;j++)b(scene,x,.47,z+j*.106,2.05,.05,.097,0x83786c);
      shade(x,z,2.6,.9)
    }
    for(let j=0;j<11;j++)b(scene,-54.4+j*.30,-1.065,side*2.35,.292,.195,1.34,0x4d4643);
  }
  for(const z of [-4.47,0,4.47]){
    b(scene,-53,-1.08,z,3.08,.245,z===0?3.05:2.56,stone);
    panel(scene,-53,-.951,z,3.08,z===0?3.05:2.56,lam(crossBrick),-pi/2)
  }
  const tools16={T,scene,group,mat,b,cy,stroke,conduit,tex,lam,panel,flat,shade,writing,pi};
  if(typeof kalPavilion==='function')kalPavilion(tools16);
  if(typeof kalLandscape==='function')kalLandscape({...tools16,sky,r,rr,part,geo});
  // Red and white communications mast on the inbound approach.
  for(let n=0;n<11;n++){
    const z=-25,x=-78,m=n%2?white:0xb83f34,w=1.48-.101*n;
    for(const u of [-1,1])for(const v of [-1,1]){
      const p=[x+w*u,n*2.66-1.6,z+w*v];
      stroke(scene,p,[x+(w-.101)*u,n*2.66+1.06,z+(w-.101)*v],.093,m);
      stroke(scene,p,[x-(w-.101)*u,n*2.66+1.06,z+(w-.101)*v],.037,m);
      stroke(scene,p,[x+(w-.101)*u,n*2.66+1.06,z-(w-.101)*v],.037,m);
      if(n===10)b(scene,x+w*2*u,27.5,z+w*2*v,.27,2.13,.15,white)
    }
  }

  // Steps behind the second validator at the city end. When the layout changes,
  // the fence panel returns to the opening.
  stairs.position.set(-36.8+bay/2,0,-8.47);stairs.name='platform-2-stairs';
  for(let j=0;j<10;j++){
    const h=1.62-j*.162;
    b(stairs,0,-1.62+h/2,-.15-j*.30,bay,h,.30,stone);
    b(stairs,0,-.162*j+.004,-.262-j*.30,bay,.009,.055,0xfacf56)
  }
  b(stairs,0,-1.653,-4,bay,.08,2,stone);
  for(let d of [-1,1]){
    const x=d*bay/2;
    for(let j of [0,3,6,9])cy(stairs,x,.5-.162*j,-.15-j*.30,.053,1.12,steel);
    for(let y of [.51,1.06]){
      stroke(stairs,[x,y,.235],[x,y,-.15],.061,steel);
      stroke(stairs,[x,y,-.15],[x,y-1.458,-2.85],.061,steel)
    }
  }
  const leaves=mat(0x345935);
  const pz=-8.54;
  const concrete=grain('#b5aa94',['#7b6f5588','#b4ab879a','#4f4d3956','#fcf5e377'],1,6,29000,6);
  cy(scene,0,2.55,pz,.337,8.35,concrete);
  cy(scene,0,.42,pz+.183,.067,3.87,light);
  for(let y of [-.61,.62,1.31,1.87,2.25,2.71,4.85,5.92]){
    cy(scene,0,y,pz,.354,.058,steel);b(scene,0,y,pz+.196,.115,.041,.046,steel)
  }
  for(let y of [1.71,2.05]){
    b(scene,0,y,pz+.186,1.065,.08,.063,metal);
    b(scene,0,y+.031,pz+.19,1.068,.016,.079,steel);
    b(scene,0,y-.031,pz+.19,1.068,.016,.079,steel)
  }
  const lampA=basic(0x2fee84),lampB=basic(0x46c9ff),lampC=basic(0x6dff89),screen=basic(0xd0e9ce);
  const hazard=lam(tex(256,224,a=>{
    a.lineJoin='round';a.lineWidth=15;a.fillStyle='#ffcb0b';a.strokeStyle='#191b19';
    a.beginPath();a.moveTo(128,12);a.lineTo(244,214);a.lineTo(12,214);a.closePath();a.fill();a.stroke();
    a.fillStyle='#1f251f';a.beginPath();a.moveTo(147,50);a.lineTo(88,135);a.lineTo(129,126);a.lineTo(111,185);a.lineTo(166,99);a.lineTo(127,108);a.closePath();a.fill()
  }),{alphaTest:.49});
  const decals=[true,false].map(first=>lam(tex(640,202,(a,w,h)=>{
    a.fillStyle='#182f3a';a.fillRect(0,0,w,h);a.fillStyle='#38c8ae';a.fillRect(0,0,18,h);
    writing(a,first?'MSB-1':'DB-1',w/2,104,144,'#fff')
  })));
  const mainMeter=lam(tex(384,178,(a,w,h)=>{
    a.fillStyle='#253335';a.fillRect(0,0,w,h);a.fillStyle='#a1b5b6';a.fillRect(12,12,360,154);
    writing(a,'CE208',192,50,53,'#344541');writing(a,'kWh',192,126,60,'#2c3c39')
  }));
  function reading(s){
    const t=mainMeter.map,a=t.image.getContext('2d',{willReadFrequently:true});
    a.fillStyle='#253335';a.fillRect(0,0,384,178);a.fillStyle='#a1b5b6';a.fillRect(12,12,360,154);
    if(s.meter??s.grid){
      writing(a,'CE208  ·  '+(s.meterUnit||'kWh'),192,53,43,'#344541');
      writing(a,s.meterText||'00000.00',192,124,69,'#1c3331')
    }
    t.needsUpdate=true
  }
  function cabinet(first){
    const id=first?'input':'board',w=first?.546:.502,h=first?.716:.622,d=first?.32:.31,y=1.889,xc=first?-.316:.314;
    const g=group(xc,y,-8.163,first?.232:.031,id);
    b(g,0,0,0,w,h,d,0xb7c0bf);
    b(g,0,.5*h+.006,0,w+.022,.028,d+.034,0xe3e6e3,.026);
    b(g,0,0,d*.5,w-.002,h-.002,.023,metal);
    b(g,0,0,d*.5+.022,w-.018,h-.022,.033,first?0xdde1da:0xe7ebe6);
    const f=d*.5+.039;
    for(let i of [-1,1])cy(g,-w*.49,i*h*.321,f-.028,.026,.067,steel);
    cy(g,w*.376,-.049,f,.044,.024,metal,pi/2);cy(g,w*.376,-.049,f+.014,.029,.012,light,pi/2);b(g,w*.376,-.049,f+.022,.0045,.022,.005,dark);
    panel(g,0,h*.311,f+.001,w*.756,w*.239,decals[first?0:1]);
    panel(g,0,-h*.274,f+.001,.17,.148,hazard);
    if(first){
      b(g,0,.022,f+.005,.233,.119,.017,dark);panel(g,0,.022,f+.014,.218,.101,mainMeter);
      cy(g,-.156,.027,f+.011,.034,.027,dark,pi/2);cy(g,-.156,.027,f+.026,.025,.009,lampA,pi/2)
    }else{
      for(let j of [-1,1]){
        cy(g,j*.061,.007,f+.007,.058,.024,dark,pi/2);cy(g,j*.061,.007,f+.021,.047,.016,j<0?lampC:lampB,pi/2);
      }
    }
    for(let a=-2;a<=2;a++){
      cy(g,a*.081,-.5*h-.019,0,.052,.044,metal);
      cy(g,a*.081,-.5*h-.041,0,.046,.017,dark)
    }
    return g
  }
  const input=cabinet(true),board=cabinet(false);
  // Cable entries are positioned in the local coordinates of each cabinet.
  function gland(g,n){return g.localToWorld(new V(n*.081,g===input?-.387:-.34,0)).toArray()}
  const ribbed=lam(tex(64,8,(a)=>{a.fillStyle='#1f2c30';a.fillRect(0,0,64,8);a.fillStyle='#0f1919';a.fillRect(0,0,24,8);a.fillStyle='#334042';a.fillRect(27,0,7,8)},92,1));
  for(let i of [-1,1]){
    const x=i*.133,z=-8.344;
    cy(scene,x,-.18,z,.101,2.543,light);
    cy(scene,x,1.084,z,.107,.041,steel);
    b(scene,x,.62,z-.08,.122,.059,.168,steel);
    for(let j of [-1,1]){
      const port=i<0?gland(input,j===-1?-2:0):gland(board,j);
      const tx=x+.024*j,tz=z-.009*j,ty=j*i>0?1.208:1.26;
      conduit(scene,[[tx,1.065,tz],[tx,1.15,tz],[tx+(port[0]-tx)*.25,ty,tz+.035],[port[0],ty+.086,port[2]],[port[0],port[1]-.042,port[2]],port],.04,ribbed)
    }
  }
  const aIn=gland(input,2),aOut=gland(board,-2),lampWire=gland(board,2);
  conduit(scene,[aIn,[aIn[0],1.382,aIn[2]],[aIn[0]+.064,1.32,aIn[2]+.025],[aOut[0]-.064,1.32,aOut[2]+.025],[aOut[0],1.382,aOut[2]],aOut],.041,ribbed);
  conduit(scene,[lampWire,[lampWire[0],1.37,lampWire[2]],[.288,1.351,-8.45],[.179,1.566,-8.471],[.151,2.625,-8.462],[.15,5.92,-8.45]],.039,ribbed)
  // Reader power and successful validation are shown independently.
  // Enclosure profile in metres, with the passenger on the +Z side.
  const validBezel=mat(0x1166b1),vDeep=mat(0x074b89),vGrass=mat(0x087d53);
  // Sections have rounded vertical corners. Each row specifies the height,
  // front edge, rear edge, width and radius.
  function vShell(rows){
    const verts=[],ix=[],rings=[];
    for(const [h,f,z,w,r] of rows){
      const ring=[];
      for(let j=0;j<4;j++)for(let i=0;i<7;i++){
        const angle=(j+i/6)*pi/2;
        ring.push([(j===0||j===3?1:-1)*(w/2-r)+r*Math.cos(angle),h,(j<2?f-r:z+r)+r*Math.sin(angle)]);
      }
      rings.push(ring)
    }
    const n=rings[0].length;
    for(let k=1;k<rings.length;k++){
      const off=verts.length/3,lo=rings[k-1],hi=rings[k];
      for(const row of [lo,hi])for(const p of row)verts.push(...p);
      for(let j=0;j<n;j++){
        const a=off+j,b=off+(j+1)%n;ix.push(a,a+n,b,b,a+n,b+n)
      }
    }
    for(const [row,top] of [[rings[0],false],[rings.at(-1),true]]){
      const k=verts.length/3;for(const p of row)verts.push(...p);
      for(let i=1;i<n-1;i++)if(top)ix.push(k,k+i+1,k+i);else ix.push(k,k+i,k+i+1)
    }
    const h=new T.BufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute(verts,3));h.setIndex(ix);h.computeVertexNormals();return h
  }
  const vHead=vShell([[.895,.198,-.124,.358,.039],[1.032,.198,-.124,.358,.039],
      [1.046,.194,-.124,.358,.039],[1.139,.076,-.124,.358,.016],[1.46,.076,-.124,.358,.016],
      [1.564,.218,-.124,.358,.046],[1.661,.218,-.124,.358,.046],[1.672,.211,-.124,.352,.04],[1.676,.204,-.124,.345,.034]]),
    vBack=vShell([[.018,-.115,-.207,.36,.016],[1.56,-.115,-.207,.36,.016],[1.662,-.115,-.204,.36,.015],[1.671,-.118,-.198,.348,.015]]),
    vReader=vShell([[1.032,.197,.121,.256,.023],[1.044,.196,.12,.258,.019],[1.145,.077,.063,.254,.006]]),
    vBase=vShell([[.006,.189,-.202,.35,.035],[.015,.198,-.207,.36,.039],[.071,.198,-.207,.36,.039]]),
    vGreenDoor=vShell([[.072,.026,-.014,.349,.017],[.524,.026,-.014,.349,.017]]),
    vBlueDoor=vShell([[.525,.026,-.014,.349,.017],[.893,.026,-.014,.349,.017]]);
  const vInk=mat(0x121921);
  const vTap=lam(tex(512,320,(a,w,h)=>{
    a.fillStyle='#192330';a.fillRect(0,0,w,h);
    a.strokeStyle='#e3ecec';a.lineWidth=6;a.lineJoin='round';a.lineCap='round';
    a.save();a.translate(251,156);a.rotate(-.16);
    a.strokeRect(-85,-57,170,114);a.fillStyle='#e3ecec';a.fillRect(-81,-32,162,15);
    a.fillRect(-67,15,37,18);a.restore();
    for(let i=0;i<3;i++){a.beginPath();a.arc(261,142,24+13*i,-.75,.75);a.stroke()}
    a.strokeStyle='#b9ccce';a.lineWidth=4;
    a.beginPath();a.ellipse(255,154,138,121,0,0,pi*2);a.stroke()
  }));
  const vGlass=lam(tex(384,500,(a,w,h)=>{
    a.fillStyle='#090e12';a.fillRect(0,0,w,h);
    a.fillStyle='#152128';a.beginPath();a.moveTo(0,0);a.lineTo(w,0);a.lineTo(w,45);a.lineTo(0,242);a.fill();
    a.strokeStyle='#d9e3e1';a.lineWidth=10;a.lineJoin='round';a.lineCap='round';
    a.beginPath();a.moveTo(76,443);a.lineTo(99,467);a.lineTo(133,418);a.stroke();
    a.beginPath();a.moveTo(244,418);a.lineTo(286,464);a.moveTo(286,418);a.lineTo(244,464);a.stroke();
    a.fillStyle='#303c43';a.fillRect(186,415,3,56)
  }));
  function vHousing(g,displayMat,validLamp){
    const add=(shape,m)=>part(g,shape,0,0,0,1,1,1,m);
    add(vBase,0x066843);add(vBack,vGrass);
    for(const d of [-1,1]){
      b(g,.174*d,.297,.022,.012,.454,.287,vGrass);
      b(g,.174*d,.712,.022,.012,.374,.287,validBezel);
      b(g,.177*d,.895,-.117,.005,1.52,.005,0x034a3a);
      for(const h of [.164,.523,1.357])cy(g,.181*d,h,-.153,.011,.003,0x90a1a2,0,0,pi/2);
      cy(g,d*.181,.787,-.049,.018,.005,steel,0,0,pi/2);
      b(g,d*.184,.787,-.049,.002,.01,.002,dark)
    }
    add(vHead,validBezel);
    for(const side of [-1,1]){
      b(g,.149*side,1.304,.088,.05,.334,.049,validBezel);
      b(g,.149*side,1.303,.113,.048,.326,.003,vDeep);

    }
    b(g,0,1.506,.151,.258,.012,.162,0x171f25,-.632);
    b(g,0,1.531,.208,.103,.007,.012,0x252f35,-.632);
    b(g,0,1.304,.084,.257,.339,.022,0x080e13);
    panel(g,0,1.304,.096,.251,.33,vGlass);
    b(g,0,1.337,.099,.184,.236,.009,0x0b121a);
    panel(g,0,1.337,.105,.1524,.2032,displayMat);
    cy(g,.099,1.204,.1,.014,.006,0xa9b8bf,pi/2);
    cy(g,.099,1.204,.105,.009,.007,validLamp,pi/2);
    add(vReader,vInk);
    const tray=panel(g,0,1.098,.144,.247,.145,vTap,-.867);
    tray.name='Reader tray';
    for(const d of [-1,1])cy(g,d*.103,1.12,.123,.007,.005,0xa2acb0,.704);
  }
  function vDoor(p){
    b(p,.176,.484,-.009,.35,.819,.009,0x11302f);
    part(p,vGreenDoor,.176,0,0,1,1,1,vGrass);
    part(p,vBlueDoor,.176,0,0,1,1,1,validBezel);
    for(const y of [.205,.799])cy(p,.005,y,0,.012,.058,y<.5?0x0b6446:0x074f89)
  }

  // Permanent ticket office supply. No interaction, circuit model or battery.
  function staticValidator(x,z,a=pi){
    const g=group(x,0,z,a);
    g.name='Platform 1 · validator powered by the ticket office';g.userData.staticValidator=true;
    const t=tex(384,392,()=>{});paintLCD(t,true,false,false,true);
    vHousing(g,new T.MeshBasicMaterial({map:t}),basic(0x66e8c1));
    vDoor(group(-.176,0,.173,0,'',g));shade(x,z,1.16,.93);
    g.traverse(o=>{o.raycast=()=>{};if(o.material?.isMeshLambertMaterial)o.material.onBeforeCompile=withLamp});return g
  }
  // Shared AC supply with an individual branch to each validator.
  // Illustrative route along the fence and under the slab to the cable entry.
  const spacing=1.16,firstX=-1.364,postZ=-7.411,stands=[],tapX=.133-.05;
  const fleet={position:new V(),target:new V()},stand={position:new V(),target:new V()};
  const solar={position:new V(),target:new V()},front={position:new V(),target:new V()};
  let riser;
  function validator(index){
    const x=firstX-spacing*index,z=postZ,a=index===0?.333:.065;
    const root=group(0,0,0,0,'unit'+index);
    const g=group(x,0,z,a,'',root);
    const display=tex(384,392,()=>{}),displayMat=new T.MeshBasicMaterial({map:display});
    const badge=tex(384,260,()=>{}),badgeMat=new T.MeshBasicMaterial({map:badge});
    const validLamp=basic(0x2aff8c),lineLamp=basic(0x2aff8c);
    const jx=index?x+spacing:.133;
    if(index===0){
      // Section between the fixed drop and the horizontal route.
      riser=conduit(scene,[[jx,.41,-8.344],[jx,.33,-8.245],[tapX,.30,-8.133]],.04,ribbed);
      riser.name='AC-riser';riser.raycast=()=>{}
    }
    const link=stroke(root,[index?jx:tapX,.30,-8.133],[x,.30,-8.133],.04,dark);
    link.name='AC-feed';link.raycast=()=>{};
    // Raised numbers stay visible when the units are far apart.
    const flagMap=tex(240,180,q=>{
      q.fillStyle='#ffffff';q.fillRect(0,0,240,180);
      q.fillStyle='#113344';q.fillRect(7,7,226,166);
      writing(q,'#'+(index+1),120,94,index<9?92:75,'#ffffff')
    });
    const flag=new T.Sprite(new T.SpriteMaterial({map:flagMap,depthTest:false,depthWrite:false,transparent:true,fog:false}));
    flag.position.set(x,2.5,z);flag.renderOrder=20;
    const pin=cy(root,x,2,z,.035,1,basic(0x37c6b5));
    pin.material.depthTest=false;pin.material.depthWrite=false;pin.renderOrder=18;
    pin.raycast=()=>{};flag.raycast=function(ray,hits){if(this.visible&&ray.camera)T.Sprite.prototype.raycast.call(this,ray,hits)};
    root.add(flag);
    const cableBox=group(0,0,0,0,'',root),under=group(0,0,0,0,'',root);
    b(cableBox,x,.30,-8.133,.18,.146,.106,metal);
    b(cableBox,x,.30,-8.069,.156,.124,.023,light);
    cy(cableBox,x,.30,-8.05,.04,.016,lineLamp,pi/2);
    cy(cableBox,x,.215,-8.133,.063,.048,steel);
    cy(cableBox,x,.119,-8.133,.043,.213,dark);
    conduit(cableBox,[[x,.025,-8.133],[x,-.065,-8.113],[x,-.083,-7.85],[x,-.083,z-.075],[x,-.055,z],[x,.057,z]],.041,ribbed);
    // Galvanized conduit and junction box outside the slab edge. The cable runs
    // under the slab to its entry. The route view shows the conductors in section.
    const jbox=group(x,-.108,-8.589,0,'',under);jbox.name='JB-'+(index+1);
    jbox.userData.unit=index;
    b(jbox,0,0,0,.186,.155,.14,0x758186);
    b(jbox,0,0,-.076,.195,.16,.02,0xc0c7c7);
    for(const a of [-1,1]){
      cy(jbox,.111*a,0,0,.072,.054,steel,0,0,pi/2);
      for(const q of [-1,1])cy(jbox,.08*a,.06*q,-.091,.013,.012,dark,pi/2)
    }
    const namePlate=lam(tex(256,94,ctx=>{ctx.fillStyle='#ffedcd';ctx.fillRect(0,0,256,94);writing(ctx,'JB-'+(index+1),128,47,63,'#162928')}));
    panel(jbox,0,0,-.09,.127,.046,namePlate,0,pi);
    cy(jbox,0,-.093,0,.057,.044,metal);
    const path=[[x,-.205,-8.589],[x,-.316,-8.589],[x,-.399,-8.546],[x,-.415,-8.372],[x,-.415,z-.22],[x,-.393,z-.07],[x,-.317,z],[x,.045,z]];
    const branch=conduit(under,path,.042,ribbed);branch.name='Supply cable #'+(index+1);
    cy(under,x,-.308,z,.097,.025,metal);
    b(under,x,-.37,z-.48,.055,.11,.045,steel);
    b(under,x,-.445,z-.48,.157,.028,.068,metal);
    const overlay=group(0,0,0,0,'',under);overlay.name='Supply route #'+(index+1);
    const routeTint=basic(0x10ffc5);
    routeTint.depthTest=false;routeTint.depthWrite=false;routeTint.transparent=true;routeTint.opacity=.91;
    const take=conduit(overlay,[[x,-.108,-8.589],...path,[x,.279,z]],.023,routeTint);
    const core=cy(overlay,x,-.108,-8.589,.022,1,routeTint,0,0,pi/2);
    take.renderOrder=core.renderOrder=34;
    const cap=group(x,0,z-.273,0,'',root);
    solarRack(cap,index+1);
    under.userData.box=index;


    for(const a of [cableBox,under])a.traverse(o=>o.raycast=()=>{});
    panel(root,x,.009,z,1.55,1.075,ao,-pi/2);
    panel(root,x,.010,z,.85,.58,ao,-pi/2);
    if(index>0)panel(root,x-.51,.008,z-.21,1.8,.66,ao,-pi/2,.44);
    vHousing(g,displayMat,validLamp);
    const hatch=group(-.176,0,.173,0,'',g),box=group(0,0,0,0,'',g);
    const number=index+1;box.name='power-compartment-'+number;hatch.name='power-door-'+number;
    vDoor(hatch);
    b(hatch,.176,.49,-.011,.299,.678,.006,0x126349);
    for(const y of [.205,.79])b(hatch,.175,y,-.021,.312,.023,.012,0x279472);
    b(hatch,.176,.536,-.017,.273,.189,.006,0x122632);
    panel(hatch,.176,.536,-.021,.261,.177,badgeMat,0,pi);
    const face=(x,y,z,w,h,txt,fg='#0d3442',bg='#ecf4f4',parent=box)=>{
      const map=tex(512,128,q=>{q.fillStyle=bg;q.fillRect(0,0,512,128);writing(q,txt,256,66,Math.min(96,800/txt.length),fg)});
      return panel(parent,x,y,z,w,h,new T.MeshBasicMaterial({map}))
    };
    face(.176,.694,-.016,.25,.055,'Power compartment','#f6fff9','#004e40',hatch).rotation.y=pi;
    face(.176,.371,-.016,.24,.048,'LiFePO₄  /  12 V','#11564e','#eff6ed',hatch).rotation.y=pi;

    panel(hatch,.176,.292,-.019,.096,.083,hazard,0,pi);
    b(box,0,.508,-.111,.326,.753,.032,0x99a9b0);
    conduit(box,[[.014,.06,.012],[.153,.125,-.072],[.153,.738,-.072],[.098,.804,-.04]],.007,0x45ab55);
    cy(box,0,.118,0,.044,.027,steel);
    b(box,0,.112,0,.32,.015,.312,0x006349);
    for(const y of [.281,.47,.666,.809])b(box,0,y,-.064,.318,.041,.045,steel);
    for(const t of [-1,1]){
      const x=t*.151;
      const ac=t===1?0x2a559e:0x502e20;
      conduit(box,[[t*.009,.046,.0],[x,.116,-.036],[x,.421,-.04],[x,.743,-.039],[x*.74,t<0?.846:.85,-.011],[-.098+t*.019,.84,.022],[-.098+t*.019,.813,.023]],.009,ac);
      conduit(box,[[.019*t,.695,.022],[.019*t,.681,.019],[.046+t*.006,.694,.026],[.049+t*.006,.744,.026],[.069,.759,.021]],.008,ac);
      conduit(box,[[t*.076,.6,.046],[t*.142,.588,.03],[t*.142,.75,.037],[t*.132,.912,.046]],.010,t===1?0x253640:0xe32f24)
    }
    const localAZ=basic(0x263336),localZU=basic(0x263336),localDC=basic(0x263336);
    b(box,-.098,.757,.013,.081,.132,.16,white);
    const leverAC=b(box,-.098,.737,.107,.068,.025,.031,0x293740);
    face(-.098,.793,.096,.076,.032,'C10');
    b(box,.0,.757,.013,.091,.132,.16,white);
    b(box,.0,.754,.098,.073,.042,.016,0x162831);
    b(box,.0,.754,.109,.052,.016,.008,localAZ);
    face(0,.8,.096,.082,.021,'AZM');
    b(box,.099,.761,.009,.088,.107,.145,0xe6e1d3);
    cy(box,.099,.751,.092,.072,.036,0x46525a,pi/2);
    conduit(box,[[.099,.752,.111],[.099,.701,.14],[.074,.678,.066],[.055,.648,.038]],.014,0x192630);
    const charger=b(box,0,.588,.01,.253,.129,.19,0x264758);charger.name='local-zu-'+number;
    for(let i=0;i<8;i++)b(box,-.098+i*.021,.543,.106,.011,.019,.004,dark);
    face(-.022,.605,.108,.174,.059,'Charger #'+number,'#ffffff','#114966');
    cy(box,.091,.583,.11,.027,.014,localZU,pi/2);
    b(box,0,.448,.016,.251,.095,.156,white);
    face(-.053,.45,.096,.133,.038,'DC 40 A');
    const leverDC=b(box,.058,.452,.107,.058,.026,.027,0x20485a);
    cy(box,.105,.449,.102,.019,.014,localDC,pi/2);
    // Incoming terminals, charger terminals and output to the DC MCB.
    for(const d of [-1,1]){
      const phase=d<0?0x62402e:0x244580;
      conduit(box,[[-.098+.019*d,.692,.018],[-.097+.024*d,.676,.028],[-.049+.01*d,.683,.032],[.019*d,.841,.025],[.019*d,.821,.018]],.009,phase);
      for(const h of [.708,.808]){
        cy(box,-.098+.019*d,h,.094,.009,.005,steel,pi/2);
        cy(box,.019*d,h,.094,.009,.005,steel,pi/2)
      }
      conduit(box,[[.064*d,.526,.041],[.064*d,.517,.049],[.045*d,.511,.048],[.045*d,.491,.049]],.01,d<0?0xc62122:0x173b6d);
      for(const h of [.417,.479])cy(box,.091*d,h,.099,.011,.006,metal,pi/2)
    }
    const cells=[],blockLabels=[];
    // Two common conductors for four parallel battery blocks.
    for(const polarity of [-1,1]){
      const col=polarity<0?0xc62122:0x173b6d,xx=polarity*.151,zz=polarity<0?.125:.139;
      conduit(box,[[polarity*.033,.405,.064],[xx,.395,zz],[xx,.264,zz],[xx,.244,zz]],.007,col);
      for(const row of (polarity<0?[.389,.262]:[.380,.253])){
        const end=-polarity*.077+polarity*.041;
        stroke(box,[xx,row,zz],[end,row,zz],.007,col);
        for(const offset of [-.077,.077])stroke(box,[offset+.041*polarity,row,zz],[offset+.041*polarity,(row>.3?.384:.257),.075],.007,col);
      }
    }
    for(let j=0;j<4;j++){
      const x=j%2?.077:-.077,y=j<2?.324:.197;
      const bat=b(box,x,y,.011,.14,.104,.215,0x244864);bat.name='local-battery-'+number+'-'+(j+1);
      const led=basic(0x254751);cells.push(led);
      b(box,x,y+.04,.121,.137,.012,.007,led);
      face(x,y+.011,.122,.116,.025,'Battery '+(j+1));
      blockLabels.push(face(x,y-.019,.122,.116,.024,'12 V  20 Ah','#ddf3fd','#143450').material.map);
      for(const t of [-1,1])cy(box,x+t*.041,y+.058,.075,.015,.013,t===1?0x17242c:0xed3c28)
    }
    let lastAh=20;
    function setAh(ah){
      if(lastAh===ah)return;lastAh=ah;
      for(const map of blockLabels){
        const q=map.image.getContext('2d',{willReadFrequently:true});
        q.fillStyle='#143450';q.fillRect(0,0,512,128);
        writing(q,'12 V  '+ah+' Ah',256,66,63,'#ddf3fd');map.needsUpdate=true
      }
    }
    root.traverse(m=>{if(m.material?.isMeshLambertMaterial)m.material.onBeforeCompile=withLamp});
    return {root,overlay,cap,take,core,routeTint,setAh,box,hatch,charger,localAZ,localZU,localDC,leverAC,leverDC,cells,display,badge,validLamp,lineLamp,link,g,flag,pin,cableBox,under,baseX:x,last:''}
  }
  function paintLCD(display,valid,scan,boot,fixed=false){
    const a=display.image.getContext('2d',{willReadFrequently:true});
    a.fillStyle=!valid?'#10191c':scan?'#0c794e':'#26343b';a.fillRect(0,0,384,392);
    if(boot){writing(a,'LOADING',192,192,50,'#84ffe4')}else if(valid){
      if(scan){writing(a,'✓',192,137,156,'#fff');writing(a,'ACCEPTED',192,285,58,'#fff')}
      else{
        a.fillStyle='#192b34';a.fillRect(0,0,384,70);writing(a,'PINEWOOD',192,34,41,'#cad7d8');
        a.save();a.rotate(-.07);a.strokeStyle='#96bdb8';a.lineWidth=7;a.strokeRect(114,134,135,88);
        a.fillStyle='#96bdb8';a.fillRect(114,151,135,14);a.restore();
        writing(a,fixed?'Ticket':'Ready',192,273,58,'#d0e6df');
        a.fillStyle='#1f3a41';a.fillRect(0,335,384,57);writing(a,'RAIL',192,365,31);
      }
    }
    display.needsUpdate=true
  }

  function paintBadge(t,i,s,selected){
    const a=t.image.getContext('2d',{willReadFrequently:true});
    a.fillStyle=selected?'#ffe092':'#edf5f6';a.fillRect(0,0,384,260);
    writing(a,'#'+(i+1),192,78,120,'#153748');
    a.fillStyle=s.vpower?(s.source==='Battery'?'#754009':'#00634e'):'#572b26';
    a.fillRect(0,156,384,104);
    writing(a,s.zu?'CHARGER ON':'CHARGER OFF',192,183,43);
    writing(a,'Battery '+Math.round(s.percent||0)+'%',192,232,43);
    t.needsUpdate=true
  }
  // Models are cached. Inactive units, wiring and selection targets are removed.
  // Deck, track and railing sections extend to match the row of validators.
  // Section dimensions are approximate. Centre distances and pole offsets use
  // actual coordinate differences, independent of the railing spacing.
  const sections=[[],[]],sectionLen=20.35;
  let template=null;
  function extend(length,direction){
    const list=sections[direction>0?1:0],total=Math.max(0,Math.ceil((length-36.8)/sectionLen));
    if(total&&!template){
      const g=new T.Group(),l=sectionLen;
      const rgba=texture=>{const map=texture.map.clone();map.repeat.x*=l/73.6;map.needsUpdate=true;return lam(map)};
      const paving=rgba(tile);
      for(const side of [-1,1]){
        const z=side*6.3;
        b(g,-l/2,-.155,z,l,.299,4.34,stone);
        panel(g,-l/2,0,z,l,4.34,paving,-pi/2);
        b(g,-l/2,.002,4.68*side,l,.006,.078,0xffcb53);
        b(g,-l/2,-.085,4.14*side,l,.176,.085,0xcdd1ca);
        for(const y of [.14,1.07])b(g,-l/2,y,8.235*side,l,.058,.058,light);
        for(let j=0;j<10;j++){
          b(g,-(j+1)*2.035,.56,8.235*side,.076,1.12,.071,light);
          for(let k=1;k<17;k++)b(g,-(j+k/17)*2.035,.613,8.235*side,.036,.927,.038,0xc7d1d1)
        }
        for(let j=0;j<5;j++)b(g,-j*4.07,-.92,z,.43,1.46,3.8,0x414342);

      }
      const setBy=new Map();
      for(const m of g.children){
        const key=m.geometry.uuid+m.material.uuid;
        if(!setBy.has(key))setBy.set(key,[]);
        setBy.get(key).push(m)
      }
      template=new T.Group();
      for(const list of setBy.values()){
        const sample=list[0],m=new T.InstancedMesh(sample.geometry,sample.material,list.length);
        if(m.material.isMeshLambertMaterial)m.material.onBeforeCompile=withLamp;
        for(const [i,item] of list.entries()){item.updateMatrix();m.setMatrixAt(i,item.matrix);}
        template.add(m)
      }
    }
    for(let j=0;j<Math.max(total,list.length);j++){
      if(!list[j]){
        const g=template.clone();g.position.x=-36.8-sectionLen*j;

        // Extend both platforms and the track by reflection, keeping the lettering readable.
        g.position.x*=-direction;
        if(direction>0)g.rotation.y=pi;
        g.traverse(o=>o.raycast=()=>{});list.push(g)
      }
      const g=list[j];
      if(j>=total)g.removeFromParent();
      else{
        if(!g.parent)scene.add(g);
        g.scale.x=Math.min(1,(length-Math.abs(g.position.x))/sectionLen)
      }
    }
  }
  // Route from the pole to the entry under the slab. Brackets and steps are illustrative.
  const split=new T.Group();
  split.name='AC-split';
  const entryPath=[[.133,.65,-8.344],[.133,.1,-8.344],[.132,.05,-8.52],[.081,-.001,-8.59],[0,-.108,-8.589]];
  conduit(split,entryPath,.054,steel);
  const entry=b(split,0,-.108,-8.589,.182,.162,.162,metal);
  entry.name='Junction box at DB-1';
  b(split,0,-.108,-8.675,.171,.143,.016,light);
  const hotWire=basic(0x11ffd4);
  hotWire.depthTest=false;hotWire.transparent=true;hotWire.depthWrite=false;
  const cablePort=gland(board,-1);
  const liveIn=conduit(split,[cablePort,[cablePort[0],1.29,cablePort[2]],[.142,1.176,-8.317],[.133,1.056,-8.344],...entryPath],.022,hotWire);
  liveIn.renderOrder=33;
  const rings=new T.InstancedMesh(geo.y,mat(steel),320);split.add(rings);

  const clips=new T.InstancedMesh(geo.b,mat(metal),320);
  split.add(clips);
  for(const section of [split,stairs,gate]){
    section.traverse(m=>{m.raycast=()=>{};if(m.material?.isMeshLambertMaterial)m.material.onBeforeCompile=withLamp})
  }
  // In the overview, the route is projected onto the slab for visibility.
  // The conduit itself runs underneath the platform.
  const guide=new T.Group(),traceMat=basic(0x16ecc5);
  traceMat.depthTest=false;traceMat.depthWrite=false;traceMat.fog=false;
  const trace=b(guide,0,.012,-8.133,1,.03,.12,traceMat);
  const boardTag=new T.Sprite(new T.SpriteMaterial({
    map:tex(360,180,ctx=>{
      ctx.fillStyle='#94ecd7';ctx.fillRect(0,0,360,180);
      ctx.fillStyle='#06473e';ctx.fillRect(8,8,344,164);
      writing(ctx,'DB-1',180,94,95)
    }),transparent:true,depthTest:false,depthWrite:false,fog:false
  }));
  const post=cy(guide,0,4,-8.163,.04,4,traceMat);
  guide.add(boardTag);boardTag.renderOrder=19;post.renderOrder=18;trace.renderOrder=17;
  guide.traverse(o=>o.raycast=()=>{});
  function platforms(plan,left,right,from,to){
    extend(-left,-1);extend(right,1);
    scene.userData.ends=[left,right];
    if(plan){
      scene.add(stairs,split,guide);gate.removeFromParent();
      let j=0;
      for(let x=Math.ceil(from/2)*2;x<=to;x+=2){
        clips.setMatrixAt(j,new T.Matrix4().makeScale(.036,.024,.191).setPosition(x,-.14,-8.527));
        const R=new T.Matrix4().makeRotationZ(pi/2);R.scale(new V(.068,.036,.068));R.setPosition(x,-.108,-8.589);rings.setMatrixAt(j++,R)
      }
      rings.count=j;rings.instanceMatrix.needsUpdate=true;rings.boundingSphere=null;clips.count=j;clips.instanceMatrix.needsUpdate=true;clips.boundingSphere=null;
      trace.position.x=(to+from)/2;trace.scale.x=to-from
    }else{
      scene.add(gate);stairs.removeFromParent();split.removeFromParent();guide.removeFromParent()
    }
  }
  const cable={position:new V(),target:new V()},below={position:new V(),target:new V()};
  let activeCount=0,layoutKey='',spread=0;
  function updateStands(s){
    const many=Array.isArray(s.units)&&s.units.length>0;
    const arr=many?s.units:[s],count=Math.min(12,arr.length);
    const useOffset=Number.isFinite(s.offset)&&s.offset>=.8&&s.offset<=100;
    const offset=useOffset?s.offset:-firstX;
    const exact=Array.isArray(s.gaps)&&s.gaps.length===count-1&&s.gaps.every(v=>Number.isFinite(v)&&v>=.55&&v<=300)&&s.gaps.reduce((a,b)=>a+b,0)+(useOffset?offset:0)<=300+1e-8;
    const plan=Array.isArray(s.positions)&&s.positions.length===count&&
      s.positions.every((x,i,a)=>Number.isFinite(x)&&Math.abs(x)>=.8&&Math.abs(x)<=300&&(!i||x-a[i-1]>=.55));
    const gaps=plan?s.positions.slice(1).map((x,i)=>x-s.positions[i]):exact?s.gaps:Array(count-1).fill(spacing);
    const explicit=plan||exact||useOffset;
    const span=gaps.reduce((a,b)=>a+b,0),length=span+offset;
    const from=plan?Math.min(0,s.positions[0]):-length,to=plan?Math.max(0,s.positions[count-1]):useOffset?0:-offset;
    const reach=to-from,xc=(from+to)/2;
    const anchored=plan&&Array.isArray(s.ends)&&s.ends.length===2&&s.ends.every(x=>Number.isFinite(x)&&Math.abs(x)<=500)&&s.ends[0]<from&&s.ends[1]>to;
    const left=anchored?Math.min(s.ends[0],-36.8):-36.8-Math.max(0,Math.ceil((-from+4-36.8)/sectionLen))*sectionLen;
    const right=anchored?Math.max(s.ends[1],36.8):Math.max(36.8,to+4);
    const signature=[plan,useOffset,exact,left,right,from,to,...gaps].join('|');
    if(signature!==layoutKey){
      layoutKey=signature;spread=reach;
      if(explicit){
        const radius=Math.max(3.10,(reach+(useOffset||plan?1.85:1.05))*(reach>6?(plan?1.075:1.26):1.055)),h=.55+reach*(plan?.75:.56);
        fleet.position.set(xc,1.025+h,postZ+Math.sqrt(radius*radius-h*h));
        fleet.target.set(xc,1.025,postZ)
      }else{
        fleet.position.set(count===5?-1.12:count>=6?-5.4:xc,1.48+span*.163,postZ+Math.max(2.85,(span+1.05)*1.03));
        fleet.target.set(count===5?-3.32:xc,1.025,postZ)
      }
      platforms(plan,left,right,from,to);
      for(let i=count;i<activeCount;i++)stands[i].root.removeFromParent();
      activeCount=count
    }
    let x=-offset,tier=0;
    const current=Math.min(count-1,Math.max(0,s.index|0));
    const cam=camera.position.clone();cam.z*=dir;
    const distanceToFleet=cam.distanceTo(fleet.target);
    liveIn.visible=!!s.showWire&&s.cableView;
    hotWire.color.set(s.line?0x16f7c4:0xee9538);
    entry.userData.live=!!s.line;
    const overview=explicit&&distanceToFleet>.48*reach&&cam.z>postZ+4&&(!s.shot||s.shot==='fleet');
    guide.visible=plan&&overview;
    if(guide.visible){
      const size=distanceToFleet*.047;
      boardTag.position.set(0,6.7+size*1.14,-8.163);
      boardTag.scale.set(2*size,size,1);
      post.position.y=(1.889+boardTag.position.y)/2;post.scale.y=boardTag.position.y-1.889;
      trace.scale.y=trace.scale.z=post.scale.x=post.scale.z=size*.047;
      traceMat.color.set(s.line?0x2ef1c6:0xedbd6a)
    }
    // Stagger labels for nearby validators on a long route.
    let cluster=1,stack=1;
    for(const gap of gaps){
      stack=gap<distanceToFleet*.09?stack+1:1;
      cluster=Math.max(cluster,stack)
    }
    const markerScale=Math.min(.048,.212/cluster);
    for(let i=0;i<count;i++){
      const u=arr[i],item=stands[i]||(stands[i]=validator(i));
      const {root,display,badge,lineLamp,validLamp,link,g,baseX,flag,pin,cableBox,under}=item;
      if(!root.parent)scene.add(root);
      if(plan)x=s.positions[i];else if(i)x-=gaps[i-1];
      root.position.x=x-baseX;
      root.userData.id=many?'unit'+i:'load';
      root.userData.axisX=x;
      const tight=Math.min(gaps[i-1]||Infinity,gaps[i]||Infinity)<.66;
      g.rotation.y=plan||tight?0:i===0?.333:.065;
      // The feed runs in both directions from the same cabinet. Each segment
      // extends to the next point towards DB-1 without crossing the origin.
      const origin=plan?(x<0?Math.min(0,s.positions[i+1]??0):Math.max(0,s.positions[i-1]??0)):i?x+gaps[i-1]:tapX;
      link.position.set(baseX+(origin-x)/2,plan?-.108:.30,plan?-8.589:-8.133);
      link.scale.set(plan?.05:.04,Math.abs(origin-x),plan?.05:.04);
      link.material=mat(plan?steel:dark);
      link.userData.fromX=origin;link.userData.toX=x;
      riser.visible=cableBox.visible=!plan;under.visible=plan;
      const selected=current===i;
      item.cap.visible=plan&&!tight;item.setAh(u.cfg?.ah??20);
      item.overlay.visible=!!s.showWire&&s.cableView;
      item.routeTint.color.set(s.line?0x16f7c4:0xee9538);item.core.scale.y=link.scale.y;item.core.position.x=link.position.x;
      link.userData.live=!!s.line;under.userData.live=!!s.line;
      if(selected){
        cable.position.set(x+1.23,.57,-9.69);cable.target.set(x,.04,-8.46);
        below.position.set(x+.91,-.862,-9.44);below.target.set(x,-.304,-8.09)
      }
      if(selected){
        const pole=-5.4+22*Math.round((x+5.4)/22),dx=x-pole;
        const off=pole>=-71.4&&Math.abs(dx)<.48?(dx>=0?.83:-.83):0;
        if(plan){
          stand.target.set(x,1.567,postZ);stand.position.set(x+2.63,1.492,postZ+3.50);
          solar.target.set(x,2.38,postZ-.273);solar.position.set(x+1.35,3.54,postZ-1.856);
          front.target.set(x,1.237,postZ+.078);front.position.set(x+.68,1.559,postZ+1.752)
        }else{stand.target.set(x,.94,postZ);stand.position.set(x+off,1.20,postZ+2.73)}
      }
      const distance=cam.distanceTo(new V(x,1,postZ));
      flag.visible=pin.visible=overview&&distance>7.4;
      if(flag.visible){
        const size=distance*markerScale;
        tier=i>0&&gaps[i-1]<size*1.52?tier+1:0;
        const height=1.78+size*((plan?1.97:1.16)+tier*(plan?1.64:1.22));
        flag.scale.set(size*1.25,size,1);flag.position.y=height;
        flag.material.color.set(selected?0xffe192:0xffffff);
        pin.position.y=(1.69+height)*.5;pin.scale.y=height-1.69;pin.scale.x=pin.scale.z=size*.035
      }
      const opened=!!s.openUnits?.[i];
      item.hatch.rotation.y=opened?(tight?-1.65:-2.48):0;
      item.box.visible=opened;
      item.box.userData.open=opened;item.charger.userData.powered=!!u.zu;
      item.localZU.color.set(u.zu?0x35ff87:u.faults?.charger?0xf24134:0x10232a);
      item.localAZ.color.set(u.az?0x30ffa3:u.azIn?0xffab31:0x34404a);
      item.localDC.color.set(u.link?0x2cc2ff:0x142a37);
      item.leverAC.position.y=u.sw?.vq?.747:.718;
      item.leverDC.position.y=u.link?.467:.432;
      item.cells.forEach((v,j)=>v.color.set(!u.connected?.[j]?0x4c555c:u.batI<0?0xffb335:u.batI>0?0x22ed99:0x6bb2c8));
      const key=[selected,u.valid,u.scan,u.vpower,u.source,u.zu,Math.round(u.percent||0),s.line].join('|');
      if(item.last===key)continue;
      item.last=key;
      validLamp.color.set(u.valid?(u.scan?0x51ff57:0x21eabc):0x163a43);
      lineLamp.color.set(s.line?0x58ffa7:0x515e60);
      paintLCD(display,u.valid,u.scan,u.vpower&&!u.valid);
      paintBadge(badge,i,u,selected)
    }
  }
  // The only controlled outdoor lighting group consists of 20 W floodlights.
  const rowCount=[cfg.n1||10,cfg.n2||10],halos=[],led=[],litRows=[];
  const glowMap=tex(256,256,a=>{
    const j=a.createRadialGradient(128,128,0,128,128,128);
    for(let [k,d] of [[0,1],[.06,1],[.13,.49],[.22,.26],[.38,.14],[.68,.027],[1,0]])j.addColorStop(k,'rgba(255,206,139,'+d+')');
    a.fillStyle=j;a.fillRect(0,0,256,256)
  });
  const halo=new T.SpriteMaterial({map:glowMap,blending:T.AdditiveBlending,fog:false,depthWrite:false,transparent:true});
  const focusLamp={position:new V(),target:new V()};
  const floodAxes=[];
  for(const [row,side] of [1,-1].entries()){
    const n=rowCount[row],spacing=250/n,source=basic(0x69757a);
    source.fog=false;led.push(source);
    const axes=[];
    for(let i=0;i<n;i++){
      const x=-43.5+spacing*(i+.5),tower=Math.abs(x-(-31+50*Math.round((x+31)/50)))<.31;
      const z=8.91*side,g=group(x,0,z,0,'lights');
      axes.push(x);
      if(!tower){
        part(g,new T.CylinderGeometry(.098,.175,8.52,14),0,2.64,0,1,1,1,concrete);
        cy(g,0,1.416,0,.303,.075,white);
        // The legacy bracket light is disconnected.
        stroke(g,[0,5.75,0],[0,6.27,-1.92*side],.062,metal);
        stroke(g,[0,5.04,0],[0,6.084,-1.22*side],.033,metal);
        b(g,0,6.28,-2*side,.22,.077,.69,steel);
        b(g,0,6.22,-2*side,.185,.032,.59,0x535b60)
      }
      for(const h of [4.85,5.2,5.63])cy(g,0,h,0,tower?.355:.254,.053,steel);
      b(g,0,5.28,-.19*side,.064,.42,.074,metal);
      for(const d of [-1,1])b(g,d*.149,5.24,-.323*side,.024,.044,.32,0x3c474c);
      b(g,0,5.24,-.207*side,.33,.045,.045,0x44484e);
      conduit(g,[[0,5.58,-.16*side],[.021,5.14,-.207*side],[.061,4.997,-.31*side],[.096,5.017,-.417*side],[.085,5.178,-.46*side]],.016,dark);
      const shell=group(0,5.24,-.455*side,side===1?pi:0,'',g);
      shell.rotation.order='YXZ';shell.rotation.x=1.006;
      b(shell,0,0,0,.291,.211,.059,0x1d282c);
      for(let j=-5;j<=5;j++)b(shell,j*.024,0,-.041,.008,.18,.027,dark);
      for(let k of [-1,1])for(let q of [-1,1])cy(shell,k*.131,q*.09,.032,.01,.006,steel,pi/2);
      b(shell,0,0,.031,.247,.165,.009,steel);
      b(shell,0,0,.04,.224,.141,.013,source);
      const bloom=new T.Sprite(halo);g.add(bloom);bloom.name='platform-'+(row+1)+'-halo';
      bloom.position.set(0,5.163,-.519*side);
      halos.push({bloom,center:new V(x,5.163,(z-.519*side)*dir)});
      if(i+1<n)conduit(g,[[0,5.63,-.135*side],[spacing*.5,5.21,-.135*side],[spacing,5.63,-.135*side]],.028,dark);
      if(row===1&&i===Math.floor(n/5)){
        focusLamp.target.set(x,5.22,z+.45);focusLamp.position.set(x+1.39,4.2,z+2.86)
      }
    }
    floodAxes.push(axes)
  }
  const nearest=floodAxes[1].reduce((u,v)=>Math.abs(u)<Math.abs(v)?u:v);
  conduit(scene,[[.15,5.92,-8.45],[.18,6.011,-8.57],[0,6.053,-8.778],[nearest*.48,5.58,-8.775],[nearest,5.63,-8.775]],.028,dark);
  scene.userData.floodAxes=floodAxes;
  scene.userData.lightCount=rowCount;
  scene.userData.floodWatts=20;
  // Platform 1 validators use ticket office power and have no PV modules or controls.
  for(const x of [-43.5,-25.1,-24.25,-3.3])staticValidator(x,7.71,pi);
  // VP-01A panels. Tilt and dimensions are visual only and do not enter
  // the charging calculation. The forest is on the -Z side of Platform 2.
  const pvTilt=24*pi/180,pvWidth=1.142,pvDepth=.726,pvMid=2.57;
  const pvFace=lam(tex(1536,960,(a,w,h)=>{
    a.fillStyle='#adbcc4';a.fillRect(0,0,w,h);
    const cols=8,rows=5,border=11,dx=(w-2*border)/cols,dy=(h-2*border)/rows;
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      a.save();a.translate(border+dx*i+2,border+dy*j+2);
      let W=dx-4,H=dy-4,bevel=10;
      a.fillStyle=['#172d48','#192e49','#1b354f','#1a344f','#203754'][(j*31+i*3)%5];
      a.beginPath();a.moveTo(bevel,0);a.lineTo(W-bevel,0);a.lineTo(W,bevel);
      a.lineTo(W,H-bevel);a.lineTo(W-bevel,H);a.lineTo(bevel,H);
      a.lineTo(0,H-bevel);a.lineTo(0,bevel);a.closePath();a.fill();
      a.fillStyle='#a5c1d73d';for(let k=4;k<H-3;k+=4)a.fillRect(4,k,W-8,.8);
      a.fillStyle='#8ba3bb';for(let k=1;k<=4;k++)a.fillRect(k*W/5-1,-1,1.9,H+2);
      a.restore()
    }
    const l=a.createLinearGradient(0,0,w,h);
    if(l){l.addColorStop(0,'#def4ff40');l.addColorStop(.59,'#81b5ff11');l.addColorStop(1,'#93b7cb4d');a.fillStyle=l;a.fillRect(0,0,w,h)}
  }));
  // Project the pole, enclosure and panel edges onto the platform deck.
  const pvShadow=new T.MeshBasicMaterial({transparent:true,opacity:.265,depthWrite:false,
    map:tex(768,384,(a,w,h)=>{
      a.scale(w/3.6,h/1.8);a.translate(3.05,.41);a.fillStyle='#192132';
      const polygon=pts=>{a.beginPath();for(const [x,y,z]of pts)a.lineTo(x-y*.81,z+y*.44);a.closePath();a.fill()};
      const z=.5*pvDepth*Math.cos(pvTilt),h1=pvMid-.5*pvDepth*Math.sin(pvTilt),h2=2*pvMid-h1;
      polygon([[-.571,h1,-z],[.571,h1,-z],[.571,h2,z],[-.571,h2,z]]);
      polygon([[-.066,0,-.061],[.066,0,.061],[.066,2.52,.061],[-.066,2.52,-.061]]);
      polygon([[-.18,0,.07],[.18,0,.07],[.18,0,.468],[.18,1.675,.468],[-.18,1.675,.468],[-.18,1.675,.07]]);
    })});
  function solarRack(g,no){
    const sh=panel(g,-1.25,.0067,.49,3.6,1.8,pvShadow,-pi/2);sh.raycast=()=>{};
    g.name='solar-'+no;
    const support=0x116c4b;
    b(g,0,1.244,0,.131,2.426,.121,support);
    b(g,0,.049,0,.171,.087,.164,0x114733);
    for(const side of [-1,1]){
      b(g,side*.063,1.802,-.062,.006,1.155,.005,0x265647);
      b(g,0,side===1?1.438:.408,.079,.097,.097,.063,0x0d523c);
      cy(g,side*.068,2.345,0,.025,.014,steel,0,0,pi/2)
    }
    const frame=group(0,pvMid,0,0,'',g);
    frame.rotation.x=-pvTilt;
    const w=pvWidth,d=pvDepth;
    b(frame,0,0,0,w,.039,d,0xbcc4c5);
    b(frame,0,-.021,0,w-.032,.008,d-.031,0xd7d9d4);
    b(frame,0,.021,0,w-.019,.006,d-.019,0x26373e);
    const face=panel(frame,0,.025,0,w-.031,d-.031,pvFace,-pi/2);
    face.name='solar-glass-'+no;
    for(const side of [-1,1]){
      b(frame,0,-.005,side*(d/2-.006),w+.004,.059,.014,0xabb7bd);
      b(frame,side*(w/2-.006),-.005,0,.012,.059,d,0xc0c9cd);
      b(frame,0,.025,side*(d/2-.006),w,.003,.012,0xe1e7e8);
      b(frame,side*.338,-.047,0,.044,.043,d-.06,support);
      b(frame,0,-.079,side*.177,.73,.027,.039,support);
      for(const q of [-1,1]){
        cy(frame,side*.335,-.098,q*.177,.023,.013,steel);
        b(frame,side*.338,-.056,q*(d/2-.057),.071,.015,.11,0x828e8b)
      }
      const foot=-.177*side;
      stroke(g,[0,2.19,0],[0,pvMid-.096*Math.cos(pvTilt)+foot*Math.sin(pvTilt),.096*Math.sin(pvTilt)+foot*Math.cos(pvTilt)],.037,support)
    }
    b(frame,0,-.058,0,.078,.073,.53,support);
    b(g,0,2.417,.007,.123,.119,.086,support,-pvTilt);
    b(frame,-.181,-.041,-.045,.137,.037,.086,0x283435);
    for(let j=0;j<2;j++)conduit(g,[[-.16-.038*j,2.493,-.024],[-.177-.036*j,2.434,-.022],[-.141-.017*j,2.359-.021*j,-.036],[-.055,2.38-.018*j,-.017]],.009,0x182122);
  }

  // Simulate platform shadows without GPU shadow maps.
  const cast=tex(4096,256,(a,w,h)=>{
    a.fillStyle='#182a3a';a.strokeStyle='#182a3a';
    a.scale(w/73.6,h/4.34);a.translate(36.8,8.47);
    function sh(x,z,y,d){a.beginPath();a.lineWidth=d;a.moveTo(x,z);a.lineTo(x-y*.81,z+y*.44);a.stroke()}
    for(let x=-36.8;x<36.78;x+=73.6/36){
      sh(x,-8.235,1.12,.08);
      for(let j=1;j<=16;j++)sh(x+j*(73.6/36/17),-8.235,1.06,.029)
    }
    for(let x of floodAxes[1])sh(x,-8.91,7,.21);
    for(let x of [-26,-3.8,22])for(let i of [-1,1])sh(x+i*1.39,-8.105,2.56,.055);
    for(let x of [17,11,25])a.fillRect(x-1.535,-7.75,2.08,.673)
  });
  const castMat=new T.MeshBasicMaterial({map:cast,transparent:true,opacity:.235,depthWrite:false});
  flat(0,.007,-6.3,73.6,4.34,castMat);
  flat(0,.007,6.3,73.6,4.34,castMat).rotation.z=pi;


  // Group geometry while keeping separate hit lists for each control.
  const byKind=new Map(),plain=mat(0xffffff),solidSet=new Set(materials.values());
  scene.updateMatrixWorld(true);
  scene.traverse(m=>{
    if(!m.isMesh||m===sky)return;
    let id='';for(let p=m;p;p=p.parent)if(p.userData.id){id=p.userData.id;break}
    const mtl=m.geometry===geo.o||m.geometry===geo.q?leaves:solidSet.has(m.material)?plain:m.material;
    
    const p=m.matrixWorld.elements, chunk=m.geometry===geo.o||m.geometry===geo.q||m.geometry===geo.b||m.geometry===geo.y;
    const k=m.geometry.uuid+mtl.uuid+id+((!id&&chunk&&m.scale.x<38)?(p[14]>0?'f':'b')+(p[12]>18?1:p[12]<-18?-1:0):'');
    if(!byKind.has(k))byKind.set(k,{list:[],material:mtl,id});
    byKind.get(k).list.push(m)
  });
  const lit={value:0},dusk=sky.material.uniforms.dusk;
  const lenses=[];
  function withLamp(program){
    program.uniforms.stationW=lit;program.uniforms.sunset=dusk;
    program.uniforms.counts={value:new T.Vector2(rowCount[0],rowCount[1])};
    program.uniforms.orientSide={value:dir};
    program.vertexShader='varying vec3 stationWP;\n'+program.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      vec4 stationP=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        stationP=instanceMatrix*stationP;
      #endif
      stationWP=(modelMatrix*stationP).xyz;
    `);
    program.fragmentShader='varying vec3 stationWP;uniform float stationW,sunset; uniform vec2 counts; uniform float orientSide;\n'+program.fragmentShader.replace('#include <opaque_fragment>',`
      float y=stationWP.y,track=abs(stationWP.z);
      float depthFade=length(cameraPosition-stationWP);
      vec3 eye=normalize(cameraPosition-stationWP);
      float glint=pow(max(0.,-eye.x),12.);
      if(abs(y+.956)<.005&&track<4.){
        outgoingLight=mix(outgoingLight,vec3(.39,.61,.90),.14*glint);
        outgoingLight+=glint*(sunset*vec3(1.,.48,.13)+stationW*vec3(.13,.135,.137));
      }
      if(abs(y)<.015&&track>4.1&&track<8.5){
        float edge=abs(track-4.66);
        float tile=sin(11.*stationWP.x)*sin(17.*track);
        outgoingLight*=.92+.08*tile;
        outgoingLight+=vec3(1.,.42,.098)*sunset*.39*glint*(.81+.19*tile);
        if(edge<.016)outgoingLight+=vec3(1.,.61,.12)*(.16+.27*stationW);
      }
      outgoingLight+=vec3(.87,.194,.036)*sunset*.165*glint*smoothstep(8.,128.,depthFade);
      if(stationW>0.){
        float side=stationWP.z>=0.?1.:-1.;
        float nLights=side*orientSide>0.?counts.x:counts.y;
        float interval=250./nLights;
        // A pair of adjacent asymmetric beams keeps the spill continuous at midspan.
        float cell=(stationWP.x+43.5)/interval-.5;
        for(int beam=0;beam<2;beam++){
          float pole=floor(cell)+float(beam);
          if(pole<0. || pole>=nLights)continue;
          vec3 ray=vec3(-43.5+interval*(pole+.5),5.19,side*8.405)-stationWP;
          float d2=max(dot(ray,ray),.001);
          float facing=max(0.,dot(normal,mat3(viewMatrix)*ray*inversesqrt(d2)));
          vec3 shape=vec3(ray.x*.53,ray.yz);
          float aim=dot(shape,vec3(0.,.844,.536*side))*inversesqrt(max(.001,dot(shape,shape)));
          float beamMask=smoothstep(.22,.94,aim);
          float spill=beamMask*45./(20.+d2)*(1.-smoothstep(.72,1.,abs(cell-pole)));
          vec3 tint=mix(vec3(.74,.84,1.),vec3(1.,.845,.599),beamMask);
          outgoingLight+=diffuseColor.rgb*tint*(facing+.086)*spill*stationW;
          if(abs(y)<.015){
            float shine=max(0.,dot(eye,normalize(vec3(-ray.x,ray.y,-ray.z))));
            outgoingLight+=tint*spill*stationW*.49*pow(shine,16.);
          }
        }
      }
      #include <opaque_fragment>
    `)
  }
  for(const {list,material,id} of byKind.values()){
    if(material.isMeshLambertMaterial)material.onBeforeCompile=withLamp;
    if(list.length<2&&!led.includes(material))continue;
    const inst=new T.InstancedMesh(list[0].geometry,material,list.length);
    const li=led.indexOf(material);
    if(li!==-1){lenses[li]=inst;inst.name='platform-'+(li+1)+'-led';inst.userData.watts=20}
    inst.userData.sign=!!list[0].userData.sign;
    if(id)inst.userData.id=id;
    list.forEach((m,i)=>{
      inst.setMatrixAt(i,m.matrixWorld);
      if(material===plain||material===leaves)inst.setColorAt(i,m.material.color);
      m.removeFromParent()
    });
    scene.add(inst)
  }
  byKind.clear();scene.scale.z=dir;
  // Only devices are hit-tested. Glow effects do not intercept the pointer.
  const skipPick=()=>{};
  scene.traverse(m=>{
    if(!m.isMesh&&!m.isSprite)return;
    let q=m;while(q&&!q.userData.id)q=q.parent;
    if(!q||m.isSprite)m.raycast=skipPick
  });
  const pose=(x,y,z,tx,ty,tz)=>({position:new V(x,y,z),target:new V(tx,ty,tz)});
  const wide=pose(-49.37,1.39,.14,-11.65,2.52,.38);
  const stationAll=pose(-88.5,36,-7.2,17,.6,.4);
  const desk=pose(-13.49,1.87,1.55,-19.67,1.5,6.32);
  const windows=pose(-14.59,1.40,6.88,-17.8,1.56,6.85);
  const feedPost=pose(-2.89,1.07,-11.36,0,1.14,-8.36);
  const walk=pose(-46.6,1.67,-5.24,-20.3,1.58,-6.14);
  let old='';
  function update(s){
    const local=(s.skyClock||s.clock)?.slice(0,5)||'12:00',day=s.day??(local>=(s.rawRise||'06:00')&&local<(s.rawSet||'18:00'));
    updateStands(s);
    // Keep the glow visible in the overview.
    for(const {bloom,center} of halos){
      const diameter=Math.max(2.37,Math.min(8,.049*camera.position.distanceTo(center)));
      bloom.scale.set(diameter,diameter*.71,1)
    }
    scene.fog.density=(day?.0062:.0074)/Math.max(1,Math.min(240,camera.position.y*2.9)/28);
    const hm=v=>v&&/^\d\d:\d\d/.test(v)?Number(v.slice(0,2))*60+Number(v.slice(3,5)):NaN;
    const dist=Math.min(...[s.skyRise||s.rawRise,s.skySet||s.rawSet].map(t=>Math.abs(hm(local)-hm(t))).filter(Number.isFinite));
    dusk.value=day?(s.dusk??Math.max(0,1-dist/52)):0;
    const current=[day,dusk.value,s.lights,s.grid,s.meter,s.bus,s.valid,s.scan,s.vpower,s.meterText,s.meterUnit].join('|');if(current===old)return;old=current;
    hemi.intensity=day?1.88-dusk.value*.78:.48;
    hemi.color.set(day?0xdbeeff:0x72a4ff);hemi.groundColor.set(day?0xd7bda2:0x584866);
    sun.intensity=day?2.68:.255;sun.color.set(day?0xffefd6:0x849ee0).lerp(c(0xff924c),dusk.value);
    sun.position.set(13,17-14*dusk.value,8-8*dusk.value);
    scene.fog.color.set(day?0xbad9ef:0x1e375c).lerp(c(0xff9967),dusk.value);
    sky.material.uniforms.edge.value.set(day?0xe4f0f3:0x304d79);
    sky.material.uniforms.top.value.set(day?0x4a9ad7:0x020920);
    castMat.opacity=day?.268:.037;pvShadow.opacity=day?.272:.012;
    for(let i=0;i<2;i++)lenses[i].userData.lit=!!s.lights;
    lit.value=s.lights?(day?.84:2.28):0;
    for(const source of led)source.color.set(s.lights?0xfffee7:day?0x46525c:0x1e2d38);
    halo.opacity=s.lights?(day?.90:1):0;
    lampA.color.set((s.meter??s.grid)?0x5bff8e:0x225d42);
    lampC.color.set(s.bus?0x5bff8e:0x165538);
    lampB.color.set(s.lights?0x47cfff:0x1d3d5a);
    reading(s)
  }
  update({day:true,grid:true,bus:true,valid:true,lights:false,scan:false});
  const lamps=pose(-48.1,4.34,.04,-9.5,2.24,0);
  return {scene,camera,target,update,wide,lamps,fleet,stand,solar,front,lampPower:lit,dir,cable,below,feedPost,desk,windows,stationAll,flood:focusLamp,walk}
};
