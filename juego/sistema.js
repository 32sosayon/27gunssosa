import {tarjetasRed32} from './redes-telefono32.mjs'
// Telefono y computador del juego. Las mismas aplicaciones sirven en los dos.
const CATALOGO=Object.freeze([Object.freeze({id:'serp',nombre:'Serpiente',tipo:'Integrado · sin descarga'})]);
export function bibliotecaTelefono(so,storage){
  const zona=so==='27 OS'?'27':so==='509 OS'?'509':'32', clave='motor32.telefono.biblioteca.v1.'+zona;
  const permitidos=new Set(CATALOGO.map(x=>x.id)),instalados=new Set();let activo=null;
  try{const a=JSON.parse(storage?.getItem(clave)||'[]');if(Array.isArray(a))for(const id of a)if(permitidos.has(id))instalados.add(id)}catch{}
  function guardar(){try{storage?.setItem(clave,JSON.stringify([...instalados]))}catch{}}
  return {
    listado:()=>CATALOGO.map(j=>({...j,instalado:instalados.has(j.id)})),get activo(){return activo},
    instalar(id){if(!permitidos.has(id)||instalados.has(id))return false;instalados.add(id);guardar();return true},
    quitar(id){if(id===activo||!instalados.delete(id))return false;guardar();return true},
    abrir(id){if(activo!==null||!instalados.has(id))return false;activo=id;return true},cerrar(){activo=null}
  };
}
export function crearSistema(api) {
  const TE = api.tema || {}, SO = TE.so || 'SOSAYON OS'
  // WebView sin replaceChildren. Limitar la compatibilidad a las vistas del teléfono y PC.
  function reemplazar32(nodo,...hijos){
    if(typeof nodo.replaceChildren==='function')return nodo.replaceChildren(...hijos)
    nodo.textContent=''
    if(hijos.length)nodo.append(...hijos)
  }
  let bibStorage; try{bibStorage=localStorage}catch{};const bib=bibliotecaTelefono(SO,bibStorage);let bibActivo=null;function cerrarBib(){bibActivo=null;bib.cerrar()}
  const D = document, el = (t, p = {}, ...h) => { const e = D.createElement(t); for (const k in p) k === 'st' ? e.style.cssText = p[k] : k.startsWith('on') ? e[k] = p[k] : k in e ? e[k] = p[k] : e.setAttribute(k, p[k]); e.append(...h.filter(x => x != null)); return e }
  D.head.append(el('style', { textContent: `
  #tel{position:fixed;right:max(18px,4vw);bottom:18px;width:min(312px,calc(100vw - 24px));height:min(640px,calc(100vh - 36px));background:#050608;border-radius:44px;padding:11px;box-sizing:border-box;box-shadow:0 0 0 2px #3a3d44,0 30px 80px #000c;z-index:20;transition:transform .35s cubic-bezier(.2,.9,.3,1);font:15px/1.4 system-ui,sans-serif;color:#f4f5f7}
  #tel[hidden]{display:block!important;transform:translateY(calc(100% + 60px));visibility:hidden;transition:transform .3s,visibility 0s .3s}
  .pant{height:100%;border-radius:34px;overflow:hidden;display:flex;flex-direction:column;background:linear-gradient(170deg,#1d2b53,#7e2553 55%,#f2915a);position:relative}.bar{display:flex;justify-content:space-between;padding:10px 24px 6px;font-weight:650;font-size:13px}.isla{position:absolute;top:9px;left:50%;width:78px;height:22px;margin-left:-39px;background:#000;border-radius:14px}
  .rej{overflow:auto;min-height:0;display:grid;grid-template-columns:repeat(4,1fr);gap:16px 8px;padding:22px 16px}.ico{all:unset;cursor:pointer;display:grid;justify-items:center;gap:5px;font-size:11.5px;text-align:center}.ico i{width:52px;height:52px;border-radius:14px;display:grid;place-items:center;font:800 21px system-ui;color:#fff;box-shadow:0 4px 10px #0004}.ico svg{width:28px;height:28px;fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.ico:focus-visible i{outline:3px solid #fff}
  .app{flex:1;min-height:0;display:flex;flex-direction:column;background:#0f1115}.cab{display:flex;align-items:center;gap:8px;padding:6px 12px 8px;font-weight:700;font-size:17px}.cue{flex:1;min-height:0;overflow:auto;padding:0 14px 18px;display:grid;gap:10px;align-content:start}
  .cue button,.cab button,.cue .b{font:600 14px system-ui;min-height:44px;padding:8px 14px;border:0;border-radius:12px;background:#23262e;color:#f4f5f7;cursor:pointer;text-align:left}.cue button[aria-pressed=true]{background:#ffba78;color:#1c0d04}.cue input,.cue textarea{font:16px system-ui;width:100%;box-sizing:border-box;min-height:44px;padding:9px 12px;border-radius:12px;border:1px solid #3a3e48;background:#181b21;color:#fff}.cue p{margin:0}.gr{font-size:44px;font-weight:250;line-height:1.1}.mut{color:#a9afbb;font-size:12.5px}.fil{display:flex;gap:8px;flex-wrap:wrap}.fil>*{flex:1 1 auto}.cue canvas,.cue img{position:static!important;width:100%!important;height:auto!important;border-radius:14px;display:block;background:#14171d}
  .avisoDirectoTel32{flex:0 0 auto;margin:8px 12px 3px;padding:9px 12px;min-height:44px;border:1px solid #bca5ff70;border-radius:12px;color:#f9f5ff;background:#35245ee8;text-align:left;cursor:pointer;display:grid;gap:2px;font:650 12px system-ui}.avisoDirectoTel32 small{font:400 11px system-ui;color:#d6c8ff}
  .cas{height:26px;display:grid;place-items:center;background:#0000;border:0;cursor:pointer;width:100%}.cas:before{content:"";width:110px;height:5px;border-radius:3px;background:#ffffffc8}
  #pcx{position:fixed;inset:0;z-index:19;background:#030406;display:grid;place-items:center;font:14px/1.4 system-ui,sans-serif;color:#eef0f4}#pcx .mon{position:relative;width:min(1500px,100vw);height:min(860px,100vh);overflow:hidden;background:radial-gradient(circle at 70% 20%,#5a2a6b,#131a3a 55%,#070a16)}#pcx .esc{position:absolute;inset:0 0 50px;padding:18px;display:grid;grid-auto-flow:column;grid-template-rows:repeat(auto-fill,92px);grid-auto-columns:92px;gap:8px;align-content:start}
  #pcx .tar{position:absolute;left:0;right:0;bottom:0;height:50px;background:#0b0e18e8;display:flex;align-items:center;gap:8px;padding:0 12px}#pcx .tar button{font:600 13px system-ui;min-height:36px;padding:0 14px;border:0;border-radius:8px;background:#ffffff14;color:#fff;cursor:pointer}#pcx .ven{position:absolute;width:min(560px,94vw);height:min(500px,74vh);background:#0f1115;border:1px solid #333845;border-radius:12px;display:flex;flex-direction:column;box-shadow:0 20px 60px #000a;overflow:hidden}#pcx .ven.g{width:min(1100px,96vw);height:min(700px,84vh)}#pcx .tit{display:flex;justify-content:space-between;align-items:center;padding:4px 6px 4px 14px;background:#1a1e28;cursor:move;touch-action:none;font-weight:650}#pcx .tit button{all:unset;cursor:pointer;width:40px;height:34px;text-align:center;font-size:18px}#pcx .ven .cue{padding-top:12px}#pcx iframe{border:0;width:100%;height:100%;background:#fff}
  @media(prefers-reduced-motion:reduce){#tel{transition:none}}` + (TE.css || '') }))
  const SVG = { estudio32:'<path d="M3 10v4m4-9v14m5-17v20m5-16v12m4-8v4"/>', concierto32:'<path d="M3 20V4m18 16V4M6 16l3-8 3 11 3-11 3 8"/><path d="M2 21h20"/>',youtube:'<rect x="3" y="6" width="18" height="12" rx="3"/><path d="M10 9v6l5-3z"/>',instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r="1"/>',tiktok:'<path d="M14 4v11a4 4 0 1 1-4-4m4-7c1 4 3 5 6 5"/>', mapa: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"/>', clima: '<path d="M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 9.500 4.300 4.300 0 0 0 7 18z"/>', foto: '<path d="M4 7h3l2-2h6l2 2h3v12H4z"/><circle cx="12" cy="13" r="3.500"/>', radio: '<path d="M4 9h16v10H4zM7 9l9-5"/><circle cx="9" cy="14" r="2.500"/><path d="M14 13h3M14 16h3"/>', ropa: '<path d="m8 4-5 3 2 4 2-1v10h10V10l2 1 2-4-5-3a4 4 0 0 1-8 0z"/>', globo: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c5 5 5 12 0 17M12 3.500c-5 5-5 12 0 17"/>', auto: '<path d="M4 16v-4l2-5h12l2 5v4zM4 12h16"/><circle cx="7.500" cy="16.500" r="1.800"/><circle cx="16.500" cy="16.500" r="1.800"/>', nota: '<path d="M6 3h9l4 4v14H6zM9 11h7M9 15h7"/>', aj: '<circle cx="12" cy="12" r="3.200"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M18.400 5.600l-2.100 2.100M7.700 16.300l-2.100 2.100"/>', casa: '<path d="m3 11 9-7 9 7M6 9v11h12V9"/>', term: '<path d="m5 7 5 5-5 5M12 18h7"/>', web: '<path d="M3 5h18v14H3zM3 9h18"/>', cohete: '<path d="M12 3c4 3 5 7 4 12H8C7 10 8 6 12 3zM8 13l-3 4 3-.5M16 13l3 4-3-.5M10.500 18l1.500 3 1.500-3"/><circle cx="12" cy="9.500" r="1.500"/>', trucos: '<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17" r="2"/>', armas: '<path d="M3 8h15v4h-7l-1 3H8l-2 4H3l2-6H3z"/>', autos: '<path d="M4 16v-4l2-5h12l2 5v4zM4 12h16"/><circle cx="7.500" cy="16.500" r="1.800"/><circle cx="16.500" cy="16.500" r="1.800"/>', mar: '<path d="M3 9c3-3 5 2 8-1s5 2 10-1M3 14c3-3 5 2 8-1s5 2 10-1M3 19c3-3 5 2 8-1s5 2 10-1"/>', serp: '<path d="M5 18h9a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h9"/>', info: '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5M12 8v.1"/>' }
  const texto = (t, c = '') => el('p', { className: c, textContent: t }), boton = (t, f, p) => { const b = el('button', { type: 'button', textContent: t, onclick: f }); if (p != null) b.setAttribute('aria-pressed', p); return b }
  SVG.bienestar32='<path d="M12 20S3 15 3 8a4 4 0 0 1 9-1 4 4 0 0 1 9 1c0 7-9 12-9 12zM7 12h3l1-2 2 4 1-2h3"/>';SVG.aspecto32='<path d="M6 5h12v14H6zM9 8h6M9 12h6M9 16h6"/>';SVG.portadas32='<path d="M3 4h18v16H3zM3 16l6-6 4 4 3-2 5 5"/>'; SVG.guia='<path d="M4 5h16v13H8l-4 3zM8 9h8M8 13h5"/>'; SVG.biblioteca='<path d="M4 6h16v13H4zM8 10h8M8 14h8M4 3h16"/>';
  function mostrarRed32(red,q){
    const p=tarjetasRed32(SO,red,location.pathname);
    if(!p)return q.append(texto('No hay perfil asociado a esta edición.'));
    q.append(texto(p.texto));
    for(const x of p.links){
      const opts=x.externo?{href:x.href,target:'_blank',rel:'noopener noreferrer',referrerPolicy:'no-referrer',textContent:x.texto+' ↗ (sitio externo)'}:{href:x.href,textContent:x.texto};
      q.append(el('p',{},el('a',opts)));
    }
  }
  let vistaSalud32=0;
  SVG.hogar32='<path d="M3 11l9-7 9 7M6 10v10h12V10M12 20v-6M14 12c4-4 5 0 3 2-2 1-3 0-3-2"/>';
  function estudio32(q){
    const clave='estudio32:'+document.title
    const opciones=['Ritmos','Voz','Video']
    let fav='Ritmos',url,salidaToma,media,rec,ctx,fin,activo=true
    try{const f=localStorage.getItem(clave);if(opciones.includes(f))fav=f}catch{}
    const nota=texto('Elige una herramienta o escribe qué quieres crear.')
    nota.role='status'
    const campo=el('input',{placeholder:'Ej. grabar voz',maxLength:100})
    const zona=el('div')
    function liberar(stream){
      stream?.getTracks().forEach(t=>{t.onended=null;t.stop()})
      if(media===stream)media=null
    }
    function solicitarFin(r,stream){
      clearTimeout(fin)
      try{
        // Un toque o temporizador tardío no debe validar una captura ya interrumpida.
        if(r&&r.state!=='inactive'){
          if(rec===r)finSolicitado=true
          r.stop()
        }
      }
      finally{liberar(stream)}
      if(r&&rec===r)fin=setTimeout(()=>{if(rec===r)r.onerror()},5000)
    }
    function detenerCaptura(){
      const r=rec,stream=media;rec=null;finSolicitado=false
      try{solicitarFin(r,stream)}catch{}
    }
    function descartarToma(){
      // Revocar la URL por sí solo no detiene un reproductor que ya cargó la toma.
      const reproductor=salidaToma?.querySelector('audio,video')
      if(reproductor){
        reproductor.pause()
        reproductor.removeAttribute('src')
        reproductor.load()
      }
      if(salidaToma)reemplazar32(salidaToma)
      salidaToma=null
      if(url)URL.revokeObjectURL(url)
      url=null
    }
    function limpiar(){
      detenerCaptura()
      descartarToma()
      ctx?.close().catch(()=>{});ctx=null
    }
    let version=0,intento=0,finSolicitado=false,restaurarControles=()=>{}
    function cerrar(){
      activo=false;version++;limpiar();obs.disconnect()
      document.removeEventListener('visibilitychange',ocultar)
      window.removeEventListener('pagehide',alSalir)
    }
    function pausar(){
      // Nunca reanudar la captura automáticamente. Conservar solo la toma ya terminada en RAM.
      intento++
      // Una toma ya detenida puede entregar sus datos después de ocultar la página.
      // Las pistas ya se cerraron al solicitar ese final.
      if(!finSolicitado||rec?.state!=='inactive')detenerCaptura()
      restaurarControles()
      nota.textContent=url?'Captura detenida por privacidad. Tu toma anterior sigue disponible.':'Sesión detenida por privacidad.'
    }
    function ocultar(){if(document.hidden)pausar()}
    function alSalir(e){
      if(e.persisted && q.isConnected && !tel.hidden)pausar()
      else cerrar()
    }
    const obs=new MutationObserver(()=>{if(!q.isConnected||tel.hidden)cerrar()})
    obs.observe(tel,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']})
    document.addEventListener('visibilitychange',ocultar)
    window.addEventListener('pagehide',alSalir)
    function elegir(tipo){
      fav=tipo;const v=++version;limpiar();restaurarControles=()=>{};reemplazar32(zona)
      try{localStorage.setItem(clave,tipo)}catch{}
      nota.textContent=tipo+' · Se abrirá primero la próxima vez.'
      if(tipo==='Ritmos'){
        zona.append(texto('Sin ritmos de sustitución. Abre Radio para elegir una grabación autorizada.'));
        return
      }
      const video=tipo==='Video'
      const inicio=boton('Grabar hasta 30 s',async()=>{
        if(inicio.disabled||!activo||v!==version||!q.isConnected||tel.hidden||document.hidden)return
        if(window.isSecureContext===false){
          nota.textContent='Para grabar, abre Estudio IA32 desde una dirección HTTPS.'
          return
        }
        if(!window.MediaRecorder||typeof navigator.mediaDevices?.getUserMedia!=='function'){
          nota.textContent='Este navegador no admite grabación en Estudio IA32.'
          return
        }
        salida.querySelector('audio,video')?.pause()
        const id=++intento
        inicio.disabled=true;stop.disabled=false
        nota.textContent='Esperando permiso del navegador…'
        try{
          const stream=await navigator.mediaDevices.getUserMedia({audio:true,video:video?{width:{ideal:640},height:{ideal:360}}:false})
          if(!activo||v!==version||id!==intento||!q.isConnected||tel.hidden||document.hidden){liberar(stream);return}
          media=stream
          const r=rec=new MediaRecorder(stream),partes=[]
          r.ondataavailable=e=>{if(e.data.size)partes.push(e.data)}
          const fallo=()=>{
            if(rec!==r)return
            detenerCaptura()
            if(!activo||v!==version)return
            stop.disabled=true;inicio.disabled=false
            nota.textContent='Grabación interrumpida. Revisa permisos y dispositivo.'
          }
          const terminar=()=>{
            if(rec!==r)return
            stop.disabled=true
            try{solicitarFin(r,stream)}catch{fallo()}
          }
          // Si el sistema revoca una pista, cerrar también la otra sin reemplazar la toma anterior.
          const pistas=stream.getTracks()
          if(pistas.some(t=>t.readyState==='ended')){fallo();return}
          for(const pista of pistas)pista.onended=()=>{if(!finSolicitado)fallo()}
          r.onerror=fallo
          r.onstop=()=>{
            liberar(stream)
            if(!activo||v!==version||rec!==r)return
            // El grabador puede detenerse antes de que la pista notifique el corte.
            if(!finSolicitado){fallo();return}
            rec=null;finSolicitado=false;clearTimeout(fin);stop.disabled=true;inicio.disabled=false
            if(!partes.length){nota.textContent='No se capturó audio o video.';return}
            const mime=r.mimeType||partes[0].type||''
            const formato=mime.split(';')[0].trim().toLowerCase()
            const ext=({'audio/mp4':'m4a','video/mp4':'mp4','audio/ogg':'ogg','video/ogg':'ogv','audio/webm':'webm','video/webm':'webm','audio/wav':'wav','audio/mpeg':'mp3'})[formato]||'bin'
            const nuevaURL=URL.createObjectURL(new Blob(partes,{type:mime}))
            descartarToma()
            url=nuevaURL;salidaToma=salida
            reemplazar32(salida,el(video?'video':'audio',{controls:true,src:url,st:'width:100%'}),el('a',{href:url,download:'IA32.'+ext,textContent:'Guardar toma'}))
            nota.textContent='Guarda la toma antes de salir o grabar otra.'
          }
          r.start();stop.disabled=false;nota.textContent='Grabando en este dispositivo…'
          fin=setTimeout(terminar,30000)
        }catch(error){
          if(!activo||v!==version||id!==intento)return
          detenerCaptura();stop.disabled=true;inicio.disabled=false
          switch(error?.name){
            case 'NotAllowedError':
              nota.textContent='Grabación no autorizada. Revisa los permisos de este sitio en el navegador.'
              break
            case 'NotFoundError':
              nota.textContent=video?'No se encontró micrófono o cámara.':'No se encontró un micrófono.'
              break
            case 'NotReadableError':
              nota.textContent='El dispositivo de captura no está disponible. Cierra otras apps que lo estén usando y reintenta.'
              break
            default:
              nota.textContent='No se pudo iniciar la captura. Revisa la compatibilidad del navegador.'
          }
        }
      })
      const stop=boton('Detener',()=>{
        if(stop.disabled)return
        stop.disabled=true
        if(!rec){
          intento++
          inicio.disabled=false
          nota.textContent='Solicitud de grabación cancelada.'
          return
        }
        try{solicitarFin(rec,media)}
        catch{detenerCaptura();inicio.disabled=false;nota.textContent='Grabación interrumpida.'}
      }),salida=el('div')
      restaurarControles=()=>{
        inicio.disabled=!!rec;stop.disabled=true
        salida.querySelector('audio,video')?.pause()
      }
      stop.disabled=true;zona.append(inicio,stop,salida)
    }
    q.append(campo,boton('Abrir',()=>{
      const t=campo.value.toLowerCase()
      if(/video|vídeo|clip|cámara/.test(t))elegir('Video')
      else if(/voz|micro|grab|cantar/.test(t))elegir('Voz')
      else if(/ritmo|beat|música|musica|base/.test(t))elegir('Ritmos')
      else nota.textContent='Prueba con ritmo, voz o video.'
    }),...opciones.map(t=>boton(t,()=>elegir(t))),nota,zona)
    elegir(fav)
  }
  const APPS = {
    estudio32:{interna:true,n:'Estudio IA32',c:'#0c8079',f:estudio32},
    concierto32:{n:'Siete mareas',c:'#6d28d9',f(q,re){
      const k=api.concierto;if(!k)return q.append(texto('Concierto no disponible.'));
      const e=k.estado();
      const etiqueta=texto('En directo · '+e.movimiento);etiqueta.dataset.directo32='1';
      q.append(etiqueta,texto('Escenario visual · sin pista autorizada todavía','mut'));
      q.append(boton(e.activo?'Volver al escenario':'Unirme al concierto',()=>{if(!k.entrar())re()}));
      if(e.activo)q.append(boton('Salir del concierto',()=>{k.salir();re()}));
      if(!e.puede&&!e.activo)q.append(texto('Disponible en tierra, en modo libre.','mut'));
      q.append(boton(e.auto?'Entrada automática al abrir: sí':'Entrada automática al abrir: no',()=>{k.activarAuto(!e.auto);re()},e.auto),
        texto('Si activas la entrada automática, abrir el teléfono te incorpora una vez por sesión.','mut'));
    }},
    hogar32:{n:'Hogar y huerto',c:'#436f47',f(q,re){
      if(!api.hogar)return q.append(texto('Hogar no disponible.'));
      const t=api.hogar,e=t.estado(),r=texto('','mut');r.setAttribute('role','status');
      const accion=fn=>{const a=fn();if(a.ok)re();else r.textContent=a.m};
      q.append(texto(e.nombre+' · '+e.punto),texto('Acércate a esta zona existente a pie. Fichas y turnos de videojuego, no indicaciones reales de salud, cocina ni cultivo.','mut'));
      q.append(texto('Saciedad '+e.saciedad+' / 100 · Hidratación '+e.hidratacion+' / 100 · Descanso '+e.descanso+' / 100'));
      q.append(texto('Créditos ficticios '+e.dinero+' · agua '+e.agua+' · energía '+e.energia+' · semillas '+e.semilla+' · verduras '+e.verdura+' · hierbas '+e.hierba+' · comidas '+e.comida));
      const a=e.higiene;q.append(texto('Servicios virtuales del hogar (sin baño modelado aún).','mut'),boton(a.activa?'Desactivar aseo virtual':'Activar aseo virtual',()=>accion(()=>t.activarHigiene(!a.activa))));
      if(a.activa){const cuidado=['Pendiente','Necesita cuidado','Casi limpio','Limpio'],bano=['Sin pendiente','Leve','Pendiente','Conviene atender'];
        q.append(texto('Aseo '+cuidado[a.cuerpo]+' · Manos '+cuidado[a.manos]+' · Baño '+bano[a.bano]),
          boton('Usar baño virtual',()=>accion(()=>t.aseo('bano'))),boton('Lavar manos (1 ficha)',()=>accion(()=>t.aseo('manos'))),boton('Ducha virtual (2 fichas)',()=>accion(()=>t.aseo('ducha'))));}
      const aspecto=api.cosmetica32?.estado();if(aspecto){q.append(texto('Polvo vestuario '+aspecto.polvoRopa+'/4 · vehículo '+aspecto.polvoAuto+'/4'),boton('Lavar ropa (1 ficha)',()=>accion(()=>t.lavarObjeto('ropa'))),boton('Limpiar auto cerca y detenido (2 fichas)',()=>accion(()=>t.lavarObjeto('auto'))))}
      q.append(boton('Preparar comida de juego',()=>accion(t.cocinar)),boton('Comer',()=>accion(t.comer)),boton('Beber',()=>accion(t.beber)),boton('Descansar',()=>accion(t.reposar)));
      for(const [i,m] of e.macetas.entries()){
        q.append(texto('Maceta '+(i+1)+': '+(m?m.n+' · '+m.crecimiento+'/'+m.total+(m.agua?' · regada':''):'vacía')));
        if(!m){q.append(boton('Plantar verduras',()=>accion(()=>t.plantar(i,'verduras'))),boton('Plantar hierbas culinarias',()=>accion(()=>t.plantar(i,'hierbas'))))}
        else if(m.listo)q.append(boton('Cosechar',()=>accion(()=>t.cosechar(i))));
        else q.append(boton('Regar una ficha',()=>accion(()=>t.regar(i))));
      }
      q.append(texto('Turno '+e.turno),boton('Avanzar turno con luz',()=>accion(()=>t.turno(true))),boton('Avanzar turno sin luz',()=>accion(()=>t.turno(false))));
      for(const k of ['agua','energia','semilla'])q.append(boton('Canjear '+k,()=>accion(()=>t.comprar(k))));
      for(const k of ['verdura','hierba'])q.append(boton('Intercambiar '+k,()=>accion(()=>t.vender(k))));
      q.append(r)
    }},

    bienestar32:{n:'Bienestar',c:'#426d72',f(q,re){
      const x=api.salud32;if(!x)return q.append(texto('No disponible.'));const e=x.estado(),marca=++vistaSalud32;
      q.append(texto('Ficción del juego. No son mediciones, diagnósticos ni recomendaciones médicas.'),texto('Datos de tu personaje solo en este navegador; no ingreses información de salud real.','mut'),
        boton(e.habilitado?'Desactivar y limpiar estados':'Activar simulación ficticia',()=>{x.activar(!e.habilitado);re()},e.habilitado));
      if(!e.habilitado)return;
      const vida=api.vidaActual32?.();if(Number.isFinite(vida))q.append(texto('Vida del HUD: '+Math.max(0,Math.round(vida))+' / 100','mut'));
      const nombres={suenio:'Sueño virtual',animo:'Ánimo virtual',coordinacion:'Coordinación virtual',vigor:'Vigor virtual'};
      for(const [k,v] of Object.entries(e.alteraciones))q.append(texto(nombres[k]+': '+v));
      if(e.categoria)q.append(texto('Contexto de historia: '+e.categoria+'. Efectos genéricos del juego, no efectos reales.','mut'));
      q.append(texto('Circulación (escala ficticia): '+e.circulacion),texto('Respiración (escala ficticia): '+e.respiracion));
      const estado=texto(e.msg||'Descansa sentado en un lugar seguro.','mut');estado.setAttribute('role','status');q.append(estado);
      if(e.consulta){q.append(texto('Consulta clínica virtual: faltan '+e.consulta+' s de juego.'),boton('Cancelar consulta',()=>{x.cancelarConsulta();re()}));setTimeout(()=>{if(q.isConnected&&A.abierto&&marca===vistaSalud32)re()},500);}
      else q.append(boton('Solicitar consulta hospitalaria virtual',()=>{if(x.solicitarConsulta(api.seguroSalud32?.()))re();else estado.textContent='Consulta disponible ante un cambio ficticio y con el personaje a salvo y detenido.'}));
      if(!e.consulta)q.append(boton('Solicitar apoyo virtual',()=>{if(x.solicitarApoyo(api.seguroSalud32?.()))re();else estado.textContent='Apoyo narrativo disponible ante un incidente del juego y en un lugar seguro.'}),texto('Recepción virtual, sin edificio hospitalario modelado.','mut'));
      q.append(boton('Caso de historia: consecuencias de un incidente ficticio',()=>{if(api.seguroSalud32?.()&&x.evento({tipo:'riesgo_ficticio',id:'historia_apertura'}))re();else estado.textContent='Caso ya registrado o no estás en condiciones de abrirlo.'}),texto('Este caso no muestra consumo, cantidades ni ofrece beneficios.','mut'));
    }},
    aspecto32:{n:'Aspecto',c:'#785c53',f(q,re){
      const x=api.cosmetica32;if(!x)return q.append(texto('No disponible.'));const e=x.estado();
      q.append(texto('Apariencia virtual del personaje'),boton(e.habilitado?'Desactivar cambios automáticos':'Activar cambios automáticos',()=>{x.activar(!e.habilitado);api.repintarRopa32?.();re()},e.habilitado));
      if(!e.habilitado)return;
      const etapas=['Inicial','Corto','Medio','Largo'],desgaste=['Cuidado','Uso ligero','Uso medio','Gastado','Muy gastado'];
      q.append(texto('Pelo: '+etapas[e.pelo]),texto('Barba: '+etapas[e.barba]),texto('Ropa: '+desgaste[e.ropa]),texto('Polvo vestuario: '+e.polvoRopa+'/4 · auto: '+e.polvoAuto+'/4. Lava en el hogar; el desgaste no se borra con lavado.'),
        texto('Pelo y barba: estado de progreso; se necesita un modelo compatible para mostrar geometría creciente. La ropa sí modifica su tono con el uso.','mut'));
      for(const [k,n] of [['pelo','Cortar pelo'],['barba','Arreglar barba'],['ropa','Cuidar ropa']])q.append(boton(n,()=>{if(x.atender(k,api.seguroSalud32?.())){api.repintarRopa32?.();re()}}));
    }},

    portadas32:{n:'Portadas',c:'#9b5b37',f(q,re){
if(!api.portadas)return q.append(texto('Sin catálogo.'));
const fichas=api.portadas(),estado=texto('Selecciona una portada.','mut');estado.setAttribute('role','status');
const img=el('img',{src:new URL('./portada.jpg',import.meta.url).href,alt:'Portada del juego',loading:'lazy',st:'max-width:100%;max-height:150px;object-fit:contain'}),sel=el('select',{'aria-label':'Elegir portada',st:'max-width:100%;min-height:44px;color:#fff;background:#222;padding:8px'});
const info=texto('','mut'),dest=boton('Visitar escena',()=>{const f=fichas[+sel.value];if(!f?.ancla||!api.visita.ir(f.ancla.k)){estado.textContent='Visita disponible en tu barrio, con el personaje en tierra o el auto detenido.';return}A.cerrar()});
const previa=boton('Ver miniatura oficial (YouTube)',()=>{const f=fichas[+sel.value];if(!f?.id)return;img.referrerPolicy='no-referrer';img.alt='Miniatura oficial de '+f.n;img.src='https://i.ytimg.com/vi/'+f.id+'/hqdefault.jpg'});
const mapa=el('div',{st:'position:relative;height:190px;min-height:190px;border:1px solid #888;border-radius:12px;background:linear-gradient(#213d33,#233447);overflow:hidden','aria-label':'Plano esquemático de las escenas'});
for(const [i,f] of fichas.entries()){sel.append(el('option',{value:i,textContent:f.n+(f.ancla?'':' · pendiente')}));if(!f.ancla)continue;const p=api.marcador(f.ancla),b=boton('●',()=>{sel.value=String(i);actualiza()});b.setAttribute('aria-label','Seleccionar '+f.n);b.style.cssText='position:absolute;left:'+p.x+'%;top:'+p.y+'%;transform:translate(-50%,-50%);min-width:32px;min-height:32px;padding:4px;text-align:center';mapa.append(b)}
function actualiza(){const f=fichas[+sel.value];img.alt='Portada del juego';img.src=new URL('./portada.jpg',import.meta.url).href;previa.hidden=!f?.id;dest.disabled=!f?.ancla;info.textContent=f?.ancla?f.etiqueta+' · '+f.ancla.n:'Escena aún no construida; no hay destino inventado.';estado.textContent=''}
img.onerror=()=>{if(img.src!==new URL('./portada.jpg',import.meta.url).href){img.src=new URL('./portada.jpg',import.meta.url).href;estado.textContent='No se pudo cargar la miniatura oficial.'}else estado.textContent='Portada local no disponible.'};
sel.onchange=actualiza;q.append(img,sel,previa,info,texto('Plano de anclas existentes (no es mapa geográfico).','mut'),mapa,dest,estado);if(api.visita.pendiente)q.append(boton('Regresar a mi punto anterior',()=>{if(api.visita.volver())A.cerrar();else estado.textContent='Regresa desde el barrio con el personaje en tierra o auto detenido.'}));actualiza()
}},
    youtube:{n:'YouTube',c:'#bd1728',f(q){mostrarRed32('youtube',q)}},
    instagram:{n:'Instagram',c:'#a42f80',f(q){mostrarRed32('instagram',q)}},
    tiktok:{n:'TikTok',c:'#25414b',f(q){mostrarRed32('tiktok',q)}},
    guia: { n:'Guía local',c:'#305678',f(q){
      const r=texto('Elige un tema. Esta guía funciona sin conexión y no usa un modelo de IA.','mut');r.setAttribute('role','status');
      q.append(texto('Ayuda del juego · sin envío de datos'),boton('Mapa y ciudades',()=>r.textContent='Abre Mapa, elige una ciudad y espera a que carguen sus calles.'),boton('Controles',()=>r.textContent=api.tactil()?'Arrastra izquierda para caminar y derecha para mirar. Puedes usar ambos dedos. Toca Teléfono para abrirlo.':'WASD, ratón para mirar, E para usar y T para el teléfono.'),boton('Qué explorar',()=>r.textContent=api.enReal()?'Sigue indicaciones de interacción por las calles.':'Busca el escenario y los objetos marcados.'),r);
    } },
    biblioteca: { n: 'Biblioteca de juegos', c: '#305d3f', f(q,re){
      if(bibActivo&&!bibActivo.isConnected)cerrarBib();
      q.append(texto('Instala juegos integrados en este teléfono. No se descarga código.','mut'));
      for(const j of bib.listado()){
        q.append(texto(j.nombre+' · '+j.tipo));
        if(!j.instalado)q.append(boton('Instalar '+j.nombre,()=>{bib.instalar(j.id);re()}));
        else q.append(boton('Jugar '+j.nombre,()=>{
          if(bibActivo&&!bibActivo.isConnected)cerrarBib();
          if(!bib.abrir(j.id))return q.append(texto('Ya hay un juego abierto.'));
          bibActivo=q;reemplazar32(q,boton('Salir del minijuego',()=>{cerrarBib();re()}));APPS.serp.f(q);
        }),boton('Quitar '+j.nombre,()=>{if(bib.quitar(j.id))re()}));
      }
    } },
    mapa: { n: 'Mapa', c: '#2f9e5b', f(q, re) { const i = el('input', { placeholder: 'Calle, ciudad o país', 'aria-label': 'Buscar un lugar', autocomplete: 'off' }), e = texto(api.enReal() ? api.donde() : 'Escribe un lugar del mundo real.', 'mut'); e.setAttribute('role', 'status'); const f = el('form', { className: 'fil', onsubmit: async v => { v.preventDefault(); if (!i.value.trim()) return; e.textContent = 'Buscando…'; const r = await api.buscar(i.value.trim(), t => e.textContent = t); if (r) A.cerrar() } }, i, el('button', { textContent: 'Ir' })); const cv = el('canvas', { width: 560, height: 560 }); q.append(f, e); if (api.enReal()) { q.append(cv); const t = () => { if (!cv.isConnected) return; api.plano(cv); setTimeout(t, 160) }; setTimeout(t) } q.append(boton('Elegir en el globo terráqueo', () => { A.cerrar(); api.globo() })); for (const [n, la, lo] of api.lugares) q.append(boton(n, async () => { e.textContent = 'Viajando…'; if (await api.ir(la, lo, n, t => e.textContent = t)) A.cerrar() })); q.append(texto('© colaboradores de OpenStreetMap · OpenFreeMap · OpenMapTiles. Búsqueda: Nominatim.', 'mut')) } },
    clima: { n: 'Clima', c: '#3b82f6', f(q, re) { const c = api.cielo(); if (!api.enReal() || !c) return q.append(texto('El clima verdadero funciona en el mundo real. Abre el Mapa y viaja a un lugar.')); const d = c.dato; q.append(el('p', { className: 'gr', textContent: d?.temp != null ? Math.round(d.temp) + '°' : '—' }), texto(c.texto()), texto(d ? `Viento ${Math.round(d.vi * 3.6)} km/h · Humedad ${Math.round(d.hum || 0)} % · Hora solar ${c.local()}` : 'No llegaron los datos del clima.', 'mut'), texto('Elegir el clima')); const l = el('div', { className: 'fil' }, boton('El verdadero', () => { c.elegir(null); re() }, !c.tipo)); for (const k in c.TIPO) l.append(boton(c.TIPO[k].n, () => { c.elegir(k); re() }, c.tipo === k)); q.append(l, texto('Elegir la hora')); const h = el('div', { className: 'fil' }, boton('La verdadera', () => { c.ponerHora(null); re() }, c.hora == null)); for (const [n, v] of [['Amanecer', 6.6], ['Mediodía', 13], ['Atardecer', 19.6], ['Noche', 23.5]]) h.append(boton(n, () => { c.ponerHora(v); re() }, c.hora === v)); q.append(h, texto('Datos: MET Norway (CC BY 4.0).', 'mut')) } },
    foto: { n: 'Foto real', c: '#e2571a', f(q) { if (!api.enReal()) return q.append(texto('Esta aplicación muestra fotos verdaderas de la calle donde estás. Viaja a un lugar del mundo real.')); const e = texto('Buscando fotos de esta calle…'); q.append(e); const [la, lo] = api.coord(), d = .0022, dx = d / Math.cos(la * Math.PI / 180); fetch(`https://api.panoramax.xyz/api/search?limit=12&bbox=${[lo - dx, la - d, lo + dx, la + d].map(v => v.toFixed(5)).join(',')}`).then(r => { if (!r.ok) throw 0; return r.json() }).then(j => { const l = (j.features || []).map(f => ({ f, d: Math.hypot((f.geometry.coordinates[0] - lo) * Math.cos(la * Math.PI / 180), f.geometry.coordinates[1] - la) * 111320 })).sort((a, b) => a.d - b.d).slice(0, 4); if (!l.length) { e.textContent = 'Todavía no hay fotos abiertas de esta calle en Panoramax.'; return } e.textContent = 'Fotos verdaderas cerca de ti:'; for (const { f, d } of l) { const s = f.assets?.sd?.href || f.assets?.thumb?.href; if (!s) continue; const au = f.providers?.map(p => p.name).join(', ') || 'Panoramax'; q.append(el('img', { src: s, alt: 'Foto de la calle', loading: 'lazy' }), texto(`A ${Math.round(d)} m · ${(f.properties?.datetime || '').slice(0, 10)} · ${au} · ${f.properties?.license || 'ver licencia en Panoramax'}`, 'mut')) } }).catch(() => e.textContent = 'El servicio de fotos no respondió.') } },
     radio: { n: 'Radio', c: '#b0368c', f(q, re) {
       const r=api.radio;if(!r)return q.append(texto('Radio no disponible.'));
       q.append(texto(r.on&&r.tema?'Suena «'+r.tema.n+'» — '+r.tema.artista:'Sin pista seleccionada · silencio.'));
       const permiso=el('input',{type:'checkbox','aria-label':'Tengo autorización para reproducir mis archivos'}),f=el('input',{type:'file',accept:'.mp3,.wav,.ogg,.m4a,.flac,.aac',multiple:true,'aria-label':'Elegir grabaciones originales'}),st=texto('Selecciona los archivos originales de este artista. Permanecen en tu dispositivo.','mut');
       q.append(el('label',{},permiso,' Tengo autorización para esos audios'),f,boton('Cargar archivos locales',()=>{if(!r.cargarArchivos(f.files,permiso.checked)){st.textContent='Selecciona archivos de audio válidos y confirma autorización.';return}re()}),st);
       q.append(texto('Pistas locales: '+r.disponibles,'mut'),boton(r.on?'Detener':'Reproducir',()=>{r.prender(!r.on);setTimeout(re,60)}),boton('Siguiente',()=>{r.cambiar();setTimeout(re,60)}));
     } },
    globo: { n: 'Globo', c: '#1c4fb8', f(q) { q.append(texto('Mira la Tierra desde el espacio, gírala y toca el lugar donde quieres aterrizar.'), boton('Subir', () => { A.cerrar(); api.globo() })) } },
    casa: { n: TE.casa || 'Mi puerto', c: '#a3215c', f(q) { if(api.hogar)q.append(boton('Hogar y huerto',()=>app('hogar32')));for (const [k, n] of api.propios) q.append(boton(n, () => { A.cerrar(); api.propio(k) })) } },
    ropa: { n: 'Ropa', c: '#7a5a3a', f(q) { A.cerrar(); api.ropa() }, d: 1 },
    auto: { n: 'Mi auto', c: '#444a58', f(q) { A.cerrar(); api.auto() }, d: 1 },
    trucos: { n: 'Trucos', c: '#7c3aed', f(q, re) { q.append(texto('Panel para modificar el juego. También puedes escribir la palabra mientras juegas, o abrirlo con Tab.', 'mut'))
      const T_ = api.TR, des = (n, k, a, b, p, u, lee, pon) => { const v = lee ? lee() : T_[k], o = el('output', { textContent: u(v), st: 'font-weight:700' }), i = el('input', { type: 'range', min: a, max: b, step: p, value: v, 'aria-label': n, st: 'padding:0;min-height:30px;accent-color:#ffba78', oninput: () => { const x = +i.value; pon ? pon(x) : T_[k] = x; o.textContent = u(x) } }); q.append(el('label', { st: 'display:grid;gap:2px' }, el('span', { st: 'display:flex;justify-content:space-between' }, n, o), i)) }, x1 = v => (+v).toLocaleString('es-CL', { maximumFractionDigits: 2 })
      des('Velocidad', 'vel', .5, 12, .5, v => '×' + x1(v)); des('Salto', 'salto', 2, 40, .5, v => x1(v) + ' m/s'); des('Tamaño', 'tam', .2, 12, .1, v => '×' + x1(v)); des('Gravedad', 'grav', 0, 3, .05, v => '×' + x1(v)); des('Paso del tiempo', 'lento', .1, 2, .05, v => '×' + x1(v)); des('Campo de visión', 'fov', 0, 110, 1, v => v < 30 ? 'normal' : v + '°'); if (api.enReal()) des('Hora del día', '', 0, 24, .25, v => `${Math.floor(v)}:${String(Math.round(v % 1 * 60)).padStart(2, '0')}`, () => api.horaV() ?? 12, v => api.hora(v))
      q.append(boton('Volver los controles a lo normal', () => { Object.assign(T_, api.TR0); if (api.enReal()) api.hora(null); re() })); const FUE = ['cohete', 'globo', 'luna', 'marte', 'ovni']; for (const k in api.trucos) { const t = api.trucos[k]; q.append(boton(`${t[0]} · ${k}`, () => { if (FUE.includes(k)) A.cerrar(); api.truco(k); if (!FUE.includes(k)) re() }, t[2] ? !!t[2]() : null)) } } },
    cohete: { n: 'Cohete', c: '#334155', f(q, re) { const k = api.cohete, m = k.mundo(); q.append(texto(m ? `Estás en ${m}. Vuelve al cohete para despegar.` : 'Baja en un espacio abierto cerca de ti. Acércate y sube con E: despega, sales al espacio y eliges a dónde ir.'), boton('Llamar al cohete', () => { A.cerrar(); k.llamar() }), texto(api.motor() ? 'Motor estelar instalado: puedes viajar a otras estrellas y galaxias.' : 'Motor estelar: no lo tienes. Aterriza en Marte y habla con los vecinos.', 'mut'), texto('Ir directo a un mundo')); const l = el('div', { className: 'fil' }); for (const n of k.mundos()) l.append(boton(n, () => { A.cerrar(); k.ir(n) }, n === m ? true : null)); q.append(l) } },
    mar: { n: 'Mar', c: '#0e7490', f(q) { q.append(texto('Expedición submarina: naufragios y luces inspiradas en relatos chilotes.'), boton('Bajar al mar', () => { A.cerrar(); api.mar() }), texto('En la ciudad también puedes nadar: entra al agua y usa E para bucear.', 'mut')) } },
    autos: { n: 'Autos', c: '#0891b2', f(q, re) { const k = api.crimen(); if (!k) return q.append(texto('La automotora está en el mundo real. Abre el Mapa y viaja.')); q.append(texto(`Tienes $${Math.round(k.E.plata).toLocaleString('es-CL')}`, 'gr')); k.AUT.forEach((a, i) => { const m = k.E.autos.includes(i); q.append(boton(`${a[0]} · ${Math.round(a[2] * 3.6)} km/h · ${m ? (k.E.auto === i ? 'en uso' : 'tuyo') : '$' + a[1].toLocaleString('es-CL')}`, () => { if (m || k.compra(a[1], () => k.E.autos.push(i))) { k.elige(i); api.auto() } re() }, k.E.auto === i)) }) } },
    armas: { n: 'Armas', c: '#991b1b', f(q, re) { const k = api.crimen(); if (!k) return q.append(texto('Funciona en el mundo real. Abre el Mapa y viaja.')); const l = k.locs().find(l => l.k === 'armeria'), p = api.pos(), ok = l && Math.hypot(l.x - p.x, l.z - p.z) < 4; q.append(texto(`Tienes $${Math.round(k.E.plata).toLocaleString('es-CL')} y ${k.E.balas} balas`)); if (!ok) q.append(texto('Para comprar, ve a la A roja del minimapa.', 'mut')); Object.keys(k.ARM).forEach(n => { const i = k.E.armas.indexOf(n); if (i >= 0) q.append(boton('Usar ' + n, () => { k.cambia(i); A.cerrar() })); else if (ok) q.append(boton(`${n} · $${k.ARM[n].p}`, () => { k.compra(k.ARM[n].p, () => { k.E.armas.push(n); k.E.balas += 40; k.cambia(k.E.armas.length - 1) }); re() })) }); if (ok) q.append(boton('50 balas · $80', () => { k.compra(80, () => k.E.balas += 50); re() })) } },
    nota: { n: 'Notas', c: '#d9a21b', f(q) { let v = ''; try { v = localStorage.getItem('notas32') || '' } catch { } const t = el('textarea', { value: v, rows: 12, 'aria-label': 'Notas', oninput: () => { try { localStorage.setItem('notas32', t.value) } catch { } } }); q.append(t, texto('Se guardan solo en este navegador.', 'mut')) } },
    aj: { n: 'Ajustes', c: '#6b7280', f(q, re) { const o = api.ajustes; q.append(texto('Calidad de imagen')); const l = el('div', { className: 'fil' }); for (const [n, v] of [['Automática', 0], ['Alta', 1], ['Máxima', 2]]) l.append(boton(n, () => { o.calidad = v; api.guardar(); re() }, o.calidad === v)); q.append(l, texto('Sonido')); q.append(el('div', { className: 'fil' }, boton('Con sonido', () => { o.sonido = true; api.guardar(); api.concierto?.habilitarSonido(); re() }, o.sonido), boton('Sin sonido', () => { o.sonido = false; api.guardar(); re() }, !o.sonido)), texto('Gotas en el lente')); q.append(el('div', { className: 'fil' }, boton('Sí', () => { o.gotas = true; api.guardar(); re() }, o.gotas), boton('No', () => { o.gotas = false; api.guardar(); re() }, !o.gotas))); if (api.otro) q.append(el('a', { className: 'b', href: api.otro[1], textContent: 'Saltar al juego de ' + api.otro[0], st: 'text-decoration:none;display:flex;align-items:center' })) } },
    info: { n: 'Controles', c: '#0f766e', f(q) { for (const t of api.tactil() ? ['Dedo izquierdo: caminar. Más lejos, corre.', 'Dedo derecho: mirar.', 'Un toque: usar lo que tienes cerca.', 'Botón Teléfono: abrir o cerrar.', 'Desliza el lado derecho hacia arriba: saltar o subir volando. Hacia abajo: bajar.', 'Cohete: pídelo en el teléfono y toca cerca para subir.'] : ['WASD: moverse. Mayús: correr. Espacio: saltar.', 'E: usar, abrir, conversar, subir al auto.', 'T: teléfono. Q: cambiar la radio en el auto.', 'R: ropa. Tab: trucos.', 'Cohete: pídelo en el teléfono y sube con E. En el espacio, arrastra para girar y usa la rueda para acercarte.', 'Volar: Espacio sube, C baja. En otros mundos, C baja con el propulsor.', 'Clic o F: golpear y disparar. Tres golpes seguidos hacen combo. Clic derecho: apuntar. Rueda o 1 a 4: cambiar de arma.', 'Minimapa: T taller, A armería, $ automotora, C comisaría.']) q.append(texto(t)); q.append(texto('Auto: Car Concept, de Eric Chadwick / Darmstadt Graphics Group, CC BY 4.0, simplificado. Perros: Fox, de PixelMannen (CC0), animación de tomkranis (CC BY 4.0). Pasto: ambientCG (CC0). Mapas de la Tierra: NASA. Mapa: OpenStreetMap. Clima: MET Norway. Cielo: Gaia EDR3 (ESA/Gaia/DPAC) por Kevinmloch, estrellas HYG 4.1 y galaxias OpenNGC (CC BY-SA 4.0); planetas: Solar System Scope (CC BY 4.0), NASA y USGS.', 'mut'), el('a', { href: './e/CREDITOS.md', target: '_blank', rel: 'noopener', textContent: 'Créditos completos del cielo', st: 'color:inherit' })) } },
    web: { n: 'Navegador', c: '#2563eb', pc: 1, g: 1, f(q) { q.style.padding = 0; q.style.display = 'flex'; q.append(el('iframe', { src: TE.web || 'https://32sosayon.com/apps-32/', title: 'Navegador' })) } },
    serp: { n: 'Serpiente', c: '#16a34a', pc: 1, interna:1, f(q) { const c = el('canvas', { width: 400, height: 400, st: 'max-width:380px;margin:auto', tabIndex: 0 }), x = c.getContext('2d'), p = texto('Flechas para mover. Puntos: 0'); let s = [[10, 10]], d = [1, 0], u = d, f = [5, 5], n = 0; q.append(p,c); const dirs={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]},dirigir=k=>{if(k[0]!==-u[0]||k[1]!==-u[1])d=k}; if(api.tactil()){const pad=el('div',{className:'fil'});for(const [n,k] of [['↑ Arriba','ArrowUp'],['↓ Abajo','ArrowDown'],['← Izquierda','ArrowLeft'],['→ Derecha','ArrowRight']])pad.append(boton(n,()=>dirigir(dirs[k])));q.append(pad)}else setTimeout(()=>c.focus());c.onkeydown=e=>{const k=dirs[e.key];if(k){e.preventDefault();dirigir(k)}}; const t = setInterval(() => { if (!c.isConnected) return clearInterval(t); u = d; const h = [(s[0][0] + d[0] + 20) % 20, (s[0][1] + d[1] + 20) % 20]; if (s.some(q => q[0] === h[0] && q[1] === h[1])) { s = [[10, 10]]; n = 0 } else { s.unshift(h); if (h[0] === f[0] && h[1] === f[1]) { n++; f = [Math.random() * 20 | 0, Math.random() * 20 | 0] } else s.pop() } p.textContent = 'Flechas para mover. Puntos: ' + n; x.fillStyle = '#0b120d'; x.fillRect(0, 0, 400, 400); x.fillStyle = '#ffba78'; x.fillRect(f[0] * 20 + 3, f[1] * 20 + 3, 14, 14); x.fillStyle = '#4ade80'; for (const q of s) x.fillRect(q[0] * 20 + 1, q[1] * 20 + 1, 18, 18) }, 120) } },
    term: { n: 'Terminal', c: '#111827', pc: 1, f(q) { const o = el('pre', { st: 'margin:0;white-space:pre-wrap;font:13px/1.5 ui-monospace,monospace;color:#b8f5c8', textContent: SO + '\nEscribe ayuda.\n' }), i = el('input', { 'aria-label': 'Comando', autocomplete: 'off', st: 'font-family:ui-monospace,monospace' }), w = t => { o.textContent += t + '\n'; i.scrollIntoView({ block: 'nearest' }) }; q.append(o, el('form', { onsubmit: async e => { e.preventDefault(); const t = i.value.trim(); i.value = ''; if (!t) return; w('> ' + t); const [c, ...r] = t.split(' '), a = r.join(' '), k = api.cielo(); if (c === 'ayuda') w('ir <lugar>\nclima <verdadero|' + (k ? Object.keys(k.TIPO).join('|') : 'tornado') + '>\nhora <0-24|verdadera>\nradio <0-3|no>\ndonde\nlimpiar'); else if (c === 'ir') { if (await api.buscar(a, w)) A.cerrar() } else if (c === 'clima' && k) { if (a === 'verdadero') k.elegir(null); else if (k.TIPO[a]) k.elegir(a); else return w('Ese clima no existe.'); w('Listo.') } else if (c === 'hora' && k) { k.ponerHora(a === 'verdadera' || isNaN(+a) ? null : Math.max(0, Math.min(24, +a))); w('Listo.') } else if (c === 'radio') { a === 'no' ? api.radio.prender(false) : api.radio.prender(true, +a || 0); w('Listo.') } else if (c === 'donde') w(api.enReal() ? api.donde() : 'En ' + (TE.casa || 'Mi puerto').toLowerCase() + '.'); else if (c === 'limpiar') o.textContent = ''; else w('No conozco ese comando.') } }, i)); setTimeout(() => i.focus()) } } }
  if (!api.hogar) delete APPS.hogar32; if (!api.salud32) delete APPS.bienestar32; if (!api.cosmetica32) delete APPS.aspecto32
  if(api.rendimiento32){
    SVG.rendimiento32='<path d="M3 19h18M5 15v-4m5 4V5m5 10V9m5 6V3"/>'
    APPS.rendimiento32={n:'Motor 32',c:'#0e706a',interna:true,f(q){
      const div=el('div',{st:'width:100%;min-width:0'})
      q.append(div)
      api.rendimiento32(div)
    }}
  }
  const icono = (k, f) => el('button', { className: 'ico', type: 'button', onclick: f }, Object.assign(el('i', { st: 'background:' + APPS[k].c }), { innerHTML: `<svg viewBox="0 0 24 24" aria-hidden="true">${SVG[k]}</svg>` }), APPS[k].n)
  const tel = el('section', { id: 'tel', hidden: true, 'aria-label': 'Teléfono' }), hora = el('span'), cont = el('div', { st: 'flex:1;min-height:0;display:flex;flex-direction:column' }); tel.append(el('div', { className: 'pant' }, el('div', { className: 'isla' }), el('div', { className: 'bar' }, hora, el('span', { textContent: SO })), cont, el('button', { className: 'cas', type: 'button', 'aria-label': 'Inicio', onclick: () => act ? inicio() : A.cerrar() }))); D.body.append(tel); let act = null, pc = null
  const enfocarTelefono = control => { if (!tel.hidden) control?.focus({ preventScroll: true }) }
  const inicio = () => { if(act==='biblioteca')cerrarBib(); act = null; const g = el('div', { className: 'rej' }); for (const k in APPS) if (!APPS[k].pc && (k!=='concierto32'||api.concierto)) g.append(icono(k, () => app(k))); 
    if(api.concierto){const e=api.concierto.estado(),av=el('button',{type:'button',className:'avisoDirectoTel32',onclick:()=>{if(!api.concierto.entrar())app('concierto32')}},el('span',{textContent:e.activo?'Siete mareas · Volver al escenario':'Siete mareas · Unirme ahora'}),el('small',{textContent:e.movimiento,'data-directo32':'1'}));reemplazar32(cont,av,g)}
    else reemplazar32(cont,g)
    enfocarTelefono(g.querySelector('button'))
  }
  const llenar = (k, q) => { const re = () => { const y = q.scrollTop; reemplazar32(q); APPS[k].f(q, re); q.scrollTop = y }; re() }
  const app = k => { if (APPS[k].d) return APPS[k].f(); act = k; const q = el('div', { className: 'cue' }); reemplazar32(cont,el('div', { className: 'app' }, el('div', { className: 'cab' }, el('button', { type: 'button', textContent: '‹', 'aria-label': 'Volver', onclick: inicio }), APPS[k].n), q)); llenar(k, q); enfocarTelefono(cont.querySelector('.cab button')) }
  const reloj = () => { const t = api.horaTxt(); if(hora.textContent!==t)hora.textContent = t; const r = D.getElementById('pch'); if (r&&r.textContent!==t) r.textContent = t;
    if(!tel.hidden&&api.concierto){const e=api.concierto.estado(),n=cont.querySelector('[data-directo32]');if(n&&n.textContent!==e.movimiento)n.textContent=e.movimiento}
  }; setInterval(reloj, 1000)
  function abrirPC() { if (pc) return; A.cerrar(); let z = 5, n = 0; const mon = el('div', { className: 'mon' }), ven = k => { if (APPS[k].d) return APPS[k].f(); const q = el('div', { className: 'cue' }), x = 330 + n % 5 * 34, y = 24 + n++ % 5 * 28, v = el('div', { className: 'ven' + (APPS[k].g ? ' g' : ''), st: `left:min(${x}px,max(0px,100vw - 600px));top:${y}px;z-index:${++z}` }), t = el('div', { className: 'tit' }, APPS[k].n, el('button', { type: 'button', textContent: '×', 'aria-label': 'Cerrar ventana', onclick: () => v.remove() })); v.onpointerdown = () => v.style.zIndex = ++z; t.onpointerdown = e => { if (e.target.tagName === 'BUTTON') return; const ox = e.clientX - v.offsetLeft, oy = e.clientY - v.offsetTop; t.setPointerCapture(e.pointerId); t.onpointermove = m => { v.style.left = Math.max(-200, m.clientX - ox) + 'px'; v.style.top = Math.max(0, m.clientY - oy) + 'px' } }; t.onpointerup = () => t.onpointermove = null; v.append(t, q); mon.append(v); llenar(k, q) }
    const es = el('div', { className: 'esc' }); for (const k in APPS) if (!APPS[k].d&&!APPS[k].interna) es.append(icono(k, () => ven(k))); mon.append(es, el('div', { className: 'tar' }, el('b', { textContent: SO }), el('span', { id: 'pch', st: 'margin-left:auto' }), el('button', { type: 'button', textContent: 'Levantarse', onclick: () => A.cerrar() }))); pc = el('section', { id: 'pcx', 'aria-label': 'Computador' }, mon); D.body.append(pc); D.exitPointerLock?.(); reloj(); api.pausa(true) }
  let focoAntesTelefono = null
  const A = { get abierto() { return !tel.hidden || !!pc }, get telefonoAbierto() { return !tel.hidden }, telefono(k) { if (pc) return; if(!k&&api.concierto?.entradaAutomatica())return; if(tel.hidden)focoAntesTelefono = D.activeElement; D.exitPointerLock?.(); tel.hidden = false; reloj(); k ? app(k) : inicio(); api.pausa(true) }, cerrar() {
    const h = A.abierto
    const foco = D.activeElement
    const devolverFoco = !tel.hidden && tel.contains(foco)
    const anterior = focoAntesTelefono
    focoAntesTelefono = null
    tel.hidden = true
    if(act==='biblioteca')inicio()
    if(h && (devolverFoco || pc))foco?.blur?.()
    pc?.remove(); pc = null; cerrarBib()
    if(h)api.pausa(false)
    if(devolverFoco && anterior?.isConnected && !tel.contains(anterior))anterior.focus?.({ preventScroll: true })
  }, alternar() { A.abierto ? A.cerrar() : A.telefono() }, pc: abrirPC }
  return A }
