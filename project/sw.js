const CACHE_NAME = 'mind-app-v15';

const FILES_TO_CACHE = [
    './',
    './auth.js',
    './encryption.js',
    './index.js',
    './list.js',
    './pin.js',
    './index.html',
    './list.html',
    './pin.html',
    './setup.html',
    './manifest.json',
    './stylesheet.css',

    // Icons
    './icons/brain144.png',
    './icons/brain192.png',
    './icons/brain384.png',
    './icons/brain512.png',
    './icons/brain1024.png',
    './icons/calendar96shortcut.png',
    './icons/desktop.png',
    './icons/log96shortcut.png',
    './icons/maskableicon512.png',
    './icons/mobile.png',
    './icons/share.png'
];

// INSTALL
self.addEventListener('install', event => {
    console.log('Service Worker installing.');

    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(FILES_TO_CACHE))
            .then(() => {
                console.log('All files cached successfully!');
                return self.skipWaiting();
            })
            .catch(error => {
                console.error('Caching failed:', error);
                throw error;
            })
    );
});

// ACTIVATE
self.addEventListener('activate', event => {
    console.log('Service Worker activating.');

    event.waitUntil(
        caches.keys()
            .then(keys => {
                return Promise.all(
                    keys
                        .filter(key =>
                            key.startsWith('mind-app-') &&
                            key !== CACHE_NAME
                        )
                        .map(key => caches.delete(key))
                );
            })
            .then(() => self.clients.claim())
    );
});

// FETCH
self.addEventListener('fetch', event => {
    if (event.request.method !== 'GET') return;

    if (
        new URL(event.request.url).origin !==
        self.location.origin
    ) {
        return;
    }

    const url = new URL(event.request.url);

    if (url.hostname === "cdn.weatherapi.com") {
        event.respondWith(
            caches.open("mind-app-weather-icons").then(async cache => {
                const cached = await cache.match(event.request);

                if (cached) {
                    return cached;
                }

                const response = await fetch(event.request);

                if (response.ok) {
                    await cache.put(event.request, response.clone());
                }

                return response;
            })
        );

        return;
    }

    event.respondWith(
        caches.match(event.request)
            .then(response => {
                return response || fetch(event.request);
            })
    );
});