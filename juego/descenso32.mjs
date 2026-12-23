// Rebase de a08ce688e33b0fae8e04738ee0eceabb2e229a4b, sin inventar terreno.
export const lon32=x=>((x+180)%360+360)%360-180;
export function rayo32(o,d,c,r){if(![...o,...d,...c,r].every(Number.isFinite)||r<=0)return null;const a=d.reduce((s,x)=>s+x*x,0);if(a<1e-12)return null;const p=o.map((x,i)=>x-c[i]),b=p.reduce((s,x,i)=>s+x*d[i],0),q=p.reduce((s,x)=>s+x*x,0)-r*r,h=b*b-a*q;if(h<0)return null;const f=Math.sqrt(h),t=(-b-f)/a,u=(-b+f)/a,k=t>=0?t:u>=0?u:NaN;return Number.isFinite(k)?p.map((x,i)=>(x+k*d[i])/r):null}
export function geo32(n){if(!n.every(Number.isFinite)||Math.hypot(...n)<1e-12)return null;const l=Math.hypot(...n);return {lat:Math.asin(Math.max(-1,Math.min(1,n[1]/l)))*180/Math.PI,lon:Math.hypot(n[0],n[2])<1e-10?0:lon32(Math.atan2(-n[2],n[0])*180/Math.PI)}}
export function destino32(lat,lon){if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>84)return null;return Object.freeze({lat,lon:lon32(lon)})}
export function tesX32(x,k=16384){return ((x%k)+k)%k}
export function marco32(lat,lon){const d=destino32(lat,lon);if(!d)return null;const k=16384,a=d.lat*Math.PI/180;return {...d,tx:(d.lon+180)/360*k,ty:(1-Math.log(Math.tan(a)+1/Math.cos(a))/Math.PI)/2*k,mt:40075016.686*Math.cos(a)/k}}
export function coord32(m,x,z){if(!m||!Number.isFinite(x)||!Number.isFinite(z))return null;const k=16384;return [Math.atan(Math.sinh(Math.PI*(1-2*(m.ty+z/m.mt)/k)))*180/Math.PI,lon32((m.tx+x/m.mt)/k*360-180)]}
export function puntosCalle32(ce){const a=[];for(const c of ce)for(const [x,z,ex,ez,w] of c.ca||[]){if(![x,z,ex,ez,w].every(Number.isFinite)||w<5)continue;const dx=ex-x,dz=ez-z,l=dx*dx+dz*dz;if(l<144)continue;const t=Math.max(0,Math.min(1,-(x*dx+z*dz)/l)),px=x+dx*t,pz=z+dz*t,s=Math.hypot(px,pz);if(s<=80)a.push({x:px,z:pz,dir:Math.atan2(dx,dz),ancho:w,desvio:s,normal:[dz/Math.sqrt(l),-dx/Math.sqrt(l)]})}return a.sort((x,y)=>x.desvio-y.desvio)}
export const calle32=ce=>puntosCalle32(ce)[0]||null;
export function llegada32(ce,libre){if(typeof libre!=='function')return null;let mejor=null;
 for(const r of puntosCalle32(ce).slice(0,64)){
  const [nx,nz]=r.normal,w=r.ancho/2;
  // Elegir coordenada exacta sólo si la vereda está cubierta y libre, no inventar calles/terreno.
  if(r.desvio>=w+.5&&r.desvio<=w+3.2&&libre(0,0))return {...r,px:0,pz:0,desvio:0};
  for(const lado of [-1,1])for(const off of [.8,1.3,2.1]){
   const px=r.x+nx*(w+off)*lado,pz=r.z+nz*(w+off)*lado,desvio=Math.hypot(px,pz);
   if(desvio<=80&&(!mejor||mejor.desvio>desvio)&&libre(px,pz))mejor={...r,px,pz,desvio};
  }
 }
 return mejor;
}
export function ndc32(rect,x,y){if(!rect||![rect.left,rect.top,rect.width,rect.height,x,y].every(Number.isFinite)||rect.width<=0||rect.height<=0)return null;const a=(x-rect.left)/rect.width,b=(y-rect.top)/rect.height;return a>=0&&a<=1&&b>=0&&b<=1?[a*2-1,1-b*2]:null}
export function conPlazo32(p,ms=15000){let id;return Promise.race([Promise.resolve(p),new Promise((_,no)=>{id=setTimeout(()=>no(Error('Tiempo de espera del mapa agotado.')),ms)})]).finally(()=>clearTimeout(id))}
export async function transaccion32({preparar,confirmar,revertir}){try{const r=await preparar();if(!r){await revertir();return null}await confirmar(r);return r}catch(e){await revertir();throw e}}
