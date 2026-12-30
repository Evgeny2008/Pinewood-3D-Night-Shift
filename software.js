// Small CPU rasterizer for the two cabinets and reader when WebGL is unavailable.
// Scene transforms and vertex buffers come from the same Three.js meshes.
function softwareView(canvas, T){
 const ctx=canvas.getContext('2d'),maps=new WeakMap()
 return {render(scene,camera){
 const W=canvas.width,H=canvas.height
 if(!W||!H)return
 const im=ctx.createImageData(W,H),pix=im.data,depth=new Float32Array(W*H)
 const col32=new Uint32Array(pix.buffer)
 for(let y=0;y<H;y++){const c=Math.round(16-11*y/H);col32.fill((255<<24)|((c+26)<<16)|((c+15)<<8)|c,y*W,(y+1)*W)}
 scene.updateMatrixWorld();camera.updateMatrixWorld()
 const vp=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 const mvp=new T.Matrix4(),normal=new T.Matrix3(),v=new T.Vector4(),n=new T.Vector3(),rgb=new T.Color()
 const queue=[]
 scene.traverseVisible(o=>{if(o.isMesh&&o.material.visible)queue.push(o)})
 queue.sort((a,b)=>Number(a.material.transparent)-Number(b.material.transparent))
 for(const o of queue){
 const mat=o.material,g=o.geometry,{position:p,normal:norm,uv,color}=g.attributes,idx=g.index?.array
 if(!p||!mat.color)continue
 let tex=null,tw=0,th=0
 if(mat.map?.image?.getContext){
 const t=mat.map,img=t.image;tw=img.width;th=img.height
 if(!maps.has(t)||maps.get(t).version!==t.version)maps.set(t,{version:t.version,px:img.getContext('2d').getImageData(0,0,tw,th).data})
 tex=maps.get(t).px
 }
 mvp.multiplyMatrices(vp,o.matrixWorld);normal.getNormalMatrix(o.matrixWorld)
 const size=p.count,xy=new Float32Array(size*3)
 for(let i=0;i<size;i++){
 v.set(p.getX(i),p.getY(i),p.getZ(i),1).applyMatrix4(mvp)
 xy[3*i]=(1+v.x/v.w)*W*.5;xy[3*i+1]=(1-v.y/v.w)*H*.5;xy[3*i+2]=1/v.w
 }
 const L=idx?idx.length:size
 for(let k=0;k<L;k+=3){
 const a=idx?idx[k]:k,b=idx?idx[k+1]:k+1,c=idx?idx[k+2]:k+2
 const ax=xy[a*3],ay=xy[a*3+1],az=xy[a*3+2],bx=xy[b*3],by=xy[b*3+1],bz=xy[b*3+2],cx=xy[c*3],cy=xy[c*3+1],cz=xy[c*3+2]
 if(Math.min(az,bz,cz)<=0)continue
 const dx=bx-ax,dy=by-ay,ex=cx-ax,ey=cy-ay,d=dx*ey-dy*ex
 if((d>=0&&mat.side===T.FrontSide)||Math.abs(d)<.00001)continue
 const l=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5)),r=Math.min(W-1,Math.floor(Math.max(ax,bx,cx)-.5))
 const top=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5)),bot=Math.min(H-1,Math.floor(Math.max(ay,by,cy)-.5))
 if(l>r||top>bot)continue
 let light=1
 if(norm&&!mat.isMeshBasicMaterial){
 n.fromBufferAttribute(norm,a).applyNormalMatrix(normal)
 const key=Math.max(0,-.56*n.x+.58*n.y+.59*n.z),rim=Math.max(0,.88*n.x+.23*n.y+.4*n.z)
 light=.263+.95*key+.34*rim+.26*Math.pow(rim,12)+.28*Math.pow(key,15)
 }
 if(mat.vertexColors&&color)rgb.fromBufferAttribute(color,a);else rgb.copy(mat.color)
 rgb.multiplyScalar(light).convertLinearToSRGB()
 const cr=255*rgb.r,cg=255*rgb.g,cb=255*rgb.b
 for(let y=top;y<=bot;y++)for(let x=l;x<=r;x++){
 const s=((x+.5-ax)*ey-(y+.5-ay)*ex)/d,t=(dx*(y+.5-ay)-dy*(x+.5-ax))/d,q=1-s-t
 if(s<-.00001||t<-.00001||q<-.00001)continue
 const z=az*q+bz*s+cz*t,id=y*W+x
 if(z<depth[id])continue
 let red=cr,green=cg,blue=cb,alpha=mat.opacity
 if(tex&&uv){
 const u=(uv.getX(a)*az*q+uv.getX(b)*bz*s+uv.getX(c)*cz*t)/z
 const h=(uv.getY(a)*az*q+uv.getY(b)*bz*s+uv.getY(c)*cz*t)/z
 const j=4*(Math.min(tw-1,Math.max(0,Math.floor(u*tw)))+tw*Math.min(th-1,Math.max(0,Math.floor((1-h)*th))))
 red*=tex[j]/255;green*=tex[j+1]/255;blue*=tex[j+2]/255;alpha*=tex[j+3]/255
 }
 if(alpha<.005)continue
 if(mat.depthWrite)depth[id]=z
 const j=4*id
 pix[j]=red*alpha+pix[j]*(1-alpha);pix[j+1]=green*alpha+pix[j+1]*(1-alpha);pix[j+2]=blue*alpha+pix[j+2]*(1-alpha);pix[j+3]=255
 }
 }
 }
 // Contact shadows from the perspective depth buffer. Ignore distant silhouettes.
 const scale=Math.max(.6,H/610), offsets=[]
 for(const r of [2,6,14])for(let i=0;i<6;i++){
   const a=i*Math.PI/3+r
   offsets.push(Math.round(r*scale*Math.sin(a))*W+Math.round(r*scale*Math.cos(a)))
 }
 for(let i=0;i<depth.length;i++){
   const here=depth[i],j=i*4
   if(!here)continue
   let occ=0
   for(let a=0;a<18;a++){
     const delta=(depth[i+offsets[a]]-here)/here
     if(delta>.001&&delta<.17)occ+=1-delta*5
   }
   const shade=1-Math.min(.49,occ*.044)
   pix[j]*=shade;pix[j+1]*=shade;pix[j+2]*=.06+.94*shade
 }
 ctx.putImageData(im,0,0)
 }}
}

function prepareStudio(T,scene,key){
  const edge=new T.DirectionalLight(0x75bffc,1.32)
  edge.position.set(-4,3,-4);scene.add(edge)
  key.castShadow=true
  key.position.normalize().multiplyScalar(750)
  Object.assign(key.shadow.camera,{left:-360,right:360,top:370,bottom:-370,near:80,far:1400})
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.mapSize.set(1536,1536)
  key.shadow.bias=-.00023;key.shadow.normalBias=.52
  scene.traverse(m=>{
    if(!m.isMesh||m.material.transparent||m.material.isMeshBasicMaterial)return
    m.castShadow=true;m.receiveShadow=true
    if(m.material.map)m.material.map.anisotropy=4
  })
}
function studioRenderer(renderer,T){
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  return renderer
}
