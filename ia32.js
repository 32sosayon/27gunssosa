(()=>{
const artist=document.currentScript.dataset.artist, own=artist==='32sosayon'
const [tag,color,name]=own?['32','#65f4ff','Órbita']:artist==='27gunssosa'?['27','#ffc468','Chispa']:['509','#dd99ff','Eco']
const clips=[...document.querySelectorAll('[data-clip]')]
const host=document.createElement('div')
host.style.cssText='position:fixed;z-index:2147483600;bottom:16%;right:14px;pointer-events:auto'
document.body.append(host)
const root=host.attachShadow({mode:'open'}), $=id=>root.getElementById(id)
root.innerHTML=`<style>
:host{--c:${color};font:14px system-ui;color:white}
button,input{font:inherit;color:white;padding:10px;border:0;border-radius:13px;background:#263046;cursor:pointer}
button:hover,button:focus-visible{outline:2px solid var(--c)}
#pet{touch-action:none;background:none;padding:0;width:68px;height:80px;cursor:grab}
svg{filter:drop-shadow(0 4px 6px #0009);animation:bob 3s ease-in-out infinite}
@keyframes bob{50%{transform:translateY(-5px) rotate(4deg)}}
@media(prefers-reduced-motion:reduce){svg{animation:none}}
section{position:fixed;box-sizing:border-box;width:min(330px,94vw);max-height:72dvh;overflow:auto;background:#0c1020fa;padding:16px;border-radius:22px;border:1px solid var(--c);box-shadow:0 12px 40px #0008}
b{color:var(--c)}p{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.45}
nav,form{display:flex;flex-wrap:wrap;gap:5px;margin:10px 0}
input{min-width:0;flex:1;background:#171e31;cursor:text}
#send,#play{background:var(--c);color:#091124;font-weight:bold}
#close{float:right}small{display:block;color:#bac6db}
#list button{display:block;width:100%;margin:5px 0;text-align:left}
</style>
<button id="pet" aria-label="Abrir IA 32, ${name}" aria-expanded="false"><svg viewBox="0 0 80 94" aria-hidden="true">
<ellipse cx="40" cy="48" rx="37" ry="14" fill="none" stroke="${color}" stroke-width="2" transform="rotate(-22 40 48)"/>
<path d="M17 79Q13 52 40 50Q67 52 63 79L51 85H29Z" fill="${color}"/>
<path d="M10 39Q9 7 40 7Q71 7 70 39L65 54Q40 65 15 54Z" fill="#182236" stroke="${color}" stroke-width="3"/>
<rect x="15" y="23" width="50" height="28" rx="14" fill="#060817"/>
<path stroke="${color}" stroke-linecap="round" stroke-width="5" d="M29 33v7m22-7v7"/>
${own?'<ellipse cx="40" cy="10" rx="21" ry="5" stroke="white" fill="none"/>':tag==='27'?'<path d="M13 23L9 4L28 14L40 1L53 14L71 4L67 23Z" fill="#ffc468"/>':'<path d="M8 44V33A32 32 0 0 1 72 33V44" stroke="#dd99ff" stroke-width="8" fill="none"/>'}
<text x="40" y="76" text-anchor="middle" font-weight="900">${tag}</text></svg></button>
<section id="panel" hidden><button id="close" aria-label="Cerrar">×</button><b>${name} · ${artist}</b>
<p id="msg" role="status"></p><form id="form"><input id="q" aria-label="Mensaje" maxlength="350" placeholder="Hablemos de lo que quieras"><button id="send">Enviar</button></form>
<nav><button id="play">▶ Radio</button><button id="show">Show automático</button><button id="new">Estrenos</button><button id="voice">Voz apagada</button></nav>
<div id="list"></div><nav><button id="install">Instalar</button><button id="alerts">Avisos</button><button id="model">Guardar Qwen</button></nav><small id="status">Chat local · Primera descarga de varios cientos de MB con tu confirmación.</small></section>`
const panel=$('panel'),pet=$('pet'),status=$('status')
let voice=false,drag,moved=false,promptEvent,worker,busy=false,history=[],pending='',timer
function say(s){$('msg').textContent=s;if(voice&&'speechSynthesis'in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(s);u.lang='es-CL';speechSynthesis.speak(u)}}
say(own?'¿Volamos por Bahía 32 con Sube el pulso?':'¿Qué te tinca escuchar de '+artist+'? Toca Radio para elegir.')
function place(x,y){
 const a=Math.max(0,Math.min(innerWidth-68,x)),b=Math.max(0,Math.min(innerHeight-80,y))
 Object.assign(host.style,{left:a+'px',top:b+'px',bottom:'auto',right:'auto'})
 panel.style.left=Math.max(2,Math.min(innerWidth-panel.offsetWidth-6,a-125))+'px'
 panel.style.top=Math.max(3,Math.min(innerHeight-panel.offsetHeight-6,b-panel.offsetHeight))+'px'
}
function align(){const r=host.getBoundingClientRect();place(r.left,r.top)}
new ResizeObserver(align).observe(panel);addEventListener('resize',align)
for(const evt of ['keydown','keyup','pointerdown','click','touchstart','wheel'])host.addEventListener(evt,e=>e.stopPropagation())
pet.onpointerdown=e=>{pet.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,host.offsetLeft,host.offsetTop];moved=false}
pet.onpointermove=e=>{if(!drag)return;const [x,y,a,b]=drag,dx=e.clientX-x,dy=e.clientY-y;if(Math.hypot(dx,dy)>5)moved=true;if(moved)place(a+dx,b+dy)}
pet.onpointerup=pet.onpointercancel=()=>{drag=null}
function open(on){panel.hidden=!on;pet.setAttribute('aria-expanded',String(on));align()}
pet.onclick=e=>{if(!moved||!e.detail)open(panel.hidden);moved=false}
$('close').onclick=()=>open(false)
$('voice').onclick=()=>{voice=!voice;$('voice').textContent=voice?'Silenciar':'Voz apagada';if(voice)say($('msg').textContent);else window.speechSynthesis?.cancel()}
function play(c){
 open(false)
 if(c)c.click()
 else if(own)document.dispatchEvent(new Event('ia32-track'))
}
$('play').onclick=()=>{
 if(own)return play()
 $('list').replaceChildren()
 for(const c of clips){const b=document.createElement('button');b.textContent='▶ '+c.dataset.title;b.onclick=()=>play(c);$('list').append(b)}
}
$('new').onclick=()=>window.open((own?'https://www.youtube.com/@32sosayon':'https://www.youtube.com/channel/'+(tag==='27'?'UCnF3K1g7vj-qCGYUXjaDjMA':'UCQ1ekUNc2GBatyjxV-8K5ZA'))+'/videos','_blank','noopener')
const stage=document.createElement('div')
stage.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:9990'
document.body.append(stage)
function scene(i){
 const hues=own?[185,273,322]:tag==='27'?[35,12,217]:[272,330,199]
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 stage.animate([{boxShadow:'inset 0 0 0 transparent'},{boxShadow:'inset 0 0 12vmin hsl('+hues[i%3]+' 95% 55% / .48)'},{boxShadow:'inset 0 0 0 transparent'}],5500)
}
$('show').onclick=()=>{
 if(timer){clearInterval(timer);timer=null;$('show').textContent='Show automático';return}
 let i=0;play(clips[Math.floor(Math.random()*clips.length)])
 scene(i++);timer=setInterval(()=>{if(!document.hidden)scene(i++)},6000)
 $('show').textContent='Detener luces'
}
document.addEventListener('ia32-scene',e=>scene(Number(e.detail)||0))
addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e})
$('install').onclick=async()=>{if(!promptEvent){status.textContent='En el menú del navegador busca Instalar aplicación o Añadir a inicio si está disponible.';return}await promptEvent.prompt();promptEvent=null}
const sw=navigator.serviceWorker?.register('./ia32-sw.js').catch(()=>null)
$('alerts').onclick=async()=>{
 if(!sw||!('Notification'in window)){status.textContent='Avisos no disponibles aquí.';return}
 const permission=await Notification.requestPermission()
 status.textContent=permission==='granted'&&await sw?'Permiso concedido. Falta conectar el servicio de envíos.':'Avisos desactivados.'
}
const oferta=document.createElement('details')
oferta.innerHTML='<summary style="cursor:pointer;padding:10px 0">Cotizar con 32sosayon</summary><label>Servicio <select id="serv32" style="max-width:100%"><option>Desarrollo de apps</option><option>Bases de datos</option><option>Integración de IA local</option><option>Páginas web y juegos 3D</option><option>Patrocinar un concierto</option></select></label><textarea id="brief32" rows="3" maxlength="600" style="width:100%;box-sizing:border-box" aria-label="Proyecto y plazo" placeholder="¿Qué necesitas y para cuándo? Sin claves ni datos privados."></textarea><button type="button" id="share32">Compartir solicitud</button><button type="button" id="copy32">Copiar</button><small role="status" id="result32">Elige el destinatario al compartir. No se envía automáticamente.</small>'
panel.append(oferta)
function pedido32(){
 const idea=$('brief32').value.trim()
 if(!idea){$('brief32').focus();$('result32').textContent='Describe tu proyecto primero.';return ''}
 return 'Cotización para 32sosayon · '+$('serv32').value+' · '+artist+'\n'+idea
}
$('share32').hidden=!navigator.share
$('share32').onclick=async()=>{
 const text=pedido32();if(!text)return
 try{await navigator.share({text})}catch(e){if(e.name!=='AbortError')$('result32').textContent='Prueba con Copiar.'}
}
$('copy32').onclick=async()=>{
 const text=pedido32();if(!text)return
 try{await navigator.clipboard.writeText(text);$('result32').textContent='Solicitud copiada. Falta enviarla.'}
 catch{$('result32').textContent=text}
}
let guard32
function vigilar32(){clearTimeout(guard32);guard32=setTimeout(()=>{if(busy)fail()},180000)}
let cola32='',precarga32=false
function pedir32(){try{return localStorage.getItem('ia32-modelo-v1')}catch{return null}}
function permiso32(v){try{localStorage.setItem('ia32-modelo-v1',v)}catch{}}
async function preparar32(){
 const red=navigator.connection
 if(worker||busy||document.hidden||pedir32()==='off'||red?.saveData||/2g|3g/.test(red?.effectiveType||''))return
 if(!['wifi','ethernet'].includes(red?.type)||navigator.deviceMemory<4)return
 try{const e=await navigator.storage?.estimate?.();if(e&&e.quota-e.usage<850000000)return}catch{}
 if(!worker&&!busy&&!document.hidden&&pedir32()!=='off')ask('',true)
}
const reposo32=()=>window.requestIdleCallback?window.requestIdleCallback(preparar32,{timeout:8000}):setTimeout(preparar32,3500)
if(document.readyState==='complete')reposo32();else addEventListener('load',reposo32,{once:true})
function ask(t,auto=false){
 if(busy)return
 pending=t
 if(!worker){
 if(!auto&&!confirm('Preparar Qwen local. Si no está en caché, la descarga ocupa varios cientos de MB. ¿Continuar?')){if(t)$('q').value=t;return}
 precarga32=!t
 if(precarga32)$('model').textContent='Cancelar carga'
 navigator.storage?.persist?.().catch(()=>{})
 try{worker=new Worker('./ia32-chat.js',{type:'module'})}catch{return fail()}
 const actual=worker
 worker.onerror=()=>{if(worker===actual)fail()}
 worker.onmessage=({data})=>{
 if(worker!==actual)return
 if(data.error)return fail()
 if(data.status)vigilar32();else clearTimeout(guard32)
 if(data.status){status.textContent=(cola32?'Pregunta en espera · ':'')+data.status;return}
 busy=false;precarga32=false;permiso32('ok');$('model').textContent='Qwen listo';status.textContent='Qwen local listo'
 if(cola32){const next=cola32;cola32='';ask(next);return}
 if(data.answer){history.push({role:'user',content:pending},{role:'assistant',content:data.answer});history=history.slice(-6);say(data.answer)}
 }
 }
 busy=true;status.textContent='Preparando Qwen…'
 vigilar32();try{worker.postMessage({artist,t,history})}catch{fail()}
}
function fail(){clearTimeout(guard32);precarga32=false;$('model').textContent='Preparar Qwen';if(cola32){pending=cola32;cola32=''};if(pending&&!$('q').value)$('q').value=pending;worker?.terminate();worker=null;busy=false;status.textContent='No se pudo cargar o ejecutar Qwen. Reintenta con conexión y memoria disponible.'}
$('model').onclick=()=>{if(precarga32){permiso32('off');fail();status.textContent='Precarga cancelada';return}if(!worker)ask("")}
if(new URLSearchParams(location.search).get('ia32')==='radio'){open(true);if(!own)$('play').click()}
function chat(t){
 open(true)
 if(/^(cotizar|servicios|presupuesto|patrocinio)\b/i.test(t)){oferta.open=true;oferta.scrollIntoView({block:'nearest'});return}
 if(precarga32&&!cola32){cola32=t;status.textContent='Pregunta guardada hasta que Qwen esté listo';return}
 if(busy){status.textContent='Espera a que termine la respuesta actual.';return}
 if(/^(hola|buenas|hola buenas|qué haces?|que haces?)[!?. ]*$/i.test(t.replace(/^¿/,'')))return say('¡Buenas! Soy '+name+'. ¿Cómo va tu día? Podemos conversar o escuchar a '+artist+'.')
 if(/^(radio|música|musica)$/.test(t.toLowerCase()))return $('play').click()
 if(own&&/^(crea|trae|tráeme|genera|invoca)\b/i.test(t)&&/auto|flota|portal|civiliza|ciudad|nave|deportivo|ferrari/i.test(t)){document.dispatchEvent(new CustomEvent('ia32-command',{detail:t}));open(false);return}
 ask(t)
}
document.addEventListener('ia32-talk',e=>chat(e.detail))
$('form').onsubmit=e=>{e.preventDefault();const t=$('q').value.trim();if(t&&(!busy||(precarga32&&!cola32))){$('q').value='';chat(t)}}
})()