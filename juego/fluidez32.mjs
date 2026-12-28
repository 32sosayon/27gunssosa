// El juego y el banco de pruebas usan instancias distintas del mismo controlador.
// Sin temporizadores, lecturas de red ni asignaciones por fotograma.
export function crearFluidez32(){
  let media=0,rapido=0,lento=0,espera=0,cursor=0,n=0
  const tiempos=new Float32Array(32)
  function limpiar(){media=rapido=lento=0}
  function reiniciar(){limpiar();espera=400;cursor=n=0}
  // Estadística local por perfil. Sin historial de acciones, red ni reloj de fondo.
  let activo=0,cuadros=0,tardios=0,ciclos=0,perfil=-1,extra=.125,ultimo=''
  function extraDLS(){return extra}
  function paso(ms,q,fija,cargando,pausa,calidad=0,jugando=true){
    const modo=fija?2:calidad
    if(modo!==perfil){
      perfil=modo;activo=cuadros=tardios=ciclos=0;extra=.125;ultimo='';limpiar()
    }
    if(pausa||cargando||!(ms>0&&ms<=500)){limpiar();return q}
    tiempos[cursor]=ms
    cursor=(cursor+1)%tiempos.length
    if(n<tiempos.length)n++
    if(fija){limpiar();return q}
    if(jugando){activo+=ms;cuadros++;if(ms>36)tardios++}
    if(activo>=300000){
      const mediaCiclo=activo/cuadros,fraccion=tardios/cuadros
      activo-=300000;cuadros=tardios=0;ciclos++
      const holgura=mediaCiclo<=(perfil===1?26:22)&&fraccion<=.03
      if(fraccion>=.12)extra=0
      else if(holgura)extra=.125
      const subir=holgura&&q<1&&ms<=36&&media<32&&!lento&&espera<=0
      ultimo=subir?'Más detalle':extra===0?'Prioridad a la fluidez':'Escala estable'
      if(subir){
        limpiar();espera=600
        return Math.min(1,Math.round((q+.05)*100)/100)
      }
    }
    if(espera>0){espera-=ms;return q}
    if(ms>150){
      // No contaminar el promedio con un tirón. Los cuadros lentos consecutivos
      // sí aportan presión, hasta 150 ms cada uno, aunque lleguen muy espaciados.
      media=rapido=0
      lento+=150
    }else{
      media=media?media+(ms-media)*(1-Math.exp(-ms/350)):ms
      lento=media>36?lento+ms:0
      rapido=media<18?rapido+ms:0
    }
    if(lento<850&&rapido<3000)return q
    const nuevo=Math.min(1,Math.max(.4,Math.round((q+(lento>=850?-.1:.05))*100)/100))
    rapido=lento=0
    if(nuevo!==q){media=0;espera=600}
    return nuevo
  }
  function captura(q,fija){
    const ms=Array.from({length:n},(_,i)=>tiempos[(cursor+tiempos.length-n+i)%tiempos.length])
    return {ms,escala:fija?1:q,fija,ciclos,ultimo,activo}
  }
  return {paso,captura,reiniciar,extraDLS}
}

// Entradas sintéticas explícitas. Nunca se asigna la escala de prueba al juego.
export function probarFluidez32(){
  const serie=(n,t)=>Array(n).fill(t)
  return [
    ['Carga alta',[...serie(16,16),...serie(6,180)],1,.9,false],
    ['Tirón',[...serie(12,16),210,...serie(12,16)],1,1,false],
    ['Recuperación',serie(188,16),.8,.85,false],
    ['Calidad fija',serie(22,180),1,1,true]
  ].map(([nombre,serie,inicial,objetivo,fija])=>{
    const control=crearFluidez32()
    let q=inicial
    for(const ms of serie)q=control.paso(ms,q,fija,false,false)
    return {nombre,inicial,correcto:q===objetivo,...control.captura(q,fija)}
  })
}

