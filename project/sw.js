const CACHE_NAME = 'mind-app-v2';

const FILES_TO_CACHE = [
    './',
    './auth.js',
    './encryption.js',
    './index.html',
    './index.js',
    './list.html',
    './list.js',
    './manifest.json',
    './pin.html',
    './pin.js',
    './setup.html',
    './stylesheet.css',

    // Icons
    './icons/brain144.png',
    './icons/brain192.png',
    './icons/brain384.png',
    './icons/brain512.png',
    './icons/brain1024.png',
    './icons/desktop.png',
    './icons/mobile.png',
    './icons/share.png',
    './icons/calendar96shortcut.png',
    './icons/maskableicons512.png',
    './icons/log96shortcut.png'
];

// INSTALL
self.addEventListener('install', event => {
    console.log('Service Worker installing.');

    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(FILES_TO_CACHE);
        }).then(() => self.skipWaiting())
    );
});

// ACTIVATE
self.addEventListener('activate', event => {
    console.log('Service Worker activating.');

    event.waitUntil(
        caches.keys().then(keys => {
            return Promise.all(
                keys
                    .filter(key =>
                        key.startsWith('mind-app-') &&
                        key !== CACHE_NAME
                    )
                    .map(key => caches.delete(key))
            );
        }).then(() => self.clients.claim())
    );
});

// FETCH
self.addEventListener('fetch', event => {
    if (event.request.method !== 'GET') return;

    if (new URL(event.request.url).origin !== self.location.origin) {
        return;
    }

    event.respondWith(
        caches.match(event.request).then(response => {
            return response || fetch(event.request);
        })
    );
});