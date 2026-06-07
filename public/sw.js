const CACHE_NAME = 'dua-reader-v4';

const APP_SHELL = [
    './',
    './index.html',
    './read.html',
    './manage.html',
    './settings.html',
    './dua-data.js',
    './dua-settings.js',
    './pwa-register.js',
    './manifest.webmanifest',
    './icons/icon.svg',
    'https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css',
    'https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js'
];


const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];
const CDN_HOSTS = ['cdn.jsdelivr.net'];

function isCacheableRequest(request) {
    if (request.method !== 'GET') {
        return false;
    }
    const url = new URL(request.url);
    if (url.origin === self.location.origin) {
        return true;
    }
    return FONT_HOSTS.indexOf(url.hostname) !== -1 || CDN_HOSTS.indexOf(url.hostname) !== -1;
}

self.addEventListener('install', function (event) {
    event.waitUntil(
        caches.open(CACHE_NAME).then(function (cache) {
            return cache.addAll(APP_SHELL);
        }).then(function () {
            return self.skipWaiting();
        })
    );
});

self.addEventListener('activate', function (event) {
    event.waitUntil(
        caches.keys().then(function (keys) {
            return Promise.all(
                keys.filter(function (key) { return key !== CACHE_NAME; })
                    .map(function (key) { return caches.delete(key); })
            );
        }).then(function () {
            return self.clients.claim();
        })
    );
});

self.addEventListener('fetch', function (event) {
    if (!isCacheableRequest(event.request)) {
        return;
    }

    const url = new URL(event.request.url);
    const isApi = url.pathname === '/api/duas';

    event.respondWith(
        caches.match(event.request).then(function (cached) {
            const networkFetch = fetch(event.request).then(function (response) {
                if (response && response.status === 200) {
                    const copy = response.clone();
                    caches.open(CACHE_NAME).then(function (cache) {
                        cache.put(event.request, copy);
                    });
                }
                return response;
            }).catch(function () {
                return cached;
            });

            if (isApi) {
                return networkFetch.catch(function () { return cached; });
            }

            return cached || networkFetch;
        })
    );
});
