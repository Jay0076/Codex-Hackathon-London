import test from 'node:test';
import assert from 'node:assert/strict';
import { escapeHTML, postVisual, getPostMedia } from '../src/components/communityUI.js';
import { demoCommunityPosts } from '../src/data/demoCommunityPosts.js';
import { searchCommunityPosts } from '../src/data/communitySearch.js';
import { validateAttachments } from '../src/data/communityMedia.js';
import { getCommunityActivities, setCommunityActivities } from '../src/data/communityActivities.js';
import { profileStorage } from '../src/data/profileSession.js';

let run = 0;
async function freshStore(raw) {
  const memory = new Map();
  const storage = { getItem: (key) => memory.get(key) ?? null, setItem: (key, value) => memory.set(key, value) };
  if (raw) profileStorage(storage).setItem('picca.community.v1', raw);
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage });
  const store = await import(`../src/data/communityStore.js?test=${++run}`);
  return { store, storage, memory };
}

test('posts and their linked activities survive a reload', async () => {
  const { store, storage } = await freshStore();
  const id = store.publishPost({ title: 'My first post', body: 'See you on Sunday!', category: 'Movement', activityId: 'sample-movement-01' });
  const { store: reloaded } = await freshStore(profileStorage(storage).getItem(store.COMMUNITY_STORAGE_KEY));
  const post = reloaded.getCommunityState().posts.find((item) => item.id === id);
  assert.equal(post.authorId, 'you');
  assert.equal(post.activityId, 'sample-movement-01');
  assert.equal(post.body, 'See you on Sunday!');
});

test('likes toggle once per demo member and comments reject blank input', async () => {
  const { store } = await freshStore();
  const id = store.getCommunityState().posts[0].id;
  const before = store.getCommunityState().posts[0].likedBy.length;
  store.toggleLike(id);
  assert.equal(store.getCommunityState().posts[0].likedBy.length, before + 1);
  store.toggleLike(id);
  assert.equal(store.getCommunityState().posts[0].likedBy.length, before);
  assert.throws(() => store.addComment(id, '   '));
  store.addComment(id, 'A lovely idea.');
  assert.equal(store.getCommunityState().posts[0].comments.at(-1).authorId, 'you');
});

test('guest registration is reversible and separate from attendance', async () => {
  const { store } = await freshStore();
  const id = 'sample-movement-01';
  store.toggleRegistration(id);
  assert.equal(store.getCommunityState().registrations[id].filter((member) => member === 'you').length, 1);
  store.toggleRegistration(id);
  assert.ok(!store.getCommunityState().registrations[id].includes('you'));
  assert.equal(store.getCommunityState().attendance, undefined);
});

test('messages stay in the intended conversation with no fabricated reply', async () => {
  const { store } = await freshStore();
  store.sendMessage('alex', 'See you there.');
  const threads = store.getCommunityState().threads;
  assert.equal(threads.alex.length, 1);
  assert.equal(threads.alex[0].senderId, 'you');
  assert.equal(threads.mali, undefined, 'A new profile has no private message history');
  assert.throws(() => store.sendMessage('you', 'Hello'));
  assert.throws(() => store.sendMessage('unknown', 'Hello'));
  assert.throws(() => store.sendMessage('mali', '   '));
});

test('failed storage writes preserve the prior state', async () => {
  const { store, storage } = await freshStore();
  const before = JSON.stringify(store.getCommunityState());
  storage.setItem = () => { throw new Error('Quota exceeded'); };
  assert.throws(() => store.addComment('slow-mornings', 'Do not lose this draft'), /Could not save/);
  assert.equal(JSON.stringify(store.getCommunityState()), before);
});

test('invalid saved data falls back to sample content with a visible notice', async () => {
  const { store } = await freshStore('{invalid');
  assert.equal(store.getCommunityState().posts.length, 16);
  assert.ok(store.getStorageNotice());
});

