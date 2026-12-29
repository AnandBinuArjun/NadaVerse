import { decode, type Score } from './score';
import { API_BASE_URL } from './api';

let pending: Promise<IDBDatabase> | undefined;
function open() {
  return (pending ??= new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open('nadaverse-scores', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('scores', { keyPath: 'id' });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  }));
}
export async function drafts(change?: Score | string): Promise<Score[]> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('scores', 'readwrite');
    const store = tx.objectStore('scores');
    if (typeof change === 'string') store.delete(change);
    else if (change) store.put({ ...change, modified: Date.now() });
    const req = store.getAll();
    tx.oncomplete = () => resolve(req.result.sort((a, b) => b.modified - a.modified));
    tx.onabort = () => reject(tx.error);
  });
}
export async function restore() {
  const old = 'nadaverse_notation_editor_draft';
  const all = await drafts();
  if (!all.length && localStorage.getItem(old)) {
    const migrated = await drafts(decode(JSON.parse(localStorage.getItem(old)!)));
    localStorage.removeItem(old);
    return migrated;
  }
  return all;
}
export async function api(path: string, method = 'GET', body?: unknown) {
  const token = localStorage.getItem('nadaverse_token');
  const publicRead = path.startsWith('/score-library');
  if (!token && !publicRead) throw Error('Sign in on the NadaVerse homepage first.');
  const res = await fetch(API_BASE_URL + '/api/v1' + path, {
    method,
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      ...(!publicRead ? { Authorization: 'Bearer ' + token } : {}),
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const detail = (await res.json().catch(() => ({}))).detail;
    throw Error(
      typeof detail === 'string'
        ? detail
        : res.status === 422
          ? 'Check the title and add notes to each section.'
          : 'Request failed (' + res.status + ')',
    );
  }
  return res.status === 204 ? null : res.json();
}
