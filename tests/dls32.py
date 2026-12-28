exec(open('tests/lluvia32.py').read())
program=g.glCreateProgram()
shader(0x8B31,'out vec2 v;void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);v=.5+.5*gl_Position.xy;}')
frag=src.split('const mF = sm(`')[1].split('`')[0]
shader(0x8B30,'in vec2 v;out vec4 salida;'+frag.replace('gl_FragColor','salida').replace('texture2D(','texture('))
g.glLinkProgram(program)
g.glUseProgram(program)
assert not g.glGetError()
assert u('dls32')>=0
tex=I()
g.glGenTextures(1,C.byref(tex))
g.glBindTexture(3553,tex)
for k,v in [(10241,9729),(10240,9729),(10242,33071),(10243,33071)]:g.glTexParameteri(3553,k,v)
pixels=bytes([min(255,32+((x//4)%2)*120+x%7*5) for y in range(64) for x in range(64) for _ in range(3)])
g.glTexImage2D(3553,0,6407,64,64,0,6407,5121,pixels)
for k in ['as','ex']:g.glUniform1f(u(k),F(1))
g.glUniform3f(u('tin'),F(1),F(1),F(1))
g.glUniform2f(u('px'),F(1/64),F(1/64))
def ver(valor):
 g.glUniform1f(u('dls32'),F(valor))
 g.glDrawArrays(4,0,3)
 p=(C.c_ubyte*(128*128*4))()
 g.glReadPixels(0,0,128,128,0x1908,0x1401,p)
 assert not g.glGetError()
 return bytes(p)[::4]
a,b=ver(0),ver(.125)
print('DLS32',min(b),max(b),sum(x!=y for x,y in zip(a,b)))
assert a!=b and min(b)>0 and max(b)<255
