/**
 * Dua data: online → Node API, offline → localStorage cache.
 */
const DuaData = (function () {
    const API_URL = '/api/duas';
    const STORAGE_KEYS = {
        duaData: 'duaData',
        duaDataModified: 'duaDataModified'
    };

    let cache = [];

    function isOnline() {
        return navigator.onLine;
    }

    function generateId() {
        return 'dua-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
    }

    function normalizeDua(dua) {
        return {
            id: dua.id || generateId(),
            duaName: dua.duaName || '',
            arabicText: dua.arabicText || '',
            gujaratiArabicText: dua.gujaratiArabicText || '',
            translationText: dua.translationText || ''
        };
    }

    function normalizeList(list) {
        if (!Array.isArray(list)) {
            return [];
        }
        return list.map(normalizeDua);
    }

    function isModified() {
        return localStorage.getItem(STORAGE_KEYS.duaDataModified) === 'true';
    }

    function saveToStorage(duas, modified) {
        cache = normalizeList(duas);
        localStorage.setItem(STORAGE_KEYS.duaData, JSON.stringify(cache));
        localStorage.setItem(STORAGE_KEYS.duaDataModified, modified ? 'true' : 'false');
    }

    function loadFromStorage() {
        try {
            const raw = localStorage.getItem(STORAGE_KEYS.duaData);
            if (!raw) {
                return null;
            }
            cache = normalizeList(JSON.parse(raw));
            return cache;
        } catch (e) {
            console.error('Error reading dua data from storage:', e);
            return null;
        }
    }

    async function apiRequest(url, options) {
        const response = await fetch(url, Object.assign({
            headers: { 'Content-Type': 'application/json' }
        }, options));

        if (!response.ok) {
            let message = 'Request failed (' + response.status + ')';
            try {
                const body = await response.json();
                if (body.error) {
                    message = body.error;
                }
            } catch (e) { /* ignore */ }
            throw new Error(message);
        }

        if (response.status === 204) {
            return null;
        }
        return response.json();
    }

    async function fetchFromServer() {
        const data = await apiRequest(API_URL);
        return normalizeList(data);
    }

    async function syncToServer() {
        const data = await apiRequest(API_URL, {
            method: 'PUT',
            body: JSON.stringify(cache)
        });
        saveToStorage(data, false);
        return cache;
    }

    async function init() {
        loadFromStorage();

        if (isOnline()) {
            try {
                if (isModified()) {
                    await syncToServer();
                } else {
                    const fromServer = await fetchFromServer();
                    saveToStorage(fromServer, false);
                }
                return cache;
            } catch (e) {
                console.warn('Server unavailable, using cache:', e.message);
            }
        }

        if (cache.length) {
            return cache;
        }

        cache = [];
        return cache;
    }

    async function syncIfNeeded() {
        if (!isOnline() || !isModified()) {
            return cache;
        }
        try {
            await syncToServer();
        } catch (e) {
            console.warn('Sync failed:', e.message);
        }
        return cache;
    }

    async function reloadFromServer() {
        if (!isOnline()) {
            throw new Error('You are offline. Showing cached data only.');
        }
        const fromServer = await fetchFromServer();
        saveToStorage(fromServer, false);
        return cache;
    }

    function getDuas() {
        return cache.slice();
    }

    function getDuaById(id) {
        return cache.find(function (d) { return d.id === id; }) || null;
    }

    async function createDua(data) {
        const payload = normalizeDua(Object.assign({}, data, { id: generateId() }));

        if (isOnline()) {
            try {
                const created = await apiRequest(API_URL, {
                    method: 'POST',
                    body: JSON.stringify(payload)
                });
                cache.push(normalizeDua(created));
                saveToStorage(cache, false);
                return created;
            } catch (e) {
                console.warn('Create on server failed, saving offline:', e.message);
            }
        }

        cache.push(payload);
        saveToStorage(cache, true);
        return payload;
    }

    async function updateDua(id, data) {
        const index = cache.findIndex(function (d) { return d.id === id; });
        if (index === -1) {
            return null;
        }

        const updated = normalizeDua(Object.assign({}, cache[index], data, { id: id }));

        if (isOnline()) {
            try {
                const fromServer = await apiRequest(API_URL + '/' + encodeURIComponent(id), {
                    method: 'PUT',
                    body: JSON.stringify(updated)
                });
                cache[index] = normalizeDua(fromServer);
                saveToStorage(cache, false);
                return cache[index];
            } catch (e) {
                console.warn('Update on server failed, saving offline:', e.message);
            }
        }

        cache[index] = updated;
        saveToStorage(cache, true);
        return updated;
    }

    async function deleteDua(id) {
        const index = cache.findIndex(function (d) { return d.id === id; });
        if (index === -1) {
            return false;
        }

        if (isOnline()) {
            try {
                await apiRequest(API_URL + '/' + encodeURIComponent(id), { method: 'DELETE' });
                cache.splice(index, 1);
                saveToStorage(cache, false);
                return true;
            } catch (e) {
                console.warn('Delete on server failed, saving offline:', e.message);
            }
        }

        cache.splice(index, 1);
        saveToStorage(cache, true);
        return true;
    }

    function exportToFile() {
        const blob = new Blob([JSON.stringify(cache, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'dua.json';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    function getConnectionStatus() {
        if (!isOnline()) {
            return isModified() ? 'Offline — cached (pending sync)' : 'Offline — cached';
        }
        if (isModified()) {
            return 'Online — pending sync';
        }
        return 'Online — from server';
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    window.addEventListener('online', function () {
        syncIfNeeded();
    });

    return {
        API_URL: API_URL,
        STORAGE_KEYS: STORAGE_KEYS,
        init: init,
        syncIfNeeded: syncIfNeeded,
        reloadFromServer: reloadFromServer,
        getDuas: getDuas,
        getDuaById: getDuaById,
        createDua: createDua,
        updateDua: updateDua,
        deleteDua: deleteDua,
        exportToFile: exportToFile,
        isModified: isModified,
        isOnline: isOnline,
        getConnectionStatus: getConnectionStatus,
        normalizeDua: normalizeDua,
        escapeHtml: escapeHtml
    };
})();
