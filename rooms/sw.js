// Lobbi X moved to its own site. This turns off the old copy on phones that still have it.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.registration.unregister()));
