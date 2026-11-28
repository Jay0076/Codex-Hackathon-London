import { getCommunityActivities } from './communityActivities.js';
import { demoCommunityPosts } from './demoCommunityPosts.js';
import { profileStorage, profileScope, readCurrentUser } from './profileSession.js';

export const CURRENT_MEMBER = 'you';
export const COMMUNITY_STORAGE_KEY = 'picca.community.v1';

/** Fictional profiles. No real accounts or messages are used by this demo. */
export const communityMembers = [
  { id: 'you', name: 'You', initials: 'Y', color: 'sage', location: 'Exploring Thailand', bio: 'Here for good experiences and good company.', interests: ['Movement', 'Food'] },
  { id: 'mali', name: 'Mali', initials: 'MA', color: 'rose', location: 'Bangkok', bio: 'Slow mornings, small cafés, and finding a little more room to breathe.', interests: ['Mindfulness', 'Food'] },
  { id: 'alex', name: 'Alex', initials: 'AL', color: 'blue', location: 'Bangkok', bio: 'New to the city. Always up for a walk and a conversation.', interests: ['Movement', 'Wellness'] },
  { id: 'niran', name: 'Niran', initials: 'NI', color: 'clay', location: 'Chiang Mai', bio: 'Home cook, market wanderer, and enthusiastic beginner at yoga.', interests: ['Food', 'Movement'] },
  { id: 'sophie', name: 'Sophie', initials: 'SO', color: 'lavender', location: 'Bangkok', bio: 'Making time for movement, outdoors, and meeting new people.', interests: ['Movement', 'Mindfulness'] },
  { id: 'pim', name: 'Pim', initials: 'PI', color: 'gold', location: 'Bangkok', bio: 'A notebook full of recipes and places to explore.', interests: ['Food', 'Wellness'] },
];

export function getMember(id) {
  const user = id === CURRENT_MEMBER ? readCurrentUser() : null;
  if (user) return { ...communityMembers[0], name: user.displayName, initials: user.displayName.slice(0, 2).toUpperCase() };
  return communityMembers.find((member) => member.id === id);
}

export function createCommunityState() {
  return {
    version: 1,
    seedRevision: 2,
    posts: structuredClone(demoCommunityPosts),
    registrations: {
      'sample-movement-01': ['alex', 'niran', 'sophie'],
      'sample-mindfulness-02': ['mali', 'sophie'],
      'sample-food-03': ['niran', 'pim', 'mali'],
      'sample-online-04': ['alex', 'pim'],
    },
    threads: {},
  };
}

let storageNotice = '';
function loadState() {
  try {
    const raw = profileStorage().getItem(COMMUNITY_STORAGE_KEY);
    if (!raw) return createCommunityState();
    const saved = JSON.parse(raw);
    if (saved.version !== 1 || !Array.isArray(saved.posts) || !saved.registrations || !saved.threads ||
        !saved.posts.every((post) => post && typeof post.id === 'string' && typeof post.title === 'string' && typeof post.body === 'string' &&
          typeof post.category === 'string' && getMember(post.authorId) && Array.isArray(post.likedBy) && post.likedBy.every(getMember) && Array.isArray(post.comments) &&
          post.comments.every((comment) => comment && getMember(comment.authorId) && typeof comment.text === 'string')) ||
        !Object.values(saved.registrations).every((ids) => Array.isArray(ids) && ids.every(getMember)) ||
        !Object.values(saved.threads).every((messages) => Array.isArray(messages) && messages.every((message) =>
          message && getMember(message.senderId) && typeof message.text === 'string'))) throw new Error('Invalid demo data');
    if (saved.seedRevision !== 2) {
      const existing = new Map(saved.posts.map((post) => [post.id, post]));
      const seedIds = new Set(demoCommunityPosts.map((post) => post.id));
      saved.posts = [
        ...saved.posts.filter((post) => !seedIds.has(post.id)),
        ...demoCommunityPosts.map((seed) => {
          const old = existing.get(seed.id);
          if (!old) return structuredClone(seed);
          const comments = [...old.comments, ...seed.comments.filter((comment) => !old.comments.some((item) => item.id === comment.id))];
          return { ...structuredClone(seed), likedBy: old.likedBy, comments };
        }),
      ];
      saved.seedRevision = 2;
    }
    return saved;
  } catch {
    storageNotice = 'Saved demo data could not be loaded. Sample content is shown.';
    return createCommunityState();
  }
}

