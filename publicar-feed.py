from datetime import datetime
import html,json,re,sys
from pathlib import Path
from urllib.request import urlopen
from urllib.parse import urlencode
import xml.etree.ElementTree as ET

NS={'a':'http://www.w3.org/2005/Atom','y':'http://www.youtube.com/xml/schemas/2015'}
def publicaciones(payload,canal):
    if len(payload)>240000 or b'<!DOCTYPE' in payload.upper():raise ValueError('Respuesta inválida')
    feed=ET.fromstring(payload)
    if feed.findtext('y:channelId',namespaces=NS) not in (canal,canal.removeprefix('UC')):raise ValueError('Canal no coincide')
    rows={}
    for item in feed.findall('a:entry',NS):
        if item.findtext('y:channelId',namespaces=NS)!=canal:continue
        vid=item.findtext('y:videoId','',NS)
        name=item.findtext('a:title','',NS).strip()
        pub=item.findtext('a:published','',NS)
        if not re.fullmatch(r'[A-Za-z0-9_-]{11}',vid) or not name:continue
        try: date=datetime.fromisoformat(pub.replace('Z','+00:00'))
        except ValueError:continue
        if date.tzinfo is None:continue
        rows.setdefault(vid,(date,vid,name[:200]))
    if not rows:raise ValueError('Sin publicaciones verificables')
    return [(vid,name) for _,vid,name in sorted(rows.values(),reverse=True)[:9]]


from urllib.parse import urlsplit
import tempfile

def bajar(url,limit):
    from urllib.error import URLError
    from time import sleep
    for n in range(2):
        try:
            with urlopen(url,timeout=15) as r: b=r.read(limit+1)
            if len(b)>limit:raise ValueError('Respuesta demasiado grande')
            return b
        except (URLError,TimeoutError,OSError):
            if n:raise
            sleep(2)
def arte_de_canal(a):
    f=Path('/tmp')/f'videos-{a["handle"]}.html'
    s=f.read_text();m=re.search(r'var ytInitialData\s*=\s*',s)
    j=json.JSONDecoder().raw_decode(s[m.end():])[0]
    h=j['header']['pageHeaderRenderer']['content']['pageHeaderViewModel']
    av=h['image']['decoratedAvatarViewModel']['avatar']['avatarViewModel']['image']['sources']
    bn=h['banner']['imageBannerViewModel']['image']['sources']
    def safe(url):
        u=urlsplit(url)
        if u.scheme!='https' or u.netloc!='yt3.googleusercontent.com' or not re.fullmatch(r'/[A-Za-z0-9_=,.-]+',u.path):
            raise ValueError('Arte de canal no válido')
        return url
    return safe(av[-1]['url']),safe(min(bn,key=lambda x:abs(x['width']-1138))['url'])

def destacados(a):
    def leer(tab):
        try:
            h=Path(f'/tmp/yt-web-{a["handle"]}-{tab}.html').read_text()
            if f'https://www.youtube.com/channel/{a["channel"]}' not in h:return {}
            m=re.search(r'var ytInitialData\s*=\s*',h)
            j=json.JSONDecoder().raw_decode(h[m.end():])[0]
            return next(x['tabRenderer'].get('content',{}) for x in j['contents']['twoColumnBrowseResultsRenderer']['tabs'] if x.get('tabRenderer',{}).get('selected'))
        except (OSError,KeyError,StopIteration,ValueError,AttributeError):return {}
    def buscar(x,key):
        if isinstance(x,dict):
            for k,v in x.items():
                if k==key:yield v
                else:yield from buscar(v,key)
        if isinstance(x,list):
            for v in x:yield from buscar(v,key)
    shorts=[]; posts=[]
    for v in buscar(leer('shorts'),'shortsLockupViewModel'):
        vid=v.get('onTap',{}).get('innertubeCommand',{}).get('reelWatchEndpoint',{}).get('videoId','')
        t=v.get('overlayMetadata',{}).get('primaryText',{}).get('content','Short').strip()
        if re.fullmatch(r'[A-Za-z0-9_-]{11}',vid):
            sources=v.get('thumbnailViewModel',{}).get('thumbnailViewModel',{}).get('image',{}).get('sources',[])
            image=next((q.get('url','') for q in sources if urlsplit(q.get('url','')).netloc=='i.ytimg.com' and urlsplit(q.get('url','')).scheme=='https' and f'/vi/{vid}/' in q.get('url','') and q.get('height',0)>q.get('width',0)),f'https://i.ytimg.com/vi/{vid}/hqdefault.jpg')
            shorts.append((vid,t or 'Short',image))
    for v in buscar(leer('posts'),'backstagePostRenderer'):
        pid=v.get('postId','')
        author=v.get('authorEndpoint',{}).get('browseEndpoint',{}).get('browseId','')
        words=''.join(x.get('text','') for x in v.get('contentText',{}).get('runs',[])).split()
        if re.fullmatch(r'Ug[A-Za-z0-9_-]{12,80}',pid) and author in ('',a['channel']):
            time=v.get('publishedTimeText',{})
            date=time.get('simpleText') or ''.join(x.get('text','') for x in time.get('runs',[]))
            posts.append((pid,' '.join(words[:20])+('…' if len(words)>20 else '') if words else 'Publicación de la comunidad',date[:42]))
    return shorts[:6],posts[:4]

