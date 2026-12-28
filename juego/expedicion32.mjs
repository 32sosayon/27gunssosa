import {destino32} from './descenso32.mjs'
// Equipo conceptual de juego. No certifica viabilidad de una misión tripulada.
const equipo=(tipo,equipo,superficie=true)=>Object.freeze({tipo,equipo,superficie})
const sonda=x=>equipo('Sonda simulada',x)
const orbita=x=>equipo('Solo órbita',x,false)
export const misiones32=Object.freeze({
 Luna:equipo('Traje EVA','Oxígeno, presurización, control térmico y sellos antipolvo'),
 Marte:equipo('Traje EVA','Oxígeno, presión, filtro de polvo y dosímetro'),
 Mercurio:sonda('Escudo solar, radiador y navegación en sombra'),
 Venus:sonda('Recipiente de alta presión y electrónica de alta temperatura'),
 'Ío':sonda('Blindaje radiológico y cámara térmica para volcanes'),
 Europa:sonda('Blindaje radiológico y radar de hielo'),
 Ganimedes:sonda('Magnetómetro y radar de hielo'),
 Calisto:sonda('Radar y espectrómetro para hielo y roca'),
 'Encélado':sonda('Analizador de partículas y aislamiento criogénico'),
 'Titán':sonda('Paracaídas, calefacción y espectrómetro de hidrocarburos'),
 'Tritón':sonda('Calefacción, aislamiento y analizador de nitrógeno'),
 'Plutón':sonda('Generador de radioisótopos y cámaras térmicas'),
 'Próxima b':equipo('Simulación hipotética','Espectrómetro y monitor de radiación estelar'),
 'TRAPPIST-1 e':equipo('Simulación hipotética','Espectrómetro infrarrojo y monitor de actividad estelar'),
 'Júpiter':orbita('Radiómetro de microondas y protección radiológica'),
 Saturno:orbita('Cámara de anillos y detector de polvo'),
 Urano:orbita('Magnetómetro y espectrómetro infrarrojo'),
 Neptuno:orbita('Cámara de nubes y espectrómetro infrarrojo')
})
export function punto32(la,lo){
 const a=[la,lo].map(x=>String(x).trim().replace(',','.'))
 if(!a.every(x=>/^[+-]?\d{1,3}(?:\.\d{1,10})?$/.test(x))||Math.abs(+a[1])>180)return null
 return destino32(+a[0],+a[1])
}
export function medir32(base,pos,g){
 if(!base||base.leido||!(g>0)||!Number.isFinite(pos.y))return null
 const distancia=Math.hypot(pos.x-base.x,pos.z-base.z)
 if(!(distancia>=12))return null
 base.leido=true
 const desnivel=pos.y-base.y
 return {distancia,desnivel,trabajo:10*g*desnivel}
}
// Balance radiativo global. Flujo en unidades terrestres, albedo de Bond.
export function clima32(flujo,albedo){
 if(!Number.isFinite(flujo)||flujo<=0||!(albedo>=0&&albedo<=1))throw RangeError('Modelo fuera de rango')
 return (1361*flujo*(1-albedo)/(4*5.670374419e-8))**.25
}
export function limite32(n,confianza){
 if(!Number.isSafeInteger(n)||n<1||!(confianza>0&&confianza<1))throw RangeError('Muestra inválida')
 return -Math.expm1(Math.log1p(-confianza)/n)
}
const variantes=new Map()
export function variante32(n){
 return variantes.get(n)||0
}
export function prepararPanel32(host,n,real,punto,seleccionar,gal=null){

 host.textContent=""
 const m=misiones32[n]
 if(!m&&n!=='Tierra'&&n!=='Sol'&&!gal)return
 const crear=(tag,txt='')=>{const e=document.createElement(tag);e.textContent=txt;return e}
 const d=crear('details')
 d.style.cssText='padding:8px 10px;margin:6px 0;background:#101828ec;color:white;border-radius:12px;pointer-events:auto;font:14px/1.45 system-ui;overflow-wrap:anywhere'
 const resumen=crear('summary',m?m.tipo+' · Equipo de misión':'Mapa real · Coordenadas')
 resumen.style.cssText='cursor:pointer;color:#a5f3eb;padding:10px 0'
 d.append(resumen)
 if(n==='Sol'||gal){
   resumen.textContent=n==='Sol'?'Interior solar · Corte conceptual':'Galaxia · Tiempo de comunicación'
   const control=crear('input'),out=crear('output')
   control.type='range';control.style.cssText='width:100%;height:44px'
   control.setAttribute('aria-label',n==='Sol'?'Capa del Sol':'Distancia en años luz')
   if(n==='Sol'){
     const capas=['Núcleo · Fusión de hidrógeno','Zona radiativa · Transporte por radiación','Zona convectiva · Ascenso de plasma caliente','Fotosfera · Luz visible','Cromosfera · Atmósfera','Corona · Plasma exterior']
     control.min=0;control.max=5;control.value=3
     control.oninput=()=>{out.textContent=capas[+control.value]}
     d.append(crear('p','Recorre las capas del interior al exterior. Esquema sin escala. No hay suelo donde aterrizar.'))
   }else{
     control.min=1;control.max=100000;control.value=26000
     control.oninput=()=>{out.textContent=control.value+' años luz · '+(2*control.value)+' años hasta una respuesta inmediata por radio.'}
     d.append(crear('p','Distancia hipotética dentro de una galaxia. No indica contacto.'))
   }
   control.oninput();d.append(control,out)
 }else if(m){
   d.append(crear('p',m.equipo+'. '+(m.superficie?'Equipo automático. Recorre 12 m desde el aterrizaje para medir el relieve simulado.':'Sin superficie sólida accesible. Observa desde el espacio.')))
   if(m.tipo==='Simulación hipotética'){
     const selector=crear('input'),label=crear('label'),out=crear('output')
     selector.type='range';selector.min=0;selector.max=255;selector.value=variante32(n)
     selector.style.cssText='display:block;width:100%;height:44px'
     selector.setAttribute('aria-label','Variante del terreno imaginario')
     selector.oninput=()=>{
       variantes.set(n,+selector.value)
       out.textContent='Relieve ficticio '+(+selector.value+1)+' de 256 · se aplica en el próximo descenso.'
     }
     selector.oninput();label.append(out,selector);d.append(label)
   }
 }else if(real){
   const form=crear('form')
   form.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:6px'
   const campos=['Latitud','Longitud'].map((nombre,i)=>{
     const label=crear('label',nombre),input=crear('input')
     input.placeholder=i?'-70.5755':'-33.6096'
     input.value=punto?String(+punto[i?'lon':'lat'].toFixed(6)):''
     input.style.cssText='display:block;min-width:0;width:100%;min-height:42px;font-size:16px;box-sizing:border-box'
     label.style.minWidth='0';label.append(input);form.append(label);return input
   })
   const elegir=crear('button','Marcar en globo'),puente=crear('button','Puente Alto'),msg=crear('output')
   puente.type='button';elegir.type='submit'
   puente.onclick=()=>{campos[0].value='-33.6096';campos[1].value='-70.5755'}
   form.onsubmit=e=>{
     e.preventDefault()
     const p=punto32(campos[0].value,campos[1].value)
     if(!p){msg.textContent='Latitud entre −84 y 84. Longitud entre −180 y 180.';return}
     if(seleccionar(p))d.open=false
     else msg.textContent='Espera a que termine el viaje.'
   }
   form.append(puente,elegir);d.append(form,msg,crear('p','Confirma el descenso para verificar calles. © OpenStreetMap · OpenFreeMap · OpenMapTiles. Edificios recreados.'))
 }else d.append(crear('p','Esta versión no tiene activada la carga de calles.'))
 if(n==='TRAPPIST-1 e'||n==='Tierra'||n==='Próxima b'){
   const label=crear('label','Laboratorio · Albedo supuesto '),slider=crear('input'),out=crear('output')
   slider.type='range';slider.min='0';slider.max='90';slider.value='30'
   slider.style.cssText='display:block;width:100%;height:40px'
   slider.oninput=()=>{
     const a=Number(slider.value)/100
     out.textContent=slider.value+' % · TRAPPIST-1 '+[.646,.373,.252].map((s,i)=>'efg'[i]+' '+Math.round(clima32(s,a))+' K').join(' · ')
   }
   slider.oninput();label.append(slider,out)
   d.append(label,crear('p','Equilibrio sin efecto invernadero. No determina vida ni temperatura superficial.'),
     crear('p','Radio · 0 candidatos en 1327 estrellas. Límite idealizado al 95 % por objetivo: '+(100*limite32(1327,.95)).toFixed(4)+' %. No mide cuántas civilizaciones existen.'))
 }
 for(const k of ['keydown','keyup','pointerdown','pointerup','click','touchstart','touchend','wheel'])d.addEventListener(k,e=>e.stopPropagation())
 host.append(d)
}
