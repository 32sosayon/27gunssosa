// Simulación de vida y huerto de videojuego; puntos/turnos abstractos, no guía médica,
// nutricional, agronómica ni de preparación real. Solo plantas alimentarias legales.
const ED={'32':'Huerto Sosayon','27':'Huerto Madrugá','509':'Huerto FN'};
const CULTIVOS={verduras:{n:'Verduras de huerto',turnos:3,producto:'verdura'},hierbas:{n:'Hierbas culinarias',turnos:2,producto:'hierba'}};
const comestibles=['verdura','hierba','comida'];
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const num=(x,max,fallback=0)=>Number.isFinite(x)?clamp(Math.floor(x),0,max):fallback;
export const PLAN=['verduras','hierbas'];
export function crearHogar32({ed='32',storage,puede=()=>true,punto=()=>'',puedeLavar=()=>false,limpiarObjeto=()=>false}={}){
 const id=Object.prototype.hasOwnProperty.call(ED,ed)?ed:'32',key='motor32.hogar.v1.'+id;
 let p={agua:8,energia:6,dinero:20,semilla:4,verdura:2,hierba:1,comida:0,saciedad:85,descanso:85,hidratacion:85,turno:0,higiene:{activa:true,cuerpo:3,manos:3,bano:0},macetas:[null,null,null,null]};
 let acumulado=0;
 try{const d=JSON.parse(storage?.getItem(key)||'null');if(d){
  for(const [k,max] of Object.entries({agua:20,energia:20,dinero:50,semilla:12,verdura:12,hierba:12,comida:12,saciedad:100,descanso:100,hidratacion:100,turno:1e6}))p[k]=num(d[k],max,p[k]);
  if(d.higiene&&typeof d.higiene==='object'){p.higiene={activa:d.higiene.activa!==false,cuerpo:num(d.higiene.cuerpo,3,3),manos:num(d.higiene.manos,3,3),bano:num(d.higiene.bano,3,0)}}
  if(Array.isArray(d.macetas))p.macetas=p.macetas.map((_,i)=>{const z=d.macetas[i];if(!z||!PLAN.includes(z.k))return null;return {k:z.k,crecimiento:num(z.crecimiento,CULTIVOS[z.k].turnos),agua:num(z.agua,1)}});
 }}catch{}
 const guardar=()=>{try{storage?.setItem(key,JSON.stringify(p))}catch{}};
 const error=m=>({ok:false,m}),ok=m=>{guardar();return {ok:true,m}};
 const ubicacion=()=>puede()?null:error('Acércate a la zona de hogar: '+punto());
 const avanzarAseo=()=>{if(!p.higiene.activa)return;const a=p.higiene;a.cuerpo=Math.max(0,a.cuerpo-1);a.manos=Math.max(0,a.manos-1);a.bano=Math.min(3,a.bano+1)};
 function activarHigiene(v){p.higiene.activa=v===true;if(!p.higiene.activa)Object.assign(p.higiene,{cuerpo:3,manos:3,bano:0});return ok('Preferencia de aseo del personaje actualizada.')}
 function aseo(tipo){
  const e=ubicacion();if(e)return e;const a=p.higiene;if(!a.activa)return error('Aseo virtual desactivado.');
  if(tipo==='bano'){if(!a.bano)return error('No hay necesidad virtual pendiente.');a.bano=0;return ok('Necesidad de baño virtual atendida.')}
  if(tipo==='manos'){if(a.manos===3)return error('Las manos del personaje ya están limpias.');if(p.agua<1)return error('Falta una ficha de agua del juego.');p.agua--;a.manos=3;return ok('Lavado de manos virtual.')}
  if(tipo==='ducha'){if(a.cuerpo===3&&a.manos===3)return error('El personaje ya está cuidado.');if(p.agua<2)return error('Faltan dos fichas de agua del juego.');p.agua-=2;a.cuerpo=a.manos=3;return ok('Ducha virtual completada.')}
  return error('Servicio no disponible.')
 }
 function lavarObjeto(tipo){
  if(!['ropa','auto'].includes(tipo))return error('Servicio desconocido.');const e=ubicacion();if(e)return e;
  const coste=tipo==='auto'?2:1;if(p.agua<coste||!puedeLavar(tipo))return error('Faltan fichas o no estás junto al objeto, detenido en el hogar.');
  if(limpiarObjeto(tipo)!==true)return error('No hay polvo de juego que limpiar o el aspecto automático está desactivado.');
  p.agua-=coste;return ok('Polvo del '+(tipo==='auto'?'vehículo':'vestuario')+' retirado con fichas del juego.')
 }
 function plantar(i,k){
   const e=ubicacion();if(e)return e;
   if(!Number.isInteger(i)||i<0||i>3||p.macetas[i]||!PLAN.includes(k)||p.semilla<1)return error('No hay maceta libre, semilla o cultivo válido.');
   p.semilla--;p.macetas[i]={k,crecimiento:0,agua:0};return ok('Semilla de juego añadida.');
 }
 function regar(i){
   const e=ubicacion();if(e)return e;if(!Number.isInteger(i)||i<0||i>3)return error('Maceta inválida.');const z=p.macetas[i];
   if(!z||z.agua||z.crecimiento>=CULTIVOS[z.k].turnos||p.agua<1)return error('No requiere riego, falta agua o no hay planta.');
   p.agua--;z.agua=1;return ok('Un punto de agua transferido a la maceta.');
 }
 function turno(luz){
   const e=ubicacion();if(e)return e;if(typeof luz!=='boolean')return error('Elige modo de luz del juego.');
   // Un turno no es un intervalo agronómico real; los recursos son fichas discretas.
   p.turno=Math.min(1e6,p.turno+1);avanzarAseo();p.saciedad=Math.max(0,p.saciedad-5);p.hidratacion=Math.max(0,p.hidratacion-4);p.descanso=Math.max(0,p.descanso-3);
   for(const z of p.macetas){if(!z||z.crecimiento>=CULTIVOS[z.k].turnos)continue;if(z.agua){z.agua=0;if(luz)z.crecimiento++}}
   return ok('Turno simulado, plantas y necesidades actualizadas.');
 }
 function cosechar(i){
   const e=ubicacion();if(e)return e;if(!Number.isInteger(i)||i<0||i>3)return error('Maceta inválida.');const z=p.macetas[i];
   if(!z||z.crecimiento<CULTIVOS[z.k].turnos)return error('El cultivo todavía no está listo.');
   const k=CULTIVOS[z.k].producto;if(p[k]>10)return error('Inventario lleno.');
   p[k]+=2;p.macetas[i]=null;return ok('Dos fichas de alimento añadidas.');
 }
 function cocinar(){
   const e=ubicacion();if(e)return e;
   if(p.verdura<1||p.hierba<1||p.energia<1||p.comida>=12)return error('Faltan fichas de ingredientes o energía, o el inventario está lleno.');
   p.verdura--;p.hierba--;p.energia--;p.comida++;return ok('Comida ficticia preparada.');
 }
 function comer(){
   if(p.comida<1||!puede())return error('Falta una comida o estar en la zona de hogar.');
   if(p.saciedad>=100)return error('Tu personaje ya está satisfecho.');
   p.comida--;p.saciedad=Math.min(100,p.saciedad+25);return ok('Saciedad de juego actualizada.');
 }
 function beber(){
   if(p.agua<1||!puede())return error('Falta agua o estar en la zona de hogar.');
   if(p.hidratacion>=100)return error('Tu personaje ya está hidratado.');
   p.agua--;p.hidratacion=Math.min(100,p.hidratacion+20);return ok('Hidratación de juego actualizada.');
 }
 function reposar(){const e=ubicacion();if(e)return e;if(p.descanso>=100)return error('Tu personaje ya está descansado.');p.descanso=Math.min(100,p.descanso+20);p.saciedad=Math.max(0,p.saciedad-2);p.hidratacion=Math.max(0,p.hidratacion-2);p.turno=Math.min(1e6,p.turno+1);avanzarAseo();return ok('Descanso ficticio registrado.');}
 function comprar(k){
   const e=ubicacion();if(e)return e;const precio={agua:1,energia:2,semilla:2};
   if(!Object.prototype.hasOwnProperty.call(precio,k)||p.dinero<precio[k]||p[k]>=(k==='semilla'?12:20))return error('Compra no disponible.');
   p.dinero-=precio[k];p[k]++;return ok('Una ficha de suministro añadida.');
 }
 function vender(k){
   const e=ubicacion();if(e)return e;
   if(!['verdura','hierba'].includes(k)||p[k]<1||p.dinero>48)return error('No se puede vender.');
   p[k]--;p.dinero+=2;return ok('Intercambio ficticio de alimentos efectuado.');
 }
 function paso(dt,activo){
   // Desgaste mínimo por juego activo. Sin salud dañada, no progresa offline ni al pausar.
   if(!activo||!Number.isFinite(dt)||dt<=0)return;
   acumulado+=Math.min(dt,.1);if(acumulado<90)return;acumulado-=90;
   p.saciedad=Math.max(0,p.saciedad-2);p.hidratacion=Math.max(0,p.hidratacion-2);p.descanso=Math.max(0,p.descanso-1);avanzarAseo();guardar();
 }
 function estado(){return {...p,higiene:{...p.higiene},macetas:p.macetas.map(z=>z?{...z,n:CULTIVOS[z.k].n,listo:z.crecimiento>=CULTIVOS[z.k].turnos,total:CULTIVOS[z.k].turnos}:null),nombre:ED[id],punto:punto()}}
 return {aseo,activarHigiene,lavarObjeto,plantar,regar,turno,cosechar,cocinar,comer,beber,reposar,comprar,vender,paso,estado};
}
