// fusion-ai 0a7abdbb9a9b744d071ff230a4b7177f7dca365c · candidatos/rattle32
// Lenguaje32 v1: declarative, no execution or I/O.
const domains=Object.freeze({
 'juego-radio':Object.freeze({actions:['pausar','consultar'],dest:'motor32',permission:'local'}),
 'juego-fondo':Object.freeze({actions:['consultar','pausar'],dest:'motor32',permission:'local'}),
 'voz':Object.freeze({actions:['preparar'],dest:'ia32',permission:'gesto'}),
 'colab':Object.freeze({actions:['preflight'],dest:'colab',permission:'confirmacion'})
});
const MAX=4096;
const err=(code,pos)=>{throw new SyntaxError(code+' en '+pos)};
export function lex32(s){
 if(typeof s!=='string'||s.length>MAX)err('fuente invalida',0);
 const t=[]; let i=0;
 while(i<s.length){
  const c=s[i]; if(/\s/.test(c)){i++;continue}
  if(c==='#'){while(i<s.length&&s[i]!=='\n')i++;continue}
  const p=i;
  if('{};'.includes(c)){t.push({v:c,p});i++;continue}
  const m=/^(?:[a-z0-9][a-z0-9-]{0,47})(?![a-z0-9-])/.exec(s.slice(i));
  if(!m)err('token invalido',i);
  t.push({v:m[0],p});i+=m[0].length;
  if(t.length>256)err('demasiados tokens',i);
 }
 t.push({v:null,p:i});return t;
}
export function parse32(source){
 const t=lex32(source);let i=0;
 function take(v){const x=t[i];if(x.v===null||(v!==undefined&&x.v!==v))err('se esperaba '+(v??'valor'),x.p);i++;return x.v}
 function number(lo,hi){let x=take();if(!/^\d+$/.test(x)||Number(x)<lo||Number(x)>hi)err('numero fuera de rango',t[i-1].p);return Number(x)}
 take('lenguaje32');take('1');take(';');
 take('tarea');const id=take();if(!/^[a-z][a-z0-9-]{0,47}$/.test(id))err('id invalido',t[i-1].p);
 take('{');take('dominio');const dominio=take();take(';');
 if(!Object.prototype.hasOwnProperty.call(domains,dominio))err('dominio desconocido',t[i-2].p);
 const spec=domains[dominio];
 take('accion');const accion=take();take(';');
 if(!spec.actions.includes(accion))err('accion desconocida',t[i-2].p);
 take('destino');take(spec.dest);take(';');
 take('cpu');const cpu=number(1,80);take(';');
 take('ram-mib');const ramMiB=number(16,2048);take(';');
 take('segundos');const segundos=number(1,120);take(';');
 take('permiso');take(spec.permission);take(';');
 let artista=null;
 if(dominio==='juego-radio'){take('artista');artista=take();take(';');if(!['32sosayon','27gunssosa','lafnn509'].includes(artista))err('artista invalido',t[i-2].p)}
 take('}');if(t[i].v!==null)err('contenido adicional',t[i].p);
 return Object.freeze({schema:'lenguaje32.ast.v1',id,dominio,accion,destino:spec.dest,limites:Object.freeze({cpu,ramMiB,segundos}),permiso:spec.permission,artista});
}
// Host-supplied fresh evidence; caller must attest it independently. No permission granted by source.
// This is only admission to review/queue, not enforcement or a runnable capability.
export function revisar32(source,e){
 const ast=parse32(source);
 const no=(razon)=>Object.freeze({estado:'bloqueada',razon,ast});
 if(!e||e.medido!==true||!Number.isFinite(e.edadMs)||e.edadMs<0||e.edadMs>5000)return no('sin-medicion-fresca');
 if(!Number.isFinite(e.cpuUsada)||e.cpuUsada<0||e.cpuUsada>100||!Number.isFinite(e.ramLibreMiB)||e.ramLibreMiB<0)return no('medicion-invalida');
 if(e.cpuUsada+ast.limites.cpu>80||e.ramLibreMiB<ast.limites.ramMiB+512)return no('presupuesto');
 if(e.destino!==ast.destino||e.capacidad!==ast.dominio+':'+ast.accion)return no('capacidad-no-verificada');
 if(ast.artista!==null&&e.artista!==ast.artista)return no('artista-distinto');
 if(ast.permiso!=='local'&&e.permisoVerificado!==true)return no('permiso-pendiente');
 return Object.freeze({estado:'preparada-para-revision',ast});
}
const bytes=s=>new TextEncoder().encode(s).length;
const igual=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const palabra=x=>/^[a-z0-9]/.test(x);
function imprimir(tokens){
 let s='',ant='';
 for(const x of tokens){if(palabra(ant)&&palabra(x))s+=' ';s+=x;ant=x;}
 return s;
}
export function optimizarRattle32(source,{parse=parse32}={}){
 // Never interpret code: only compare declarative ASTs.
 const ast=parse(source),tokens=lex32(source).filter(x=>x.v!==null);
 const crudo=imprimir(tokens.map(t=>t.v));
 if(!igual(ast,parse(crudo)))throw Error('Contrato: compactar cambió AST');
 let candidato=crudo,normalizados=0;
 const normas=tokens.map((t,i)=>{
  // Numeric fields only. A field name must immediately precede a numeric value.
  if(i>0&&['cpu','ram-mib','segundos','semilla','inicio-ms','duracion-ms','fps'].includes(tokens[i-1].v)&&/^0\d+$/.test(t.v)){
   normalizados++;return String(Number(t.v));
  }
  return t.v;
 });
 const normal=imprimir(normas);
 if(normal!==crudo){
  try{if(igual(ast,parse(normal)))candidato=normal;else normalizados=0;}catch{normalizados=0;}
 }
 const despues=parse(candidato);
 return Object.freeze({schema:'rattle32.resultado.v1',codigo:candidato,equivalente:igual(ast,despues),ast,metrica:Object.freeze({antes:bytes(source),despues:bytes(candidato),tokens:tokens.length,numerosNormalizados:normalizados}),efectos:[],autorizacion:false});
}
export function revisarRattleIA32(source,evidencia){
 const r=optimizarRattle32(source),antes=revisar32(source,evidencia),despues=revisar32(r.codigo,evidencia);
 if(!igual(antes,despues))throw Error('Contrato: admisión cambió');
 const razones=[];
 if(r.metrica.antes>r.metrica.despues)razones.push('Se redujo texto sin cambiar AST ni admisión.');
 if(r.metrica.numerosNormalizados)razones.push('Se normalizaron números dentro de límites existentes.');
 if(antes.estado==='bloqueada')razones.push('Sigue bloqueada: '+antes.razon+'. No se modifican límites ni permisos.');
 else razones.push('Preparada únicamente para revisión humana según evidencia entregada.');
 return Object.freeze({schema:'rattleia32.propuesta.v1',motor:'reglas-locales',requiereConfirmacion:true,resultado:r,estado:antes.estado,razon:antes.razon??null,razones:Object.freeze(razones)});
}

