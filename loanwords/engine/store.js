// Dataset loader with lazy loading, in-memory caching and an IndexedDB
// write-through cache so the game keeps working offline after the first visit.

const DB_NAME = 'cosy-loanwords';
const DB_VERSION = 1;
const STORE = 'datasets';

function openDatabase() {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    let request;
    try {
      request = indexedDB.open(DB_NAME, DB_VERSION);
    } catch (error) {
      resolve(null);
      return;
    }
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => resolve(null);
    request.onblocked = () => resolve(null);
  });
}

function readCache(db, key) {
  if (!db) return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const request = db.transaction(STORE, 'readonly').objectStore(STORE).get(key);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => resolve(null);
    } catch (error) {
      resolve(null);
    }
  });
}

function writeCache(db, key, value) {
  if (!db) return Promise.resolve(false);
  return new Promise((resolve) => {
    try {
      const request = db.transaction(STORE, 'readwrite').objectStore(STORE).put(value, key);
      request.onsuccess = () => resolve(true);
      request.onerror = () => resolve(false);
    } catch (error) {
      resolve(false);
    }
  });
}

export class DataStore {
  constructor(options = {}) {
    this.base = options.base || 'languages/';
    this.fetchImpl = options.fetchImpl || (typeof fetch === 'function' ? fetch.bind(globalThis) : null);
    this.memory = new Map();
    this.pending = new Map();
    this.dbPromise = options.db ? Promise.resolve(options.db) : openDatabase();
    this.offline = false;
  }

  async requestJson(url) {
    if (this.memory.has(url)) return this.memory.get(url);
    if (this.pending.has(url)) return this.pending.get(url);
    const promise = (async () => {
      const db = await this.dbPromise;
      let payload = null;
      if (this.fetchImpl) {
        try {
          const response = await this.fetchImpl(url, { cache: 'no-cache' });
          if (response && response.ok) {
            payload = await response.json();
            await writeCache(db, url, { savedAt: Date.now(), payload });
            this.offline = false;
          }
        } catch (error) {
          payload = null;
        }
      }
      if (payload === null) {
        const cached = await readCache(db, url);
        if (cached) {
          payload = cached.payload;
          this.offline = true;
        }
      }
      if (payload === null) throw new Error(`Could not load ${url}`);
      this.memory.set(url, payload);
      return payload;
    })();
    this.pending.set(url, promise);
    try {
      return await promise;
    } finally {
      this.pending.delete(url);
    }
  }

  async pairIndex() {
    const data = await this.requestJson(`${this.base}index.json`);
    return data.pairs || [];
  }

  async pairEntries(pairId) {
    const data = await this.requestJson(`${this.base}${pairId}/entries.json`);
    return Array.isArray(data.entries) ? data.entries : [];
  }

  async allEntries(pairIds) {
    const ids = pairIds || (await this.pairIndex()).map((pair) => pair.id);
    const results = await Promise.allSettled(ids.map((id) => this.pairEntries(id)));
    const entries = [];
    results.forEach((result, index) => {
      if (result.status !== 'fulfilled') return;
      for (const entry of result.value) entries.push({ ...entry, pair: ids[index] });
    });
    return entries;
  }

  async clearCache() {
    this.memory.clear();
    const db = await this.dbPromise;
    if (!db) return;
    await new Promise((resolve) => {
      try {
        const request = db.transaction(STORE, 'readwrite').objectStore(STORE).clear();
        request.onsuccess = () => resolve();
        request.onerror = () => resolve();
      } catch (error) {
        resolve();
      }
    });
  }
}
