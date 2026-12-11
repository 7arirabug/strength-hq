// Local session storage adapted from Bar Path (MIT).
const DB_NAME = 'strength-hq-analyses-v1', DB_VERSION = 1;
let dbp = null;

function db() {
  if (!dbp) dbp = new Promise((res, rej) => {
    const r = indexedDB.open(DB_NAME, DB_VERSION);
    r.onupgradeneeded = () => {
      const d = r.result;
      if (!d.objectStoreNames.contains('lifts')) d.createObjectStore('lifts', { keyPath: 'id' });
      if (!d.objectStoreNames.contains('blobs')) d.createObjectStore('blobs');
    };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
    r.onblocked = () => rej(new Error('Close other tabs of this app and reload.'));
  });
  return dbp;
}

const req = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });

async function run(stores, mode, fn) {
  const d = await db();
  return new Promise((res, rej) => {
    const t = d.transaction(stores, mode);
    let out;
    const fail = error => {
      try { t.abort(); } catch { /* The failed request may already have aborted it. */ }
      rej(error);
    };
    t.oncomplete = () => res(out);
    t.onabort = () => rej(t.error || new Error('Storage was refused. The device may be out of space.'));
    try { Promise.resolve(fn(t)).then(v => { out = v; }, fail); }
    catch (error) { fail(error); }
  });
}

const range = id => IDBKeyRange.bound(`${id}:`, `${id}:￿`);

/* blobs: { key: Blob } to write, { key: null } to delete. */
export function saveLift(rec, blobs = {}) {
  return run(['lifts', 'blobs'], 'readwrite', t => {
    t.objectStore('lifts').put(rec);
    const b = t.objectStore('blobs');
    for (const [k, v] of Object.entries(blobs)) v ? b.put(v, `${rec.id}:${k}`) : b.delete(`${rec.id}:${k}`);
  });
}

export function listLifts() {
  return run(['lifts'], 'readonly', t => req(t.objectStore('lifts').getAll()))
    .then(all => all.sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.createdAt.localeCompare(a.createdAt)));
}

export const getLift = id => run(['lifts'], 'readonly', t => req(t.objectStore('lifts').get(id)));
export const getBlob = (id, k) => run(['blobs'], 'readonly', t => req(t.objectStore('blobs').get(`${id}:${k}`)));

export function deleteLift(id) {
  return run(['lifts', 'blobs'], 'readwrite', t => {
    t.objectStore('lifts').delete(id);
    t.objectStore('blobs').delete(range(id));
  });
}


// Import atomically. An existing session and its optional video always win.
export function addImportedLift(record) {
  return run(['lifts'], 'readwrite', t => req(t.objectStore('lifts').add(record)));
}

// Both GitHub project sites can share an origin. Only open the original database
// for reading. Abort initial creation when no Barline database exists here.
export async function copyBarlineSessions(keepVideos) {
  const source = await new Promise((resolve, reject) => {
    const open = indexedDB.open('barline-squat');
    open.onupgradeneeded = () => open.transaction.abort();
    open.onerror = () => reject(new Error('No readable Barline library here. Import an exported JSON instead.'));
    open.onsuccess = () => resolve(open.result);
  });
  let copied = 0, skipped = 0;
  try {
    const ids = await req(source.transaction('lifts').objectStore('lifts').getAllKeys());
    for (const id of ids) {
      if (await getLift(id)) { skipped++; continue; }
      const tx = source.transaction(['lifts','blobs']);
      const [old, blob] = await Promise.all([req(tx.objectStore('lifts').get(id)),
        keepVideos ? req(tx.objectStore('blobs').get(id + ':video')) : null]);
      if (!old) continue;
      if (old.schema !== 1 || !Array.isArray(old.samples)) { skipped++; continue; }
      try {
        await run(['lifts','blobs'], 'readwrite', t => {
          t.objectStore('lifts').add({ ...old, hasVideo: Boolean(blob) });
          if (blob) t.objectStore('blobs').add(blob, id + ':video');
        });
        copied++;
      } catch (error) {
        if (error.name !== 'ConstraintError') throw error;
        skipped++;
      }
    }
    return {copied,skipped};
  } finally { source.close(); }
}
