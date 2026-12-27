(()=>{
 const base=new URL('.',document.currentScript.src)
 const routes={galeria:['Entre bastidores','media32/index.html'],orbita:['Encuentro orbital','juego/encuentro32.html'],chat:['ChatGPT32 · IA local','chat32.html']}
 const d=document.createElement('dialog')
 d.id='sala32'
 d.style.cssText='margin:auto;padding:0;border:1px solid #ffffff35;border-radius:20px;background:#090c17;color:#fff;width:min(960px,96vw);height:min(880px,94dvh);overflow:hidden;pointer-events:auto'
 d.innerHTML='<div style="display:flex;align-items:center;justify-content:space-between;height:58px;padding:0 16px;gap:10px;background:#111624"><strong id="tituloSala32"></strong><button style="color:white;background:#ffffff15;padding:0 18px;border:0;border-radius:32px;font:600 15px system-ui;min-height:42px;cursor:pointer">Cerrar ×</button></div>'
 d.setAttribute('aria-labelledby','tituloSala32')
 document.body.append(d)
 const close=d.querySelector('button'),title=d.querySelector('strong')
 let origin,frame
 const notify=()=>document.dispatchEvent(new Event('sala32-change'))
 close.onclick=()=>d.close()
 d.addEventListener('close',()=>{
  frame?.remove();frame=null;origin?.focus({preventScroll:true});notify()
 })
 for(const event of ['keydown','keyup','pointerdown','touchstart'])d.addEventListener(event,e=>e.stopPropagation())
 function open(id,from){
  if(!Object.hasOwn(routes,id)||d.open)return
  const [name,url]=routes[id]
  if(!d.showModal){location.assign(new URL(url,base));return}
  origin=from;title.textContent=name
  frame=document.createElement('iframe')
  frame.style.cssText='display:block;width:100%;height:calc(100% - 58px);border:0'
  frame.title=name;frame.src=new URL(url,base).href
  d.append(frame);d.showModal();close.focus();notify()
 }
 document.querySelectorAll('[data-room32]').forEach(b=>b.onclick=()=>open(b.dataset.room32,b))
})()
