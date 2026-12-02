self.addEventListener('push',event=>{
 const n=event.data?.json()||{}
 event.waitUntil(self.registration.showNotification(n.title||'Lush Ladies Beauty',{body:n.body||'You have a studio update.',tag:n.id||'studio',icon:'/icon.svg',data:{url:'/account'}}))
})
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil(clients.openWindow('/account'))})
