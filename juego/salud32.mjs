// Simulación ficticia de personaje. No contiene dosis, sustancias, biometría ni consejo médico.
const C=(v,a,b)=>Math.max(a,Math.min(b,v)), n=(v,b)=>Number.isFinite(v)?C(v,0,b):0;
const idValido=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,48}$/.test(id);
const ejes=['suenio','animo','coordinacion','vigor'];
const categorias32=Object.freeze({ficcion:'incidente ficticio',tabaco:'referencia narrativa al tabaco',alcohol:'referencia narrativa al alcohol',cannabis:'referencia narrativa al cannabis',psicodelica_ficticia:'sustancia fantástica inventada'});const categoriaValida32=x=>typeof x==='string'&&Object.prototype.hasOwnProperty.call(categorias32,x);
function leer(s,k){try{const d=JSON.parse(s?.getItem(k)||'{}');return d&&typeof d==='object'?d:{}}catch{return {}}}
function guardar(s,k,v){try{s?.setItem(k,JSON.stringify(v))}catch{}}
const escala=v=>v<12?'sin cambios':v<38?'alteración leve':v<68?'requiere reposo virtual':'requiere evaluación virtual';
const perfil=id=>['32','27','509'].includes(String(id))?String(id):'32';
export function crearSalud32(id,storage){
 const key='motor32.bienestar.v1.'+perfil(id),old=leer(storage,key);
 let habilitado=old.habilitado!==false,d=Object.fromEntries(ejes.map(k=>[k,n(old[k],100)])),vistos=Array.isArray(old.vistos)?old.vistos.filter(idValido).slice(-32):[],consulta=0,ahorro=0,msg='',categoria=categoriaValida32(old.categoria)?old.categoria:null;
 function reset(){d=Object.fromEntries(ejes.map(k=>[k,0]));vistos=[];consulta=0;msg='';categoria=null}
 const save=()=>guardar(storage,key,{habilitado,...d,vistos,categoria});
 if(!habilitado)reset();
 return {
  estado(){const media=(d.suenio+d.animo+d.coordinacion+d.vigor)/4;return {habilitado,consulta:Math.ceil(consulta),msg,categoria:categoria?categorias32[categoria]:null,alteraciones:Object.fromEntries(ejes.map(k=>[k,escala(d[k])])),circulacion:escala(media),respiracion:escala((d.vigor+d.coordinacion)/2),afectado:media>=12}},
  activar(v){habilitado=v===true;if(!habilitado)reset();save();return habilitado},
  // Solo eventos de ficción, emitidos por una misión; no recibe sustancias, cantidades ni actividad del usuario.
  evento(e){if(!habilitado||!e||e.tipo!=='riesgo_ficticio'||!idValido(e.id)||vistos.includes(e.id)||Object.keys(e).some(k=>!['tipo','id','categoria'].includes(k))||!categoriaValida32(e.categoria??'ficcion'))return false;
   categoria=e.categoria??'ficcion';vistos.push(e.id);vistos=vistos.slice(-32);
   const aumentos={suenio:25,animo:22,coordinacion:28,vigor:30};for(const k of ejes)d[k]=Math.min(100,d[k]+aumentos[k]);msg='El personaje presenta consecuencias adversas ficticias; no hay recompensa ni beneficio.';save();return true},
  solicitarApoyo(seguro){if(!this.solicitarConsulta(seguro))return false;msg='Acompañamiento del personaje en recepción hospitalaria virtual.';return true},
  solicitarConsulta(seguro){if(!habilitado||!seguro||consulta>0||!ejes.some(k=>d[k]>0))return false;consulta=12;msg='Consulta ficticia: revisión de circulación y respiración en escala del juego.';return true},
  cancelarConsulta(){consulta=0;msg='Consulta interrumpida.'},
  paso(dt,{seguro=false,descanso=false,enConsulta=false}={}){if(!habilitado||!Number.isFinite(dt)||dt<=0)return;dt=Math.min(.1,dt);
   if(consulta>0){if(!seguro||!enConsulta){consulta=0;msg='Consulta interrumpida.'}else{
    consulta=Math.max(0,consulta-dt);if(consulta<.000001){consulta=0;for(const k of ejes)d[k]=Math.max(0,d[k]-32);msg='Consulta ficticia completada. Continúa el descanso del personaje.';save()}}}
   if(seguro&&descanso)for(const k of ejes)d[k]=Math.max(0,d[k]-dt*.65);
   ahorro+=dt;if(ahorro>=5){ahorro=0;if(ejes.some(k=>d[k]>0)||descanso)save()}
  },
  factorMovimiento(){return habilitado?C(1-(d.vigor*.0014+d.coordinacion*.001),.76,1):1}
 }
}
// Sólo apariencia del avatar. Los tiempos son reglas de juego y no simulan crecimiento biológico.
export function crearCosmetica32(id,storage){
 const key='motor32.aspecto.v1.'+perfil(id),a=leer(storage,key);
 let s={habilitado:a.habilitado!==false,pelo:n(a.pelo,3),barba:n(a.barba,3),ropa:n(a.ropa,4),polvoRopa:n(a.polvoRopa,4),polvoAuto:n(a.polvoAuto,4)},ahorro=0;
 const save=()=>guardar(storage,key,s), etapas=()=>({pelo:Math.floor(s.pelo),barba:Math.floor(s.barba),ropa:Math.floor(s.ropa),polvoRopa:Math.floor(s.polvoRopa),polvoAuto:Math.floor(s.polvoAuto),habilitado:s.habilitado});
 return {
  estado:etapas,
  activar(v){s.habilitado=v===true;save();return s.habilitado},
  paso(dt,{jugando=false,distancia=0,distanciaAuto=0,seco=true}={}){if(!s.habilitado||!jugando||!Number.isFinite(dt)||dt<=0)return false;dt=Math.min(dt,.1);
   const antes=etapas();s.pelo=Math.min(3,s.pelo+dt/240);s.barba=Math.min(3,s.barba+dt/180);s.ropa=Math.min(4,s.ropa+n(distancia,1)/150);const f=seco===true?1:.35;s.polvoRopa=Math.min(4,s.polvoRopa+n(distancia,1)*f/120);s.polvoAuto=Math.min(4,s.polvoAuto+n(distanciaAuto,4)*f/220);
   const ahora=etapas(),cambio=antes.pelo!==ahora.pelo||antes.barba!==ahora.barba||antes.ropa!==ahora.ropa||antes.polvoRopa!==ahora.polvoRopa||antes.polvoAuto!==ahora.polvoAuto;
   ahorro+=dt;if(cambio||ahorro>=5){ahorro=0;save()}return cambio
  },
  atender(k,seguro){if(!seguro||!s.habilitado||!['pelo','barba','ropa'].includes(k))return false;s[k]=0;save();return true},
  limpiarPolvo(tipo){if(!s.habilitado||!['ropa','auto'].includes(tipo))return false;const k=tipo==='ropa'?'polvoRopa':'polvoAuto';if(s[k]<1)return false;s[k]=0;save();return true},
  mezclaRopa(){return s.habilitado?Math.floor(s.ropa)*.045:0},
  mezclaRopaConPolvo(){return s.habilitado?Math.min(.32,Math.floor(s.ropa)*.045+Math.floor(s.polvoRopa)*.045):0},
  mezclaAuto(){return s.habilitado?Math.floor(s.polvoAuto)*.06:0}
 }
}
