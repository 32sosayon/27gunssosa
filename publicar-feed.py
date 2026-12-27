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

# Respaldo aprobado del último despliegue correcto (23-12-2026 UTC).
# Se comprueban los bytes originales antes de indicar que el catálogo está guardado.
import base64,hashlib,zlib
from urllib.error import HTTPError

_SNAPSHOT = {
    'index.html': ('1e77ec38f93a2424a886b6269d1ac6e2fd591b1398c202896e727e2452fd4541', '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'),
    'canal.json': ('e202199480b15931fdd3a1a8b76c439d5551bdd765a5548af38beea28b651214', 'eNp1k9tum0AQhl9lRasqleKz40OkqFoIPsRgMNgxJIqsBWO8nBZ2MTau+hCVep836H3fKo9QsJMqrdS9G/3z/fPPSPuVs7coipyAuwbcQogGrUnD7WZeJRGG5sLw0K0nQ+4ScBleO4QVXY+PHKV2Vq+H8jywS0lSwAToY3E6F7mnS/DITSBRpzK6I3ux1OnOwih2AnxWrV5PXje79urBLdW+b1ESIVABza67ixgjDIFNCqSdjT4emHeGbJiL8p4/GJOTpSpKiqGcmOFiquuKDsFFhtkOBfjo0M9n6L4jEkE5ro/xrITe+VeARHwCQgQuYkrWwMoBD/W5afIinOvt7quBcRQly1PNNCelgQFlfiz+MzXIKbbZK9AJx5FUD+3GflECxc6pc1YUb3uoDwy+nZ4WCElEKUbBWXSPTYSUFRq12qU4gZqmcE+FxLEtoenr2fGtmxRQMMSnNJ3qFfgQ7hi2UVlu0zRm17UaruYpDt2qTcJahmvvoBpBtFX1YvcLS+KbCkF5uBd94W5xK07hQB8kM+iO8qSdxPAgj6G2gOW7m8Hi9uM+HAt41nL5T5TdQCVqCxKvLWQmqHON6dvQq7TiB9xpWWhJjM7snD4m7C38wvUPuuh0VzOCMuJZ+2FPW9Zlk4q+PIJqU972l+UaFqUUpCgkAG12DkXAj4DDUgKcCARFhYLAKfsaDVDcMN0ygFxyvmI5wuDVPBHUSNAk477eVFHd86XGRkD3Qjgb8Z23EScLkDuI/s2jKNPa5vKwsTcPeNLPOlZ/PtS0qZRvtkvDcP5EfHn+/uvl+cfP/xmpw8TRG31/ACfr1d4Mh1esbw6UOu5mvbbQzU5GjoUQAjGhPsgRKD6BA3xSrh6lzr/GT99+A4bEJXU='),
}
# Lista pública del canal comprobada en YouTube el 27-12-2026. El respaldo del 23 traía cuatro videos que ya son privados.
_VIDEOS = [('cVZzE4dAgEY','Asalto - 27gunssosa (video oficial)'),('rrcv00mMTlc','LO K SIENTE'),('KAoPNMaJowE','rubiapeli'),
    ('b88Md27c_Zg','9kbrona - 27gunssosa ft Luca$xsj'),('cAyEMwBxXKE','PELOXO - 27GUNSSOSA (visualizer)'),('Ojhx0FXB4tE','monrrial'),
    ('7hjmKHeyMnM','no andi weando'),('W7GKwV4sj5w','SECRETO - 27gunssosa'),('OjTW5J1Z4y4','3 AM - 27gunssosa & Lafnn509')]
def recuperar_catalogo(a):
    if a['handle']!='27gunssosa' or a['channel']!='UCnF3K1g7vj-qCGYUXjaDjMA':raise ValueError('Respaldo corresponde a otro artista')
    datos={}
    for n,(digest,contenido) in _SNAPSHOT.items():
        b=zlib.decompress(base64.b64decode(contenido,validate=True))
        if hashlib.sha256(b).hexdigest()!=digest:raise ValueError('Respaldo inválido: '+n)
        datos[n]=b
    catalogo=json.loads(datos['canal.json'])
    if catalogo['channel']!=a['channel'] or not catalogo.get('videos') or a['channel'].encode() not in datos['index.html']:raise ValueError('Canal guardado incorrecto')
    social=''.join(re.findall(r'<section class="social".*?</section>',datos['index.html'].decode('utf-8'),re.S))
    nueva=pagina(a,_VIDEOS)
    marca='<section class="audio-panel" id="musica">'
    if nueva.count(marca)!=1:raise ValueError('Portada de respaldo inválida')
    if 'class="social"' not in nueva:nueva=nueva.replace(marca,social+marca,1)
    aviso='<main class="wrap">'
    nueva=nueva.replace(aviso,aviso+'<p role="status">Catálogo guardado: actualizado el 27/12/2026. No pudimos consultar nuevos estrenos ahora.</p>',1)
    catalogo['videos']=_VIDEOS
    datos={'index.html':nueva.encode('utf-8'),'canal.json':json.dumps(catalogo,ensure_ascii=False).encode('utf-8')}
    return datos

def catalogo_en_linea(a):
    handle=a['handle'];channel=a['channel']
    for tab in ('shorts','posts'):
        b=bajar(f'https://www.youtube.com/@{handle}/{tab}',4_000_000)
        doc=b.decode('utf-8')
        if f'https://www.youtube.com/channel/{channel}' not in doc or 'var ytInitialData' not in doc:raise ValueError('No se pudo comprobar la pestaña '+tab)
        Path(f'/tmp/yt-web-{handle}-{tab}.html').write_text(doc)
    rows=publicaciones(bajar('https://www.youtube.com/feeds/videos.xml?'+urlencode({'channel_id':channel}),240000),channel)
    expected=a['minimo']
    actual=list(map(len,destacados(a)))
    if any(n>0 and m==0 for n,m in zip(expected,actual)):raise ValueError('Falta verificar una sección que antes tenía contenido')
    shorts,posts=destacados(a)
    return {'index.html':pagina(a,rows).encode('utf-8'),'canal.json':json.dumps({'channel':channel,'videos':rows,'shorts':shorts,'posts':posts},ensure_ascii=False).encode('utf-8')}

def preparar_catalogo(a):
    try:return catalogo_en_linea(a),'catálogo verificado en línea'
    except HTTPError as error:
        if error.code not in (502,503,504):raise
        return recuperar_catalogo(a),'catálogo guardado; YouTube HTTP '+str(error.code)

if __name__=='__main__':
    a=json.loads(Path('artista.json').read_text())
    handle=a['handle'];channel=a['channel']
    if not re.fullmatch(r'[A-Za-z0-9_]{2,64}',handle) or not re.fullmatch(r'UC[A-Za-z0-9_-]{22}',channel):raise ValueError('Configuración incorrecta')
    datos,estado=preparar_catalogo(a)
    out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
    for nombre,b in datos.items():(out/nombre).write_bytes(b)
    import shutil
    shutil.copyfile('Coleccionable-32.glb',out/'Coleccionable-32.glb')
    if Path('juego').is_dir():shutil.copytree('juego',out/'juego',dirs_exist_ok=True)
    print('Publicación:',a['name'],estado)
