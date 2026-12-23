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
 S.background=new T.Color(fondo);S.fog=new T.FogExp2(fondo,.047);
 S.add(new T.HemisphereLight(0x9acde5,0x233e36,2.0));const luz=new T.DirectionalLight(0x99dfe1,1.6);luz.position.set(-5,9,4);S.add(luz);
 const geometria=new Set(), materiales=new Set();
 const mat=(color,opt={})=>{const m=new T.MeshStandardMaterial({color,roughness:.86,...opt});materiales.add(m);return m};
 const caja=new T.BoxGeometry(1,1,1),roca=new T.IcosahedronGeometry(1,1),baliza=new T.SphereGeometry(.6,10,6),pez=new T.ConeGeometry(.18,.8,6); for(const g of [caja,roca,baliza,pez])geometria.add(g);
 function mesh(g,m,x,y,z,sx=1,sy=1,sz=1,group=S){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);group.add(o);return o}
 const arena=mat(0x697869),piedra=mat(0x394d49),metal=mat(0x34464a,{metalness:.45}),madera=mat(0x594839),liga=mat(acento,{emissive:acento,emissiveIntensity:.8}),alga=mat(0x2c8069),piel=mat(0x88bdc1),azul=mat(0x326472);
 mesh(caja,arena,0,-18,-13,58,.6,55);
 let seed=32027;const rnd=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<26;i++){const x=rnd()*46-23,z=rnd()*38-31,h=.5+rnd()*1.2;mesh(roca,piedra,x,-17.4,z,h,h*.65,h*.9).rotation.y=rnd()*Math.PI}
 for(let i=0;i<18;i++){const x=8+rnd()*11,z=-6-rnd()*11;mesh(caja,alga,x,-16+rnd()*.7,z,.15,2+rnd()*2,.16).rotation.z=(rnd()-.5)*.6}
 // Naufragio inventado: silueta de casco y costillas; se observa, no se extraen objetos.
 const casco=new T.Group();casco.position.set(-12,-16,-16);casco.rotation.y=.28;S.add(casco);
 mesh(caja,madera,0,-.1,0,3,.6,9,casco);
 for(let i=0;i<6;i++)for(const lado of [-1,1]){const o=mesh(caja,madera,lado*1.4,1,i*1.2-3,.25,2.2,.25,casco);o.rotation.z=lado*.25}
 mesh(caja,metal,0,2,-1,.2,3,.2,casco);mesh(caja,madera,0,3,-1,2.7,.18,.18,casco);
 const marcadores=HITOS.map(h=>mesh(baliza,liga,h.x,h.y,h.z));
 const peces=Array.from({length:12},(_,i)=>mesh(pez,i%2?piel:azul,0,0,0));
 function actualizar(e,t,w,h){
  cam.aspect=Math.max(1,w)/Math.max(1,h);cam.updateProjectionMatrix();cam.position.set(e.x,e.y,e.z);
  cam.lookAt(e.x-Math.sin(e.rumbo)*5,e.y-.3,e.z-Math.cos(e.rumbo)*5);
  marcadores.forEach((o,i)=>{o.scale.setScalar(1+Math.sin(t*2+i)*.13);});
  peces.forEach((o,i)=>{const a=t*.24+i*.53;o.position.set(Math.sin(a)*(7+i%3),-4-i%5, -13+Math.cos(a)*6);o.rotation.set(0,-a,Math.PI/2)});
 }
 return {S,cam,actualizar,dispose(){for(const g of geometria)g.dispose();for(const m of materiales)m.dispose();S.clear()}};
}
// UI accesible: el mismo renderer, una sola escena activa; no WebGL extra.
export function crearMar32({T,R,num,storage,puedeEntrar,alEntrar,alSalir,doc=document,win=window}){
 const sim=crearInmersion(num,storage);let esc=null,t=0,entrada=false;const teclas=new Set(), pulsos=new Set();
 const root=doc.createElement('section');root.dataset.mar32Root='1';root.setAttribute('aria-label','Expedición marítima');
 const css=doc.createElement('style');css.textContent='body.mar32-activo > :not([data-mar32-root]):not([data-mar32-render]){visibility:hidden!important}[data-mar32-root]{position:fixed;inset:0;z-index:2147482000;pointer-events:none;color:white;font:14px system-ui,sans-serif}body.mar32-activo [data-mar32-root]{pointer-events:auto;touch-action:none}[data-mar32-root] button{pointer-events:auto;background:#092936e8;border:1px solid #87c5d4;border-radius:8px;color:white;padding:9px;margin:3px;touch-action:none;font:inherit}[data-mar32-root] button:focus-visible{outline:3px solid #fff}';doc.head.append(css);doc.body.append(root);R.domElement.dataset.mar32Render='1';
 const panel=doc.createElement('div');panel.hidden=true;root.append(panel);
 const hud=doc.createElement('div');hud.style.cssText='position:absolute;left:10px;top:max(10px,env(safe-area-inset-top));max-width:min(78%,420px);background:#041d2bd9;border-radius:10px;padding:10px';panel.append(hud);
 const título=doc.createElement('div');título.textContent='EXPEDICIÓN MARINA · Ficción inspirada en relatos chilotes';hud.append(título);
 const estado=doc.createElement('div'),nota=doc.createElement('div');nota.setAttribute('role','status');hud.append(estado,nota);
 const botones=doc.createElement('div');botones.style.cssText='position:absolute;bottom:max(12px,env(safe-area-inset-bottom));left:8px;right:8px;display:flex;flex-wrap:wrap;max-width:630px';panel.append(botones);
 function btn(text,fn){const b=doc.createElement('button');b.textContent=text;b.addEventListener('click',fn);botones.append(b);return b}
 function hold(text,key){const b=btn(text,()=>{});b.addEventListener('pointerdown',e=>{pulsos.add(key);b.setPointerCapture?.(e.pointerId);e.preventDefault()});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>pulsos.delete(key));return b}
 hold('↑ Avanzar','KeyW');hold('↓ Retroceder','KeyS');hold('← Girar','ArrowLeft');hold('→ Girar','ArrowRight');hold('Subir','Space');hold('Bajar','KeyC');btn('Examinar',()=>sim.examinar());const salida=btn('Volver seguro',()=>cerrar());salida.style.background='#6b2c32';
 function limpiar(){teclas.clear();pulsos.clear()}
 function abrir(){if(entrada||!puedeEntrar())return false;try{esc=construirEscenaMar(T,num);alEntrar?.();sim.iniciar();entrada=true;t=0;doc.body.classList.add('mar32-activo');panel.hidden=false;root.setAttribute('tabindex','-1');root.focus();return true;}catch(e){esc?.dispose();esc=null;sim.salir();doc.body.classList.remove('mar32-activo');panel.hidden=true;alSalir?.();entrada=false;return false}}
 function cerrar(){if(!entrada)return;entrada=false;sim.salir();limpiar();esc?.dispose();esc=null;panel.hidden=true;doc.body.classList.remove('mar32-activo');alSalir?.();root.blur?.();}
 function captura(e){if(!entrada||!['KeyW','KeyS','KeyA','KeyD','KeyC','KeyE','Space','ArrowLeft','ArrowRight','Escape'].includes(e.code))return;if(e.code==='Space'&&e.target?.tagName==='BUTTON')return;e.stopImmediatePropagation();e.preventDefault();if(e.type==='keyup')teclas.delete(e.code);else if(e.code==='Escape')cerrar();else if(e.code==='KeyE'&&!e.repeat)sim.examinar();else teclas.add(e.code)}
 win.addEventListener('keydown',captura,true);win.addEventListener('keyup',captura,true);win.addEventListener('blur',limpiar);
 doc.addEventListener('visibilitychange',limpiar);
 const down=k=>teclas.has(k)||pulsos.has(k);
 return {get activa(){return entrada},abrir,cerrar,paso(dt){
  if(!entrada)return;sim.paso(dt,{avance:+down('KeyW')- +down('KeyS'),lateral:+down('KeyD')- +down('KeyA'),vertical:+down('Space')- +down('KeyC'),giro:+down('ArrowRight')- +down('ArrowLeft')});if(!sim.activa){cerrar();return}
  t+=Number.isFinite(dt)?Math.min(dt,.1):0;const e=sim.estado,[h,d]=sim.cerca(true);
  const rumbo=Math.atan2(-(h.x-e.x),-(h.z-e.z));const delta=Math.atan2(Math.sin(rumbo-e.rumbo),Math.cos(rumbo-e.rumbo));
  estado.textContent='Oxígeno '+Math.round(e.ox)+'% · Prof. '+(-e.y).toFixed(1)+' m · '+e.descubrimientos.length+'/3 · '+h.titulo+' '+d.toFixed(1)+' m · '+(Math.abs(delta)<.18?'al frente':delta>0?'gira ←':'gira →')+' · '+(Math.abs(h.y-e.y)<1?'a tu nivel':h.y<e.y?'baja':'sube');
  if(nota.textContent!==e.aviso)nota.textContent=e.aviso;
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
 