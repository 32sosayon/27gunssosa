let model
self.onmessage=async({data:{t,artist,history}})=>{
 try{
 if(!model){
 const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2')
 env.allowLocalModels=false
 env.useBrowserCache=true
 env.backends.onnx.wasm.numThreads=1
 // Si falta el tamaño total, solo los bytes nuevos renuevan el plazo de IA32.
 const avances=new Map()
 model=await pipeline('text-generation','onnx-community/Qwen2.5-0.5B-Instruct',{device:'wasm',dtype:'q4',progress_callback:p=>{
 if(p.status!=='progress')return
 const bytes=Number.isFinite(p.loaded)&&p.loaded>0?p.loaded:0
 const porcentaje=Number.isFinite(p.progress)&&p.progress>=0&&p.progress<=100?Math.round(p.progress):null
 if(porcentaje===null&&!bytes)return
 const ahora=performance.now(),anterior=avances.get(p.file)
 if(anterior&&(porcentaje===null||porcentaje===anterior.porcentaje)){
  const crece=bytes>anterior.bytes||(porcentaje!==null&&p.progress>anterior.valor)
  if(!crece||ahora-anterior.hora<30000)return
 }
 avances.set(p.file,{porcentaje,hora:ahora,bytes,valor:p.progress})
 let avance
 if(porcentaje!==null)avance=porcentaje+'%'
 else if(bytes>=1048576)avance=(bytes/1048576).toFixed(1)+' MiB'
 else if(bytes>=1024)avance=Math.floor(bytes/1024)+' KiB'
 else avance=bytes+' B'
 postMessage({status:p.file+' · '+avance})
 }})
 }
 if(!t)return postMessage({answer:''})
 const messages=[{role:'system',content:'Eres IA 32 en la página de '+artist+'. Conversa en español sobre cualquier tema. Responde breve. No inventes noticias ni fechas.'},...history,{role:'user',content:t}]
 const [out]=await model(messages,{max_new_tokens:100,do_sample:false})
 postMessage({answer:out.generated_text.at(-1).content})
 }catch{postMessage({error:true})}
}