STYLE='''
*{box-sizing:border-box} :root{color-scheme:dark} body{margin:0;background:#0c0b10;color:#f7f3ed;font:16px system-ui,sans-serif}
.hero{position:relative;isolation:isolate;overflow:hidden;border-bottom:1px solid #ffffff29}
.hero::before{content:'';position:absolute;inset:0;z-index:-2;background:var(--cover) center 38%/cover;filter:blur(8px) saturate(1.25);transform:scale(1.035);opacity:.52}
.hero::after{content:'';position:absolute;inset:0;z-index:-1;background:radial-gradient(ellipse at 15% 28%,var(--glow),transparent 63%),linear-gradient(0deg,#0c0b10,#0c0b1025)}
.wrap{width:min(1120px,calc(100% - 2rem));margin:auto}header{display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:1.2rem 0;border-bottom:1px solid #ffffff40}
header strong{display:flex;align-items:center;gap:.65rem;letter-spacing:.04em}header img{width:40px;height:40px;border-radius:12px;object-fit:cover;border:1px solid #ffffff55}.mast{width:100%;height:clamp(77px,14vw,155px);display:block;object-fit:cover;border-radius:0 0 18px 18px;border-bottom:1px solid #ffffff40}.player-area{min-width:0}.liner{display:flex;gap:.7rem;align-items:center}.liner .portrait{width:55px;height:55px;object-fit:cover;border-radius:50%;border:1px solid var(--accent)} a{color:inherit} button,a{touch-action:manipulation} a:focus-visible,button:focus-visible{outline:3px solid var(--accent);outline-offset:4px}
.stage{display:grid;grid-template-columns:minmax(0, .67fr) minmax(0,1.75fr);gap:clamp(1.2rem,4vw,3.8rem);align-items:center;padding:clamp(1.15rem,3vw,2.6rem) 0}
.eyebrow{text-transform:uppercase;font-size:.73rem;letter-spacing:.18em;color:var(--accent);font-weight:750}
h1{font-size:clamp(2.7rem,6vw,5.7rem);line-height:.92;letter-spacing:-.065em;overflow-wrap:anywhere;margin:.32em 0}.context{color:#e6deec;max-width:34ch;line-height:1.5}
.screen{display:block;width:100%;min-height:200px;aspect-ratio:16/9;border:1px solid #ffffff30;border-radius:14px;background:#17131e;overflow:hidden}
iframe{display:block;width:100%;height:100%;min-height:200px;border:0}.controls{display:flex;align-items:center;gap:.7rem;flex-wrap:wrap;margin-top:.75rem}
button.cta{border:0;border-radius:99px;padding:.75rem 1rem;font:inherit;font-weight:750;color:#18151c;background:var(--accent);cursor:pointer}
main.wrap{padding:2rem 0}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(215px,100%),1fr));gap:1rem}
.clip{display:block;color:inherit;background:#211d28;border:1px solid #ffffff18;border-radius:12px;overflow:hidden;text-decoration:none}
.clip[aria-current=true]{border-color:var(--accent)}.clip img{width:100%;height:auto;display:block;aspect-ratio:16/9;object-fit:cover}.clip span{display:block;padding:.8rem}
.audio-panel{margin-top:2.5rem;padding:1rem 1.25rem;border:1px solid #ffffff26;border-radius:18px;background:linear-gradient(120deg,#472d2329,#0b0d15);}.audio-panel h2{margin:.27rem 0}.audio-panel p{color:#e0d8e5}.audio-panel a{display:inline-block;margin:.7rem .7rem 0 0;font-size:.85rem}.audio-panel .soundcloud-player{width:100%;height:435px;min-height:330px;margin-top:.95rem;border-radius:12px}.coleccionable{margin-top:2.5rem;padding:1.2rem;border:1px solid #ffffff25;border-radius:18px;background:#181829}.visor3d{min-height:0}.visor3d model-viewer{margin-top:1rem;width:100%;height:min(54vh,420px);min-height:240px;background:radial-gradient(ellipse,#323042,#11101a);border-radius:12px}.download3d{margin-left:.7rem;display:inline-block}.social{margin-top:2.45rem}.social h2{margin-bottom:.3rem}.social>p{margin-top:0;color:#d3cddd}.shortgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(140px,100%),1fr));gap:.85rem;max-width:1020px}.shortcard{position:relative;display:block;background:#19151f;border:1px solid #ffffff24;border-radius:14px;overflow:hidden;text-decoration:none;aspect-ratio:9/16}.shortcard img{width:100%;height:100%;object-fit:cover;display:block}.shortcard .caption{position:absolute;inset:auto 0 0;background:linear-gradient(transparent,#0c0818f5);padding:2.25rem .75rem .7rem;font-weight:650;overflow-wrap:anywhere}.shortcard .tag{position:absolute;top:.5rem;left:.55rem;background:#140f22e8;padding:.25rem .44rem;border-radius:.4rem;border:1px solid #ffffff5c;color:var(--accent);font-size:.72rem}.posts{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));gap:.8rem;list-style:none;padding:0}.posts a{display:block;height:100%;background:#211d28;border:1px solid #ffffff26;padding:1rem 1rem 1.1rem;border-radius:14px;text-decoration:none}.posts a:hover,.shortcard:hover{border-color:var(--accent)}.posts small{display:block;color:var(--accent);margin-bottom:.55rem}.posts strong{display:block;line-height:1.45}.posts span{display:block;margin-top:.75rem;color:#ded6ea;font-size:.86rem}footer{border-top:1px solid #ffffff25;margin-top:2.5rem;padding:1.4rem 0;color:#e6deec}
@media(max-width:720px){.stage{grid-template-columns:1fr;gap:1rem}.player-area{grid-row:1}.mast{height:72px}.stage{padding-top:.85rem}.context{max-width:none}h1{font-size:clamp(2.25rem,11vw,4.2rem)}}'''
JS='''
(() => {
  const frame=document.querySelector('#player'), screen=document.querySelector('.screen'), title=document.querySelector('h1');
  const label=document.querySelector('#now-kind'), state=document.querySelector('#player-status'), sound=document.querySelector('#play-sound'), out=document.querySelector('#watch');
  const start=screen.dataset.video, clips=[...document.querySelectorAll('[data-clip]')];
  const notice=document.querySelector('#projection-note'), share=document.querySelector('#share-clip'), shareState=document.querySelector('#share-status');
  const flat=new Set((screen.dataset.flat||'').split(','));
  const idOk=/^[A-Za-z0-9_-]{11}$/;
  let soundWidget=null;
  let player=null, ready=false, requested=false, initial=null, muted=true, current=start;
  function mark(id,name){
    if(!idOk.test(id))return;
    current=id; title.textContent=name; label.textContent=id===start?'Última publicación del canal':'Ahora en pantalla';
    document.body.style.setProperty('--cover', 'url("https://i.ytimg.com/vi/'+id+'/hqdefault.jpg")');
    out.href='https://www.youtube.com/watch?v='+id;
    frame.title=name;
    notice.hidden=!flat.has(id);
    clips.forEach(a=>{if(a.dataset.clip===id)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});
  }
  function play(id,name,withSound){
    soundWidget?.pause();
    mark(id,name);requested=true;muted=!withSound;
    if(ready){if(muted)player.mute();else player.unMute();if(id===initial)player.playVideo();else player.loadVideoById(id);initial=id;}
    else if(withSound){frame.src='https://www.youtube.com/embed/'+id+'?autoplay=1&playsinline=1&enablejsapi=1&origin='+encodeURIComponent(location.origin);initial=id;}
    state.textContent=muted?'Inicio en silencio':'Reproduciendo con sonido';
    sound.textContent=muted?'Reproducir con sonido':'Activar sonido';
  }
  sound.addEventListener('click',()=>play(current,title.textContent,true));
  clips.forEach(a=>a.addEventListener('click',e=>{
    if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();play(a.dataset.clip,a.dataset.title,true);
    screen.scrollIntoView({block:'nearest'});
  }));
  share.hidden=false;
  share.addEventListener('click', async()=>{
    const dest=new URL(location.href);
    dest.hash=new URLSearchParams({v:current}).toString();
    try{
      if(navigator.share){await navigator.share({title:title.textContent,url:dest.href});return;}
      if(navigator.clipboard){await navigator.clipboard.writeText(dest.href);shareState.textContent='Enlace copiado.';return;}
      throw Error('No hay portapapeles.');
    }catch(e){if(e?.name!=='AbortError')shareState.textContent='Copia este enlace: '+dest.href;}
  });
  const preselect=clips.find(a=>a.dataset.clip===new URLSearchParams(location.hash.slice(1)).get('v'));
  if(preselect&&preselect.dataset.clip!==start){
    mark(preselect.dataset.clip,preselect.dataset.title);
    frame.src='https://www.youtube.com/embed/'+current+'?playsinline=1&enablejsapi=1&origin='+encodeURIComponent(location.origin);
  }else mark(start,title.textContent);
  const verModelo=document.querySelector('#ver-coleccionable');
  if(verModelo)verModelo.addEventListener('click',async()=>{
    const feedback=document.querySelector('#estado-coleccionable');
    verModelo.disabled=true;feedback.textContent='Cargando el visor…';
    try{
      await import('https://cdn.jsdelivr.net/npm/@google/model-viewer@4.0.0/dist/model-viewer.min.js');
      const v=document.createElement('model-viewer');
      for(const [k,val] of Object.entries({src:'./Coleccionable-32.glb',alt:'Medalla virtual original de esta portada','camera-controls':'','camera-orbit':'18deg 73deg auto','touch-action':'pan-y','interaction-prompt':'none',reveal:'auto'}))v.setAttribute(k,val);
      v.addEventListener('load',()=>feedback.textContent='Arrastra para girar la pieza.',{once:true});
      v.addEventListener('error',()=>feedback.textContent='El visor no pudo abrir la pieza. Puedes descargar el GLB.',{once:true});
      document.querySelector('.visor3d').replaceChildren(v);
    }catch{feedback.textContent='El visor no cargó. El archivo sigue disponible para descargar.';verModelo.disabled=false;}
  });
  const listen=document.querySelector('#listen-soundcloud');
  if(listen)listen.addEventListener('click',()=>{
    if(ready)player.pauseVideo();
    requested=true;
    const audio=document.createElement('iframe');
    audio.title='Catálogo de 27gunssosa en SoundCloud';
    audio.src=listen.dataset.player;
    audio.allow='autoplay';
    audio.className='soundcloud-player';
    document.querySelector('#soundcloud-player').replaceChildren(audio);
    const widgetScript=document.createElement('script');
    widgetScript.src='https://w.soundcloud.com/player/api.js';
    widgetScript.onload=()=>{
      soundWidget=SC.Widget(audio);
      soundWidget.bind(SC.Widget.Events.PLAY,()=>{if(ready)player.pauseVideo();});
    };
    document.head.append(widgetScript);
    listen.hidden=true;
  },{once:true});
  let vis=false;
  function auto(){if(ready&&vis&&!requested&&!document.hidden&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!navigator.connection?.saveData)play(current,title.textContent,false);}
  function visibilidad(){
    const r=screen.getBoundingClientRect();
    const w=Math.max(0,Math.min(r.right,innerWidth)-Math.max(r.left,0));
    const h=Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(r.top,0));
    vis=r.width>0&&r.height>0&&w*h>r.width*r.height*.5;
    auto();
  }
  if('IntersectionObserver' in window){const observer=new IntersectionObserver(visibilidad,{threshold:[0,.5,.55,1]});observer.observe(screen);}
  window.addEventListener('pageshow',visibilidad);
  window.addEventListener('resize',visibilidad,{passive:true});
  document.addEventListener('visibilitychange',visibilidad);
  document.addEventListener('visibilitychange',auto);
  window.onYouTubeIframeAPIReady=()=>{
    player=new YT.Player('player',{events:{
      onReady(){ready=true;initial=initial||current;visibilidad();},
      onAutoplayBlocked(){state.textContent='Tu navegador pide un toque para reproducir.';},
      onError(){state.textContent='Este video no se puede reproducir aquí. Ábrelo en YouTube.';},
      onStateChange(e){if(e.data===YT.PlayerState.PLAYING){soundWidget?.pause();state.textContent=player.isMuted()?'Reproduciendo en silencio':'Reproduciendo con sonido';}}
    }});
  };
  const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';document.head.append(s);
})();'''
def pagina(a,rows):
 e=html.escape;k=a['handle'];n=e(a['name']);vid,title=rows[0];avatar,banner=a['arte'];glow={'27gunssosa':'#a4a82955','lafnn509':'#8028758a','32sosayon':'#1579699a'}[k];channel='https://www.youtube.com/channel/'+a['channel']
 bio={'27gunssosa':'Videoclips y visualizers de 27gunssosa. Junto a LaFnn509 publicó Run Run.',
      'lafnn509':'Videoclips y letras de LaFnn509. Junto a 27gunssosa publicó Run Run.',
      '32sosayon':'Publicaciones del canal 32sosayon. Explora también su web y proyectos.'}[k]
 source=('<a href="https://music.amazon.com/artists/B0H6MJ4659/lafnn509">Run Run en Amazon Music ↗</a>' if k!='32sosayon' else '<a href="https://32sosayon.com/">Web de 32sosayon ↗</a>')
 sc=('<section class="audio-panel" id="musica"><span class="eyebrow">Música</span><h2>SoundCloud de 27gunssosa</h2><p>Escucha su catálogo aquí, en el reproductor original.</p><button class="cta" id="listen-soundcloud" type="button" data-player="https://w.soundcloud.com/player/?url=https%3A%2F%2Fapi.soundcloud.com%2Fusers%2F1402377144&amp;visual=true&amp;show_artwork=true&amp;auto_play=false">Abrir reproductor</button><div id="soundcloud-player"></div><a href="https://soundcloud.com/27gunssosa">Perfil de SoundCloud ↗</a></section>' if k=='27gunssosa' else '')
 cards=''.join(f'<a class="clip" data-clip="{v}" data-title="{e(t,quote=True)}" href="https://www.youtube.com/watch?v={v}"'+(' aria-current="true"' if v==vid else '')+f'><img src="https://i.ytimg.com/vi/{v}/hqdefault.jpg" alt="" width="480" height="270" loading="lazy"><span>{e(t)}</span></a>' for v,t in rows)
 sho,pos=destacados(a)
 shorts_cards=''.join(f'<a class="shortcard" href="https://www.youtube.com/shorts/{v}"><img src="{e(img)}" alt="" width="405" height="720" loading="lazy"><span class="tag">Short ↗</span><span class="caption">{e(t)}</span></a>' for v,t,img in sho)
 posts_items=''.join(f'<li><a href="https://www.youtube.com/post/{v}"><small>{e(d or n)}</small><strong>{e(t)}</strong><span>Abrir publicación ↗</span></a></li>' for v,t,d in pos)
 social=(f'<section class="social" id="shorts"><h2>Shorts</h2><p>Clips en formato vertical del canal.</p><div class="shortgrid">{shorts_cards}</div></section>' if sho else '')+(f'<section class="social" id="comunidad"><h2>Comunidad</h2><p>Publicaciones del artista en YouTube.</p><ul class="posts">{posts_items}</ul><a href="{channel}/posts">Ver todas en YouTube ↗</a></section>' if pos else '')
 juego=('<section class="coleccionable" id="juego"><span class="eyebrow">Juego</span><h2>27 Madrugada</h2><p>Recorre el barrio de noche: la bencinera, el auto y el hotel. Funciona en el navegador.</p><a class="cta" href="./juego/">Jugar</a></section>' if Path('juego/index.html').is_file() else '')
 origin='https://32sosayon.github.io' 
 flat='vy2ImfZEMOE,E2B678ZLDks' if k=='32sosayon' else ''
 hidden='' if flat and vid in flat.split(',') else 'hidden'
 return f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="strict-origin-when-cross-origin"><title>{n} | Estrenos</title><style>{STYLE}</style></head>
