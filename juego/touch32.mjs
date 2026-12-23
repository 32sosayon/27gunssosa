// Contactos de pantalla del juego. Nunca abren el teléfono. Con dos dedos del
// mismo lado suprime tap accidental; izquierda+derecha conserva movimiento y mirada.
export function rolTouch32({iz,mueve,mira,n}){
 const rol=iz&&!mueve?'mover':!iz&&!mira?'mirar':!iz?'accion':'otro';
 return {rol,extra:rol==='accion'&&mueve&&mira&&n>=2}
}
export function marcarTouch32(d,otros){
 for(const a of otros)if(a.iz===d.iz){a.noTap=true;if(!d.extra)d.noTap=true}
 return d
}
export function permiteTap32(d,corto,otros){
 return !!(d&&!d.apunto&&!d.noTap&&corto&&(d.rol==='mirar'||d.rol==='accion'||(d.rol==='mover'&&otros===0)))
}