let state = loadState();
let scope = profileScope();
let activeStorage = globalThis.localStorage;
export function getCommunityState() {
  if (scope !== profileScope() || activeStorage !== globalThis.localStorage) {
    scope = profileScope(); activeStorage = globalThis.localStorage; storageNotice = ''; state = loadState();
  }
  return state;
}
export const getStorageNotice = () => { getCommunityState(); return storageNotice; };
const uid = () => crypto.randomUUID();
const now = () => new Date().toISOString();

function save(change) {
  const next = structuredClone(getCommunityState());
  change(next);
  try {
    profileStorage().setItem(COMMUNITY_STORAGE_KEY, JSON.stringify(next));
  } catch {
    throw new Error('Could not save in this browser. Try a smaller photo or enable browser storage. Your previous content is unchanged.');
  }
  state = next;
  storageNotice = '';
}

function validText(value, limit, label) {
  const text = String(value ?? '').trim();
  if (!text || text.length > limit) throw new Error(`${label} must be between 1 and ${limit} characters.`);
  return text;
}

export function publishPost({ title, body, category, activityId = '', image = '', media = [] }) {
  title = validText(title, 90, 'Title');
  body = validText(body, 2000, 'Post');
  if (!['Movement', 'Mindfulness', 'Food', 'Wellness'].includes(category)) throw new Error('Choose a topic.');
  if (activityId && !getCommunityActivities().some((activity) => activity.id === activityId)) throw new Error('Choose an available activity.');
  if (image && (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(image) || image.length > 2800000)) throw new Error('Choose a JPG, PNG, or WebP photo under 2 MB.');
  if (!Array.isArray(media) || media.length > 6 || media.some((item) => !item || !/^[a-f0-9-]{36}$/.test(item.id) || !['image', 'video'].includes(item.kind))) throw new Error('Choose valid photos or videos.');
  const id = uid();
  save((next) => next.posts.unshift({ id, authorId: CURRENT_MEMBER, title, body, category, activityId, image, media, art: '', createdAt: now(), likedBy: [], comments: [] }));
  return id;
}

export function toggleLike(postId) {
  save((next) => {
    const post = next.posts.find((item) => item.id === postId);
    if (!post) throw new Error('This post is no longer available.');
    post.likedBy = post.likedBy.includes(CURRENT_MEMBER) ? post.likedBy.filter((id) => id !== CURRENT_MEMBER) : [...post.likedBy, CURRENT_MEMBER];
  });
}

export function addComment(postId, value) {
  const text = validText(value, 500, 'Comment');
  save((next) => {
    const post = next.posts.find((item) => item.id === postId);
    if (!post) throw new Error('This post is no longer available.');
    post.comments.push({ id: uid(), authorId: CURRENT_MEMBER, text, createdAt: now() });
  });
}

/** Registration is a demo RSVP, never proof of actual attendance. */
export function toggleRegistration(activityId) {
  if (!getCommunityActivities().some((activity) => activity.id === activityId)) throw new Error('Activity not found.');
  save((next) => {
    const members = next.registrations[activityId] ?? [];
    next.registrations[activityId] = members.includes(CURRENT_MEMBER) ? members.filter((id) => id !== CURRENT_MEMBER) : [...members, CURRENT_MEMBER];
  });
}

export function sendMessage(memberId, value) {
  if (!getMember(memberId) || memberId === CURRENT_MEMBER) throw new Error('Choose another community member.');
  const text = validText(value, 1000, 'Message');
  save((next) => {
    next.threads[memberId] ??= [];
    next.threads[memberId].push({ id: uid(), senderId: CURRENT_MEMBER, text, createdAt: now() });
  });
}
