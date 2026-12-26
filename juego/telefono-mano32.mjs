// Teléfono original del Motor 32, con interfaz real del navegador sobre su pantalla.
const ANCHO=.059, ALTO=.117, FOV=50;

export function marcoTelefono32(r) {
  if (!r || ![r.left,r.top,r.width,r.height].every(Number.isFinite)||r.width<=0||r.height<=0) return null;
  const alto=Math.min(660,r.height*.81,r.width*.84*ALTO/ANCHO);
  const ancho=alto*ANCHO/ALTO;
  // Tres columnas de 44 px caben a partir de 160 px con sus márgenes.
  if(ancho<160)return null;
  return {x:r.left+(r.width-ancho)/2,y:r.top+(r.height-alto)/2,
    ancho,alto,aspect:r.width/r.height,distancia:ALTO*r.height/(2*alto*Math.tan(FOV*Math.PI/360))};
}

// Resuelve un codo sin modificar las longitudes del brazo; limita objetivos inalcanzables.
export function codoTelefono32(T,hombro,muneca,polo,l1,l2) {
  const eje=muneca.clone().sub(hombro),d=eje.length();
  if(d<1e-6||l1<1e-5||l2<1e-5)return null;
  eje.multiplyScalar(1/d);
  const alcance=Math.min(l1+l2-1e-5,Math.max(Math.abs(l1-l2)+1e-5,d));
  const doblez=polo.clone().addScaledVector(eje,-polo.dot(eje));
  if(doblez.lengthSq()<1e-8) {
    doblez.set(Math.abs(eje.y)<.9?0:1,Math.abs(eje.y)<.9?-1:0,0);
    doblez.addScaledVector(eje,-doblez.dot(eje));
  }
  doblez.normalize();
  const x=(l1*l1-l2*l2+alcance*alcance)/(2*alcance),y=Math.sqrt(Math.max(0,l1*l1-x*x));
  return {codo:hombro.clone().addScaledVector(eje,x).addScaledVector(doblez,y),
          muneca:hombro.clone().addScaledVector(eje,alcance)};
}

