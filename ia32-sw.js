self.addEventListener('push',e=>{
 if(!e.data)return
 let data
 try{data=e.data.json()}catch{return}
 if(!['estreno','concierto'].includes(data.tipo)||typeof data.titulo!=='string')return
 e.waitUntil(self.registration.showNotification('27gunssosa · '+data.tipo,{body:data.titulo.slice(0,120),tag:data.tipo,icon:'./ia32.svg'}))
})
self.addEventListener('notificationclick',e=>{
 e.notification.close()
 e.waitUntil(clients.openWindow(new URL('./?ia32=radio',self.registration.scope).href))
})