// Optional private candidate: close camera in the actual car frame, no physics changes.
// El auto de la 27 lleva el volante al centro: la vista va en el asiento central, delante del apoyacabezas.
export const OJO_CABINA32=Object.freeze([0,.98,.42]);
export const MIRA_CABINA32=Object.freeze([0,.80,1.92]);
export function vistaCabina32(T){
 let pedida=false, activa=false, nearAnterior=null, fovAnterior=null;const ojo=new T.Vector3(),mir=new T.Vector3();
 function toggle(estado){if(!estado?.conduce||estado?.bloqueada)return false;pedida=!pedida;return pedida}
 function reset(cam){if(activa){cam.near=nearAnterior;cam.fov=fovAnterior;cam.updateProjectionMatrix();activa=false;}pedida=false;}
 function paso(cam,estado){
  if(!pedida||!estado?.conduce||estado?.bloqueada||!estado?.auto||!estado?.auto.isObject3D){reset(cam);return false;}
  if(!activa){nearAnterior=cam.near;fovAnterior=cam.fov;activa=true;}
  estado.auto.updateWorldMatrix(true,false);
  ojo.set(...(estado.ojo||OJO_CABINA32));mir.set(...(estado.mira||MIRA_CABINA32));
  estado.auto.localToWorld(ojo);estado.auto.localToWorld(mir);
  if(![...ojo.toArray(),...mir.toArray()].every(Number.isFinite)||ojo.distanceToSquared(mir)<.01){reset(cam);return false;}
  cam.position.copy(ojo);cam.lookAt(mir);cam.near=.035;cam.fov=cam.aspect<.8?74:54;/* celular vertical: más campo para no quedar encima del volante */cam.updateProjectionMatrix();cam.updateMatrixWorld();
  return true;
 }
 return {toggle,paso,reset,get activa(){return activa},get pedida(){return pedida}}
}
