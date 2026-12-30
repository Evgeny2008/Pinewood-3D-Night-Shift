/* Pinewood, MSB-1 and DB-1. Dimensions in millimetres, +Z towards the viewer. */
window.makePanel=function(T,view){
  const input=view==='input', W=310, H=input?325:395, D=input?163:202,
    scene=new T.Scene(), camera=new T.PerspectiveCamera(26,1.6,15,7000),
    target=new T.Vector3(-3,0,98), updaters=[], V=(x,y,z)=>new T.Vector3(x,y,z), pi=Math.PI;
  camera.position.set(82,H*.22,98+H*2.64); camera.lookAt(target);
  scene.background=new T.Color(0x0b1c2a);
  scene.add(new T.HemisphereLight(0xf3faff,0x829fb7,1.15));
  const key=new T.DirectionalLight(0xfff4e3,2.4), rim=new T.DirectionalLight(0xc0eaff,1.12);
  key.position.set(-350,550,450);rim.position.set(520,115,300);scene.add(key,rim);
  const mats={},shapes={}, shell='#c6cccb',trim='#e5e8e4',dark='#233036', panel='#e9e9df', steel='#93a0a4',
        white='#f8f8ef',blue='#163e88',phase='#24272a',tan='#bd8e5c',pe='#efc331',brass='#bd9850';
  function material(color){
    if(typeof color==='object')return color;
    return mats[color]||(mats[color]=new T.MeshPhongMaterial({color,specular:0x425566,shininess:46}));
  }
  function put(g,o,x=0,y=0,z=0,id){g.add(o);o.position.set(x,y,z); if(id)o.userData.id=id;return o}
  function group(g,x,y,z,id){return put(g,new T.Group(),x,y,z,id)}
  function raw(g,geom,x,y,z,color,id){return put(g,new T.Mesh(geom,material(color)),x,y,z,id)}
  function box(g,x,y,z,w,h,d,c,r=0,id){
    let name='B'+[w,h,d,r],geo=shapes[name];
    if(!geo){
      if(r>0){
        r=Math.min(w/2-.01,h/2-.01,d/2-.01,r);
        let b=new T.BoxGeometry(w,h,d,4,4,4),p=b.attributes.position,n=b.attributes.normal;
        for(let i=0;i<p.count;i++){
          let a=V(p.getX(i),p.getY(i),p.getZ(i)),f=V(w/2-r,h/2-r,d/2-r);
          for(let k of ['x','y','z'])if(Math.abs(a[k])<f[k]+r-.001)a[k]=Math.sign(a[k])*f[k];
          let m=a.clone().clamp(f.clone().negate(),f),v=a.clone().sub(m).normalize();
          a=m.addScaledVector(v,r);p.setXYZ(i,a.x,a.y,a.z);n.setXYZ(i,v.x,v.y,v.z);
        }
        geo=b;
      } else geo=new T.BoxGeometry(w,h,d);
      shapes[name]=geo;
    }
    return raw(g,geo,x,y,z,c,id)
  }
  function round(g,x,y,z,r,d,c,id,side=false){
    let k='C'+[r,d],geo=shapes[k]||(shapes[k]=new T.CylinderGeometry(r,r,d,r>4?32:14));
    let o=raw(g,geo,x,y,z,c,id);if(!side)o.rotation.x=pi/2;return o
  }
  function canvas(w,h,draw){
    const c=document.createElement('canvas');c.width=w;c.height=h;let ctx=c.getContext('2d',{willReadFrequently:true});draw(ctx,w,h);
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=1;
    return t;
  }
  function stamp(g,x,y,z,w,h,map,id,alpha=false){
    let m=map.isMaterial?map:new T.MeshBasicMaterial({map,transparent:alpha,depthWrite:!alpha});
    return raw(g,new T.PlaneGeometry(w,h),x,y,z,m,id)
  }
  function text(c,str,x,y,size,color=dark,align='center',weight=700,max=9999){
    c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.font=weight+' '+size+'px Arial,"Segoe UI",sans-serif';
    c.fillText(str,x,y,max)
  }
  function label(g,x,y,z,w,h,str,bg=white,fg=dark,id){
    return stamp(g,x,y,z,w,h,canvas(Math.ceil(88*w/h),88,(c,a,b)=>{
      c.fillStyle=bg;c.fillRect(0,0,a,b);text(c,str,a/2,47,63,fg,'center',700,a-12);
    }),id)
  }
  function line(c,x,y,u,v,col,width=1){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=width;c.stroke()}
  const soft=new T.MeshBasicMaterial({map:canvas(256,256,(c,w,h)=>{
    c.shadowColor='#14262c';c.shadowBlur=22;c.fillStyle='#19282e';c.fillRect(33,34,190,190)
  }),transparent:true,opacity:.57,depthWrite:false});
  function shadow(g,x,y,z,w,h){const m=stamp(g,x,y,z,w*1.35,h*1.35,soft);m.raycast=()=>{};return m}
  const wall=group(scene,0,0,0);
  function screw(g,x,y,z,r=2.4){
    round(g,x,y,z,r*1.35,1,'#6a7475');round(g,x,y,z+.45,r*1.13,1,'#bec9c8');round(g,x,y,z+.93,r,.8,'#9ba6a7');
    let t=group(g,x,y,z+1.4);t.rotation.z=(((x+83.4)*37.6+(y+17.1)*61)*.93)%1.45;
    box(t,0,0,0,r*.39,r*1.55,.18,'#394047');box(t,0,0,.03,r*1.75,r*.32,.19,'#394047')
  }
  function wire(g,color,rad,arr,id){
    let points=arr.map(a=>V(...a)),curve=new T.CatmullRomCurve3(points,false,'centripetal');
    const geo=new T.TubeGeometry(curve,Math.max(14,arr.length*4),rad,9,false);
    let o=raw(g,geo,0,0,0,color,id);
    if(color===pe){
      let l=geo.parameters.tubularSegments,colors=[];
      for(let i=0;i<=l;i++)for(let k=0;k<=9;k++){
        let angle=k*2*pi/9+i*.12;
        let col=new T.Color(Math.cos(angle*2)<0?'#20814a':pe);
        colors.push(col.r,col.g,col.b)
      }
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      o.material=mats.pem||(mats.pem=new T.MeshPhongMaterial({vertexColors:true,shininess:20}))
    }
    if(g===wall){
      let c=galvanized.image.getContext('2d'),w=c.canvas.width,h=c.canvas.height;c.save();c.lineCap='round';c.lineJoin='round';
      c.beginPath();for(let [x,y,z] of curve.getPoints(40).map(v=>v.toArray())){
        c.lineTo(w*(.5+(x+z*.065)/(W-29)),h*(.5-(y-z*.105)/(H-29)))
      }
      c.lineWidth=rad*4.3;c.shadowBlur=9;c.shadowColor='rgba(16,26,32,.65)';c.strokeStyle='rgba(32,44,55,.20)';c.stroke();c.restore();
    }
    return o;
  }
  function rail(x,y,w){
    box(wall,x,y,21,w,34,2,steel,1);for(let sy of [-1,1]){
      box(wall,x,y+sy*13,25,w,1.7,8,'#b1b8bb');box(wall,x,y+sy*15,29,w,4,1.5,'#d0d5d5')}
    for(let i=-Math.floor((w/2-9)/20);i<=Math.floor((w/2-9)/20);i++)box(wall,x+i*20,y,22.4,11,5,.9,'#45555b',.4)
    for(let k of [-1,1])screw(wall,x+k*(w/2-6),y,22.5,2.7);
  }
  // Painted cabinet, galvanized mounting plate and folded rim.
  box(wall,0,0,0,W,H,7,shell,3);
  box(wall,0,0,9,W-28,H-28,6,'#889598',2);
  const galvanized=canvas(650,800,(c,w,h)=>{
    let grad=c.createLinearGradient(0,0,w,h);grad.addColorStop(0,'#9aa3a3');grad.addColorStop(.4,'#cad1d0');grad.addColorStop(1,'#a5adaf');
    c.fillStyle=grad;c.fillRect(0,0,w,h);
    let seed=100;function r(){return(seed=seed*16807%2147483647)/2147483647}
    for(let i=0;i<85000;i++){
      c.fillStyle=r()<.5?'#5669700d':'#ffffff21';c.fillRect(r()*w,r()*h,r()*6,r()*3)
    }
    let sh=c.createRadialGradient(w/2,h/2,w*.24,w/2,h/2,h*.67);sh.addColorStop(0,'rgba(40,56,62,0)');sh.addColorStop(1,'rgba(29,38,51,.4)');c.fillStyle=sh;c.fillRect(0,0,w,h);
    c.strokeStyle='#182a3926';for(let i=1;i<=5;i++){c.lineWidth=4;c.strokeRect(4*i,4*i,w-i*8,h-i*8)}
  });stamp(wall,0,0,12.2,W-29,H-29,galvanized);
  for(let k of [-1,1]){
    for(let s of [-1,1])screw(wall,(W/2-23)*k,(H/2-23)*s,13,4.7);
    box(wall,k*(W/2-2),0,D/2,4,H,D,shell,1.2);box(wall,0,k*(H/2-2),D/2,W-7.9,4,D,shell,1.1);
    box(wall,k*(W/2-4),0,D,8,H,6,trim,1.5);box(wall,0,k*(H/2-4),D,W-15,8,6,trim,1.5);
    box(wall,k*(W/2-3),0,D+3.1,2,H-4,.7,'#465450');box(wall,0,k*(H/2-3),D+3.1,W-6,2,.7,'#465450');
    round(wall,-W/2-1,k*H*.31,D+5,4,39,steel,null,true);
  }
  // Soft occlusion along return edges.
  for(let k of [-1,1]){
    let pat=canvas(256,256,(c,w,h)=>{
      let shade=c.createLinearGradient(0,0,w,0);
      shade.addColorStop(0,'#1b303a96');shade.addColorStop(.24,'#1d334139');shade.addColorStop(1,'#21313e04');
      c.fillStyle=shade;c.fillRect(0,0,w,h);
      let edge=c.createLinearGradient(0,0,0,h);edge.addColorStop(0,'#1c303859');edge.addColorStop(.12,'#233c4501');edge.addColorStop(.88,'#24384601');edge.addColorStop(1,'#1b2c3758');c.fillStyle=edge;c.fillRect(0,0,w,h)
    });
    let side=stamp(wall,k*(W/2-4.15),0,D/2+2,D-6,H-8,pat,null,true);side.rotation.y=-k*pi/2;if(k<0)side.rotation.z=pi;
    let horiz=stamp(wall,0,k*(H/2-4.15),D/2+2,D-6,W-8,pat,null,true);horiz.rotation.order='ZXY';horiz.rotation.z=pi/2;horiz.rotation.y=-k*pi/2;if(k<0)horiz.rotateZ(pi);
  }
  // Cable entries and cable jackets.
  function gland(x,z,tall,r=10){
    round(wall,x,-H/2+1,z,r+3,10,'#4e5e60',null,true);round(wall,x,-H/2+8,z,r+2,6,'#9aa6a5',null,true);
    round(wall,x,-H/2+13,z,r,6,'#566263',null,true);
    round(wall,x,-H/2+tall/2,z,r*.73,tall,'#282e33',null,true);
    round(wall,x,-H/2+tall-1,z,r*.79,4,'#343c42',null,true);
  }
  const door=group(scene,-W/2-1,0,D+6,'door'),mid=W/2+1;
  box(door,mid,0,6,W+4,H+4,10,shell,3.8);
  box(door,mid,0,1.2,W-9,H-9,3,'#aeb7b7',1.4);
  for(let k of [-1,1]){
    box(door,mid+(W/2-10)*k,0,-1.3,4,H-15,4,'#394546',1.7);
    box(door,mid,(H/2-10)*k,-1.3,W-21,4,4,'#394546',1.7);
    box(door,18,k*H*.31,-3,31,34,7,steel,2)
  }
  round(door,W-22,0,12,10,5,'#647275');round(door,W-22,0,15,7,4,'#bec6c4');
  box(door,W-22,0,17,3,8,1,dark);
  const title=input?'MSB-1':'DB-1';
  box(door,mid,H*.30,11.8,173,39,2,steel,.95);
  label(door,mid,H*.30,13,168,34,title,white);
  stamp(door,mid,-H*.08,11.1,86,80,canvas(344,320,(c,w,h)=>{
    c.beginPath();c.moveTo(w/2,18);c.lineTo(18,h-20);c.lineTo(w-18,h-20);c.closePath();
    c.fillStyle='#f8cc06';c.fill();c.strokeStyle='black';c.lineJoin='round';c.lineWidth=17;c.stroke();
    c.fillStyle='black';c.fill(new Path2D('M190 81 L117 190 L175 181 L148 254 L220 150 L163 161 Z'))
  }),null,true);
  let inner=group(door,mid,0,-3);inner.rotation.y=pi;
  label(inner,0,H*.32,.2,175,29,title,'#e6e9e7');
  label(inner,0,-H*.34,.2,155,22,'PINEWOOD    /    PLATFORM 2','#d7dcd9','#3a5054');
  // Miniature connection drawing in a document sleeve.
  stamp(inner,0,-H*.085,.15,162,100,canvas(648,400,(c,w,h)=>{
    c.fillStyle='#efefe5';c.fillRect(0,0,w,h);c.lineWidth=2;c.strokeStyle='#748287';c.strokeRect(10,10,w-20,h-20);
    text(c,'PINEWOOD   /   '+title,35,38,21,dark,'left');
    let bx=input?181:106, count=input?2:3;
    text(c,input?'QS1 32 A   ›   CE208   ›   QF1 C32':'QF   •   C20',324,87,25,dark);
    line(c,324,103,324,127,dark,3);line(c,bx,127,648-bx,127,dark,3);
    const cells=input?[['QF2  C25','DB-1','AVVG-Png(A)-LS','3×6 mm²'],['QF3  C25','Spare']]:[['QD1 C16 30 mA','KM1 16 A','QF1 C16','Lighting'],['QF3 C6','TA80','Control'],['QD2 C16 30 mA','KM2 16 A','QF2 C10','To validators']];
    cells.forEach((items,i)=>{
      let x=bx+i*(648-2*bx)/(count-1);line(c,x,127,x,159,dark,3);
      items.forEach((word,n)=>{
        const y=n*49+169;
        text(c,word,x,y,23,dark);
        if(n<items.length-1)line(c,x,y+14,x,y+34,dark,3);
      })
    });
    text(c,'220 V     •     50 Hz',40,356,23,dark,'left');text(c,'BRANCH CIRCUITS',610,358,16,dark,'right');
  }));
  function lamp(g,x,y,z,col,off,key,r){
    round(g,x,y,z,r*1.34,4,'#384647');round(g,x,y,z+2,r*1.14,3,'#a1aaa9');
    let ring=round(g,x,y,z+4,r,4,off);ring.userData.moving=true;
    const lens=(on)=>canvas(108,108,(c,w,h)=>{
      let gl=c.createRadialGradient(51,46,3,54,54,53);
      gl.addColorStop(0,on?'#effffc':'#49655e');gl.addColorStop(.42,on?col:off);gl.addColorStop(.88,on?col:off);gl.addColorStop(1,'#122229');
      c.fillStyle=gl;c.beginPath();c.arc(54,54,53,0,2*pi);c.fill();
      c.strokeStyle='rgba(255,255,255,.21)';c.lineWidth=2;
      for(let j=12;j<51;j+=8){c.beginPath();c.arc(54,54,j,0,2*pi);c.stroke()}
      c.lineWidth=6;c.lineCap='round';c.strokeStyle='rgba(255,255,255,.65)';c.beginPath();c.arc(54,54,42,3.54,4.69);c.stroke();
    });
    let maps=[lens(false),lens(true)];
    let glass=stamp(g,x,y,z+6.12,2*r,2*r,maps[0],null,true);
    glass.material.alphaTest=.2;glass.material.depthWrite=true;glass.material.transparent=false;
    const halo=stamp(g,x,y,z+6.2,5*r,5*r,canvas(100,100,(c,w,h)=>{
      let light=c.createRadialGradient(50,50,5,50,50,50);light.addColorStop(0,col+'66');light.addColorStop(.48,col+'34');light.addColorStop(1,col+'00');c.fillStyle=light;c.fillRect(0,0,w,h)
    }),null,true);halo.raycast=()=>{};halo.material.blending=T.AdditiveBlending;
    updaters.push(s=>{
      ring.material=material(s[key]?col:off);glass.material.map=maps[+!!s[key]];halo.visible=!!s[key]
    });
  }
  if(!input)for(let k=0;k<2;k++){
    let x=mid+(k?55:-55);lamp(door,x,H*.15,13,k?'#318eff':'#39ea86',k?'#143971':'#14713d',k?'lights':'bus',10);
    label(door,x,H*.15-23,11.2,90,13,k?'HL2 · LIGHTING':'HL2 · POWER');
    round(inner,mid-x,H*.15,13,13,26,'#33444a');
    wire(inner,k?blue:phase,1.7,[[mid-x,H*.15,25],[mid-x,H*.15-20,28],[mid-x+15,H*.15-27-k*5,19],[122,H*.15-30-k*5,15],[141,H*.15-19-k*5,10],[153,H*.15-16-k*4,3],[156,H*.15-16-k*4,-3]]);
    wire(wall,k?blue:phase,1.7,[[-156,H*.15-16-k*4,D+6],[-147,46-4*k,D-18],[-146,61-4*k,76],[-136,108-k*6,39],[-72,126-k*4,32],[k?19:-79,149,39]]);
  }
  screw(inner,123,-H*.38,1,4.2);wire(inner,pe,2.7,[[123,-H*.38,2],[123,-H*.33,13],[140,-H*.29,18],[156,-H*.29,-3]]);
  updaters.push(s=>{door.rotation.y=s.door?-2.02:0});
  // Modular devices; screw terminals, toggles, independent test buttons and contact flags.
  function terminal(g,x,y,w=16,z=69){
    box(g,x,y,z-1,w,18,3,'#d7dad4',.8);
    box(g,x,y,z+.51,w-2,15,.9,'#e5e6db',.4);
    round(g,x,y,z+1,4.35,.56,'#525e5e');
    screw(g,x,y,z+1.6,2.95);
    let s=Math.sign(y);
    box(g,x,s*42.15,54,w-2,3.8,14,'#c7c9c4',.8);
    round(g,x,s*44,54,4.55,.9,'#363e3f',null,true);
    round(g,x,s*45.4,54,3.45,3.3,'#727a7c',null,true);
  }
  function markings(g,w,brand,rating,id,kind){
    const ekf=brand==='EKF',iek=brand==='IEK',dek=brand==='DEKraft',qd=kind==='diff',
       company=ekf?'#c83235':iek?'#e4b225':dek?'#17665f':'#45555a';
    stamp(g,0,0,87.6,w-.8,45.4,canvas(Math.ceil(12*w),552,(c,a,h)=>{
      let bg=c.createLinearGradient(0,0,a,0);bg.addColorStop(0,'#e1e2d9');bg.addColorStop(.1,'#fafaf3');bg.addColorStop(.8,'#f3f4ea');bg.addColorStop(1,'#dedfd8');
      c.fillStyle=bg;c.fillRect(0,0,a,h);c.fillStyle=company;c.fillRect(6,7,ekf?48:iek?51:8,42);
      text(c,brand,ekf||iek?65:23,30,ekf||iek?38:33,company==='#17665f'?company:'#303638','left',900,(qd?195:a)-(ekf||iek?71:30));
      if(qd)text(c,'AVDT32',a-18,32,28,dark,'right',600,147);
      c.fillStyle=company;c.fillRect(0,59,a,10);c.fillStyle='#eeeeeb';c.fillRect(0,72,a,6);
      if(kind==='spd'){
        text(c,'OPS1-C',a/2,112,37);text(c,'KARAT',a/2,158,29);
        text(c,'Uc  440 V~',a/2,207,23);
        text(c,'In   20 kA',a/2,407,27);text(c,'Imax   40 kA',a/2,451,23);
        text(c,'PE',a/2,518,24);
      }else if(kind==='km'){
        text(c,'16 A',a/2,138,84,'#102937','center',900,a-12);
        text(c,'230 V~',a/2,207,36,dark,'center',700,a-18);
        line(c,62,343,62,440,dark,3);line(c,143,343,143,440,dark,3);
        c.strokeStyle=dark;c.lineWidth=4;c.strokeRect(45,355,34,72);line(c,45,414,79,372,dark,3);
        line(c,143,410,114,366,dark,4);line(c,143,407,143,366,'#f5f5ec',7);
        text(c,'KM 16-20',a/2,497,34,dark,'center',700,a-12);
      }else if(kind==='ta'){
        text(c,'TA80',a-16,31,37,dark,'right',800);
        c.fillStyle='#ebcc62';c.fillRect(0,60,a,37);text(c,'16 A  •  230 V~   KARAT',a/2,80,34,dark,'center',800,a-8);
      }else{
        let ww=qd?a*.47:kind==='qs'?a*.62:a;
        text(c,rating,ww*.5,135,kind==='qs'?96:100,'#0e2938','center',900,ww-12);
        text(c,kind==='qs'?'VN  2P':'230/400 V~',ww*.5,203,26,dark,'center',600,ww-12);
        text(c,kind==='qs'?'50 Hz':'50 Hz   4500',ww*.5,235,20,dark,'center',600,ww-12);
        if(qd){
          text(c,'30 mA',a*.733,134,79,'#123549','center',900,a*.48);
          c.lineWidth=2;c.strokeStyle=dark;c.strokeRect(a-159,181,128,100);
          line(c,a-128,178,a-128,235,dark,3);line(c,a-128,235,a-90,270,dark,3);line(c,a-68,179,a-68,308,dark,3);
          c.beginPath();c.ellipse(a-103,211,45,19,0,0,pi*2);c.stroke();
          text(c,'TEST',a-99,331,25,dark);
          text(c,'1P + N',a-113,521,22,dark);
        } else if(kind==='qs'){
          for(let t of [a-133,a-77]){
            line(c,t,108,t,145,dark,3);line(c,t,145,t-24,186,dark,3);line(c,t,186,t,226,dark,3);
          }line(c,a-142,165,a-86,165,dark,2);
        }
      }
    }));
  }
  function head(id,x,y,w,kind,brand,rating){
    const g=group(wall,x,y,0,id);const a=w-.5;
    box(g,0,0,49,a,85,38,panel,1.3);
    box(g,0,0,67.1,a,57,9,'#d2d5ce',1.5);
    box(g,0,0,77.9,a,48,19.1,white,1.35);
    box(g,0,27,73,a,6.7,5,panel,.8);box(g,0,-27,73,a,6.7,5,panel,.8);
    for(let i=0;i<Math.round(w/18);i++){
      let tx=(i+.5)*18-w/2;
      for(let j of [-1,1])terminal(g,tx,j*34,17)
    }
    markings(g,a,brand,rating,id,kind);
    if(kind==='km'){
      box(g,0,.4,88.3,11,5.4,1.3,'#9b9f98',.5);
      let flag=box(g,0,.4,89.1,9,3.7,.7,'#3b4244',.25);
      flag.userData.moving=true;
      updaters.push(s=>{flag.material=material((s['closed'+id[1]]??s[id])?'#e84f36':'#354041')});
      label(g,0,25.9,75.61,17,5,'1   A1   3',white);
      label(g,0,-26,75.61,17,5,'2   A2   4',white);
      for(let j of [-1,1])for(let i of [-1,1])screw(g,i*5.2,j*38.9,70.3,1.42);
    }else if(kind==='spd'){
      box(g,0,-1.7,88,14,9,1.5,'#b3b9b4',.6);
      let flag=box(g,0,-1.7,89,12,6.5,1.2,'#24a957',.5);
      flag.userData.moving=true;updaters.push(s=>flag.material=material(s.spd?'#2aa760':'#cb2919'));
      label(g,0,26,75.61,16,5.1,'L / N');label(g,0,-26,75.61,16,5.1,'PE');
    }else if(kind==='ta'){
      astroFace(g);
    }else{
      const diff=kind==='diff',qs=kind==='qs',tx=diff?-8.8:0,tw=qs?31:14.2,
        grip=qs?'#d82a35':brand==='EKF'?'#aca697':brand==='DEKraft'?'#116455':'#243638';
      box(g,tx,-10.65,88.5,tw+1.6,21.8,2.2,'#b6b9b3',1);
      box(g,tx,-10.7,89.7,tw,19.5,1.3,'#41494a',.6);
      const flag=box(g,tx,-.28,90.13,7.4,2.1,1.5,'#cb4639',.44);
      const holder=group(g,tx,-10.6,91.1);
      holder.userData.moving=flag.userData.moving=true;const gripBar=group(holder,0,0,4.2);
      box(gripBar,0,0,-3,tw-1,12,8,grip,1.5);
      box(gripBar,0,0,1.3,tw+1,6.7,6.8,grip,1.4);
      for(let j of [-1,1])box(gripBar,0,j*2.35,4.35,tw-.65,.51,1.3,grip,.25);
      let on=label(gripBar,0,0,4.76,7,4.3,'I',grip,brand==='EKF'?'#262828':white),
          off=label(gripBar,0,0,4.76,7,4.3,'O',grip,brand==='EKF'?'#262828':white);
      let trip=label(gripBar,0,0,4.76,tw-1,4.3,'!','#f9b742',dark);
      updaters.push(s=>{
        if(s.trips?.[id]){holder.position.y=-10.6;holder.rotation.x=0;trip.visible=true;on.visible=off.visible=false;flag.material=material('#e4a126');return}
        trip.visible=false;
        holder.position.y=-10.6+(s[id]?3.95:-3.95);holder.rotation.x=s[id]?-.22:.22;
        on.visible=!!s[id];off.visible=!s[id];flag.material=material(s[id]?'#cd3931':'#13975b')
      });
      if(diff){
        let bt=group(g,9.3,-12.1,88.6,'test'+id[1]);
        round(bt,0,0,.45,6.3,2.3,'#a4aaa9');round(bt,0,0,2.5,5.55,3.6,'#293639');
        label(bt,0,0,4.38,6,6,'T','#293639',white);
        label(g,0,26.2,75.6,34,5,'1                N');label(g,0,-26.2,75.6,34,5,'2                N')
      }
    }
    return g
  }
  function astroFace(g){
    for(let j of [-1,1])for(let k=0;k<4;k++){
      let tx=-12.8+k*8.55;
      box(g,tx,j*34.8,72,8.35,16.9,4.3,'#d9ddd9',.8);screw(g,tx,j*35.4,74.55,2.35);
      round(g,tx,j*44.3,59.7,2.8,2.8,'#49555a',null,true);
    }
    label(g,0,26.3,75.61,34.8,5.45,'28   25   26   A1');
    label(g,0,-26.3,75.61,34.8,5.45,'18   15   16   A2');
    box(g,0,3.05,88.3,31.8,23.2,2.35,'#9fa79b',.85);
    let lcd=canvas(468,324,()=>{});stamp(g,0,3,89.57,30.2,21.6,lcd);
    let prev='';
    updaters.push(s=>{
      let signature=[s.clock,s.c1,s.c2,s.mode1,s.ta].join();
      if(signature===prev)return;prev=signature;
      let c=lcd.image.getContext('2d'),ink='#263b2b';
      c.fillStyle=s.ta?'#c6d2a8':'#abb3a0';c.fillRect(0,0,468,324);
      if(s.ta){
        text(c,'C2   '+(s.c2?'ON':'OFF'),28,39,39,ink,'left');
        text(c,'C1   '+(s.c1?'ON':'OFF'),28,111,39,ink,'left');
        text(c,s.mode1==='Auto'?'◷':'☞',395,97,77,ink);
        text(c,s.mode1==='Auto'?'AUTO':'MAN.',393,39,30,ink);
        digits(c,String(s.clock||'00:00').slice(0,5),28,180,411,116,ink,'#acbb98')
      }else{text(c,String(s.clock||'00:00').slice(0,5),236,206,93,'#5d655b')}
      lcd.needsUpdate=true
    });
    label(g,0,-11.2,87.76,34.6,4.1,'MENU    ▲    ▼    OK');
    for(let k=0;k<4;k++){
      let tx=-13+k*8.7;round(g,tx,-16.2,88.3,3.41,1.9,'#9a9677');round(g,tx,-16.2,90.2,2.88,3.1,'#e9b52e');
      round(g,tx,-16.2,91.85,2.11,.36,'#f5c549')
    }
    label(g,0,-21.5,87.72,31,2.45,'C1                C2')
  }
  function digits(c,str,x,y,w,h,ink,muted){
    const marks='0123456789',active=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
    const n=[...str].reduce((a,v)=>a+('.,: '.includes(v)?.42:1),0),u=w/n;
    for(let ch of str){
      if('.,: '.includes(ch)){c.fillStyle=ink;if(ch!==' ')c.fillRect(x+.09*u,y+h*(ch===':'?.68:.88),.17*u,.1*h);
        if(ch===':')c.fillRect(x+.09*u,y+.24*h,.17*u,.1*h);
        x+=.42*u;continue}
      const span=active[marks.indexOf(ch)]||'';
      c.save();c.translate(x+.06*u,y);c.scale(.79*u/52,h/100);
      function seg(k,a,b,len,turn){
        c.save();c.translate(a,b);c.rotate(turn);c.fillStyle=span.includes(k)?ink:muted;
        c.fill(new Path2D('M0 0 L4 -4 L'+(len-4)+' -4 L'+len+' 0 L'+(len-4)+' 4 L4 4 Z'));c.restore()
      }
      seg('a',5,4,42,0);seg('g',5,50,42,0);seg('d',5,96,42,0);
      seg('f',4,5,44,pi/2);seg('b',48,5,44,pi/2);seg('e',4,51,44,pi/2);seg('c',48,51,44,pi/2);
      c.restore();x+=u
    }
  }
  function nameplate(x,y,z,w,id,str){
    box(wall,x,y,z-4,w,12,6,'#88989f',.5,id);
    for(let k of [-1,1])box(wall,x+k*(w/2-2),y,z-33,1.6,9,56,'#9babab',.25,id);
    box(wall,x,y,z,w,14,3,'#566673',1,id);
    label(wall,x,y,z+1.6,w-1.6,12.1,str,'#f4f4e8','#12364a',id)
  }
  // Two-level DIN clip labels. Ratings remain legible on a small training screen.
  function ratingClip(x,y,z,w,id,str,bg='#193d51'){
    box(wall,x,y,z-3,w-1.6,11.7,4.6,'#61737a',.6,id);
    box(wall,x,y,z,w,11.8,3,bg,.55,id);
    label(wall,x,y,z+1.65,w-1.6,10.6,str,bg,'#ffffff',id)
  }
  function meter(x,y){
    let g=group(wall,x,y,0,'meter');
    shadow(g,2,-3,12.5,122,194);
    box(g,0,0,31,121,199,26,'#667579',9);
    box(g,0,0,48,119,197,23,'#94a6aa',8);
    box(g,0,30,67,113,127,25,'#dce4e1',8.4);
    box(g,0,41,79,109,102,18,'#c3d0d0',8);
    box(g,0,43,86,103,91,9,'#f0f3ef',4.25);
    stamp(g,0,43,90.6,98,87,canvas(784,696,(c,w,h)=>{
      c.fillStyle='#f0f1ee';c.fillRect(0,0,w,h);
      text(c,'ENERGOMERA',25,48,50,'#185c82','left',800);
      text(c,'CE208',750,48,51,dark,'right',800);
      line(c,24,91,756,91,'#51676f',4);
      text(c,'1 phase     230 V     50 Hz',29,377,37,dark,'left',700,407);
      text(c,'5(100) A',29,439,64,'#102937','left',800,376);
      text(c,'ACTIVE ENERGY',29,490,24,dark,'left');
      text(c,'PULSE',586,255,24,dark,'left');text(c,'MAINS',587,164,24,dark,'left');
      text(c,'PAGE',558,590,26,dark);text(c,'INPUT',700,590,26,dark);
      text(c,'ELECTRICITY METER',26,648,22,'#245677','left',700);
      text(c,'STOP',591,347,22,dark,'left');
      for(let i=0;i<93;i++){c.fillStyle=dark;c.fillRect(30+4*i,546,1+i%3,48)}
    }));
    box(g,-11.9,57,91.5,69.2,27.1,2.7,'#8e9ba1',1.18);
    let lcd=canvas(680,247,()=>{});stamp(g,-11.9,57,93,65.8,23.9,lcd);
    let prev='';
    updaters.push(s=>{
      let sign=[s.meter,s.meterText,s.meterUnit].join();if(sign===prev)return;prev=sign;
      let c=lcd.image.getContext('2d');c.fillStyle=s.meter?'#c3d2b5':'#adb8ad';c.fillRect(0,0,680,247);
      if(s.meter){
        let val=String(s.meterText??'00000.00');
        const unit=String(s.meterUnit||'kWh'),tariff=/^[T\u0422][12]$/.test(unit);
        if(/^[0-9. ,]+$/.test(val)){
          const len=[...val].reduce((a,v)=>a+('., '.includes(v)?.42:1),0),width=Math.min(493,66.45*len);
          digits(c,val,515-width,55,width,137,'#192e29','#adbfa7')
        }else text(c,val,267,125,81,'#192e29','center',700,490);
        text(c,tariff?'kWh':unit,588,167,42,'#21352d','center',600,147);
        text(c,tariff?unit:unit==='kWh'?'TΣ':'',597,69,46,'#21352d')
      }lcd.needsUpdate=true
    });
    lamp(g,40.5,66,91,'#58eb8f','#2a572e','meter',2.45);lamp(g,40.5,55,91,'#ff4536','#73332b','pulse',2.45);
    round(g,40.5,43,92,3.1,3,'#6e746d');
    for(let k of [20.7,38.2]){
      let id=k>30?'meterPage':'meter';
      round(g,k,26,92,7.2,3,'#b4bdbf',id);round(g,k,26,94.1,5.7,5,'#205da2',id);
      box(g,k,22,96.75,16,24,.24,new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}),0,id);
    }
    box(g,0,-24,68.3,103,30,12,'#40505a',3);box(g,5,-24,76,80,21,6,'#a0adb0',2);
    for(let col of [-1,1])screw(g,49*col,-22,78.5,4.2);
    for(let t=0;t<6;t++){round(g,4+6.6*t,-22,79.8,2,1.4,'#405158')}
    label(g,-18,-22.2,81.2,22,10,'1 3 4 6');
    box(g,0,-63,57,102,42,25,'#303836',3);
    for(let k=0;k<4;k++){
      let xx=-33+22*k;box(g,xx,-62,70,15,28,5,'#594e3c',1);
      screw(g,xx,-55,74,3.7);screw(g,xx,-68,74,3.7);
      label(g,xx,-79,74,13,7,String([1,3,4,6][k]),'#394543',white)
    }
    const cover=new T.MeshPhongMaterial({color:'#adbfc5',opacity:.23,transparent:true,depthWrite:false,shininess:67});
    box(g,0,-58,81,104,75,10,cover,4);
    for(let k of [-1,1])box(g,k*50,-61,86,1.8,67,2,'#acb8bb',.75);
    box(g,0,-93,86,101,2,2,'#afbec1',.8);
    wire(g,'#6a747d',.54,[[48,-22,80],[55,-24,86],[55,-32,94],[48,-35,95]]);
    let seal=group(g,48,-37,95);seal.rotation.z=-.49;box(seal,0,0,0,17,19,3,'#236394',1);
    label(seal,0,0,1.54,15.2,8.6,'METER','#236394',white)
  }
  function bus(x,y,n,isPE,vertical){
    let g=group(wall,x,y,0);
    if(vertical)g.rotation.z=pi/2;
    const c=isPE?'#e1bd3a':'#194a91',w=n*10+12;
    shadow(g,2,-1,12.4,w+2,21);
    box(g,0,0,26,w+4,18,19,c,2);
    box(g,0,0,40,w-7,10,12,brass,1);
    for(let i=0;i<n;i++){
      let xx=10*i-5*(n-1);
      round(g,xx,0,39,3.8,11,'#443a2b',null,true);
      round(g,xx,0,46,3.2,1.3,'#d7c48a');screw(g,xx,0,46.6,2.4)
    }
    const sign=group(g,-w/2-9,0,48);if(vertical)sign.rotation.z=-pi/2;
    label(sign,0,0,0,18,12,isPE?'PE':'N',c,isPE?dark:white);
  }
  function lead(c,a,r=2){return wire(wall,c,r,a)}
  function strap(x,y,z,w,vertical=false){
    let g=group(wall,x,y,z); if(vertical)g.rotation.z=pi/2;
    box(g,0,0,0,w,3.4,1.55,'#252d33',.5);box(g,w*.45,0,0,3.5,4.7,3.1,'#384449',.6)
  }
  function peStud(x,y,z){
    let g=group(wall,x,y,z);g.rotation.y=-pi/2;
    round(g,0,0,0,6,9,brass);round(g,0,0,5,8,2,'#b59245');screw(g,0,0,7,5)
  }
  peStud(147,-H*.30,78);
  if(input){
    const y=65,xx=[-113,-93,-73,-53];
    shadow(wall,-82,62,12.6,93,104);shadow(wall,-83,-67,12.6,55,115);
    rail(-81,y,110);rail(-83,-64,70);
    head('spd',xx[0],y,18,'spd','IEK');
    for(let i=1;i<=3;i++)head('i'+i,xx[i],y,18,'breaker','EKF',i===1?'C32':'C25');
    const qs=head('qs',-83,-64,36,'qs','EKF','32 A');
    // Sealable masking covers around the supply switch.
    for(let j of [-1,1]){
      box(qs,0,j*37,82.5,37,25,11,'#e1e4df',2);
      box(qs,0,j*48,79,36,3.1,10,'#c7cecb',1.2);
      for(let k of [-1,1])screw(qs,k*14.1,j*45,88.4,1.85);
    }
    label(qs,0,34,88.3,30,12,'QS1','#faf9f0');
    // Marker rail above the input group.
    for(let i=0;i<4;i++)nameplate(xx[i],y+53,78,19.5,i?'i'+i:'spd',i?'QF'+i:'SPD');
    for(let i=1;i<=3;i++){
      const id='i'+i,x=xx[i];
      ratingClip(x,y+65.5,78,19.5,id,i===1?'C32':'C25');
      ratingClip(x,y-52.6,78,19.5,id,['','INPUT','DB-1','SPARE'][i],i===3?'#596974':'#135e60')
    }
    ratingClip(-83,-9,86.5,35,'qs','32 A  2P');
    meter(57,26);nameplate(57,135,73,137,'meter','ENERGOMERA   CE208');
    bus(49,-99,7,false,false);bus(60,-128,6,true,false);
    for(let [x,w,txt] of [[-94,60,'INPUT  220 V'],[-16,88,'QF2  →  DB-1'],[110,39,'PE']])nameplate(x,-151,112,w,null,txt);
    gland(-92,63,29);gland(-18,70,29);gland(118,72,29,8);
    // Supply, surge protection and load switch.
    lead(phase,[[-95,-134,64],[-97,-126,64],[-92,-119,55],[-92,-108,54]],2.6);
    lead('#376998',[[-89,-134,64],[-81,-130,65],[-74,-119,55],[-74,-108,54]],2.5);
    lead(phase,[[-92,-19,54],[-93,1,55],[-84,11,45],[-49,9,43],[-32,-11,35],[-31,-76,39],[-17,-89,58],[11,-92,59],[24,-80,59],[24,-47,59]],2.55);
    lead(tan,[[-74,-19,54],[-70,-7,55],[-54,-5,44],[-41,-16,32],[-37,-77,28],[-21,-94,32],[44,-91,35],[65,-79,38],[68,-48,59]],2.4);
    lead('#3867ad',[[90,-48,59],[90,-73,60],[85,-84,49],[79,-89,39],[79,-99,39]],2.45);
    lead(phase,[[46,-48,59],[46,-77,59],[36,-86,46],[5,-88,40],[-16,-78,33],[-21,-51,28],[-20,99,29],[-29,131,38],[-80,137,46],[-93,124,53],[-93,110,54]],2.55);
    lead(phase,[[-93,20,54],[-87,1,53],[-68,-5,52],[-38,1,45],[-31,27,42],[-30,97,43],[-39,121,43],[-62,128,50],[-73,123,54],[-73,110,54]],2.38);
    lead(phase,[[-73,110,56],[-70,121,57],[-62,125,57],[-54,121,56],[-53,110,54]],2.38);
    lead(tan,[[-73,20,54],[-73,10,53],[-59,2,56],[-43,-2,56],[-29,-15,51],[-29,-82,52],[-22,-117,68],[-22,-134,70]],2.35);
    lead('#25649b',[[19,-99,39],[18,-108,42],[6,-115,57],[-12,-125,70],[-14,-134,70]],2.25);
    lead(pe,[[35,-128,39],[35,-119,41],[24,-114,59],[-3,-114,74],[-16,-123,76],[-18,-134,75]],2.3);
    lead(tan,[[-92,-109,53],[-103,-125,51],[-124,-122,40],[-132,-88,32],[-131,84,38],[-128,120,48],[-117,128,54],[-113,110,54]],2.28);
    lead(pe,[[-113,20,54],[-113,9,54],[-118,-3,29],[-117,-99,24],[-102,-128,26],[28,-143,28],[45,-137,35],[45,-128,39]],2.2);
    lead(pe,[[75,-128,39],[75,-139,39],[98,-145,56],[113,-142,70],[118,-134,72]],2.75);
    lead(pe,[[85,-128,39],[85,-118,39],[98,-110,58],[123,-103,75],[142,-H*.30,79]],2.32);
    lead(pe,[[55,-128,39],[55,-118,41],[40,-111,53],[-2,-104,84],[-63,-91,119],[-122,-82,131],[-145,-94,D-4],[-156,-H*.29,D+6]],2.75);
    strap(-20,25,36,9);strap(-24,-98,61,23);strap(-131,11,45,11);
  }else{
    const h=35,u=h+45,b=h-45;
    shadow(wall,4,h-4,12.6,260,102);rail(1,h,271);
    const devices=[
      ['q',-111,18,'breaker','GENERICA','C20','QF'],
      ['r3',-89,18,'breaker','DEKraft','C6','QF3'],
      ['d1',-59,36,'diff','GENERICA','C16','QD1'],
      ['k1',-29,18,'km','IEK','','KM1'],
      ['r1',-7,18,'breaker','EKF','C16','QF1'],
      ['ta',23,36,'ta','IEK','','TA80'],
      ['d2',63,36,'diff','GENERICA','C16','QD2'],
      ['k2',93,18,'km','IEK','','KM2'],
      ['r2',115,18,'breaker','EKF','C10','QF2']
    ];
    for(let [id,x,w,k,brand,rate,name] of devices){
      head(id,x,h,w,k,brand,rate);
      nameplate(x,96,79,w+2.25,id,name);
      ratingClip(x,108.5,79,w+2.25,id,k==='diff'?rate+' 30 mA':k==='km'?'16 A':k==='ta'?'16 A  230 V':rate)

    }
    for(const [x,w,id,str] of [[-111,20,'q','INPUT'],[-89,20,'r3','TA80'],[-38,80,'r1','LIGHTING'],[23,38,'ta','CTRL'],[84,82,'r2','VALIDATORS']]){
      ratingClip(x,120.5,79,w,id,str,id==='r1'?'#215784':id==='r2'?'#135e60':'#526573')
    }
    // Repeated indicators on the inner plate, corresponding to front-door pilots.
    shadow(wall,3,145,12.6,209,46);box(wall,0,149,44,213,35,13,'#61727a',2);
    box(wall,0,149,51,211,32,4,'#d1d6d3',1.9);
    lamp(wall,-79,149,54,'#2bf383','#13573b','bus',8.25);
    lamp(wall,13,149,54,'#429aff','#173a65','lights',8.25);
    label(wall,-32,155,53.35,62,10.8,'HL2','#d1d6d3','#15553c');
    label(wall,-32,144,53.35,62,12.4,'POWER','#d1d6d3');
    label(wall,60,155,53.35,66,10.8,'HL2','#d1d6d3','#1c4868');
    label(wall,60,144,53.35,66,12.4,'LIGHTING','#d1d6d3');
    screw(wall,-100,149,53,2.2);screw(wall,100,149,53,2.2);
    bus(0,-82,8,false,true);bus(39,-82,7,true,true);
    for(let [x,w,txt] of [[-111,62,'FROM MSB-1'],[-31,90,'QF1  LIGHTS'],[43,39,'PE'],[105,80,'QF2  TO CHARGERS']])nameplate(x,-181,113,w,null,txt);
    gland(-106,58,34);gland(-38,72,34);gland(109,68,34);gland(68,71,34,8);
    // L, N and PE entering the distribution enclosure.
    lead(tan,[[-110,-164,58],[-112,-139,56],[-132,-10,42],[-132,77,44],[-124,105,52],[-113,104,54],[-111,u,54]],2.52);
    lead(blue,[[-103,-164,57],[-99,-147,56],[-74,-129,45],[-30,-121,35],[-12,-117,39],[0,-117,39]],2.4);
    lead(pe,[[-106,-164,62],[-105,-150,69],[-86,-150,70],[-11,-151,67],[24,-137,41],[33,-112,39],[39,-112,39]],2.52);
    lead(pe,[[39,-102,39],[49,-102,39],[62,-118,52],[68,-143,69],[68,-164,70]],2.8);
    lead(pe,[[39,-92,39],[51,-92,39],[71,-85,47],[104,-91,54],[141,-H*.30,78]],2.25);
    lead(pe,[[39,-82,39],[29,-82,39],[23,-90,54],[14,-107,75],[-76,-113,110],[-127,-107,138],[-144,-H*.29,D-5],[-156,-H*.29,D+6]],2.6);
    // Distribution links and neutral returns.
    lead('#cbb08d',[[-111,b,54],[-111,-22,54],[-100,-30,46],[-88,-19,29],[-83,3,20],[-82,75,18],[-88,100,27],[-89,u,54]],2.28);
    lead('#cbb08d',[[-89,u,55],[-87,104,55],[-77,111,55],[-69,104,55],[-68,u,54]],2.21);
    lead('#cbb08d',[[-68,u,53],[-67,93,52],[-54,107,48],[20,110,43],[46,104,47],[54,95,52],[54,u,54]],2.26);
    lead(blue,[[0,-47,39],[-14,-47,39],[-43,-29,26],[-47,-4,18],[-47,87,20],[-47,104,40],[-50,97,51],[-50,u,54]],2.1);
    lead(blue,[[0,-57,39],[16,-57,39],[45,-40,27],[63,-12,18],[64,78,18],[68,102,40],[72,92,55],[72,u,54]],2.1);
    // QD to contactors; their switched phases feed the branch breakers.
    for(let i=0;i<2;i++){
      let a=i?54:-68,k=i?93:-29,f=i?115:-7,d=i?109:-38;
      lead(phase,[[a,b,54],[a,-18,54],[a+6,-24,42],[k-11,-16,24],[k-9,1,18],[k-9,79,18],[k-9,102,32],[k-4.9,97,48],[k-4.9,u,54]],2.05);
      lead(blue,[[a+18,b,54],[a+18,-25,54],[a+22,-32,35],[k+1,-28,24],[k+4,-13,19],[k+3,80,18],[k+4,100,35],[k+4.9,92,52],[k+4.9,u,54]],2.02);
      lead(tan,[[k-4.9,b,54],[k-4.9,-24,54],[k+4,-36,43],[f+6,-28,25],[f+8,80,19],[f+7,107,32],[f,100,51],[f,u,54]],2.14);
      lead(tan,[[f,b,54],[f,-28,54],[d-3,-59,52],[d-4,-126,63],[d-4,-164,i?68:72]],2.14);
      lead('#315c91',[[k+4.9,b,54],[k+4.9,-27,54],[d+1,-58,51],[d+3,-128,56],[d+3,-164,i?68:72]],2.14);
      lead(pe,[[39,-(62+i*10),39],[39+(i?10:-10),-(62+i*10),39],[i?73:17,-(83+i*20),52],[i?93:18,-147,69],[d,-153,74],[d,-164,i?72:76]],2.25);
      lead('#1c4d93',[[k,b,59],[k,-29,59],[k*.8,-40,40],[i?13:-9,-(67+i*10),39],[0,-(67+i*10),39]],1.54);
    }
    // TA80. Only C1 is wired. C2 terminals are free, A1 is the supply.
    lead('#e3d8bd',[[-89,b,54],[-89,-24,55],[-77,-36,55],[-45,-40,26],[18,-34,23],[36,-18,19],[36,85,18],[36,108,38],[35.8,98,59.7],[35.8,u,59.7]],1.75);
    lead('#e3d8bd',[[35.8,u,59.7],[36,102,60],[42,108,48],[45,93,18],[45,-14,18],[36,-24,27],[20,-25,44],[18.75,b,59.7]],1.68);
    lead('#c2c9c4',[[10.2,b,59.7],[10.2,-26,59.7],[1,-31,47],[-23,-33,24],[-30,-20,17],[-30,79,17],[-29,102,34],[-29,94,59],[-29,u,59]],1.7);
    lead('#97b8c2',[[27.25,b,59.7],[27.25,-20,59.7],[47,-32,51],[80,-24,35],[92,-11,18],[93,86,17],[93,105,39],[93,94,59],[93,u,59]],1.7);
    lead('#3577ad',[[35.8,b,59.7],[35.8,-29,59.7],[21,-43,49],[10,-87,39],[0,-87,39]],1.77);
    lead(blue,[[0,-97,39],[-11,-97,39],[-65,-87,23],[-124,-53,18],[-122,94,16],[-116,135,20],[-79,149,40]],1.6);
    lead('#b49778',[[-111,b,56],[-111,-23,54],[-117,-32,38],[-125,-19,22],[-126,76,23],[-103,118,35],[-76,131,38],[-79,149,42]],1.6);
    lead('#aa8c66',[[-7,b,56],[-7,-23,55],[1,-20,36],[6,82,17],[11,115,22],[19,149,40]],1.6);
    lead(blue,[[-24,b,56],[-24,-23,54],[-16,-28,32],[-14,75,16],[-10,116,24],[19,149,36]],1.6);
    strap(-119,-100,56,13);strap(-39,-134,80,17);strap(109,-140,76,16);
  }
  // One indexed buffer per stationary device and picking ID.
  function batch(root){
    root.updateMatrixWorld(true);
    const inv=new T.Matrix4().copy(root.matrixWorld).invert(), bins=new Map();
    root.traverse(o=>{
      if(!o.isMesh||o.material.map||o.material.transparent||!o.material.isMeshPhongMaterial)return;
      let id=null;
      for(let p=o;p;p=p.parent){
        if(p.userData.moving)return;
        if(!id&&p.userData.id)id=p.userData.id;
        if(p===root)break;
      }
      if(!bins.has(id))bins.set(id,[]);
      bins.get(id).push(o);
    });
    const batchMat=new T.MeshPhongMaterial({vertexColors:true,shininess:28,specular:0x292929});
    for(let [id,list] of bins){
      let n=0,ni=0;
      for(let o of list){n+=o.geometry.attributes.position.count;ni+=o.geometry.index.count}
      const pos=new Float32Array(3*n),norm=new Float32Array(3*n),col=new Float32Array(3*n);
      const ix=n>65535?new Uint32Array(ni):new Uint16Array(ni);let offset=0,io=0;
      for(let o of list){
        let m=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld),normalMat=new T.Matrix3().getNormalMatrix(m);
        const a=o.geometry.attributes,c=o.material.color,idx=o.geometry.index.array,v=new T.Vector3();
        for(let i=0;i<a.position.count;i++){
          let j=(i+offset)*3;
          v.fromBufferAttribute(a.position,i).applyMatrix4(m).toArray(pos,j);
          v.fromBufferAttribute(a.normal,i).applyNormalMatrix(normalMat).toArray(norm,j);
          if(a.color)v.fromBufferAttribute(a.color,i).toArray(col,j);else c.toArray(col,j)
        }
        for(let i=0;i<idx.length;i++)ix[io++]=idx[i]+offset;
        offset+=a.position.count;o.removeFromParent()
      }
      const result=new T.BufferGeometry();
      result.setIndex(new T.BufferAttribute(ix,1));
      result.setAttribute('position',new T.BufferAttribute(pos,3));
      result.setAttribute('normal',new T.BufferAttribute(norm,3));
      result.setAttribute('color',new T.BufferAttribute(col,3));
      raw(root,result,0,0,0,batchMat,id);
    }
  }
  batch(wall);batch(door);
  function update(s){for(let f of updaters)f(s)}
  update({door:true});
  // A directional shadow map keeps wires, toggles and DIN rails separated at close range.
  prepareStudio(T,scene,key)
  return {scene,camera,target,update}
};
