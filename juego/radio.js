// Radio únicamente de archivos autorizados seleccionados en el dispositivo. Sin composición ni voces de sustitución.
export function crearRadio({tema:TE={},artista="Artista de esta página",muestra,AudioCtor=globalThis.Audio,crearURL=f=>URL.createObjectURL(f),revocarURL=u=>URL.revokeObjectURL(u)}={}){
 const EM=[{n:TE.emisoras?.[0]?.n||"Radio del artista",g:"grabaciones autorizadas",loc:["Archivo local"]}];
 let on=false,tema=null,mp3=null,lista=[],idx=0,token=0;
 const cancelar=()=>{token++;if(mp3){mp3.onended=mp3.onerror=null;mp3.pause();mp3=null}tema=null};
 function siguiente(){
  cancelar();if(!on)return;
  if(!lista.length){muestra?.("Sin música autorizada · silencio");return}
  const q=lista[idx++%lista.length],y=token;tema={n:q.titulo,artista,t:0};
  try{mp3=new AudioCtor(q.url);mp3.volume=.8;mp3.onended=()=>{if(y===token&&on)siguiente()};mp3.onerror=()=>{if(y===token){cancelar();muestra?.("Archivo no reproducible · silencio")}};Promise.resolve(mp3.play()).catch(()=>{if(y===token){cancelar();muestra?.("Pulsa reproducir para escuchar tu archivo")}});muestra?.(`${EM[0].n} · ${q.titulo} — ${artista}`)}catch{cancelar();muestra?.("Audio no disponible · silencio")}
 }
 function cargarArchivos(files,autorizado){
  if(autorizado!==true)return false;const a=Array.from(files||[]).slice(0,30);if(!a.length||a.some(f=>!f||typeof f.name!=="string"||!/\.(mp3|wav|ogg|m4a|flac|aac)$/i.test(f.name)||!Number.isFinite(f.size)||f.size<1||f.size>150*1024*1024))return false;
  let nueva=[];try{for(const f of a)nueva.push({titulo:f.name.replace(/\.[^.]+$/,"").slice(0,100),url:crearURL(f)})}catch{nueva.forEach(q=>revocarURL(q.url));return false}
  cancelar();lista.forEach(q=>revocarURL(q.url));lista=nueva;idx=0;on=false;muestra?.(`${lista.length} archivo(s) locales listos`);return true;
 }
 return {EM,get on(){return on},get em(){return 0},get tema(){return tema},get disponibles(){return lista.length},cargarArchivos,prender(v=true){if(!v){on=false;cancelar();return}if(on&&mp3)return;on=true;siguiente()},cambiar(){if(on)siguiente()},guion:()=>"",cerrar(){on=false;cancelar();lista.forEach(q=>revocarURL(q.url));lista=[]}};
}
