// Storage. In a claude.ai artifact: its database and assets. Anywhere else: IndexedDB on this device.
{
const wrap = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });

async function localStore() {
  const open = indexedDB.open('stocktake', 1);
  open.onupgradeneeded = () => { for (const s of ['items', 'photos', 'kv']) open.result.createObjectStore(s); };
  const idb = await wrap(open);
  const get = (s, k) => wrap(idb.transaction(s).objectStore(s).get(k));
  const write = (s, f) => new Promise((ok, no) => {
    const t = idb.transaction(s, 'readwrite'); f(t.objectStore(s));
    t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error);
  });
  const all = () => wrap(idb.transaction('items').objectStore('items').getAll());
  const subs = [];
  const tell = async () => { const a = await all(); subs.forEach(f => f(a)); };
  const photoBlob = async ref => { const p = await get('photos', ref); return p && new Blob([p], { type: 'image/jpeg' }); };
  const urls = new Map();
  return {
    kind: 'local', all,
    watch(f) { subs.push(f); return tell(); },
    async put(it) { await write('items', s => s.put(it, it.id)); await tell(); },
    async remove(it) { await write('items', s => s.delete(it.id)); if (it.photo) await this.dropPhoto(it.photo); await tell(); },
    async addPhoto(blob) { const ref = crypto.randomUUID(), buf = await blob.arrayBuffer(); await write('photos', s => s.put(buf, ref)); return ref; },
    dropPhoto: ref => write('photos', s => s.delete(ref)),
    photoBlob,
    async photoURL(ref) {
      if (!urls.has(ref)) { const b = await photoBlob(ref); if (!b) return ''; urls.set(ref, URL.createObjectURL(b)); }
      return urls.get(ref);
    },
    loadCatalog: async () => (await get('kv', 'catalog')) || [],
    saveCatalog: rows => write('kv', s => s.put(rows, 'catalog')),
  };
}

function cloudStore(db, assets) {
  // One retry, only for the errors the platform calls transient.
  const once = async f => {
    try { return await f(); } catch (e) {
      if (!['unavailable', 'store_unavailable'].includes(e && e.code)) throw e;
      await new Promise(r => setTimeout(r, 600 + Math.random() * 900)); return f();
    }
  };
  return {
    kind: 'cloud',
    watch(f, slow, dead) {
      const t = setTimeout(slow, 10000);
      db.collection('items').onSnapshot(s => {
        if (!s.metadata.fromCache) clearTimeout(t);
        f(s.docs.map(d => d.data()));
      }, e => { clearTimeout(t); dead(e); });
    },
    put: it => once(() => db.doc('items/' + it.id).set(it)),
    async remove(it) { await once(() => db.doc('items/' + it.id).delete()); if (it.photo) await this.dropPhoto(it.photo); },
    addPhoto: async blob => (await once(() => assets.upload(blob, { type: 'image/jpeg' }))).id,
    dropPhoto: ref => assets.delete(ref).catch(() => {}),
    async photoBlob(ref) { const r = await fetch('/_blob/' + ref); if (!r.ok) throw new Error('photo ' + r.status); return r.blob(); },
    photoURL: async ref => '/_blob/' + ref,
    async loadCatalog() {
      const m = (await once(() => db.doc('catalog/meta').get())).data(); if (!m) return [];
      const parts = await Promise.all(Array.from({ length: m.parts }, (_, i) => once(() => db.doc(`catalog/${m.gen}-${i}`).get())));
      if (parts.some(p => !p.exists)) throw new Error('catalog incomplete');
      return parts.flatMap(p => JSON.parse(p.data().rows));
    },
    // New parts first, then the pointer, so a dropped connection leaves the old list whole.
    async saveCatalog(rows) {
      const old = (await once(() => db.doc('catalog/meta').get())).data();
      const enc = new TextEncoder(), chunks = [[]]; let size = 0;
      for (const r of rows) {
        const n = enc.encode(JSON.stringify(JSON.stringify(r))).length + 2;
        if (size + n > 180000) { chunks.push([]); size = 0; }
        chunks.at(-1).push(r); size += n;
      }
      const gen = Date.now().toString(36);
      for (let i = 0; i < chunks.length; i++) await once(() => db.doc(`catalog/${gen}-${i}`).set({ rows: JSON.stringify(chunks[i]) }));
      await once(() => db.doc('catalog/meta').set({ gen, parts: chunks.length }));
      if (old) for (let i = 0; i < old.parts; i++) await db.doc(`catalog/${old.gen}-${i}`).delete().catch(() => {});
    },
  };
}

window.openStore = async () => {
  if (window.claude && window.claude.use) {
    const late = new Promise(r => setTimeout(r, 20000, null));
    const [db, assets] = await Promise.all(['db', 'assets'].map(n => Promise.race([window.claude.use(n).catch(() => null), late])));
    if (db && assets) return cloudStore(db, assets);
  }
  return localStore();
};
window.openLocalStore = localStore;
}
