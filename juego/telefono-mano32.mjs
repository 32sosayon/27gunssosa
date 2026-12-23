// Prop cosmético de teléfono original, sigue huesos existentes; no crea avatar ni otra UI.
export function crearTelefonoMano32(T,J){
 const h=J.h.RightHand,i=J.h.RightHandIndex1,m=J.h.RightHandMiddle1,p=J.h.RightHandPinky1;
 if(!h||!i||!m||!p)return {actualizar(){return false},get visible(){return false}};
 const g=new T.Group();g.name='Teléfono en mano 32';g.visible=false;J.obj.add(g);
 const cuerpo=new T.Mesh(new T.BoxGeometry(.068,.135,.011),new T.MeshStandardMaterial({color:0x151b21,roughness:.55,metalness:.25}));
 const pantalla=new T.Mesh(new T.PlaneGeometry(.059,.117),new T.MeshBasicMaterial({color:0x334e60}));pantalla.position.z=.006;g.add(cuerpo,pantalla);
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),d=new T.Vector3(),up=new T.Vector3(),side=new T.Vector3(),normal=new T.Vector3(),centro=new T.Vector3(),m4=new T.Matrix4(),q=new T.Quaternion(),jq=new T.Quaternion();
 return {get visible(){return g.visible},actualizar(activo){
  if(!activo){g.visible=false;return false}
  h.getWorldPosition(a);m.getWorldPosition(b);i.getWorldPosition(c);p.getWorldPosition(d);
  up.copy(b).sub(a);const l=up.length();side.copy(c).sub(d);if(l<1e-4||side.lengthSq()<1e-8){g.visible=false;return false}
  up.normalize();side.addScaledVector(up,-side.dot(up));if(side.lengthSq()<1e-8){g.visible=false;return false}side.normalize();
  normal.crossVectors(side,up).normalize();centro.copy(a).addScaledVector(up,l*.85).addScaledVector(normal,l*.22);
  m4.makeBasis(side,up,normal);q.setFromRotationMatrix(m4);J.obj.getWorldQuaternion(jq).invert();g.quaternion.copy(jq.multiply(q));g.position.copy(J.obj.worldToLocal(centro));g.visible=true;return true
 }};
}
