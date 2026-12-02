// Renderizador 3D em PlayCanvas (engine MIT, local em assets/vendor) — substitui o Babylon.js por trás do MESMO contrato:
// createRendererPC(canvas, teams, pc, {shared}) → {draw, resize, camera, options, hit, stats, destroy}.
// Consome a mesma vista (captureView/blendViews/replayView) e nunca lê nem altera o estado da partida.
// Não tem laço próprio de simulação: quem chama decide quando desenhar (autoRender desligado + renderNextFrame).
// Coordenadas: campo da simulação em % (x 0–100 comprimento, y 0–100 largura) → metros, origem no centro.
import {resolveKits} from './graphics.js';
export const ASSET_BASE=new URL('../assets/3d/',import.meta.url).href;
export const PLAYCANVAS_URL=new URL('../assets/vendor/playcanvas.min.mjs',import.meta.url).href;
export const toWorld=(x,y)=>({x:(x-50)*1.05,z:(y-50)*.68});
const hex=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'#8dcbb8';
const DEG=180/Math.PI;
export function webglAvailable(){try{const c=document.createElement('canvas');return !!(c.getContext('webgl2'))}catch{return false}}
/** Carrega o PlayCanvas sob demanda (arquivo local, funciona offline); as páginas administrativas nunca dependem dele. */
export async function loadPlayCanvas(){
 const pc=await import(PLAYCANVAS_URL).catch(e=>{throw Error('Não foi possível carregar o PlayCanvas: '+e.message)});
 if(!pc?.Application)throw Error('PlayCanvas indisponível.');return pc;
}
export async function createRendererPC(canvas,teams,pc,{shadows=true,stands=true,playerScale=1.45,shared=null}={}){
 const app=new pc.Application(canvas,{graphicsDeviceOptions:{antialias:true,alpha:false,powerPreference:'high-performance'}});
 const device=app.graphicsDevice;device.maxPixelRatio=Math.min(devicePixelRatio||1,1.5);
 app.autoRender=false;app.scene.ambientLight=new pc.Color(.36,.4,.39);app.start();
 const camera=shared?.camera||{mode:'broadcast',x:50,y:50,zoom:1,requestedZoom:1,autoFocus:false},options=shared?.options||{names:false,selected:null};
 const cam=new pc.Entity('FU_Camera');cam.addComponent('camera',{fov:35.5,nearClip:1,farClip:500,clearColor:new pc.Color(.03,.07,.09)});app.root.addChild(cam);
 const sun=new pc.Entity('FU_Sun');sun.addComponent('light',{type:'directional',color:new pc.Color(1,.98,.94),intensity:.95,castShadows:shadows,shadowResolution:1024,shadowDistance:180,shadowBias:.2,normalOffsetBias:.05,shadowType:pc.SHADOW_PCF3_32F});sun.setEulerAngles(58,-38,0);app.root.addChild(sun);
 const loadGlb=file=>new Promise((resolve,reject)=>{const asset=new pc.Asset(file,'container',{url:ASSET_BASE+file});asset.ready(()=>resolve(asset.resource));asset.on('error',e=>reject(Error(`Falha ao carregar ${file}: ${e}`)));app.assets.add(asset);app.assets.load(asset)});
 const [pitchRes,goalRes,ballRes,standRes,flagRes,playerRes]=await Promise.all(['pitch.glb','goal.glb','ball.glb','stand_module_lod1.glb','corner_flag.glb','player.glb'].map(loadGlb));
 const place=(res,x,y,z,turn=0)=>{const e=res.instantiateRenderEntity({castShadows:false,receiveShadows:true});e.setLocalPosition(x,y,z);e.setLocalEulerAngles(0,turn*DEG,0);app.root.addChild(e);return e};
 place(pitchRes,0,0,0);
 // O gol é modelado com a rede para −X: serve como está na linha de fundo esquerda e girado na direita.
 place(goalRes,-52.5,0,0);place(goalRes,52.5,0,0,Math.PI);
 for(const [x,z] of [[-52.5,-34],[52.5,-34],[-52.5,34],[52.5,34]])place(flagRes,x,0,z);
 if(stands)for(let i=0;i<=10;i++)place(standRes,-50+i*10,0,-41,-Math.PI/2);
 const ball=ballRes.instantiateRenderEntity({castShadows:shadows,receiveShadows:false});app.root.addChild(ball);
 // Uniformes: quatro conjuntos de materiais (dois times + dois goleiros) clonados dos materiais do modelo.
 const colors=resolveKits(teams).map(k=>hex(k.c1)),col=h=>{const c=new pc.Color();c.fromString(h);return c};
 const kitDefs=[['Home',colors[0],'#f1f1f1'],['Away',colors[1],'#1d252b'],['GK_Home','#f2ba56','#22282c'],['GK_Away','#b8a2ef','#22282c']];
 const tintCache=new Map();
 const tinted=(mat,kit)=>{const key=kit+'|'+mat.name;if(tintCache.has(key))return tintCache.get(key);let out=mat;const def=kitDefs[kit];
  if(mat.name==='FU_Player_Shirt'||mat.name==='FU_Player_Socks'||mat.name==='FU_Player_Shorts'){out=mat.clone();out.diffuse=col(mat.name==='FU_Player_Shorts'?def[2]:def[1]);out.update()}
  tintCache.set(key,out);return out};
 const unlit=(tex,w,h)=>{const m=new pc.StandardMaterial();m.useLighting=false;m.diffuse=new pc.Color(0,0,0);m.emissive=new pc.Color(1,1,1);m.emissiveMap=tex;m.opacityMap=tex;m.opacityMapChannel='a';m.alphaTest=.06;m.cull=pc.CULLFACE_NONE;m.update();return m}; // recorte por alfa: robusto sem ordenar transparências
 
 const canvasTexture=(w,h,paint)=>{const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'));const t=new pc.Texture(device,{width:w,height:h,format:pc.PIXELFORMAT_RGBA8,mipmaps:false,minFilter:pc.FILTER_LINEAR,magFilter:pc.FILTER_LINEAR});t.setSource(c);return t};
 const plane=(name,w,h,material)=>{const e=new pc.Entity(name);const mesh=pc.Mesh.fromGeometry(device,new pc.PlaneGeometry({halfExtents:new pc.Vec2(w/2,h/2)}));e.addComponent('render',{meshInstances:[new pc.MeshInstance(mesh,material)],castShadows:false,receiveShadows:false});app.root.addChild(e);return e};
 const ringMesh=pc.Mesh.fromGeometry(device,new pc.TorusGeometry({ringRadius:1.05,tubeRadius:.065,segments:32,sides:8}));
 const ringMat=(r,g,b)=>{const m=new pc.StandardMaterial();m.useLighting=false;m.emissive=new pc.Color(r,g,b);m.update();return m};
 const makeRing=(r,g,b,name)=>{const e=new pc.Entity(name);e.addComponent('render',{meshInstances:[new pc.MeshInstance(ringMesh,ringMat(r,g,b))],castShadows:false,receiveShadows:false});e.enabled=false;app.root.addChild(e);return e};
 const ring=makeRing(.98,.95,.66,'FU_Carrier_Ring'),picked=makeRing(.66,.97,1,'FU_Selected_Ring');
 const markers=new Map(),tmp=new pc.Vec3(),scr=new pc.Vec3();
 function dispose(m){m.node.destroy();for(const part of [m.label,m.namePlate]){const mat=part.render.meshInstances[0].material;mat.emissiveMap?.destroy();mat.destroy();part.destroy()}}
 function marker(p,side){
  const key=p.id,wanted=(p.role==='GK'?2:0)+side;let m=markers.get(key);
  if(m&&m.kit!==wanted){dispose(m);markers.delete(key);m=null}
  if(!m){
   const node=new pc.Entity('FU_Athlete_'+key),body=playerRes.instantiateRenderEntity({castShadows:shadows,receiveShadows:false});node.addChild(body);node.setLocalScale(playerScale,playerScale,playerScale);app.root.addChild(node);
   for(const render of body.findComponents('render'))for(const mi of render.meshInstances)mi.material=tinted(mi.material,wanted);
   const num=canvasTexture(64,64,ctx=>{ctx.font='800 44px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=7;ctx.strokeStyle='#08151c';ctx.strokeText(String(p.number||''),32,34);ctx.fillStyle='#fff';ctx.fillText(String(p.number||''),32,34)});
   const label=plane('FU_Label_'+key,1.6,1.6,unlit(num));
   const nameTex=canvasTexture(512,72,ctx=>{ctx.fillStyle='rgba(4,16,21,.84)';ctx.fillRect(8,8,496,56);ctx.font='700 29px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#f5fff9';ctx.fillText(`#${p.number||'–'}  ${String(p.name||p.id).slice(0,24)}`,256,37,470)});
   const namePlate=plane('FU_NamePlate_'+key,4.2,.62,unlit(nameTex));namePlate.enabled=Boolean(options.names);
   m={node,label,namePlate,kit:wanted,seen:0,side,id:p.id,visible:true,wx:0,wz:0};markers.set(key,m)}
  return m;
 }
 // Plano (normal +Y) → de frente para a câmera (equivalente ao billboard do Babylon).
 const face=e=>{e.setRotation(cam.getRotation());e.rotateLocal(90,0,0)};
 let frame=0,last=performance.now(),spin=0,fps=60,tris=0;
 function draw(view){
  frame++;const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;fps+=((1/Math.max(dt,.001))-fps)*.1;ring.enabled=false;
  for(const [side,squad] of view.players.entries())for(const p of squad){const m=marker(p,side),w=toWorld(p.x,p.y),visible=!p.dismissed;m.seen=frame;m.visible=visible;m.node.enabled=visible;m.label.enabled=visible;if(!visible){m.namePlate.enabled=false;continue}
   // O modelo olha para +X; o ângulo da simulação está no plano do campo (x → X, y → Z).
   const down=p.visual==='fall';m.node.setLocalPosition(w.x,down?.25:0,w.z);m.node.setLocalEulerAngles(0,-(p.angle||0)*DEG,down?Math.PI/2.4*DEG:0);m.wx=w.x;m.wz=w.z;
   m.label.setPosition(w.x,1.77*playerScale+.9,w.z);face(m.label);m.namePlate.setPosition(w.x,2.18*playerScale+1.05,w.z);face(m.namePlate);m.namePlate.enabled=Boolean(options.names);
   if(view.carrierId===p.id){ring.setPosition(w.x,.06,w.z);ring.enabled=true}if(options.selected===p.id){picked.setPosition(w.x,.08,w.z);picked.enabled=true}}
  for(const [key,m] of markers)if(m.seen!==frame){dispose(m);markers.delete(key)} // substituídos
  if(!options.selected)picked.enabled=false;
  const b=toWorld(view.ball.x,view.ball.y);spin+=dt*7;ball.setLocalPosition(b.x,Math.max(0,view.ball.z||0),b.z);ball.setLocalEulerAngles(spin*DEG,0,spin*.6*DEG);
  // Câmera: mesmo modelo de enquadramento do 2D (alvo suavizado), só que em perspectiva.
  const danger=view.ball.x<20||view.ball.x>80,track=camera.mode==='ball'||camera.autoFocus&&danger,ease=1-Math.exp(-dt*2.3),zoom=camera.requestedZoom*(track&&camera.mode==='ball'?1.9:1);
  camera.x+=((track?Math.max(30,Math.min(70,view.ball.x)):50)-camera.x)*ease;camera.y+=((track?Math.max(35,Math.min(65,view.ball.y)):50)-camera.y)*ease;camera.zoom+=(zoom-camera.zoom)*ease;
  const t=toWorld(camera.x,camera.y),top=camera.mode==='tactical',distance=(top?12:98)/camera.zoom,height=(top?150:62)/camera.zoom;
  cam.setPosition(t.x,height,t.z+distance);cam.lookAt(t.x,0,t.z+(top?0:-4));
  resize();app.renderNextFrame=true;
 }
 function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(w&&h)device.resizeCanvas(w,h)}
 const observer=new ResizeObserver(resize);observer.observe(canvas);
 return {draw,resize,camera,options,
  /** Seleção por projeção na tela (sem física): atleta visível mais próximo do ponto, em até 26 px. */
  hit(x,y){let best=null,bd=26*26;for(const m of markers.values()){if(!m.visible)continue;tmp.set(m.wx,.9*playerScale,m.wz);cam.camera.worldToScreen(tmp,scr);if(scr.z<0)continue;const d=(scr.x-x)**2+(scr.y-y)**2;if(d<bd){bd=d;best=m}}return best?{id:best.id,side:best.side}:null},
  stats(){const f=app.stats?.frame;return {fps:Math.round(fps),meshes:f?.meshInstances??0,triangles:f?.triangles??0,materials:f?.materials??0}},
  destroy(){observer.disconnect();for(const m of markers.values())dispose(m);markers.clear();app.destroy()}};
}
