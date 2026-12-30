/* Pinewood in summer. Vegetation and sky are generated locally once
   from a fixed seed. No external textures are requested. */
function kalLandscape({T,scene,group,mat,b,cy,stroke,conduit,tex,lam,panel,flat,shade,writing,pi,sky,r,rr,part,geo}){
  let seed=739;
  const u=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),
    range=(a,b)=>a+(b-a)*u(),pick=a=>a[Math.floor(u()*a.length)],clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),
    g=()=>u()+u()+u()+u()-2;
  // Periodic cloud density map sampled once per fragment.
  const N=512,field=new Float32Array(N*N);
  for(let n=8,weight=1;n<=512;n*=2,weight*=.6){
    const t=new Float32Array(n*n);
    for(let i=0;i<t.length;i++)t[i]=u()-.5;
    const k=n/N;
    for(let y=0;y<N;y++){
      const yi=Math.floor(y*k),a=yi*n,b=(yi+1)%n*n,d=y*k-yi,dy=d*d*(3-2*d);
      for(let x=0;x<N;x++){
        const xi=Math.floor(x*k),j=(xi+1)%n,v=x*k-xi,dx=v*v*(3-2*v);
        field[y*N+x]+=weight*((t[a+xi]*(1-dx)+t[a+j]*dx)*(1-dy)+(t[b+xi]*(1-dx)+t[b+j]*dx)*dy)
      }
    }
  }
  const pixels=new Uint8Array(N*N*4);
  for(let i=0;i<field.length;i++){
    const q=field[i],v=field[(i+2*N-1)%(N*N)];
    pixels[4*i]=clamp(128+q*140,0,255);pixels[4*i+1]=clamp(137+410*(v-q),0,255);pixels[4*i+2]=0;pixels[4*i+3]=255
  }
  const puff=new T.DataTexture(pixels,N,N,T.RGBAFormat);
  puff.wrapS=puff.wrapT=T.RepeatWrapping;puff.generateMipmaps=true;
  puff.minFilter=T.LinearMipmapLinearFilter;puff.magFilter=T.LinearFilter;puff.needsUpdate=true;
  if(sky?.material?.uniforms?.top){
    const m=sky.material;
    m.uniforms.dusk={value:0};m.uniforms.cloudField={value:puff};m.uniforms.orientation={value:scene.scale.z};
    m.fragmentShader=`varying vec3 wp;
      uniform vec3 top,edge;
      uniform sampler2D cloudField;
      uniform float orientation,dusk;
      void main(){
        vec3 dir=normalize(wp-vec3(cameraPosition.xy,cameraPosition.z*orientation));
        float h=clamp(dir.y,0.,1.),day=smoothstep(.15,.55,top.b);
        vec3 ray=normalize(vec3(1.,.092,.033));
        float r=length(dir-ray),twilight=dusk*day;
        vec3 blue=mix(edge,top,pow(min(1.,1.43*h),.66));
        vec3 gold=mix(vec3(.94,.167,.049),vec3(1.0,.605,.183),exp(-3.3*r));
        vec3 afterglow=mix(gold,vec3(.39,.115,.173),smoothstep(.0,.245,h));
        afterglow=mix(afterglow,vec3(.028,.057,.179),smoothstep(.09,.47,h));
        vec3 color=mix(blue,afterglow,twilight);
        vec2 uv=dir.xz*vec2(.115,.14)/(.105+h)+.513;
        vec2 cloud=texture2D(cloudField,uv).rg;
        float vapor=cloud.r*.79+texture2D(cloudField,uv*2.7).r*.21;
        float density=smoothstep(.417,.667,vapor)*smoothstep(.0,.10,h);
        vec3 silver=mix(vec3(.34,.48,.67),vec3(1.,.995,.93),clamp(.05+.56*cloud.g+.7*cloud.r,0.,1.));
        vec3 ember=mix(vec3(.113,.066,.135),vec3(1.,.423,.159),smoothstep(.25,.87,cloud.g+.3-.41*vapor)*(.51+.57*exp(-r*3.)));
        vec3 smoke=mix(color*.42,vec3(.075,.125,.22),cloud.g*.3);
        color=mix(color,mix(smoke,mix(silver,ember,twilight),day),density*.89);
        color+=twilight*vec3(1.,.526,.175)*(.56*exp(-r*6.)+1.65*exp(-r*27.));
        color+=vec3(2.4,1.9,1.2)*twilight*(1.-smoothstep(.022,.024,r));
        vec2 stars=dir.xz/(h+.65)*330.;
        float hash=fract(sin(dot(floor(stars),vec2(12.9898,78.233)))*43758.5453);
        float st=smoothstep(.994,1.,hash)*(1.-smoothstep(.0,.31,length(fract(stars)-.5)));
        float moon=length(dir-normalize(vec3(1.,.285,-.177)));
        color+=(1.-day)*vec3(.63,.78,1.)*(st*.68*smoothstep(.06,.4,h)*(1.-density)+.119*exp(-moon*14.)+.93*(1.-smoothstep(.0175,.0195,moon)));
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`;
    m.needsUpdate=true
  }
  // Double-sided tree crowns and low vegetation, Y up.
  // Fine leaves use alpha testing and mipmaps.
  const picture=(w,h,render,alpha=.29)=>{
    const map=tex(w,h,render);map.anisotropy=1;
    return {map,alphaTest:alpha}
  };
  const branch=(a,x,y,x1,y1,w,col)=>{
    a.lineWidth=w;a.strokeStyle=col;a.beginPath();a.moveTo(x,y);a.lineTo(x1,y1);a.stroke()
  };
  const leaf=(a,x,y,v,d,col)=>{
    a.fillStyle=col;
    a.beginPath();a.moveTo(x-v,y+d);a.lineTo(x-.2*v,y-.45*v);a.lineTo(x+v,y-d);a.lineTo(x+.1*v,y+.49*v);a.closePath();a.fill()
  };
  const palette=[
    ['#1f331e','#2a4627','#365b2d','#537837','#738f42','#92a94c','#afbe52','#c6ce71'],
    ['#172e1d','#26442b','#365734','#4d7039','#648439','#849b45','#a3b54e','#c6c967'],
    ['#1b2f21','#263f2d','#2b5537','#406541','#527d4a','#729044','#99ad53','#b6c66a'],
    ['#193022','#203f2a','#244534','#34573c','#426b49','#537956','#7e9763','#92aa70']
  ];
  // Foliage clusters with dark centres, lit tips and gaps.
  const clump=(a,pal,x,y,w,h,tone,amount)=>{
    for(let j=0;j<amount;j++){
      const t=u()*pi*2,d=Math.sqrt(u()),px=x+Math.sin(t)*w*d,py=y+Math.cos(t)*h*d;
      const size=range(.22,.40)*w;
      const lum=tone+g()*1.04-1.42*(py-y)/(h+.1)+.52*(px-x)/(w+.1);
      const n=clamp(Math.round(lum),0,6);
      if(j<amount*.58){
        a.fillStyle=pal[clamp(n-1,0,6)];a.beginPath();
        a.ellipse(px,py,size*1.46,size*.9,range(-.55,.55),0,2*pi);a.fill()
      }
      for(let i=0;i<8;i++){
        leaf(a,px+g()*size*1.57,py+g()*size,size*range(.19,.62),range(-.31,.26)*size,pal[clamp(Math.round(lum+g()*1.69),0,7)])
      }
    }
  };
  const deciduous=(birch,tone)=>picture(512,768,(a,W,H)=>{
    const p=palette[tone],lean=range(-45,45),base=257;
    const at=y=>base+lean*(1-y/H)+Math.sin(y*.018)*4;
    const trunk=birch?'#d8d5b9':'#5a5141';
    const sprays=[];
    for(let y=H;y>85;y-=13){
      const x=at(y),w=(birch?12:19)*y/H;
      branch(a,x,y+1,at(y-13),y-13,w+1,'#433e36');
      branch(a,x+w*.14,y+1,at(y-13)+w*.14,y-13,w*.72,trunk);
      if(birch){a.fillStyle='#484a3f';a.fillRect(x-w*.4,y-8,w*range(.25,.79),range(.5,2.4))}
    }
    for(let i=0;i<36;i++){
      const y=range(140,birch?590:632),x=at(y),side=i%2?1:-1;
      const extent=Math.pow(Math.max(.01,Math.sin((y-59)/670*pi)),.68);
      const x1=clamp(x+side*extent*range(83,birch?189:235),60,452),y1=Math.max(83,y-range(54,128));
      const xm=x*.56+x1*.44,ym=y*.41+y1*.59;
      branch(a,x,y,xm,ym,range(1.85,4.65),'#48453a');branch(a,xm,ym,x1,y1,1.8,'#544d39');
      for(let k=0;k<4;k++){
        const f=.53+k*.16,qx=x+(x1-x)*f,qy=y+(y1-y)*f;
        const ex=clamp(qx+range(-28,29),54,456),ey=clamp(qy-range(5,68),53,615);
        branch(a,qx,qy,ex,ey,1.4,'#545745');
        sprays.push({x:ex,y:ey,w:range(24,43),t:1.04+(i%7===1?1.38:0)+.92*(1-ey/H)+range(-.35,1.28)})
      }
    }
    for(let i=0;i<14;i++)sprays.push({x:at(48)+g()*32,y:range(47,117),w:range(18,30),t:range(2,5)});
    sprays.sort((a,b)=>a.t-b.t);
    for(const s of sprays){
      clump(a,p,s.x,s.y,s.w,s.w*(birch?1.06:.86),s.t,19);
      if(birch&&u()<.58){
        const x=s.x+g()*s.w*.5;const len=range(31,83);
        branch(a,x,s.y,x-1,s.y+len,.9,'#667047');
        for(let i=0;i<30;i++)leaf(a,x+g()*5,s.y+u()*len,range(2.4,4.4),range(-4,4),p[1+Math.floor(u()*5)])
      }
    }
  });
  const conifer=(idx)=>picture(384,768,(a,w,h)=>{
    const p=palette[idx],x0=192,tilt=range(-12,10);
    branch(a,192,h,192+tilt,33,10,'#53483c');
    for(let j=0;j<116;j++){
      const f=1-j/118,y=16+f*range(598,729),s=j%2?1:-1,x=x0+tilt*(1-f);
      const L=s*(7+f**.86*range(79,170)),dy=range(-13,31)*f;
      branch(a,x,y,x+L,y+dy,1.5+f*2.7,p[0]);
      const n=8+Math.round(30*f);
      for(let k=0;k<=n;k++){
        const q=k/n,px=x+L*q,py=y+q*dy-5*Math.sin(q*pi);
        const len=(3+f*18)*range(.6,1.67)*(1-q*.45);
        const c=clamp(Math.round(range(0,3)+q*1.5+(1-f)*1.3),0,6);
        for(let i=0;i<4;i++){
          let xx=px+s*range(.15,.86)*len,yy=py+len*range(.3,1.45);
          branch(a,px,py,xx,yy,range(1.4,4.8),p[c]);
          leaf(a,xx,yy,range(.9,2),range(-2,3),p[clamp(c+(i&1),0,7)])
        }
      }
    }
  });
  const shrub=tone=>picture(512,256,(a,w,h)=>{
    const p=palette[tone];
    for(let i=0;i<52;i++){
      const x=range(52,460),y=230-Math.sqrt(Math.max(0,1-((x-256)/205)**2))*range(74,175);
      branch(a,247+g()*102,259,x,y,2,'#51442f');
      clump(a,p,x,y,range(26,41),range(21,48),range(.4,3.8),23)
    }
  });
  const meadow=picture(768,256,(a,w,h)=>{
    const p=palette[0],colors=['#e1cc72','#e7d28f','#bca363','#ebdfb0'];
    for(let i=0;i<1600;i++){
      const x=range(19,749),y=248-range(21,199),x1=x+g()*28;
      const col=p[clamp(Math.round(range(1,6)+(170-y)/135),0,7)];
      a.beginPath();a.moveTo(x-1.7,h);a.lineTo(.5*(x+x1),y+17);a.lineTo(x1,y);a.lineTo(x+1,h);a.fillStyle=col;a.fill();
      if(u()<.114)branch(a,.5*(x+x1),y+15,x1,y,1.85,pick(colors))
    }
    for(let i=0;i<21;i++){
      const x=range(32,731),y=range(48,142);
      branch(a,x-9,h,x,y,1.38,'#9b9f4b');
      for(let j=0;j<6;j++)leaf(a,x+g()*5,y+g()*4,range(1.6,4.4),range(-2,2),i%3?'#ece7c6':'#edc955')
    }
  },.16);
  // Each tree crown faces the viewer. From above, its profile
  // blends into the canopy without visible cut edges.
  const crown=tex(384,384,(a,W,H)=>{
    for(let i=0;i<95;i++){
      const d=Math.sqrt(u())*141,t=range(0,2*pi),x=192+Math.cos(t)*d,y=192+Math.sin(t)*d;
      clump(a,palette[1],x,y,range(16,31),range(15,35),range(1.3,4.2),16)
    }
  });
  crown.anisotropy=1;
  const greenMaterial=(kind,full)=>{
    const material=new T.ShaderMaterial({
      uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),spray:{value:kind.map},branches:{value:crown},
        skyTone:sky.material.uniforms.top,minimum:{value:kind.alphaTest},tall:{value:full?1:0}},
      fog:true,side:T.DoubleSide,
      vertexShader:`
        #include <fog_pars_vertex>
        varying vec2 coord;
        varying vec3 hue;
        varying float overhead;
        uniform vec3 skyTone;
        uniform float tall;
        void main(){
          mat4 mm=modelMatrix;
          #ifdef USE_INSTANCING
            mm=modelMatrix*instanceMatrix;
          #endif
          float w=length(mm[0].xyz),h=length(mm[1].xyz);
          vec3 center=mm[3].xyz;
          vec3 delta=cameraPosition-center;
          
          vec3 forward=normalize(delta);
          vec3 right=normalize(vec3(forward.z+.00001,0.,-forward.x));
          float v=smoothstep(.35,.91,forward.y);
          vec3 up=normalize(mix(vec3(0.,1.,0.),cross(forward,right),smoothstep(.20,.93,forward.y)));
          float alpha=smoothstep(.32,.865,forward.y);
          float height=mix(h,w,v*tall);
          overhead=tall*alpha;
          vec3 pos=center+right*w*position.x+up*height*position.y;
          float side=sign(center.z);
          if(tall<.5){
            float edge=side*cameraPosition.z;
            float margin=9.01+2.42*smoothstep(8.27,8.94,edge)*(1.-smoothstep(11.04,13.,edge))*(1.-smoothstep(1.95,3.8,cameraPosition.y));
            pos.z=side*max(margin,abs(pos.z));
          }
          float phase=fract(center.x*1.532+center.z*.594);
          coord=vec2(phase<.5?1.-uv.x:uv.x,uv.y);
          float warmth=fract(center.y*2.15+center.z*.41);
          float day=smoothstep(.15,.55,skyTone.b);
          hue=mix(vec3(.09,.17,.34),vec3(.88+warmth*.29,1.00,.91-warmth*.18),day)*(.68+.39*phase+.20*v);
          vec4 mvPosition=viewMatrix*vec4(pos,1.);
          gl_Position=projectionMatrix*mvPosition;
          #include <fog_vertex>
        }`,
      fragmentShader:`
        #include <fog_pars_fragment>
        varying vec2 coord;
        varying vec3 hue;
        varying float overhead;
        uniform sampler2D spray;
        uniform sampler2D branches;
        uniform float minimum;
        void main(){
          vec4 p=texture2D(spray,coord);
          if(overhead>.005)p=mix(p,texture2D(branches,coord),overhead);
          if(p.a<minimum)discard;
          gl_FragColor=vec4(p.rgb*hue,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          #include <fog_fragment>
        }`
    });
    material.name='kal-woods';
    return material
  };
  const fullTree=new Map();
  const birch=deciduous(true,0),oak=deciduous(false,1),aspen=deciduous(true,2),fir=conifer(3),pine=conifer(2);
  const ground=[shrub(0),shrub(1),shrub(2)],trees=[oak,aspen,birch,oak,fir,pine];
  for(const kind of new Set([...ground,...trees,meadow]))fullTree.set(kind,greenMaterial(kind,trees.includes(kind)));
  const base=-1.78;
  const blade=(x,y,z,w,h,m,angle)=>panel(scene,x,y,z,w,h,fullTree.get(m),0,angle);
  const stand=(x,z,h,kind)=>{
    const w=kind===pine||kind===fir?h*range(.31,.52):h*range(.48,.81);
    blade(x,base+h*.5,z,w,h,kind,0);
  };
  // Canopy and soft shadows on the ground, clear of the track.
  for(const side of [-1,1]){
    const z=side*28;
    const darken=tex(1536,192,(a,W,H)=>{
      for(let y=0;y<H;y++){
        const d=side>0?y:H-y;
        a.fillStyle='rgba(10,27,17,'+(.48*Math.min(1,d/64,(192-d)/38))+')';
        a.fillRect(0,y,W,1)
      }
      for(let i=0;i<640;i++){
        const x=u()*W,y=range(14,167),w=range(6,23);
        a.fillStyle='rgba(7,23,14,'+range(.04,.21)+')';a.beginPath();
        a.ellipse(x,y,w,w*.64,-.26,0,2*pi);a.fill()
      }
    });
    flat(80,-1.615,z,385,38,new T.MeshBasicMaterial({map:darken,transparent:true,opacity:.91,depthWrite:false}))
  }
  for(const s of [-1,1]){
    for(let x=-116;x<275;x+=range(2.8,5.5)){
      const h=range(11.45,21.34)+Math.sin(x*.063)*1.7;
      stand(x,s*range(26,44),h,pick(trees));
    }
    for(let x=-116;x<275;x+=range(2.37,5.19)){
      const h=range(6.88,14.95)*(1+.19*Math.sin(x*.087));
      stand(x,s*(range(16.1,23.5)+Math.max(0,Math.sin(.113*x))*4.7),h,pick(trees));
    }
    for(let x=-112;x<275;x+=range(1.89,4.02)){
      const h=range(1.94,4.83),w=h*range(1.2,1.9),z=range(12.1,16.75);
      const skip=s<0&&Math.abs(x+35)<3.3+w/2;
      const zz=(skip?Math.max(14.4+w*.38,z):Math.max(9.2+w*.38,z))*s;
      const a=range(-.7,.7);
      blade(x,base+h*.5,zz,w,h,pick(ground),a);
    }
    for(let x=-112;x<275;x+=range(1.02,2.12)){
      const skip=s<0&&Math.abs(x+35)<5.4;
      if(skip)continue;
      let h=range(.71,2.68),w=range(2.37,3.86);
      const a=range(-.6,.6),zz=s*range(10.43,12.37);
      blade(x,base+h*.5,zz,w,h,pick(ground),a);
      if(x<-56||x>207)continue;
      const grassH=range(.81,1.72),grassZ=range(9.49,10.26)*s;
      blade(x,base+grassH*.5,grassZ,range(2.33,3.48),grassH,meadow,range(-.345,.345))
    }
  }
  // Distant undergrowth fills gaps along the horizon.
  for(const s of [-1,1])for(let x=-124;x<291;x+=range(5.5,10.1)){
    const h=range(7.5,13.4);
    blade(x,base+h*.50,s*range(33,50),range(15.7,22.26),h,pick(ground),0)
  }
  // Sparse clusters extend the forest into the distance.
  for(const s of [-1,1])for(let x=-188;x<392;x+=range(17,35)){
    const z=range(62,141),n=range(5,13);
    for(let i=0;i<n;i++)stand(x+g()*12,s*(z+g()*11),range(11,24),pick(trees));
    if(x<-127||x>265)stand(x,s*range(19,38),range(11,19),pick(trees))
  }
}
if(typeof window!=='undefined')window.kalLandscape=kalLandscape;
