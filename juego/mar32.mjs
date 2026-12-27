// Expedition ficticia autocontenida. No modifica jugador, mapa ni inventario.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const HITOS=Object.freeze([
  {id:'eco',x:-12,z:-16,y:-9,titulo:'Eco del barco de luz',nota:'Ficción inspirada en el Caleuche, barco mítico de la tradición chilota.'},
  {id:'jardin',x:13,z:-11,y:-5,titulo:'Jardín de corrientes',nota:'Ficción inspirada en la Pincoya y su vínculo con la abundancia marina.'},
  {id:'corrientes',x:2,z:-28,y:-14,titulo:'Las dos corrientes',nota:'Ficción inspirada en el relato de Tentén y Caicai Vilú; no es recreación de un sitio real.'}
]);
const PALETAS={'32':[0x06394c,0x26e2d3], '27':[0x182c46,0x91c5fa], '509':[0x352233,0xf99b98]};
export function crearBitacoraMar(num,storage) {
  const key='motor32.mar.v1.'+String(num);
  let ids=[];
  try {const q=JSON.parse(storage?.getItem(key)||'[]'); if(Array.isArray(q))ids=HITOS.filter(h=>q.includes(h.id)).map(h=>h.id)}catch{}
  return {lista:()=>ids.slice(), registrar(id){if(!HITOS.some(h=>h.id===id)||ids.includes(id))return false; ids.push(id);try{storage?.setItem(key,JSON.stringify(ids))}catch{}return true;}};
}
export function crearInmersion(num,storage){
 const log=crearBitacoraMar(num,storage);
 let activa=false,x=0,y=-2,z=4,rumbo=0,ox=100,aviso='';
 const distancia=h=>Math.hypot(h.x-x,h.y-y,h.z-z);
 return {get activa(){return activa}, get estado(){return {activa,x,y,z,rumbo,ox,aviso,descubrimientos:log.lista()}},
 iniciar(){if(activa)return false;activa=true;x=0;y=-2;z=4;rumbo=0;ox=100;aviso='Sigue las balizas y pulsa Examinar.';return true;},
 salir(){if(!activa)return false;activa=false;return true},
 paso(dt,input={}){if(!activa||!Number.isFinite(dt)||dt<=0)return;dt=Math.min(dt,.1);
  const n=v=>Number.isFinite(v)?clamp(v,-1,1):0; const a=n(input.lateral),f=n(input.avance),v=n(input.vertical),g=n(input.giro), mag=Math.max(1,Math.hypot(a,f,v));
  rumbo-=g*dt*1.7; x=clamp(x+(a*Math.cos(rumbo)-f*Math.sin(rumbo))*5*dt/mag,-24,24);
  z=clamp(z+(-a*Math.sin(rumbo)-f*Math.cos(rumbo))*5*dt/mag,-34,8);
  y=clamp(y+v*4*dt/mag,-16,-1); ox=clamp(ox+dt*(y> -2?6:-.48),0,100);
  if(ox===0){aviso='Rescate automático. Volviendo al punto de partida.';activa=false}
 },
 cerca(pendientes=false){const vistos=log.lista();const hs=pendientes?HITOS.filter(h=>!vistos.includes(h.id)):HITOS;return (hs.length?hs:HITOS).map(h=>[h,distancia(h)]).sort((a,b)=>a[1]-b[1])[0]},
 examinar(){if(!activa)return false;const [h,d]=this.cerca();if(d>4){aviso='Acércate a menos de 4 m de una baliza.';return false}const nuevo=log.registrar(h.id);aviso=h.titulo+' · '+h.nota+(nuevo?' Registrado.':' Ya registrado.');return nuevo}
 };
}
export function construirEscenaMar(T,num) {
 const [fondo,acento]=PALETAS[num]||PALETAS['32'], S=new T.Scene(), cam=new T.PerspectiveCamera(62,1,.1,90);
 const agua=new T.Color(fondo).lerp(new T.Color(0x1d7183),.48);
 S.background=agua;S.fog=new T.FogExp2(agua,.033);
 S.add(new T.HemisphereLight(0xa3d5d9,0x31504b,2.25));const luz=new T.DirectionalLight(0xc8e8df,2.0);luz.position.set(-5,9,4);S.add(luz);
 const geometria=new Set(), materiales=new Set(), texturas=new Set();
 const mat=(color,opt={})=>{const m=new T.MeshStandardMaterial({color,roughness:.86,...opt});materiales.add(m);return m};
 const tau=Math.PI*2, clamp01=x=>Math.max(0,Math.min(1,x));let seed=32027;
 const rnd=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 // Texturas tileables originales: variación de grano, color y ondulación, sin imágenes externas.
 function textura(kind,repeat,gray=false){
  const n=128,data=new Uint8Array(n*n*4);let salt=237;
  const noise=()=>{salt=(1664525*salt+1013904223)>>>0;return salt/4294967296};
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const x=i/n*tau,y=j/n*tau,q=Math.sin(x*2+Math.sin(y*2)*.85),g=noise()-.5;
   const ripple=.5+.5*Math.sin(8*y+Math.sin(2*x)*1.2+Math.sin(3*x+y)*.42);
   const coarse=.5+.25*Math.sin(3*x+2*y)+.25*Math.cos(x-4*y);
   const cell=Math.pow(Math.max(0,Math.sin(4*x+Math.sin(3*y))*Math.cos(4*y+Math.sin(3*x))),8);
   let rgb;
   if(kind==='sand'){const f=.72+.17*ripple+.15*coarse+.13*g+.09*cell;rgb=gray?[f,f,f]:[f*.76,f*.73,f*.59]}
   else if(kind==='rock'){const f=.58+.18*coarse+.14*q+.21*g+.10*ripple;rgb=gray?[f,f,f]:[f*.60,f*.65,f*.60]}
   else {const f=.45+.12*q+.12*coarse+.23*cell+.08*ripple;rgb=[f*.63,f*.88,f*.92]}
   const off=(j*n+i)*4;for(let k=0;k<3;k++)data[off+k]=Math.round(255*clamp01(rgb[k]));data[off+3]=255;
  }
  const t=new T.DataTexture(data,n,n,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat,repeat);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;if(!gray)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;texturas.add(t);return t;
 }
 const arenaTex=textura('sand',24),arenaBump=textura('sand',24,true),piedraTex=textura('rock',1),piedraBump=textura('rock',1,true),oleaje=textura('water',10);
 const caja=new T.BoxGeometry(1,1,1),roca=new T.IcosahedronGeometry(1,1),baliza=new T.SphereGeometry(.45,12,8);
 // Cuerpo elíptico suavizado, cola, aletas dorsal/lateral; una sola geometría compartida.
 const pez=new T.BufferGeometry(),p=[],ic=[],pc=[],ring=8;
 const perfiles=[[-.70,.018,.022],[-.58,.16,.13],[-.34,.24,.19],[-.04,.25,.20],[.24,.18,.14],[.48,.07,.065],[.60,.045,.045]];
 function vtx(x,y,z,br=1){const co=new T.Color(0x9abbb3).lerp(new T.Color(0x385b63),clamp01(y*1.8+.37));co.multiplyScalar(br);p.push(x,y,z);pc.push(co.r,co.g,co.b);return p.length/3-1}
 for(let n=0;n<perfiles.length;n++){const [z,h,w]=perfiles[n];for(let j=0;j<ring;j++){const a=j/ring*tau;vtx(Math.cos(a)*w,Math.sin(a)*h,z,1)}}
 for(let n=0;n<perfiles.length-1;n++)for(let j=0;j<ring;j++){const a=n*ring+j,b=n*ring+(j+1)%ring,c=b+ring,d=a+ring;ic.push(a,b,c,a,c,d)}
 function fin(a,b,c){const i=vtx(...a,.68),j=vtx(...b,.72),k=vtx(...c,.9);ic.push(i,j,k)}
 fin([0,0,.51],[0,.30,.86],[0,.025,.70]);fin([0,0,.51],[0,.025,.70],[0,-.30,.86]);fin([0,.17,-.27],[0,.39,-.02],[0,.17,.19]);
 for(const s of [-1,1])fin([s*.16,-.11,-.18],[s*.35,-.18,.10],[s*.11,-.09,.15]);
 pez.setAttribute('position',new T.Float32BufferAttribute(p,3));pez.setAttribute('color',new T.Float32BufferAttribute(pc,3));pez.setIndex(ic);pez.computeVertexNormals();
 // Cintas de kelp arqueadas, no prismas; geometría simple de dos caras.
 const kelp=new T.BufferGeometry(),k=[],kc=[],ki=[];for(let i=0;i<=7;i++){const h=i/7,w=.055+.1*Math.sin(h*Math.PI);for(const side of [-1,1]){k.push(Math.sin(h*2.4)*.18+side*w,h,Math.sin(h*4)*.08);const c=new T.Color(0x326a53).lerp(new T.Color(0x689e67),h);kc.push(c.r,c.g,c.b)}if(i<7){const a=i*2;ki.push(a,a+1,a+3,a,a+3,a+2)}}
 kelp.setAttribute('position',new T.Float32BufferAttribute(k,3));kelp.setAttribute('color',new T.Float32BufferAttribute(kc,3));kelp.setIndex(ki);kelp.computeVertexNormals();
 for(const g of [caja,roca,baliza,pez,kelp])geometria.add(g);
 function mesh(g,m,x,y,z,sx=1,sy=1,sz=1,group=S){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);group.add(o);return o}
 const arena=mat(0xa4baac,{vertexColors:true,map:arenaTex,bumpMap:arenaBump,bumpScale:.085}),piedra=mat(0x9caea0,{map:piedraTex,bumpMap:piedraBump,bumpScale:.12}),metal=mat(0x4e7772,{metalness:.2}),madera=mat(0x8b684a,{map:piedraTex,bumpMap:piedraBump,bumpScale:.035}),liga=mat(acento,{emissive:acento,emissiveIntensity:1.1}),alga=mat(0xd2e9b7,{vertexColors:true,side:T.DoubleSide}),piel=mat(0xd7e8e3,{vertexColors:true,side:T.DoubleSide}),azul=mat(0x83b6c8,{vertexColors:true,side:T.DoubleSide});
 // Relief entirely below -16 (playable depth). Extend physical visual seabed past fog/far plane so no rectangular edge.
 const suelo=new T.PlaneGeometry(192,192,40,40);suelo.rotateX(-Math.PI/2);suelo.translate(0,0,-13);
 const ps=suelo.attributes.position,cs=[],base=new T.Color(0xa9b8a0),frio=new T.Color(0x638b8a),luzArena=new T.Color(0xd6d9b4);
 const terreno=(x,z)=>-17.65+.54*Math.sin(x*.26+z*.12)*Math.cos(z*.27)+.30*Math.sin(x*.55+z*.31);
 for(let i=0;i<ps.count;i++){const x=ps.getX(i),z=ps.getZ(i),ond=Math.sin(x*.32+z*.18)*Math.cos(z*.42);ps.setY(i,terreno(x,z));const a=base.clone().lerp(frio,.35+.2*ond).lerp(luzArena,.18*(.5+.5*Math.sin(x*.51+z*.28)));cs.push(a.r,a.g,a.b)}
 suelo.setAttribute('color',new T.Float32BufferAttribute(cs,3));suelo.computeVertexNormals();geometria.add(suelo);mesh(suelo,arena,0,0,0).name='Fondo arenoso';
 const superficie=new T.PlaneGeometry(192,192,16,16);superficie.rotateX(Math.PI/2);superficie.translate(0,.3,-13);
 const v=superficie.attributes.position;for(let i=0;i<v.count;i++)v.setY(i,.28+.14*Math.sin(v.getX(i)*.5+v.getZ(i)*.3));geometria.add(superficie);
 const aguaMat=new T.MeshBasicMaterial({color:0xc1d8d4,map:oleaje,side:T.DoubleSide});materiales.add(aguaMat);mesh(superficie,aguaMat,0,0,0).name='Superficie ondulada';
 // Rock fields and kelp colonies are stable in world coordinates, independent of camera.
 for(let i=0;i<26;i++){const x=rnd()*46-23,z=rnd()*38-31,h=.6+rnd()*2.5;mesh(roca,piedra,x,terreno(x,z)+h*.22,z,h,h*.65,h*.8).rotation.y=rnd()*tau}
 const algas=[];const colonias=[[-14,-9],[10,-12],[-6,-24],[16,-26]];
 for(let i=0;i<18;i++){const [ax,az]=colonias[i%colonias.length],x=ax+(rnd()-.5)*5,z=az+(rnd()-.5)*5,h=3.2+rnd()*4.2,o=mesh(kelp,alga,x,terreno(x,z)+.05,z,2.1,h,1.7);o.rotation.y=rnd()*tau;algas.push(o)}
 // Naufragio inventado: silueta de casco y costillas; no objetos extraíbles.
 const casco=new T.Group();casco.position.set(-12,-16,-16);casco.rotation.y=.28;S.add(casco);mesh(caja,madera,0,-.1,0,3,.6,9,casco);
 for(let i=0;i<6;i++)for(const lado of [-1,1]){const o=mesh(caja,madera,lado*1.4,1,i*1.2-3,.25,2.2,.25,casco);o.rotation.z=lado*.25}
 mesh(caja,metal,0,2,-1,.2,3,.2,casco);mesh(caja,madera,0,3,-1,2.7,.18,.18,casco);
 const marcadores=HITOS.map(h=>mesh(baliza,liga,h.x,h.y,h.z));
 const peces=Array.from({length:12},(_,i)=>mesh(pez,i%2?piel:azul,0,0,0));
 // Small suspended particles in water; a single draw, consistent seeded world positions.
 const suspendidos=new T.BufferGeometry(),sp=[];for(let i=0;i<180;i++)sp.push(rnd()*52-26,-1-rnd()*15,rnd()*48-35);suspendidos.setAttribute('position',new T.Float32BufferAttribute(sp,3));geometria.add(suspendidos);const sm=new T.PointsMaterial({color:0x9ed3d4,size:.055,transparent:true,opacity:.35,depthWrite:false});materiales.add(sm);S.add(new T.Points(suspendidos,sm));
 function actualizar(e,t,w,h){
  cam.aspect=Math.max(1,w)/Math.max(1,h);cam.updateProjectionMatrix();cam.position.set(e.x,e.y,e.z);cam.lookAt(e.x-Math.sin(e.rumbo)*5,e.y-.3,e.z-Math.cos(e.rumbo)*5);
  oleaje.offset.set((t*.015)%1,(t*.009)%1);algas.forEach((o,i)=>{o.rotation.z=.07*Math.sin(t*.5+i)});
  marcadores.forEach((o,i)=>{o.scale.setScalar(1+Math.sin(t*2+i)*.10)});
  // Two loose schools, coherent paths with individual offsets, no camera-relative spawning.
  peces.forEach((o,i)=>{const shoal=i<6?0:1,j=i%6,a=t*.19+shoal*2.4,rad=shoal?8:6,cx=shoal?4:-5,cz=shoal?-22:-11;const ox=(j%3-1)*1.2,oz=Math.floor(j/3)*1.45;o.position.set(cx+Math.sin(a)*rad+ox,-3.9-shoal*3+(j%3)*.42,cz+Math.cos(a)*rad+oz);o.rotation.y=Math.atan2(-Math.cos(a),Math.sin(a));o.scale.setScalar(.68+(j%3)*.13)});
 }
 return {S,cam,actualizar,dispose(){for(const g of geometria)g.dispose();for(const m of materiales)m.dispose();for(const t of texturas)t.dispose();S.clear()}};
}
// UI accesible: el mismo renderer, una sola escena activa; no WebGL extra.
export function crearMar32({T,R,num,storage,puedeEntrar,alEntrar,alSalir,doc=document,win=window}){
 const sim=crearInmersion(num,storage);let esc=null,t=0,entrada=false,ultimoAviso='',notaHasta=0;const teclas=new Set(), pulsos=new Set();
 const root=doc.createElement('section');root.dataset.mar32Root='1';root.setAttribute('aria-label','Expedición marítima');
 const css=doc.createElement('style');css.textContent=`
body.mar32-activo > :not([data-mar32-root]):not([data-mar32-render]){visibility:hidden!important}
[data-mar32-root]{position:fixed;inset:0;z-index:2147482000;pointer-events:none;color:#fff;font:13px/1.3 system-ui,sans-serif}
body.mar32-activo [data-mar32-root]{pointer-events:auto;touch-action:none}
[data-mar32-hud]{position:absolute;left:max(10px,env(safe-area-inset-left));top:max(10px,env(safe-area-inset-top));right:10px;max-width:370px;pointer-events:none;text-shadow:0 1px 3px #02141c,0 0 7px #02141c}
[data-mar32-hud] [data-mar32-title]{font-size:10px;font-weight:650;letter-spacing:.08em;color:#d8f3ee}
[data-mar32-hud] [data-mar32-status]{font-weight:700;font-variant-numeric:tabular-nums;font-size:13px}
[data-mar32-hud] [data-mar32-clue]{font-size:11px;color:#e5f7ff}
[data-mar32-hud] [role=status]{max-width:330px;font-size:12px;margin-top:5px;line-height:1.35}
[data-mar32-controls]{position:absolute;bottom:max(8px,env(safe-area-inset-bottom));left:max(6px,env(safe-area-inset-left));right:max(6px,env(safe-area-inset-right));display:grid;grid-template-columns:repeat(4,minmax(44px,1fr));gap:4px;max-width:620px;margin-inline:auto}
[data-mar32-root] button{pointer-events:auto;background:#061a2659;border:1px solid #b9dde288;border-radius:6px;color:white;padding:3px 4px;min-width:44px;min-height:44px;box-sizing:border-box;touch-action:none;font:600 11px/1.15 system-ui;text-shadow:0 1px 3px #051b23;white-space:normal}
[data-mar32-root] button:focus-visible{outline:3px solid #fff}
@media(min-width:740px){[data-mar32-controls]{grid-template-columns:repeat(8,minmax(44px,1fr));max-width:850px}}
`;doc.head.append(css);doc.body.append(root);R.domElement.dataset.mar32Render='1';
 const panel=doc.createElement('div');panel.hidden=true;root.append(panel);
 const hud=doc.createElement('div');hud.dataset.mar32Hud='1';panel.append(hud);
 const título=doc.createElement('div');título.dataset.mar32Title='1';título.textContent='MAR · RELATOS FICTICIOS';hud.append(título);
 const estado=doc.createElement('div'),pista=doc.createElement('div'),nota=doc.createElement('div');estado.dataset.mar32Status='1';pista.dataset.mar32Clue='1';nota.setAttribute('role','status');nota.setAttribute('aria-live','polite');nota.hidden=true;hud.append(estado,pista,nota);
 const botones=doc.createElement('div');botones.dataset.mar32Controls='1';panel.append(botones);
 function btn(text,fn){const b=doc.createElement('button');b.textContent=text;b.addEventListener('click',fn);botones.append(b);return b}
 function hold(text,key){const b=btn(text,()=>{});b.addEventListener('pointerdown',e=>{pulsos.add(key);b.setPointerCapture?.(e.pointerId);e.preventDefault()});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>pulsos.delete(key));return b}
 hold('↑ Avanzar','KeyW');hold('↓ Retroceder','KeyS');hold('← Girar','ArrowLeft');hold('→ Girar','ArrowRight');hold('Subir','Space');hold('Bajar','KeyC');btn('Examinar',()=>{ultimoAviso='';sim.examinar()});const salida=btn('Volver seguro',()=>cerrar());salida.style.background='#49232999';salida.style.borderColor='#f3a49e99';
 function limpiar(){teclas.clear();pulsos.clear()}
 function abrir(){if(entrada||!puedeEntrar())return false;try{esc=construirEscenaMar(T,num);alEntrar?.();sim.iniciar();entrada=true;t=0;ultimoAviso='';notaHasta=0;nota.hidden=true;doc.body.classList.add('mar32-activo');panel.hidden=false;root.setAttribute('tabindex','-1');root.focus();return true;}catch(e){esc?.dispose();esc=null;sim.salir();doc.body.classList.remove('mar32-activo');panel.hidden=true;alSalir?.();entrada=false;return false}}
 function cerrar(){if(!entrada)return;entrada=false;sim.salir();limpiar();esc?.dispose();esc=null;panel.hidden=true;nota.hidden=true;doc.body.classList.remove('mar32-activo');alSalir?.();root.blur?.();}
 function captura(e){if(!entrada||!['KeyW','KeyS','KeyA','KeyD','KeyC','KeyE','Space','ArrowLeft','ArrowRight','Escape'].includes(e.code))return;if(e.code==='Space'&&e.target?.tagName==='BUTTON')return;e.stopImmediatePropagation();e.preventDefault();if(e.type==='keyup')teclas.delete(e.code);else if(e.code==='Escape')cerrar();else if(e.code==='KeyE'&&!e.repeat){ultimoAviso='';sim.examinar()}else teclas.add(e.code)}
 win.addEventListener('keydown',captura,true);win.addEventListener('keyup',captura,true);win.addEventListener('blur',limpiar);
 doc.addEventListener('visibilitychange',limpiar);
 const down=k=>teclas.has(k)||pulsos.has(k);
 return {get activa(){return entrada},abrir,cerrar,paso(dt){
  if(!entrada)return;sim.paso(dt,{avance:+down('KeyW')- +down('KeyS'),lateral:+down('KeyD')- +down('KeyA'),vertical:+down('Space')- +down('KeyC'),giro:+down('ArrowRight')- +down('ArrowLeft')});if(!sim.activa){cerrar();return}
  t+=Number.isFinite(dt)?Math.min(dt,.1):0;const e=sim.estado,[h,d]=sim.cerca(true);
  const rumbo=Math.atan2(-(h.x-e.x),-(h.z-e.z));const delta=Math.atan2(Math.sin(rumbo-e.rumbo),Math.cos(rumbo-e.rumbo));
  const telemetria='O₂ '+Math.round(e.ox)+'% · '+(-e.y).toFixed(1)+' m · '+e.descubrimientos.length+'/3';
  if(estado.textContent!==telemetria){estado.textContent=telemetria;estado.setAttribute('aria-label','Oxígeno '+Math.round(e.ox)+' por ciento, profundidad '+(-e.y).toFixed(1)+' metros, '+e.descubrimientos.length+' de tres hallazgos')}
  const nombre={eco:'Eco',jardin:'Jardín',corrientes:'Corrientes'}[h.id]||h.titulo;
  const orientacion=(Math.abs(delta)<.18?'al frente':delta>0?'gira ←':'gira →')+' '+(Math.abs(h.y-e.y)<1?'':h.y<e.y?'↓':'↑');
  const indicacion=nombre+' '+d.toFixed(1)+' m · '+orientacion;
  if(pista.textContent!==indicacion)pista.textContent=indicacion;
  if(e.aviso!==ultimoAviso){ultimoAviso=e.aviso;nota.textContent=e.aviso==='Sigue las balizas y pulsa Examinar.'?'Sigue la baliza.':e.aviso;notaHasta=t+(e.aviso.includes('Registrado.')||e.aviso.includes('Ya registrado.')?10:4.5);nota.hidden=!nota.textContent}
  if(t>=notaHasta)nota.hidden=true;
  esc.actualizar(e,t,win.innerWidth,win.innerHeight);
 },dibujar(){if(!entrada||!esc)return false;R.setRenderTarget(null);R.clear();R.render(esc.S,esc.cam);return true}};
}

 // Entrada sólo desde orilla seca; no presume que una piscina o mapa sin cobertura es océano.
 export function orillaMar32({pos,real,muelle=false}={}){
   const {x,y,z}=pos||{};if(![x,y,z].every(Number.isFinite))return false;
   if(!real)return muelle&&Math.abs(y)<.25&&Math.abs(x)>=2.8&&Math.abs(x)<=4.5&&z>=8&&z<=17.5;
   if(Math.abs(y)>.25||real.bajoTecho(pos)||!real.peatonLibre(x,z)||real.enAgua(x,z)||Math.abs(real.altura(x,z))>.25)return false;
   for(let i=0;i<8;i++){
     const a=i*Math.PI/4,dx=Math.cos(a),dz=Math.sin(a);
     const agua=(d,l=0)=>{const px=x+dx*d-dz*l,pz=z+dz*d+dx*l;return real.enAgua(px,pz)&&real.altura(px,pz)<-.5};
     if(agua(2.5)&&agua(5)&&agua(12)&&agua(20,4)&&agua(20,-4))return true;
   }
   return false;
 }
 