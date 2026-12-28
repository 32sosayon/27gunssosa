"""Linux Mesa. Desde la raíz, ejecutar python3 tests/lluvia32.py sin pantalla ni red."""
import ctypes as C
import os
import re
from pathlib import Path

os.environ.update(EGL_PLATFORM='surfaceless', LIBGL_ALWAYS_SOFTWARE='1')
e, g = C.CDLL('libEGL.so.1'), C.CDLL('libGLESv2.so.2')
I, P, F = C.c_int, C.c_void_p, C.c_float
e.eglGetDisplay.restype = e.eglCreateContext.restype = P
display = P(e.eglGetDisplay(None))
assert e.eglInitialize(display, None, None)
cfg, n = P(), I()
assert e.eglChooseConfig(display, (I*5)(0x3033,1,0x3040,64,0x3038), C.byref(cfg),1,C.byref(n)) and n.value
ctx = P(e.eglCreateContext(display,cfg,None,(I*3)(0x3098,3,0x3038)))
assert ctx and e.eglMakeCurrent(display,None,None,ctx)
g.glGetString.restype = C.c_char_p
print(g.glGetString(0x1F01).decode())
src = Path('juego/juego.js').read_text()
code = re.search(r"vertexShader: ['`](attribute float h;uniform float t,[^'`]+)",src)[1]
program = g.glCreateProgram()
def shader(tipo, texto):
    s = g.glCreateShader(tipo)
    data = C.c_char_p(('#version 300 es\nprecision highp float;\n'+texto).encode())
    g.glShaderSource(s,1,C.byref(data),None)
    g.glCompileShader(s)
    status, log = I(), C.create_string_buffer(2048)
    g.glGetShaderiv(s,0x8B81,C.byref(status))
    g.glGetShaderInfoLog(s,2048,None,log)
    assert status.value, log.value
    g.glAttachShader(program,s)

shader(0x8B31,'in vec3 position;const mat4 projectionMatrix=mat4(1.),viewMatrix=mat4(1.);out vec3 punto;'+
       code.replace('attribute','in').replace('varying','out').replace('gl_Position=', 'punto=p;gl_Position='))
shader(0x8B30,'in float a;out vec4 color;void main(){color=vec4(a);}')
g.glTransformFeedbackVaryings(program,2,(C.c_char_p*2)(b'punto',b'a'),0x8C8C)
g.glLinkProgram(program)
g.glUseProgram(program)
assert not g.glGetError()
buf, target = I(), 0x8C8E
g.glGenBuffers(1,C.byref(buf))
g.glBindBuffer(target,buf)
g.glBufferData(target,16,None,0x88E1)
g.glBindBufferBase(target,0,buf)
g.glEnable(0x8C89)
fbo,rb = I(),I()
g.glGenFramebuffers(1,C.byref(fbo))
g.glBindFramebuffer(0x8D40,fbo)
g.glGenRenderbuffers(1,C.byref(rb))
g.glBindRenderbuffer(0x8D41,rb)
g.glRenderbufferStorage(0x8D41,0x8058,1,1)
g.glFramebufferRenderbuffer(0x8D40,0x8CE0,0x8D41,rb)
assert not g.glGetError()
g.glMapBufferRange.restype = C.POINTER(F)
def u(name):
    return g.glGetUniformLocation(program,name.encode())
g.glUniform3f(u('c'),F(0),F(1),F(0))
g.glUniform1f(u('teh[0]'),F(3))
g.glUniform4f(u('te4[0]'),F(-2),F(-2),F(2),F(2))
def muestra(dt,x=3,h=0):
    g.glVertexAttrib3f(g.glGetAttribLocation(program,b'position'),F(x),F(1.1),F(0))
    g.glVertexAttrib1f(g.glGetAttribLocation(program,b'h'),F(h))
    g.glUniform1f(u('t'),F(.1+dt))
    g.glBeginTransformFeedback(0)
    g.glDrawArrays(0,0,1)
    g.glEndTransformFeedback()
    data = g.glMapBufferRange(target,0,16,1)[:4]
    g.glUnmapBuffer(target)
    assert not g.glGetError()
    return data

aire,a,b,c = map(muestra,[-.05,.04,.08,.12])
assert abs(aire[1]-.55)<.001 and aire[3]>0
assert a[3]>0 and 0<a[1]<.15, 'falta salpicadura'
gravedad=(c[1]-2*b[1]+a[1])/.0016
assert abs(gravedad+9.81)<.01
assert abs(a[0]-3.09)<.09 and a[3]>b[3]
assert muestra(.04,0)[3]==0 and muestra(.22)[3]==0
cola=muestra(.04,3,1)
assert cola[1]>=0 and cola[3]<a[3]
print('Impacto OK, aceleración vertical',round(gravedad,3),'m/s²')

# Medir desplazamiento UV del reflejo sobre un plano de 4 x 4 metros.
g.glDisable(0x8C89)
g.glRenderbufferStorage(0x8D41,0x8058,128,128)
g.glViewport(0,0,128,128)
program=g.glCreateProgram()
funcion=re.search(r'// Ondas32 inicio(.*?)// Ondas32 fin',src,re.S)
assert funcion, 'el reflejo no responde a la lluvia'
shader(0x8B31,'void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}')
shader(0x8B30,'''uniform float mojado,distancia;out vec4 color;
'''+funcion[1]+'''
void main(){
 vec2 uv=onda32(vec3(gl_FragCoord.x/32.,0.,gl_FragCoord.y/32.),mojado,distancia);
 color=vec4(100.*abs(uv),0.,1.);
}''')
g.glLinkProgram(program)
g.glUseProgram(program)
assert not g.glGetError()
def imagen(t,agua=1,ll=1,d=2,techo=0):
    g.glUniform2f(u('oleaje32'),F(t),F(ll))
    g.glUniform1f(u('mojado'),F(agua))
    g.glUniform1f(u('distancia'),F(d))
    g.glUniform4f(u('cubiertas32[0]'),F(-1),F(-1),F(techo),F(techo))
    g.glUniform1f(u('altura32[0]'),F(4))
    g.glDrawArrays(4,0,3)
    pixels=(C.c_ubyte*(128*128*4))()
    g.glReadPixels(0,0,128,128,0x1908,0x1401,pixels)
    assert not g.glGetError()
    return bytes(pixels)[::4]
base=imagen(0)
assert any(base) and base!=imagen(.15)
assert not any(imagen(0,agua=0)+imagen(0,ll=0)+imagen(0,d=20)+imagen(0,techo=5))
print('Ondas activas',sum(x>0 for x in base),'de',len(base),'píxeles')
