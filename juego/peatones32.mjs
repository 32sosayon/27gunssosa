// Candidato corrección NPC ventanas y piso; 18 fixtures + 3 pruebas choca exacto, sintaxis. No WebGL ciudad.
// real.js base d4bdbb39947bd1a89e21044bfcdca41f463281a8: importar crearTerrenoPeaton32; instancia con CEL,
// añadir cargar(c) al final construir, quitar(c) en soltar; API peatonLibre:(x,z)=>sueloPeaton32.libre(x,z,.34).
// arriba depende de p.y>=ab.f*PISO-.2 && adentro(p), no J.pos; muebles solo ab.f===0||arriba.
// vida.js 246cef06e9809b2d6e451cfa32fefe3ebe465ccd: usar colocarPeaton32 solo civiles; validar antes de caminar,
// reemplazar salto d>14 por avanzarPeaton32 y recuperarRuta32; miedo también barrido. Sin policía/crimen.
const fin=Number.isFinite,punto=p=>Array.isArray(p)&&p.length>=2&&fin(p[0])&&fin(p[1]);
function dentro(r,x,z){let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++)if(r[i][1]>z!==r[j][1]>z&&x<(r[j][0]-r[i][0])*(z-r[i][1])/(r[j][1]-r[i][1])+r[i][0])c=!c;return c}
function d2(a,b,x,z){const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz;const t=l?Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l)):0;return (x-a[0]-dx*t)**2+(z-a[1]-dz*t)**2}
export function crearTerrenoPeaton32(cel=96){
 const celdas=new Map(),indice=new Map(),grandes=new Set(),clave=(x,z)=>Math.floor(x/cel)+','+Math.floor(z/cel);
 function quitar(c){const refs=celdas.get(c.k);if(!refs)return;for(const r of refs){if(r.grande)grandes.delete(r);else for(const k of r.keys){const b=indice.get(k);b?.delete(r);if(!b?.size)indice.delete(k)}}celdas.delete(c.k)}
 function cargar(c){
  if(!c||typeof c.k!=='string')return false;quitar(c);const refs=[];celdas.set(c.k,refs);
  for(const pol of [...(c.ed||[]).map(b=>b.r),...(c.ag||[])]){
   if(!Array.isArray(pol)||pol.length<3||!pol.every(punto))continue;
   let a=Infinity,b=Infinity,d=-Infinity,e=-Infinity;
   for(const p of pol){a=Math.min(a,p[0]);b=Math.min(b,p[1]);d=Math.max(d,p[0]);e=Math.max(e,p[1])}
   const r={pol,a,b,d,e,keys:[],grande:false};
   const i0=Math.floor((a-.75)/cel),j0=Math.floor((b-.75)/cel),i1=Math.floor((d+.75)/cel),j1=Math.floor((e+.75)/cel);
   if((i1-i0+1)*(j1-j0+1)>256){r.grande=true;grandes.add(r)}
   else for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const k=i+','+j;let b=indice.get(k);if(!b)indice.set(k,b=new Set());b.add(r);r.keys.push(k)}
   refs.push(r);
  }
  return true;
 }
 function libre(x,z,radio=.34){
  if(!fin(x)||!fin(z)||!fin(radio)||radio<0||radio>.75)return false;
  const k=clave(x,z);if(!celdas.has(k))return false;
  const ocupado=r=>{
   if(x+radio<r.a||x-radio>r.d||z+radio<r.b||z-radio>r.e)return false;
   if(dentro(r.pol,x,z))return true;
   const rr=radio*radio;
   for(let i=0;i<r.pol.length;i++)if(d2(r.pol[i],r.pol[(i+1)%r.pol.length],x,z)<=rr)return true;
   return false;
  };
  for(const r of indice.get(k)||[])if(ocupado(r))return false;
  for(const r of grandes)if(ocupado(r))return false;
  return true;
 }
 return {cargar,quitar,libre};
}
export function avanzarPeaton32(q,dx,dz,libre){
 if(!fin(q?.x)||!fin(q?.z)||!fin(dx)||!fin(dz)||typeof libre!=='function'||!libre(q.x,q.z))return 0;
 const d=Math.hypot(dx,dz);if(d<=1e-6)return 0;
 const escala=Math.min(1,.65/d);dx*=escala;dz*=escala;
 const x0=q.x,z0=q.z,n=Math.ceil(Math.hypot(dx,dz)/.14);
 const x=dx/n,z=dz/n;
 for(let i=0;i<n;i++){
  if(libre(q.x+x,q.z+z)){q.x+=x;q.z+=z}
  else if(Math.abs(x)>1e-6&&libre(q.x+x,q.z)){q.x+=x}
  else if(Math.abs(z)>1e-6&&libre(q.x,q.z+z)){q.z+=z}
  else break;
 }
 return Math.hypot(q.x-x0,q.z-z0);
}
export function colocarPeaton32(q,p,calles,azar,puntoRuta,libre){
 if(!Array.isArray(calles)||!calles.length)return false;
 for(let j=0;j<6;j++){
  const seg=calles[Math.min(calles.length-1,Math.max(0,Math.floor(azar()*calles.length)))];
  if(!seg||!fin(seg.L)||seg.L<=0||!fin(seg[4]))continue;
  const sen=azar()<.5?1:-1,s=azar()*seg.L,lado=(j%2===0?1:-1)*(q.lado===-1?-1:1);
  const e=puntoRuta({seg,sen,s},lado*sen*(seg[4]/2+1.3+(q.i%3)*.35),{});
  if(!e||!fin(e.x)||!fin(e.z)||!fin(e.dx)||!fin(e.dz)||Math.hypot(e.x-p.x,e.z-p.z)<13||!libre(e.x,e.z))continue;
  Object.assign(q,{seg,sen,s,lado,x:e.x,z:e.z,dir:Math.atan2(e.dx,e.dz),v:0,bloqueo32:0,fora32:0});return true;
 }
 return false;
}
export function recuperarRuta32(q,dt,mov,queria){
 if(!queria||mov>.002){q.bloqueo32=0;return false}
 q.bloqueo32=(q.bloqueo32||0)+Math.min(.1,Math.max(0,fin(dt)?dt:0));
 if(q.bloqueo32<2||!q.seg?.L)return false;
 q.bloqueo32=0;const s=q.seg,dx=s[2]-s[0],dz=s[3]-s[1],l=dx*dx+dz*dz;
 if(!(l>0))return false;
 const t=Math.max(0,Math.min(1,((q.x-s[0])*dx+(q.z-s[1])*dz)/l));
 q.sen=q.sen>0?-1:1;q.s=(q.sen>0?t:1-t)*s.L;q.v=0;return true;
}