export function crearTelefonoMano32(T,J){
  const h=J.h.RightHand,i=J.h.RightHandIndex1,m=J.h.RightHandMiddle1,p=J.h.RightHandPinky1;
  if(!h||!i||!m||!p)return {actualizar(){return false},vincular(){},vista(){return false},cerrarVista(){},tocar(){},get visible(){return false}};
  const g=new T.Group();g.name='Teléfono en mano 32';g.visible=false;J.obj.add(g);
  const cuerpo=new T.Mesh(new T.BoxGeometry(.068,.135,.011),new T.MeshStandardMaterial({color:0x151b21,roughness:.32,metalness:.48}));
  const pantalla=new T.Mesh(new T.PlaneGeometry(ANCHO,ALTO),new T.MeshBasicMaterial({color:0x263747}));
  pantalla.position.z=.006;
  const lente=new T.Mesh(new T.CylinderGeometry(.002,.002,.0008,16),new T.MeshStandardMaterial({color:0x131821,roughness:.18,metalness:.5}));
  lente.rotation.x=Math.PI/2;lente.position.set(0,.063,.006);
  g.add(cuerpo,pantalla,lente);
  const a=new T.Vector3(),b=a.clone(),c=a.clone(),d=a.clone(),up=a.clone(),side=a.clone(),normal=a.clone(),centro=a.clone(),cabeza=a.clone(),m4=new T.Matrix4(),q=new T.Quaternion(),jq=new T.Quaternion();
  const posCam=a.clone(),quatCam=q.clone(),posPant=a.clone(),rotPant=q.clone(),normalPant=a.clone();
  let panel=null,marcoPrev=null,huella='',dedo=null,x=.5,y=.5,hasta=0,peso=0;
  function limpiarDedo(){dedo=null;hasta=0}
  function captar(e){
    if(!panel||panel.hidden)return;
    const r=panel.getBoundingClientRect();
    if(!r.width||!r.height)return;
    x=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));
    y=Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));
  }
  function vincular(el) {
    if(panel||!el)return;
    panel=el;
    const estilo=el.ownerDocument.createElement('style');
    estilo.textContent=`
#tel.manoTelefono32{left:var(--tel-x);top:var(--tel-y);right:auto;bottom:auto;width:var(--tel-w);height:var(--tel-h);background:transparent;box-shadow:none;padding:0;border-radius:5%;transition:none!important;transform:none;overflow:hidden}
#tel.manoTelefono32 .pant{border-radius:5%}
#tel.manoTelefono32 .rej{grid-template-columns:repeat(var(--tel-cols,4),minmax(0,1fr));padding:14px 8px;gap:12px 4px}
#tel.manoTelefono32 .ico{min-width:0;overflow-wrap:anywhere;font-size:10px}
#tel.manoTelefono32 .ico i{width:min(100%,48px);height:44px}
#tel.manoTelefono32 .bar{padding:8px 12px 5px}
#tel.manoTelefono32 .isla{width:48px;height:16px;margin-left:-24px}
#tel.manoTelefono32 .cue{padding-left:9px;padding-right:9px}
`;
    el.ownerDocument.head.append(estilo);
    el.addEventListener('pointerdown',e=>{if(!marcoPrev||dedo!==null||e.button!==0)return;dedo=e.pointerId;captar(e);hasta=performance.now()+250},{passive:true,capture:true});
    el.addEventListener('pointermove',e=>{if(dedo===e.pointerId)captar(e)},{passive:true,capture:true});
    const fin=e=>{if(e.pointerId===dedo){dedo=null;hasta=e.type==='pointerup'?performance.now()+250:0}};
    const win=el.ownerDocument.defaultView;
    for(const ev of ['pointerup','pointercancel'])win?.addEventListener(ev,fin,{passive:true,capture:true});
    el.addEventListener('lostpointercapture',fin,{passive:true,capture:true});
    win?.addEventListener('blur',limpiarDedo);
    el.ownerDocument.addEventListener('visibilitychange',()=>{if(el.ownerDocument.hidden)limpiarDedo()});
  }
  function cerrarVista(){
    if(panel?.classList.contains('manoTelefono32'))panel.classList.remove('manoTelefono32');
    huella='';marcoPrev=null;limpiarDedo();peso=0;
  }
  function actualizar(activo){
    if(!activo){g.visible=false;return false}
    h.getWorldPosition(a);m.getWorldPosition(b);i.getWorldPosition(c);p.getWorldPosition(d);
    up.copy(b).sub(a);const l=up.length();side.copy(c).sub(d);
    if(l<1e-4||side.lengthSq()<1e-8){g.visible=false;return false}
    up.normalize();side.addScaledVector(up,-side.dot(up));
    if(side.lengthSq()<1e-8){g.visible=false;return false}
    side.normalize();normal.crossVectors(side,up).normalize();
    // El cristal mira hacia el rostro. Se conserva la base del agarre.
    if(J.h.Head){J.h.Head.getWorldPosition(cabeza).sub(a);if(normal.dot(cabeza)<0){side.negate();normal.negate()}}
    centro.copy(a).addScaledVector(up,l*.85).addScaledVector(normal,l*.22);
    m4.makeBasis(side,up,normal);q.setFromRotationMatrix(m4);J.obj.getWorldQuaternion(jq).invert();
    g.quaternion.copy(jq.multiply(q));g.position.copy(J.obj.worldToLocal(centro));g.visible=true;g.updateWorldMatrix(true,true);return true;
  }
  function vista(cam,r,renderizar){
    if(!g.visible||!panel||panel.hidden||!r||![r.left,r.top,r.width,r.height].every(Number.isFinite)||r.width<=0||r.height<=0){cerrarVista();return false}
    const clave=[r.left,r.top,r.width,r.height].join('/');
    if(clave!==huella){
      marcoPrev=marcoTelefono32(r);huella=clave;
      if(marcoPrev){
        const k=marcoPrev;
        for(const [prop,v] of [['x',k.x],['y',k.y],['w',k.ancho],['h',k.alto]])panel.style.setProperty('--tel-'+prop,v+'px');
        panel.style.setProperty('--tel-cols',k.ancho<205?'3':'4');
        panel.classList.add('manoTelefono32');
      }else{
        panel.classList.remove('manoTelefono32');
        limpiarDedo();peso=0;
      }
    }
    const k=marcoPrev;if(!k)return false;
    // La cámara mira el plano frontal del teléfono; el DOM coincide con el cristal.
    pantalla.getWorldPosition(posPant);g.getWorldQuaternion(rotPant);
    normalPant.set(0,0,1).applyQuaternion(rotPant);
    posCam.copy(cam.position);quatCam.copy(cam.quaternion);
    const fov=cam.fov,aspect=cam.aspect,near=cam.near,zoom=cam.zoom;
    try{
      cam.position.copy(posPant).addScaledVector(normalPant,k.distancia);
      cam.quaternion.copy(rotPant);cam.fov=FOV;cam.aspect=k.aspect;cam.near=.025;cam.zoom=1;
      cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
      renderizar();
    }finally{
      cam.position.copy(posCam);cam.quaternion.copy(quatCam);cam.fov=fov;cam.aspect=aspect;cam.near=near;cam.zoom=zoom;
      cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
    }
    return true;
  }
  const hombro=new T.Vector3(),codo=hombro.clone(),mano=hombro.clone(),objetivo=hombro.clone(),contacto=hombro.clone(),ajuste=hombro.clone(),avance=hombro.clone(),polo=hombro.clone(),tmp=hombro.clone(),local=hombro.clone(),qi=q.clone();
  function tocar(dt,apunta,dedos){
    if(!g.visible||!panel||panel.hidden||!marcoPrev){peso=0;limpiarDedo();return}
    const activo=dedo!==null||performance.now()<hasta;
    peso+=(Number(activo)-peso)*(-Math.expm1(-Math.min(.1,Math.max(0,dt))*(activo?20:12)));
    if(peso<.005)return;
    const L=J.h.LeftArm,F=J.h.LeftForeArm,H=J.h.LeftHand,I=J.h.LeftHandIndex1;
    if(!L||!F||!H||!I)return;
    L.getWorldPosition(hombro);F.getWorldPosition(codo);H.getWorldPosition(mano);
    const l1=hombro.distanceTo(codo),l2=codo.distanceTo(mano);
    g.getWorldQuaternion(rotPant);
    contacto.set((x-.5)*ANCHO,(.5-y)*ALTO,.010);g.localToWorld(contacto);objetivo.copy(contacto);
    avance.set(.85,.38,-.30).normalize().applyQuaternion(rotPant);
    const punta=J.h.LeftHandIndex4||J.h.LeftHandIndex3||I;
    punta.getWorldPosition(tmp);
    const longitud=Math.max(.04,Math.min(.17,mano.distanceTo(tmp)+.012));
    objetivo.addScaledVector(avance,-longitud);
    polo.set(-.8,-.7,.6).applyQuaternion(rotPant);
    J.obj.getWorldQuaternion(qi).invert();
    function orientar(n,hijo,dir){local.copy(dir).applyQuaternion(qi);apunta(n,hijo,local.x,local.y,local.z,peso)}
    function resolver(){
      const solucion=codoTelefono32(T,hombro,objetivo,polo,l1,l2);
      if(!solucion)return false;
      orientar('LeftArm','LeftForeArm',tmp.copy(solucion.codo).sub(hombro));
      orientar('LeftForeArm','LeftHand',tmp.copy(solucion.muneca).sub(solucion.codo));
      orientar('LeftHand','LeftHandIndex1',avance);
      return true;
    }
    if(!resolver())return;
    dedos('Left',.58*peso);
    for(let j=1;j<=3;j++){
      const k=J.h['LeftHandIndex'+j];if(k?.userData.q)k.quaternion.slerp(k.userData.q,peso);
    }
    H.updateMatrixWorld(true);
    // Corrige la longitud efectiva del índice de cada malla sin estirar el brazo.
    if(peso>.85&&J.h.LeftHandIndex2&&J.h.LeftHandIndex3){
      for(let it=0;it<2;it++){
        J.h.LeftHandIndex3.getWorldPosition(ajuste);
        if(J.h.LeftHandIndex4)J.h.LeftHandIndex4.getWorldPosition(ajuste);
        else ajuste.addScaledVector(tmp.copy(ajuste).sub(J.h.LeftHandIndex2.getWorldPosition(local)),.65);
        ajuste.sub(contacto).negate().clampLength(0,.045);
        if(ajuste.lengthSq()<.000001)break;
        objetivo.add(ajuste);
        if(!resolver())break;
      }
    }
  }
  return {get visible(){return g.visible},actualizar,vincular,vista,cerrarVista,tocar};
}