// Informe de solo lectura. En el teléfono se congela la muestra al abrir el panel.
export function mostrarFluidez32(host,partida=null){
  const pruebas=probarFluidez32()
  const correctas=pruebas.filter(p=>p.correcto).length
  const opciones=partida?[{...partida,nombre:'Partida'},...pruebas]:pruebas
  const root=host.shadowRoot||host.attachShadow({mode:'open'})
  root.innerHTML=`<style>
    :host{display:block;width:100%;max-width:640px;min-width:0;margin:0 auto;color:#f4f5ff;
      font:14px/1.4 system-ui,Arial,sans-serif;text-align:left;color-scheme:dark;letter-spacing:normal}
    *{box-sizing:border-box} [hidden]{display:none}
    section{background:linear-gradient(132deg,#151834,#101324 70%);border:1px solid #ffffff20;border-radius:18px;
      padding:clamp(12px,3vw,22px);overflow-wrap:anywhere}
    header,.pie,.clave{display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap}
    header{color:#acf6e6;font-size:11px;letter-spacing:1.3px;font-weight:750}
    header b:before{content:"";display:inline-block;width:14px;height:12px;transform:skew(-22deg);
      background:repeating-linear-gradient(90deg,#83f7df 0 3px,transparent 3px 5px);margin-right:8px;vertical-align:-1px}
    h3{font:650 clamp(20px,4vw,28px)/1.18 system-ui,Arial,sans-serif;margin:14px 0 12px;letter-spacing:-.7px}
    header span{background:#9684e220;border:1px solid #aa9bf33d;padding:5px 9px;border-radius:14px;font-size:11px;letter-spacing:.2px;font-weight:500;color:#cfcbfc}
    nav{display:flex;margin:-3px;flex-wrap:wrap}
    button{margin:3px;padding:8px 11px;min-height:44px;border-radius:12px;border:1px solid #484769;
      color:#dedcf5;background:#272946;font:600 13px system-ui,Arial,sans-serif;cursor:pointer}
    button[aria-pressed=true]{background:#a3f7e4;color:#0e2732;border-color:transparent}
    button:focus-visible{outline:2px solid white;outline-offset:2px}
    figure{margin:16px 0;background:#0a0e20;border:1px solid #c2d6ff20;border-radius:14px;padding:12px}
    svg{width:100%;height:96px;display:block;margin:6px 0}
    .clave,figcaption,.pie{color:#c1c5de;font-size:12px}
    .clave b{color:#ffcd93;font-weight:500}
    figcaption{display:flex;justify-content:space-between;gap:5px;flex-wrap:wrap}
    strong{color:#fbfbff;font-weight:650;font-size:21px;font-variant-numeric:tabular-nums}
    .fila{display:flex;gap:8px;align-items:baseline;margin-top:8px}
    .fila b{color:#b1a9ff;min-width:68px;font-size:13px}
    .fila:last-child b{color:#91f6dd}
    #cambio{font-weight:600}
    .pie{border-top:1px solid #ffffff20;margin-top:16px;padding-top:11px}
    #check{color:#a2f5de}
    #check.error{color:#ffbf9e}
    @media(max-width:440px){
      section{padding:12px}button{flex:1 1 40%;padding:6px;font-size:12px}
      svg{height:72px}strong{font-size:18px}.fila{font-size:13px}figure{padding:9px;margin:12px 0}
    }
  </style>
  <section aria-label="Rendimiento de Motor 32">
    <header><b>MOTOR 32</b><span id="fuente"></span></header>
    <h3>Fluidez del juego</h3>
    <nav aria-label="Elegir una muestra"></nav>
    <figure>
      <div class="clave"><span>Tiempo por cuadro</span><b>Umbral 36 ms</b></div>
      <svg viewBox="0 0 320 96" preserveAspectRatio="none" aria-hidden="true"></svg>
      <figcaption><span id="tiempos"></span><span id="escala"></span></figcaption>
    </figure>
    <div role="status">
      <div class="fila"><b>Dot32</b><span id="lectura"></span></div>
      <div class="fila"><b>SkyDev</b><span id="check"></span></div>
      <div class="fila"><b>Ada</b><span id="cambio"></span></div>
    </div>
    <div class="pie" id="nota"></div>
  </section>`
  const e=id=>root.getElementById(id)
  const check=correctas+' de '+pruebas.length+' controles superados'
  e('check').textContent=check
  if(correctas!==pruebas.length){
    e('check').className='error'
    e('check').textContent+=' · Revisa '+pruebas.filter(p=>!p.correcto).map(p=>p.nombre).join(', ')
  }
  const botones=opciones.map((fila,i)=>{
    const b=document.createElement('button')
    b.type='button';b.textContent=fila.nombre;b.onclick=()=>pintar(i)
    root.querySelector('nav').append(b)
    return b
  })
  function pintar(i){
    botones.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
    const {ms,escala,inicial,fija}=opciones[i],real=partida!==null&&i===0
    const n=ms.length,limite=Math.max(60,...ms)*1.08,y=t=>95-t*94/limite
    const pct=q=>Math.round(100*q)+' %'
    e('fuente').textContent=real?'Última muestra del juego':'Prueba · datos sintéticos'
    const paso=320/(n||1)
    root.querySelector('svg').innerHTML=ms.map((t,j)=>
      '<rect x="'+(j+.1)*paso+'" y="'+y(t)+'" width="'+paso*.8+'" height="'+(96-y(t))+
      '" rx="2" fill="'+(t>36?'#ffb67d':'#7ce8d9')+'"/>').join('')+
      '<path d="M0 '+y(36)+'h320" stroke="#ffe5bc" stroke-dasharray="4 4"/>'
    const media=n?ms.reduce((a,b)=>a+b,0)/n:0
    e('tiempos').innerHTML=n?'<strong>'+Math.round(1000/media)+'</strong> FPS de media':'Sin cuadros'
    e('escala').innerHTML='Escala <strong>'+pct(escala)+'</strong>'
    e('lectura').textContent=n?'Últimos '+n+' cuadros · '+media.toFixed(1).replace('.',',')+' ms de media':'Juega unos segundos y vuelve a abrir Motor 32.'
    e('cambio').textContent=fija?'Calidad fija. Sin ajuste automático.':real?
      'Escala automática al '+pct(escala)+'.':escala===inicial?'Se conserva el '+pct(inicial)+'.':
      'De '+pct(inicial)+' a '+pct(escala)+'. '+Math.round(Math.abs(1-(escala/inicial)**2)*100)+' % '+
      (escala<inicial?'menos':'más')+' píxeles por cuadro.'
    if(real&&!fija&&Number.isFinite(partida.activo)){
      const falta=Math.ceil((300000-partida.activo)/1000)
      const reloj=Math.floor(falta/60)+':'+String(falta%60).padStart(2,'0')
      e('cambio').textContent+=' '+(partida.ultimo?partida.ultimo+' · ':'')+'Revisión en '+reloj+' de juego.'
    }
    e('nota').textContent=real?'Muestra anterior a abrir el teléfono. Los controles se prueban aparte.':
      'El ejemplo usa el mismo ajuste del juego. No cambia tu partida ni mide tu equipo.'
  }
  pintar(0)
  return check
}
