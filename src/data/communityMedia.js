const DB_NAME = 'picca.community.media';
const STORE = 'attachments';
let connection;

function openDatabase() {
  if (!connection) connection = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: 'id' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => { connection = null; reject(new Error('Media storage is unavailable. Enable browser storage and try again.')); };
  });
  return connection;
}

export function validateAttachments(files) {
  if (files.length > 6) throw new Error('Add up to 6 photos and videos in one post.');
  let videos = 0;
  for (const file of files) {
    if (!file || file.size <= 0) throw new Error('Choose a non-empty photo or video file.');
    const video = ['video/mp4', 'video/webm'].includes(file.type);
    if (!video && !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Use JPG, PNG, WebP, MP4, or WebM files.');
    if (video) videos++;
    if (file.size > (video ? 20 : 5) * 1024 * 1024) throw new Error(video ? 'Choose a video under 20 MB.' : 'Choose photos under 5 MB each.');
  }
  if (videos > 1) throw new Error('Add one video per post, with optional photos.');
  if (files.reduce((total, file) => total + file.size, 0) > 30 * 1024 * 1024) throw new Error('Keep the total attachments under 30 MB.');
}

/** Blobs live in IndexedDB; localStorage keeps only small post metadata. */
export async function saveAttachments(files) {
  validateAttachments(files);
  if (!files.length) return [];
  const db = await openDatabase();
  const descriptors = files.map((file) => ({ id: crypto.randomUUID(), kind: file.type.startsWith('video/') ? 'video' : 'image', mime: file.type, name: file.name }));
  await new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, 'readwrite');
    descriptors.forEach((descriptor, index) => transaction.objectStore(STORE).add({ id: descriptor.id, blob: files[index] }));
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(new Error('Could not save the attachments. Try smaller files or enable browser storage.'));
    transaction.onabort = () => reject(new Error('Media was not saved. Try smaller files and publish again.'));
  });
  return descriptors;
}

export async function readAttachment(id) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const request = db.transaction(STORE).objectStore(STORE).get(id);
    request.onsuccess = () => request.result?.blob ? resolve(request.result.blob) : reject(new Error('This attachment is unavailable in this browser.'));
    request.onerror = () => reject(new Error('Could not load this attachment.'));
  });
}

/** Roll back only attachments created by a failed publish operation. */
export async function discardUnpublishedAttachments(descriptors) {
  if (!descriptors.length) return;
  const db = await openDatabase();
  await new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, 'readwrite');
    descriptors.forEach(({ id }) => transaction.objectStore(STORE).delete(id));
    transaction.oncomplete = resolve;
    transaction.onerror = reject;
  });
}