// Motor 32 · adaptador local. Rattle comprueba el documento, nunca concede permisos.
export function prepararRadio32(artista,accion){
 if(!['32sosayon','27gunssosa','lafnn509'].includes(artista)||!['consultar','pausar'].includes(accion))throw Error('Orden fuera del juego')
 const r=optimizarRattle32(`lenguaje32 1;
 tarea radio-local {
   dominio juego-radio;
   accion ${accion};
   destino motor32;
   cpu 1; ram-mib 16; segundos 1;
   permiso local;
   artista ${artista};
 }`)
 if(!r.equivalente||r.ast.artista!==artista||r.ast.accion!==accion||r.ast.dominio!=='juego-radio'||r.ast.permiso!=='local')throw Error('Contrato de radio inválido')
 return r
}
export function montarRadio32(panel,artista,radio){
 const estado=panel.querySelector('output'),boton=panel.querySelector('button')
 const actualizar=()=>{
   const pausa=!!radio?.on
   estado.textContent=radio?'Radio · '+(pausa?'encendida':'apagada'):'Radio no disponible'
   boton.disabled=!pausa
 }
 const r=prepararRadio32(artista,'consultar')
 panel.querySelector('small').textContent='Rattle32 · '+r.ast.artista+' · orden verificada'
 actualizar()
 medirPanel32(panel)
 boton.onclick=evento=>{
   if(!evento.isTrusted||!panel.isConnected||!radio?.on)return
   const orden=prepararRadio32(artista,'pausar')
   if(orden.ast.accion==='pausar')radio.prender(false)
   actualizar()
 }
}

export function intervalos32(ms){
 if(ms.length!==60||ms.some(x=>!Number.isFinite(x)||x<=0))throw Error('Se requieren 60 intervalos positivos')
 const media=ms.reduce((s,x)=>s+x,0)/60
 const p95=ms.slice().sort((a,b)=>a-b)[56]
 return [media,p95].map(x=>Math.max(.01,x).toFixed(2)).join(' ')
}

function medirPanel32(panel){
 const doc=panel.ownerDocument
 if(!doc?.defaultView?.requestAnimationFrame)return
 const b=doc.createElement('button'),out=doc.createElement('output')
 b.type='button'
 b.textContent='Fusión32 · Medir fluidez'
 b.style.cssText='min-height:44px;border-radius:12px;background:#12343c;color:#a5f8ff;border:1px solid #40969c;font:inherit'
 out.setAttribute('aria-live','polite')
 out.style.userSelect='text'
 panel.append(b,out)
 b.onclick=()=>{
  if(b.disabled||doc.hidden||!panel.isConnected)return
  b.disabled=true
  out.textContent='Midiendo 60 intervalos del navegador…'
  const ms=[],win=doc.defaultView
  let prev,id
  function fin(texto){
   win.cancelAnimationFrame(id)
   doc.removeEventListener('visibilitychange',cancelar)
   b.disabled=false
   out.textContent=texto
  }
  function cancelar(){fin('Medición interrumpida. Vuelve a medir.')}
  function cuadro(t){
   if(!panel.isConnected||doc.hidden)return cancelar()
   if(prev!==undefined&&t>prev)ms.push(t-prev)
   prev=t
   if(ms.length===60){
    const datos=intervalos32(ms)
    fin('Navegador · '+Math.round(1000/parseFloat(datos))+' fps · P95 '+datos.split(' ')[1]+' ms. En el chat local usa /fusion32 '+datos)
   }else id=win.requestAnimationFrame(cuadro)
  }
  doc.addEventListener('visibilitychange',cancelar)
  id=win.requestAnimationFrame(cuadro)
 }
}
