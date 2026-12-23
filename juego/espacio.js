// Sistema solar en tiempo real: posiciones de hoy (Astronomy Engine), tamanos y distancias reales.
// La camara es el origen. Cada astro se acerca y se achica en la misma proporcion: se ve igual que a escala real y no pierde precision.
import * as T from 'three'
const A = globalThis.Astronomy, UA = 149597870.7, RAD = Math.PI / 180
// radio en km, tipo de superficie y paleta. Lo que se sabe de cada uno va en el texto.
const D = [
  ['Sol', 696000, 0, ['#fff3d8', '#ffb347', '#ff7a18'], 'Tiene más del 99 % de la masa del sistema solar. Su superficie está a unos 5.500 °C.'],
  ['Mercurio', 2440, 1, ['#8d8782', '#5b5550', '#b7afa6'], 'De día llega a 430 °C y de noche baja a −180 °C, porque casi no tiene aire.'],
  ['Venus', 6052, 2, ['#e9d3a0', '#c79a55', '#fff2d2'], 'El más caliente: unos 465 °C. Sus nubes son de ácido sulfúrico.'],
  ['Tierra', 6371, 3, ['#ffffff', '#ffffff', '#ffffff'], 'El único lugar donde se conoce vida. Elige un lugar y baja.'],
  ['Marte', 3390, 4, ['#b5613a', '#6e3320', '#e0a877'], 'Desierto frío con casquetes de hielo y el volcán más alto del sistema solar.'],
  ['Júpiter', 69911, 5, ['#d8c3a0', '#a1683f', '#f3ead8'], 'La Gran Mancha Roja es una tormenta más ancha que la Tierra.'],
  ['Saturno', 58232, 5, ['#e2cf9f', '#c0a26b', '#f4e8c6'], 'Sus anillos son hielo y roca, con unos 10 metros de grosor en casi toda su extensión.'],
  ['Urano', 25362, 5, ['#a9dfe3', '#8bcdd6', '#cdf1f0'], 'Gira acostado: su eje está inclinado 98 grados.'],
  ['Neptuno', 24622, 5, ['#4f7fd6', '#2c4fb0', '#a9c8f5'], 'Los vientos más rápidos: más de 2.000 km/h. Su aire es hidrógeno, helio y un poco de metano.'],
  ['Luna', 1737, 1, ['#9b9893', '#55534f', '#c9c5bd'], 'Se aleja de la Tierra unos 3,8 centímetros por año.', 'Tierra'],
  ['Ío', 1822, 6, ['#dcc45a', '#a8632a', '#f4eeb8'], 'El lugar con más volcanes activos del sistema solar.', 'Júpiter'],
  ['Europa', 1561, 7, ['#cfc3ad', '#8a5a3c', '#f4f0e6'], 'Bajo su hielo hay señales de un océano salado.', 'Júpiter'],
  ['Titán', 2575, 2, ['#d99a3c', '#a86a1f', '#f0c276'], 'Tiene lluvia, ríos y mares, pero de metano y etano líquidos.', 'Saturno'],
  ['Tritón', 1353, 7, ['#d9c9c0', '#9c7f78', '#f3ece6'], 'La Voyager 2 vio géiseres de nitrógeno. Gira al revés que Neptuno.', 'Neptuno'],
  ['Supernova', 4.7e13, 8, ['#ffffff', '#ffffff', '#ffffff'], 'Una estrella gigante explotó y quedaron estos restos. Su luz llegó a la Tierra hace unos 340 años. Lo que ves es una recreación del estallido, no un video en vivo.', null, [350.85, 58.815, 11000]],
  ['Agujero negro', 1e6, 9, ['#ffffff', '#ffffff', '#ffffff'], 'Se come el gas de una estrella vecina. Aquí el agujero está muy agrandado para poder verlo; el brillo es el gas que cae girando.', null, [299.59, 35.2016, 7200]],
  ['Cometa Encke', 2.4, 1, ['#777169', '#4a4640', '#9b948a'], 'Vuelve cada 3,3 años. Su cola solo aparece cuando el Sol lo calienta. Posición aproximada.'],
]
const EN = { Mercurio: 'Mercury', Venus: 'Venus', Tierra: 'Earth', Marte: 'Mars', 'Júpiter': 'Jupiter', Saturno: 'Saturn', Urano: 'Uranus', Neptuno: 'Neptune', Luna: 'Moon', Sol: 'Sun' }
const EPS = 23.4392911 * RAD, v = (x, y, z) => new T.Vector3(x, y, z)
const deEQ = (x, y, z) => v(x, z, -y)                               // ecuatorial J2000 -> y arriba
const deEC = (x, y, z) => deEQ(x, y * Math.cos(EPS) - z * Math.sin(EPS), y * Math.sin(EPS) + z * Math.cos(EPS))
const NOISE = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
float cr(vec3 p){vec3 i=floor(p),f=fract(p);float o=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z),c=i+g;float r=.14+.34*h3(c+9.);vec3 q=g+vec3(h3(c),h3(c+3.),h3(c+5.))-f;float d=length(q)/r;o+=smoothstep(1.35,1.,d)*smoothstep(.72,1.,d)*.55-smoothstep(.95,.35,d)*.5;}return o;}
float alt(vec3 p,int k){if(k==1)return fb(p*3.)*.5+cr(p*4.)*.32+cr(p*11.)*.20+cr(p*27.)*.10;if(k==4)return fb(p*2.6)*.8+fb(p*11.)*.3+cr(p*9.)*.05;if(k==6)return fb(p*6.)*.5;return fb(p*4.)*.3;}`
const VS = 'varying vec3 o,w;varying vec2 u;void main(){o=normalize(position);u=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}'
const FS = NOISE + `varying vec3 o,w;varying vec2 u;uniform vec3 a,b,c,sol,ce;uniform float t,ro,an;uniform int k;uniform sampler2D dia,noc,nub;uniform mat3 rot;
void main(){vec3 n=normalize(w-ce),e=normalize(-w),p=o;float nv=max(dot(n,e),0.);vec3 col;float rim=pow(1.-nv,3.);vec3 em=vec3(0.),atm=vec3(0.);
if(k==0){float g=fb(p*38.+t*.03)*.6+fb(p*9.-t*.012)*.6;col=mix(c,a,smoothstep(.3,.85,g))*mix(.45,1.15,pow(nv,.45));gl_FragColor=vec4(col*3.2,1.);return;}
float l=dot(n,sol);
if(k==3){vec3 d=texture2D(dia,u).rgb;d*=d;vec3 m=texture2D(nub,vec2(u.x+t*.00002,u.y)).rgb;float nu=smoothstep(.12,.85,m.r);float ag=texture2D(nub,u).g;float r=pow(max(dot(n,normalize(sol+e)),0.),90.)*ag*(1.-nu);
 float so=texture2D(nub,vec2(u.x+t*.00002,u.y)+vec2(.0012,.0008)).r;col=mix(d*(1.-.45*smoothstep(.2,.9,so)),vec3(.86,.9,.95),nu)+r*vec3(1.,.86,.62)*1.6;vec3 z=texture2D(noc,u).rgb;em=z*z*vec3(1.6,1.15,.7)*(1.-nu*.75)*smoothstep(.08,-.14,l);atm=vec3(.22,.48,1.);}
else if(k==5){float la=p.y,x=t*.004*ro;vec3 q=vec3(p.x,p.y,p.z);float s=sin(x*cos(la*9.)),cc=cos(x*cos(la*9.));q.xz=mat2(cc,-s,s,cc)*q.xz;float tu=fb(q*vec3(5.,16.,5.)+fb(q*9.)*1.4)-.5;float y=la+tu*.05*an;
 float ba=.5+.5*sin(y*(19.+an*6.)+sin(y*47.)*.7);float f=fb(vec3(q.x*7.,y*60.,q.z*7.));col=mix(a,b,ba*(.25+.75*an)*.85);col=mix(col,c,smoothstep(.45,.8,f)*(.25+.35*an));col*=.86+.28*fb(q*vec3(22.,90.,22.));
 if(an>.9){vec2 g=vec2(atan(p.z,p.x)-1.2,(la+.375)*1.7);float d=length(g*vec2(4.2,8.));float gi=fb(vec3(g*30.,d*3.-t*.02));col=mix(col,vec3(.62,.23,.13)*(.75+.6*gi),smoothstep(1.,.72,d));col=mix(col,c,smoothstep(1.35,1.05,d)*smoothstep(.9,1.05,d)*.6);}
 if(ro>5.){float ci=smoothstep(.58,.82,fb(vec3(q.x*5.,la*46.,q.z*5.)+vec3(0.,0.,t*.03)));col=mix(col,vec3(.92,.96,1.),ci*.75);vec2 g=vec2(atan(p.z,p.x)-.4,(la+.34)*1.6);col=mix(col,b*.35,smoothstep(1.,.45,length(g*vec2(5.,10.)))*.8);atm=vec3(.12,.25,.8);}else atm=a*.18;}
else if(k==2){vec3 q=p;q.xz+=.18*vec2(sin(p.y*4.+t*.01),cos(p.y*4.+t*.01));float f=fb(q*vec3(3.,9.,3.)+fb(q*5.));col=mix(b,a,smoothstep(.25,.7,f));col=mix(col,c,smoothstep(.55,.8,f)*.5);atm=a*.5;l=l*.85+.12;}
else{float h=alt(p,k),ep=.0016;vec3 tx=normalize(cross(p,vec3(.13,1.,.21))),ty=cross(p,tx);vec3 dn=tx*(alt(normalize(p+tx*ep),k)-h)+ty*(alt(normalize(p+ty*ep),k)-h);vec3 m=normalize(rot*normalize(p-dn/ep*.075));l=mix(l,dot(m,sol),.85)*smoothstep(-.1,.1,dot(n,sol));
 float f=fb(p*2.2);col=mix(b,a,smoothstep(.25,.7,f+h*.25));col=mix(col,c,smoothstep(.55,.9,h+.12)*.55);if(k==4){float ca=smoothstep(.93,.965,abs(p.y)+.03*fb(p*14.));col=mix(col,vec3(.93,.94,.95),ca);atm=vec3(.45,.24,.14)*.6;}
 if(k==6){float ma=smoothstep(.72,.78,ns(p*7.))+smoothstep(.8,.84,ns(p*17.+3.));col=mix(col,vec3(.12,.08,.06),min(1.,ma));}if(k==7){float gr=1.-smoothstep(0.,.035,abs(fb(p*3.3)-.5));gr+=.6*(1.-smoothstep(0.,.02,abs(fb(p*7.+4.)-.48)));col=mix(col,b,min(1.,gr)*.6);}}
float lu=smoothstep(-.02,1.,l)*1.05+smoothstep(-.06,.14,l)*.06;if(length(atm)>0.)lu=max(lu,smoothstep(-.22,.9,l)*.8);gl_FragColor=vec4(col*lu*2.1+em+atm*rim*smoothstep(-.25,.5,l)*1.5+col*.004,1.);}`
const COMP = d => 10 * Math.log10(1 + d / 1000)

const BH = NOISE + `varying vec2 u;uniform float t;
vec4 disco(vec2 q,float lo){float R=length(q);if(R<1.9||R>6.2)return vec4(0.);float an=atan(q.y,q.x)+t*2.6/pow(R,1.5);float f=fb(vec3(cos(an)*R*.8,sin(an)*R*.8,R*2.4))*.7+fb(vec3(R*7.,cos(an)*1.5,sin(an)*1.5))*.6;float b=smoothstep(1.9,2.3,R)*smoothstep(6.2,3.4,R);float T_=pow(2.2/R,1.6);vec3 c=mix(vec3(1.,.28,.05),vec3(1.,.86,.66),clamp(T_*1.25,0.,1.));float dop=pow(1.+.55*lo,3.);return vec4(c*f*b*(.5+2.8*T_)*dop,clamp(b*f*1.7,0.,1.));}
void main(){vec2 p=u*7.;float r=length(p);vec3 c=vec3(0.);float a=0.;float inc=.17;
vec4 bk=vec4(0.);if(r>1.){float k=1.+2.4/(r*r);vec2 arr=vec2(p.x,(abs(p.y)-0.)/1.);float dy=r-1.;float R=1.9+dy*3.1;float ang=atan(abs(p.y),p.x);vec2 q=vec2(cos(ang),sin(ang))*R;bk=disco(q,-p.x/r)*smoothstep(.0,.16,dy)*smoothstep(1.45,.5,dy)*(p.y>0.?1.:.55);}
c=bk.rgb;a=max(bk.a,1.-smoothstep(1.,1.04,r));c*=smoothstep(1.,1.05,r);c+=vec3(1.,.72,.42)*exp(-pow((r-1.06)/.028,2.))*1.6;
vec2 q=vec2(p.x,p.y/inc);vec4 d=disco(q,-p.x/max(1.,length(q)));bool fr=p.y<0.||r>1.;float m=(p.y>0.&&r<1.05)?0.:1.;d*=m;c=mix(c,d.rgb,d.a)+d.rgb*.15;a=max(a,d.a);
c+=vec3(1.,.45,.16)*.05/(1.+r*r*.35)*smoothstep(7.,3.,r)*step(1.,r);gl_FragColor=vec4(c,a);}`
const SN = NOISE + `varying vec2 u;uniform float t;
void main(){float T_=mod(t,24.);float r=length(u);vec3 c=vec3(0.);float a=0.;float A=atan(u.y,u.x);
float vi=1.-smoothstep(4.6,5.,T_);float pu=.030*(1.+.10*sin(T_*7.)*smoothstep(0.,4.,T_))*mix(1.,.25,smoothstep(4.2,4.9,T_));c+=vi*vec3(1.,.42,.20)*(smoothstep(pu,pu*.8,r)*3.+pu*.09/(r*r+.002));
float e=T_-5.;if(e>0.){float fl=exp(-e*1.5);c+=vec3(.85,.92,1.)*fl*(.16/(r*r+.010))*pow(max(0.,1.-r),1.6)*1.8;float R=.80*(1.-exp(-e*.22));float sum=0.;vec3 em=vec3(0.);
 for(int i=0;i<18;i++){float z=(float(i)/17.*2.-1.)*R*1.12;vec3 q=vec3(u,z);float d=length(q);vec3 n=q/max(d,1e-4);float w=fb(n*3.2)+.5*fb(n*9.);float sh=R*(.74+.34*w);float fi=1.-abs(fb(n*7.+d*3./max(R,.05))*2.-1.);float de=exp(-pow((d-sh)/(R*.075+.004),2.))*(.25+1.7*pow(fi,5.));float o3=smoothstep(.46,.62,fb(n*2.4+5.));vec3 k=mix(vec3(1.,.30,.12),vec3(.25,.75,.95),o3);k=mix(k,vec3(.95,.80,.55),smoothstep(.6,.75,fb(n*5.+11.))*.7);em+=k*de;}
 c+=em*(.24+1.8*fl)*smoothstep(0.,.4,e)*smoothstep(19.,16.5,e);c+=vec3(.35,.5,1.)*.05*exp(-pow((r-R*1.12)/(.012+R*.02),2.))*smoothstep(19.,16.5,e);c+=vec3(.7,.85,1.)*.00006/(r*r+.00004)*smoothstep(1.,3.,e)*smoothstep(19.,17.,e);}
c*=smoothstep(1.,.80,r);gl_FragColor=vec4(c,0.);}`
export function crearEspacio(R, TL) {
  const S = new T.Scene(), cam = new T.PerspectiveCamera(42, 1, .0004, 400), rel = { t0: Date.now(), t: 0 }, cuerpos = {}, blanco = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blanco.needsUpdate = true; S.background = new T.Color(0)
  const mapa = (n, u, k, srgb) => TL.load(`./t/${n}.webp`, x => { x.anisotropy = 8; x.wrapS = T.RepeatWrapping; u[k].value = x })
  // cielo: estrellas con brillo repartido como en la realidad (muchas debiles, pocas brillantes) y la banda de la Via Lactea en su plano
  const N = 9000, po = [], co = [], ta = [], gal = deEQ(-.8676661, -.1980764, .4559838), rnd = (s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x6D2B79F5 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296))(32)
  for (let i = 0; i < N; i++) { const d = v(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1); if (d.length() > 1 || d.length() < .1) { i--; continue } d.normalize(); if (i % 2) d.addScaledVector(gal, -d.dot(gal) * (.75 + .2 * rnd())).normalize(); po.push(d.x * 300, d.y * 300, d.z * 300); const m = Math.pow(rnd(), 9), c = new T.Color().setHSL(rnd() < .35 ? .08 : .6, .5 * rnd(), .8); co.push(c.r * (.10 + 2.4 * m), c.g * (.10 + 2.4 * m), c.b * (.10 + 2.4 * m)); ta.push(1.2 + 2.2 * m) }
  const eg = new T.BufferGeometry(); eg.setAttribute('position', new T.Float32BufferAttribute(po, 3)); eg.setAttribute('color', new T.Float32BufferAttribute(co, 3)); eg.setAttribute('s', new T.Float32BufferAttribute(ta, 1))
  const est = new T.Points(eg, new T.ShaderMaterial({ vertexShader: 'attribute float s;attribute vec3 color;varying vec3 c;void main(){c=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=s;}', fragmentShader: 'varying vec3 c;void main(){gl_FragColor=vec4(c,1.);}', depthWrite: false, depthTest: false })); est.renderOrder = -9; est.frustumCulled = false; S.add(est)
  const via = new T.Mesh(new T.SphereGeometry(310, 48, 32), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, uniforms: { g: { value: gal }, ce: { value: deEQ(-.0548755, -.8734371, -.4838350) } }, vertexShader: 'varying vec3 o;void main(){o=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: NOISE + 'varying vec3 o;uniform vec3 g,ce;void main(){vec3 p=normalize(o);float b=dot(p,g);float f=fb(p*5.),po=fb(p*11.+3.);float l=exp(-b*b*(26.-14.*f))*(.35+.9*smoothstep(-.4,1.,dot(p,ce)));l*=mix(1.,.25,smoothstep(.48,.66,po)*exp(-b*b*160.));gl_FragColor=vec4(vec3(.62,.60,.66)*l*f*.075,1.);}' })); via.renderOrder = -10; S.add(via)
  const geo = new T.SphereGeometry(1, 128, 80)
  for (const [n, r, k, p, txt, padre, cel] of D) {
    const c = p.map(x => new T.Color(x)), u = { a: { value: c[0] }, b: { value: c[1] }, c: { value: c[2] }, sol: { value: v(1, 0, 0) }, ce: { value: v(0, 0, 0) }, t: { value: 0 }, ro: { value: n === 'Neptuno' ? 9 : n === 'Júpiter' ? 4 : 2 }, an: { value: n === 'Júpiter' ? 1 : n === 'Saturno' ? .45 : n === 'Neptuno' ? .35 : .08 }, k: { value: k }, dia: { value: blanco }, noc: { value: blanco }, nub: { value: blanco }, rot: { value: new T.Matrix3() } }
    if (k === 3) { mapa('tierra_dia', u, 'dia'); mapa('tierra_noche', u, 'noc'); mapa('tierra_nubes', u, 'nub') }
    const m = new T.Mesh(geo, new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: u })), g = new T.Group(); g.add(m); m.frustumCulled = false; S.add(g)
    const o = cuerpos[n] = { n, r, k, txt, padre, g, m, u, pos: v(0, 0, 0), q: new T.Quaternion() }; if (cel) { const ra = cel[0] * RAD, de = cel[1] * RAD; o.al = cel[2]; o.fijo = deEQ(Math.cos(de) * Math.cos(ra), Math.cos(de) * Math.sin(ra), Math.sin(de)).multiplyScalar(cel[2] * 9.4607e12); o.pos.copy(o.fijo); m.visible = false; const a = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: k === 8 ? SN : BH })); a.frustumCulled = false; g.add(a); o.lam = a }
    if (n === 'Saturno') { const a = new T.Mesh(new T.RingGeometry(74658 / r, 136775 / r, 256, 1), new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false, uniforms: { sol: u.sol, ce: u.ce, R: { value: 1 }, nl: { value: v(0, 1, 0) } }, vertexShader: 'varying vec3 o,w;void main(){o=position;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: NOISE + 'varying vec3 o,w;uniform vec3 sol,ce,nl;uniform float R;void main(){float k=length(o.xy)*58232.;float d=k<92000.?.16:k<117580.?.92:k<122170.?.07:k>133400.&&k<133730.?.02:.62;float f=ns(vec3(k*.0011,1.,2.))*.5+ns(vec3(k*.0067,4.,2.))*.35+ns(vec3(k*.021,4.,9.))*.15;d*=.55+.75*f;vec3 q=w-ce;float b=dot(q,sol);float so=(b<0.&&length(q-sol*b)<R)?.03:1.;float il=.35+.65*sqrt(abs(dot(nl,sol)));float con=dot(nl,sol)*dot(nl,normalize(-w))>0.?1.:.35;gl_FragColor=vec4(vec3(.86,.76,.60)*mix(.6,1.05,f)*so*il*con*1.6,min(1.,d));}' })); a.rotation.x = -Math.PI / 2; a.frustumCulled = false; g.add(a); o.anillo = a }
    if (n === 'Sol' || n === 'Cometa Encke') { const a = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { col: { value: new T.Color(n === 'Sol' ? '#ffb45c' : '#8fe6c4') }, f: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform vec3 col;uniform float f;void main(){float d=length(u);float h=pow(max(0.,1.-d),3.)*.9+.012/(d*d+.012)*smoothstep(1.,.5,d);gl_FragColor=vec4(col*h*f,1.);}' })); a.frustumCulled = false; g.add(a); o.halo = a }
    if (n === 'Cometa Encke') { const L = 3e6, c = new T.Mesh(new T.CylinderGeometry(1, .12, 1, 24, 24, true), new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: u.t, f: { value: 1 } }, vertexShader: 'varying vec2 u;varying vec3 o;void main(){u=uv;o=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: NOISE + 'varying vec2 u;varying vec3 o;uniform float t,f;void main(){float a=pow(1.-u.y,2.2)*(.35+.9*ns(vec3(o.x*9.,o.y*7.-t*.25,o.z*9.)));gl_FragColor=vec4(vec3(.42,.70,1.)*a*.16*f,1.);}' })); c.frustumCulled = false; g.add(c); o.cola = c; o.largo = L }
  }
  const kep = (a, e, i, O, w, M) => { let E = M; for (let j = 0; j < 40; j++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); const x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E), cO = Math.cos(O), sO = Math.sin(O), cw = Math.cos(w), sw = Math.sin(w), ci = Math.cos(i), si = Math.sin(i); return deEC((cO * cw - sO * sw * ci) * x + (-cO * sw - sO * cw * ci) * y, (sO * cw + cO * sw * ci) * x + (-sO * sw + cO * cw * ci) * y, sw * si * x + cw * si * y).multiplyScalar(UA) }
  const eje = v(0, 1, 0), X = v(1, 0, 0), Q = new T.Quaternion(), H = new T.Quaternion()
  function ubicar() { const f = new Date(rel.t0 + rel.t * 1000), at = A.MakeTime(f)
    for (const o of Object.values(cuerpos)) { const e = EN[o.n]
      if (o.fijo) continue; if (e && e !== 'Sun') { const p = A.HelioVector(e, at); o.pos.copy(deEQ(p.x, p.y, p.z)).multiplyScalar(UA) }
      if (e) { const r = A.RotationAxis(e, at), n = deEQ(r.north.x, r.north.y, r.north.z).normalize(); const nodo = deEQ(-Math.sin(r.ra * 15 * RAD), Math.cos(r.ra * 15 * RAD), 0).normalize(); const z = nodo.clone().cross(n); const base = new T.Matrix4().makeBasis(nodo, n, z); o.q.setFromRotationMatrix(base).multiply(H.setFromAxisAngle(eje, r.spin * RAD)); o.norte = n } }
    const jm = A.JupiterMoons(at), J = cuerpos['Júpiter'].pos; for (const [n, k] of [['Ío', 'io'], ['Europa', 'europa']]) cuerpos[n].pos.copy(deEQ(jm[k].x, jm[k].y, jm[k].z)).multiplyScalar(UA).add(J)
    for (const [n, P, a, d, s, i] of [['Titán', 'Saturno', 1221870, 15.945, 1, 0], ['Tritón', 'Neptuno', 354760, 5.877, -1, 23]]) { const b = cuerpos[P], an = s * at.ut / d * 2 * Math.PI, o = cuerpos[n]; H.setFromUnitVectors(eje, b.norte); o.pos.set(Math.cos(an) * a, 0, -Math.sin(an) * a).applyAxisAngle(X, i * RAD).applyQuaternion(H).add(b.pos); o.q.copy(H).multiply(Q.setFromAxisAngle(eje, an)) }
    cuerpos['Cometa Encke'].pos.copy(kep(2.2155, .8483, 11.78 * RAD, 334.57 * RAD, 186.55 * RAD, (f - Date.UTC(2023, 9, 22, 12)) / 864e5 / 1204 * 2 * Math.PI)) }
  ubicar()
  const est_ = { foco: 'Tierra', a: 0, p: .12, d: 3.1, ojo: v(0, 0, 0), mira: v(0, 0, -1), up: v(0, 1, 0), viaje: null, lon: 0, geoFoco32:null, geoD32:null }, v1 = v(), v2 = v()
  const dirDe = () => { if(est_.foco==='Tierra'&&est_.geoFoco32)return lugar(est_.geoFoco32.lat,est_.geoFoco32.lon);const o = cuerpos[est_.foco]; const s = o.n === 'Sol' ? v(1, 0, 0) : o.pos.clone().multiplyScalar(-1).normalize(); return s.applyAxisAngle(eje, est_.a + .95).addScaledVector(eje, Math.tan(est_.p)).normalize() }
  const lugar = (lat, lon) => { const la = lat * RAD, lo = lon * RAD; return v(Math.cos(la) * Math.cos(lo), Math.sin(la), -Math.cos(la) * Math.sin(lo)).applyQuaternion(cuerpos.Tierra.q) }
  const api = { S, cam, cuerpos, est: est_, viajando: () => !!est_.viaje,
    ir(n) { if (n === est_.foco && !est_.viaje) return;est_.geoFoco32=est_.geoD32=null; est_.viaje = { t: 0, de: est_.ojo.clone(), mira: est_.mira.clone(), r0: Math.max(2, est_.ojo.distanceTo(cuerpos[est_.foco].pos)) }; est_.foco = n; est_.d = n === 'Supernova' ? 3.4 : n === 'Agujero negro' ? 17 : n === 'Saturno' ? 5.2 : n === 'Cometa Encke' ? 9e5 : 3.1; est_.p = n === 'Saturno' ? .3 : .12; est_.a = 0; if (n === 'Supernova') rel.sn = rel.t + 6 },
    enfocarTierra32(lat,lon,reiniciar=false){if(est_.foco==='Tierra'&&Number.isFinite(lat)&&Number.isFinite(lon)){est_.geoFoco32={lat:T.MathUtils.clamp(lat,-84,84),lon:((lon+180)%360+360)%360-180};if(reiniciar)est_.geoD32=null}},
    salir(lat, lon) { est_.foco = 'Tierra';api.enfocarTierra32(lat,lon,true); est_.d = 3.1; est_.p = .12; est_.a = 0; est_.quieto = 0; ubicar(); const n = lugar(lat, lon), T_ = cuerpos.Tierra; est_.ojo.copy(n).multiplyScalar(T_.r + 25).add(T_.pos); est_.mira.copy(n); est_.viaje = { t: 0, de: est_.ojo.clone(), mira: est_.mira.clone(), r0: 900 } },
    mover(x, y) { if(est_.foco==='Tierra'&&est_.geoFoco32){api.enfocarTierra32(est_.geoFoco32.lat+y*180/Math.PI,est_.geoFoco32.lon-x*180/Math.PI);return}est_.a -= x; est_.p = T.MathUtils.clamp(est_.p + y, -1.2, 1.2) }, zoom(k) { est_.d = T.MathUtils.clamp((est_.d - 1) * k + 1, 1.02, est_.foco === 'Cometa Encke' ? 4e6 : 40) },
    bajar: null,
    paso(dt) { rel.t += dt; if ((rel.c = (rel.c || 0) + 1) % 30 === 1) ubicar(); const o = cuerpos[est_.foco]
      if (api.bajar) { const b = api.bajar; b.t += dt; const u = Math.min(1, b.t / b.dura), e = u * u * (3 - 2 * u), h0 = b.h0, h1 = 9; const h = h0 * Math.pow(h1 / h0, e), n = lugar(b.lat, b.lon), k = Math.min(1, u * 1.7), kk = k * k * (3 - 2 * k); v1.copy(b.dir).lerp(n, kk).normalize(); est_.ojo.copy(v1).multiplyScalar(o.r + h).add(o.pos); v2.copy(v1).negate(); est_.mira.copy(b.mira).lerp(v2, Math.min(1, u * 2.5)).normalize(); b.nube = T.MathUtils.smoothstep(u, .74, .97); if (u >= 1 && b.listo()) { const f = b.fin; api.bajar = null; f() } }
      else { const fin = dirDe().multiplyScalar(o.r * est_.d).add(o.pos)
        if (est_.viaje) { const w = est_.viaje; w.t += dt; const u = Math.min(1, w.t / 7.5), L = Math.max(1, w.de.distanceTo(fin)), r1 = o.r * est_.d, s = u * u * u * (u * (6 * u - 15) + 10), m = (r, x) => (r * Math.pow(1 + L / 2 / r, x) - r) / L, k = s < .5 ? m(w.r0, s * 2) : 1 - m(r1, (1 - s) * 2); est_.ojo.copy(w.de).lerp(fin, k)
          for (const c of Object.values(cuerpos)) if (c.n !== est_.foco && !c.fijo) { v1.copy(est_.ojo).sub(c.pos); const d = v1.length(); if (d < c.r * 1.25) { if (d < 1) v1.set(0, 1, 0); est_.ojo.copy(c.pos).addScaledVector(v1.normalize(), c.r * 1.25) } }
          v1.copy(o.pos).sub(est_.ojo).normalize(); const g = Math.min(1, u * 3.2); est_.mira.copy(w.mira).lerp(v1, g * g * (3 - 2 * g)).normalize(); if (u >= 1) est_.viaje = null }
        else {
          const alfa=est_.quieto?1-Math.exp(-6*dt):1;
          if(est_.geoFoco32&&o.n==='Tierra'){
            // Interpolar posición absoluta dejaba la cámara rezagada al mover la Tierra.
            // Suavizar sólo la distancia radial, usando centro y rotación terrestre actuales.
            if(!Number.isFinite(est_.geoD32)||est_.geoD32<=1)est_.geoD32=Math.max(1.0001,est_.ojo.distanceTo(o.pos)/o.r);
            est_.geoD32=T.MathUtils.lerp(est_.geoD32,est_.d,alfa);const dir=lugar(est_.geoFoco32.lat,est_.geoFoco32.lon);
            est_.ojo.copy(o.pos).addScaledVector(dir,o.r*est_.geoD32);est_.mira.copy(dir).negate();
          }else{est_.ojo.lerp(fin,alfa);est_.mira.copy(o.pos).sub(est_.ojo).normalize();est_.a+=dt*.012}
          est_.quieto=1;
        } if (est_.viaje) est_.quieto = 1 }
      for (const c of Object.values(cuerpos)) { v1.copy(c.pos).sub(est_.ojo); const d = v1.length(), s = COMP(d) / d; c.g.position.copy(v1.multiplyScalar(s)); c.m.scale.setScalar(c.r * s); c.m.quaternion.copy(c.q); const ap = c.r / d; c.g.visible = ap > .00012 || c.halo; c.u.ce.value.copy(c.g.position); c.u.sol.value.copy(c.pos).negate(); if (c.n === 'Sol') c.u.sol.value.set(0, 1, 0); c.u.sol.value.normalize(); c.u.t.value = rel.t; c.u.rot.value.setFromMatrix4(v2_.makeRotationFromQuaternion(c.q))
        if (c.anillo) { c.anillo.scale.setScalar(c.r * s); c.anillo.quaternion.copy(c.q).multiply(Q.setFromAxisAngle(X, -Math.PI / 2)); c.anillo.material.uniforms.R.value = c.r * s; c.anillo.material.uniforms.nl.value.copy(c.norte) }
        if (c.n === 'Sol') { c.halo.scale.setScalar(Math.max(c.r * s * 5, COMP(d) * .05)); c.halo.renderOrder = 5; c.halo.material.depthTest = true; c.halo.position.copy(v1).normalize().multiplyScalar(-c.r * s * 1.05); c.halo.quaternion.copy(cam.quaternion) }
        if (c.cola) { const act = T.MathUtils.clamp(2.6 - c.pos.length() / UA, 0, 1.2); c.halo.scale.setScalar(6e4 * s); c.halo.quaternion.copy(cam.quaternion); c.halo.material.uniforms.f.value = act * .6; c.cola.material.uniforms.f.value = act; const w = c.pos.clone().normalize(); c.cola.scale.set(c.largo * .11 * s, c.largo * s, c.largo * .11 * s); c.cola.quaternion.setFromUnitVectors(eje, w); c.cola.position.copy(w).multiplyScalar(c.largo * .5 * s) } }
      cam.position.set(0, 0, 0); cam.up.copy(Math.abs(est_.mira.y) > .97 ? X : eje); cam.lookAt(est_.mira); cam.updateMatrixWorld(); for (const c of Object.values(cuerpos)) if (c.lam) { c.g.visible = est_.foco === c.n; const d = c.pos.distanceTo(est_.ojo), s = COMP(d) / d; c.lam.scale.setScalar(c.r * s * (c.n === 'Supernova' ? 1.15 : 7)); c.lam.quaternion.copy(cam.quaternion); c.lam.material.uniforms.t.value = c.n === 'Supernova' ? Math.max(0, rel.t - (rel.sn || 0)) : rel.t } },
    lanzar(lat, lon, dura, listo, fin) { const o = cuerpos.Tierra; if (est_.foco !== 'Tierra') { api.ir('Tierra'); est_.viaje.t = 0 } const go = () => { const d = est_.ojo.clone().sub(o.pos); api.bajar = { t: 0, dura, lat, lon, h0: Math.max(9,d.length() - o.r), dir: d.normalize(), mira: est_.mira.clone(), nube: 0, listo, fin } }; if (!est_.viaje) return go(); const id = setInterval(() => { if (!est_.viaje) { clearInterval(id); go() } }, 60) },
    dato(n) { const o = cuerpos[n], d = o.pos.distanceTo(cuerpos.Tierra.pos); return { al: o.al, txt: o.txt, km: n === 'Tierra' ? 0 : d, luz: d / 299792.458 } } }
  return api
}
const v2_ = new T.Matrix4()
