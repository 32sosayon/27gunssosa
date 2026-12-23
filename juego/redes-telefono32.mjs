const artistas={
 '27 OS':{nombre:'27gunssosa',canal:'https://www.youtube.com/channel/UCnF3K1g7vj-qCGYUXjaDjMA',video:['Video del catálogo','https://www.youtube.com/watch?v=rrcv00mMTlc']},
 '509 OS':{nombre:'LaFnn509',canal:'https://www.youtube.com/channel/UCQ1ekUNc2GBatyjxV-8K5ZA',video:['Una 23','https://www.youtube.com/watch?v=6rE374t4N7A']},
 'SOSAYON OS':{nombre:'32sosayon',canal:'https://www.youtube.com/@32sosayon'}
};
const redes=new Set(['youtube','instagram','tiktok']);
export function portadaLocal32(path){
 const m=typeof path==='string'&&path.match(/^(\/(?:[a-z\d_-]+\/)*)?(?:jugar\/32sosayon|juego)(?:\/|$)/i);
 return m?m[1]||'/':null;
}
export function tarjetasRed32(so,red,path){
 if(!redes.has(red)||!Object.hasOwn(artistas,so))return null;
 const a=artistas[so], local=portadaLocal32(path);
 const canal={texto:'Canal de YouTube de '+a.nombre,href:a.canal,externo:true};
 const dentro=local?[{texto:'Volver a la portada de este sitio',href:local,externo:false}]:[];
 return red==='youtube'?
 {texto:'Canal y videos de '+a.nombre,links:[canal,...(a.video?[{texto:a.video[0],href:a.video[1],externo:true}]:[]),...dentro]}:
 {texto:'No hay un perfil de '+(red==='instagram'?'Instagram':'TikTok')+' confirmado para '+a.nombre+'. Puedes abrir su canal verificado.',links:[canal,...dentro]};
}