test('user text is escaped and unsupported image sources never render', () => {
  assert.equal(escapeHTML('<img onerror="alert(1)">'), '&lt;img onerror=&quot;alert(1)&quot;&gt;');
  assert.deepEqual(getPostMedia({ image: 'javascript:alert(1)' }), []);
  assert.deepEqual(getPostMedia({ image: 'data:image/svg+xml;base64,abc' }), []);
  assert.deepEqual(getPostMedia({ media: [{ kind: 'image', src: '/assets/community/../../.env.local' }] }), []);
  assert.ok(!postVisual({ image: '', title: '<script>x</script>', category: 'Food' }).includes('<script>'));
});

test('search combines words, authors, and topic in one feed', () => {
  const results = searchCommunityPosts(demoCommunityPosts, { query: 'MATCHA mali' });
  assert.ok(results.length > 0);
  assert.ok(results.every((post) => post.authorId === 'mali'));
  assert.ok(searchCommunityPosts(demoCommunityPosts, { topic: 'Movement' }).every((post) => post.category === 'Movement'));
  assert.equal(searchCommunityPosts(demoCommunityPosts, { query: 'nonexistentphrase' }).length, 0);
  assert.equal(searchCommunityPosts(demoCommunityPosts, { query: '  ' }).length, 16);
});

test('upgrading seed posts preserves user posts, comments, likes, and registrations', async () => {
  const { store } = await freshStore();
  const ownId = store.publishPost({ title: 'Keep my post', body: 'My own story', category: 'Food' });
  store.addComment('slow-mornings', 'Keep my comment');
  store.toggleLike('slow-mornings');
  store.toggleRegistration('sample-movement-01');
  const saved = structuredClone(store.getCommunityState());
  delete saved.seedRevision;
  saved.posts = saved.posts.filter((post) => [ownId, 'slow-mornings'].includes(post.id));
  delete saved.posts.find((post) => post.id === 'slow-mornings').media;
  const { store: reloaded } = await freshStore(JSON.stringify(saved));
  const posts = reloaded.getCommunityState().posts;
  assert.equal(posts.length, 17);
  assert.equal(posts.find((post) => post.id === ownId).title, 'Keep my post');
  const upgraded = posts.find((post) => post.id === 'slow-mornings');
  assert.ok(upgraded.media.length > 0);
  assert.ok(upgraded.comments.some((comment) => comment.text === 'Keep my comment'));
  assert.ok(upgraded.likedBy.includes('you'));
  assert.ok(reloaded.getCommunityState().registrations['sample-movement-01'].includes('you'));
});

test('media validation allows a mixed gallery and rejects oversize or unsupported files', () => {
  const photo = { size: 1024, type: 'image/jpeg' };
  const video = { size: 1024, type: 'video/mp4' };
  assert.doesNotThrow(() => validateAttachments([photo, video]));
  assert.throws(() => validateAttachments(Array(7).fill(photo)), /6/);
  assert.throws(() => validateAttachments([video, video]), /one video/);
  assert.throws(() => validateAttachments([{ size: 21 * 1024 * 1024, type: 'video/mp4' }]), /20 MB/);
  assert.throws(() => validateAttachments([{ size: 1024, type: 'image/svg+xml' }]), /Use JPG/);
  assert.throws(() => validateAttachments([{ size: 0, type: 'image/jpeg' }]), /non-empty/);
});

test('event-team records can use their own stable IDs without inheriting fake guests', async () => {
  const originals = getCommunityActivities();
  try {
    setCommunityActivities([{ ...originals[0], id: 'team-event-42', title: 'Teammate activity' }]);
    const { store } = await freshStore();
    assert.equal(store.getCommunityState().registrations['team-event-42'], undefined);
    store.toggleRegistration('team-event-42');
    assert.deepEqual(store.getCommunityState().registrations['team-event-42'], ['you']);
  } finally { setCommunityActivities(originals); }
});
