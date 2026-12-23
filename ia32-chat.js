let model
self.onmessage=async({data:{t,artist,history}})=>{
 try{
 if(!model){
 const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2')
 env.allowLocalModels=false
 env.useBrowserCache=true
 env.backends.onnx.wasm.numThreads=1
 model=await pipeline('text-generation','onnx-community/Qwen2.5-0.5B-Instruct',{device:'wasm',dtype:'q4',progress_callback:p=>{
 if(p.status==='progress')postMessage({status:p.file+' · '+Math.round(p.progress)+'%'})
 }})
 }
 if(!t)return postMessage({answer:''})
 const messages=[{role:'system',content:'Eres IA 32 en la página de '+artist+'. Conversa en español sobre cualquier tema. Responde breve. No inventes noticias ni fechas.'},...history,{role:'user',content:t}]
 const [out]=await model(messages,{max_new_tokens:100,do_sample:false})
 postMessage({answer:out.generated_text.at(-1).content})
 }catch{postMessage({error:true})}
}