<body style="--accent:{a['color']};--glow:{glow};--cover:url('https://i.ytimg.com/vi/{vid}/hqdefault.jpg')"><div class="hero"><div class="wrap"><header><strong><img src="{e(avatar)}" width="40" height="40" alt="">{n}</strong><a href="{channel}">Canal de YouTube ↗</a></header><img class="mast" src="{e(banner)}" alt="Arte del canal de {n}"><section class="stage"><div><div class="liner"><img class="portrait" src="{e(avatar)}" alt="" width="55" height="55"><span id="now-kind" class="eyebrow">Última publicación del canal</span></div><h1>{e(title)}</h1><p class="context">{e(bio)}</p></div><div class="player-area"><div class="screen" data-video="{vid}" data-flat="{flat}"><iframe id="player" src="https://www.youtube.com/embed/{vid}?enablejsapi=1&amp;playsinline=1&amp;origin={origin}" title="{e(title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div><div class="controls"><button class="cta" id="play-sound" type="button">Reproducir con sonido</button><a id="watch" href="https://www.youtube.com/watch?v={vid}">Abrir en YouTube ↗</a><button class="cta" type="button" id="share-clip" hidden>Compartir video</button></div><small id="share-status" role="status"></small><p id="projection-note" {hidden}>YouTube entrega este video en plano. La versión publicada no permite girar la cámara.</p><p id="player-status" role="status"></p></div></section></div></div>
<main class="wrap"><h2>Del canal</h2><div class="grid">{cards}</div>{social}{sc}{juego}<section class="coleccionable" id="coleccionable"><span class="eyebrow">Pieza descargable</span><h2>Medalla 3D · {n}</h2><p>Diseño original de esta portada, no un retrato ni un modelo oficial del artista.</p><button class="cta" type="button" id="ver-coleccionable">Girar en 3D</button><a class="download3d" href="./Coleccionable-32.glb" download>Descargar GLB</a><p role="status" id="estado-coleccionable"></p><div class="visor3d"></div></section><footer>{source}</footer></main><script>{JS}</script></body></html>'''

if __name__=='__main__':
    a=json.loads(Path('artista.json').read_text())
    handle=a['handle'];channel=a['channel']
    if not re.fullmatch(r'[A-Za-z0-9_]{2,64}',handle) or not re.fullmatch(r'UC[A-Za-z0-9_-]{22}',channel):raise ValueError('Configuración incorrecta')
    for tab in ('shorts','posts'):
        b=bajar(f'https://www.youtube.com/@{handle}/{tab}',4_000_000)
        doc=b.decode('utf-8')
        if f'https://www.youtube.com/channel/{channel}' not in doc or 'var ytInitialData' not in doc:raise ValueError('No se pudo comprobar la pestaña '+tab)
        Path(f'/tmp/yt-web-{handle}-{tab}.html').write_text(doc)
    rows=publicaciones(bajar('https://www.youtube.com/feeds/videos.xml?'+urlencode({'channel_id':channel}),240000),channel)
    expected=a['minimo']
    actual=list(map(len,destacados(a)))
    if any(n>0 and m==0 for n,m in zip(expected,actual)):raise ValueError('Falta verificar una sección que antes tenía contenido')
    out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
    (out/'index.html').write_text(pagina(a,rows))
    shorts,posts=destacados(a)
    (out/'canal.json').write_text(json.dumps({'channel':channel,'videos':rows,'shorts':shorts,'posts':posts},ensure_ascii=False))
    import shutil
    shutil.copyfile('Coleccionable-32.glb',out/'Coleccionable-32.glb')
    if Path('juego').is_dir():shutil.copytree('juego',out/'juego',dirs_exist_ok=True)
    print('Portada verificada:',a['name'],rows[0],actual)
