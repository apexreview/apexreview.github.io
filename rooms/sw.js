self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}e.waitUntil(self.registration.showNotification(d.title||'New request',{body:d.body||'Open Lobbi to see it.',tag:d.tag,icon:'icon-192.png',badge:'icon-192.png',requireInteraction:true,vibrate:[200,100,200]}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(c=>{const w=c.find(x=>x.url.includes('#staff'));return w?w.focus():self.clients.openWindow('./#staff')}))});
