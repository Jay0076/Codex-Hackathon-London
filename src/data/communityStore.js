import { demoActivities } from './demoActivities.js';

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
  return communityMembers.find((member) => member.id === id);
}

function initialState() {
  return {
    version: 1,
    posts: [
      { id: 'slow-mornings', authorId: 'mali', title: 'A little pause before the city wakes up', body: 'Took my tea outside this morning. No headphones, no rush. Sometimes the smallest change makes the whole day feel different. What is your favourite way to start slowly?', category: 'Mindfulness', activityId: 'sample-mindfulness-02', art: 'tea', image: '', createdAt: '2026-11-28T08:10:00Z', likedBy: ['alex', 'sophie', 'pim'], comments: [{ id: 'c1', authorId: 'sophie', text: 'A quiet walk before breakfast is my favourite.', createdAt: '2026-11-28T08:30:00Z' }] },
      { id: 'first-session', authorId: 'alex', title: 'First movement class. Zero experience required.', body: 'I nearly talked myself out of signing up because I would be going alone. Turns out quite a few of us are first-timers. Anyone else joining A slower kind of Sunday?', category: 'Movement', activityId: 'sample-movement-01', art: 'movement', image: '', createdAt: '2026-11-28T07:20:00Z', likedBy: ['mali', 'niran', 'pim', 'sophie'], comments: [{ id: 'c2', authorId: 'sophie', text: 'I am registered too! See you there.', createdAt: '2026-11-28T08:00:00Z' }, { id: 'c3', authorId: 'niran', text: 'Fellow beginner here. Looking forward to it.', createdAt: '2026-11-28T08:05:00Z' }] },
      { id: 'market-bowl', authorId: 'niran', title: 'My market-to-table lunch ritual', body: 'A handful of greens, rice, something crunchy, and whatever looks good at the market. I am joining the everyday food workshop for a few fresh ideas. Would love to swap easy recipes.', category: 'Food', activityId: 'sample-food-03', art: 'food', image: '', createdAt: '2026-11-27T16:40:00Z', likedBy: ['mali', 'pim'], comments: [] },
      { id: 'walking-company', authorId: 'sophie', title: 'Good walks are better with company', body: 'A gentle reminder that you do not need a big plan to get outside. A shady path and someone to chat with is plenty. What are your favourite little outdoor routines?', category: 'Wellness', activityId: '', art: 'walk', image: '', createdAt: '2026-11-27T13:15:00Z', likedBy: ['alex', 'mali', 'niran'], comments: [{ id: 'c4', authorId: 'pim', text: 'A walk after lunch, every chance I get.', createdAt: '2026-11-27T14:00:00Z' }] },
    ],
    registrations: {
      'sample-movement-01': ['alex', 'niran', 'sophie'],
      'sample-mindfulness-02': ['mali', 'sophie'],
      'sample-food-03': ['niran', 'pim', 'mali'],
      'sample-online-04': ['alex', 'pim'],
    },
    threads: {
      mali: [{ id: 'welcome', senderId: 'mali', text: 'Hi! Nice to meet another person exploring the community. What kind of activities are you interested in?', createdAt: '2026-11-28T08:00:00Z' }],
    },
  };
}

let storageNotice = '';
function loadState() {
  try {
    const raw = localStorage.getItem(COMMUNITY_STORAGE_KEY);
    if (!raw) return initialState();
    const saved = JSON.parse(raw);
    if (saved.version !== 1 || !Array.isArray(saved.posts) || !saved.registrations || !saved.threads ||
        !saved.posts.every((post) => post && typeof post.id === 'string' && typeof post.title === 'string' && typeof post.body === 'string' &&
          typeof post.category === 'string' && getMember(post.authorId) && Array.isArray(post.likedBy) && post.likedBy.every(getMember) && Array.isArray(post.comments) &&
          post.comments.every((comment) => comment && getMember(comment.authorId) && typeof comment.text === 'string')) ||
        !demoActivities.every((activity) => Array.isArray(saved.registrations[activity.id]) && saved.registrations[activity.id].every(getMember)) ||
        !Object.values(saved.threads).every((messages) => Array.isArray(messages) && messages.every((message) =>
          message && getMember(message.senderId) && typeof message.text === 'string'))) throw new Error('Invalid demo data');
    return saved;
  } catch {
    storageNotice = 'Saved demo data could not be loaded. Sample content is shown.';
    return initialState();
  }
}

let state = loadState();
export const getCommunityState = () => state;
export const getStorageNotice = () => storageNotice;
const uid = () => crypto.randomUUID();
const now = () => new Date().toISOString();

function save(change) {
  const next = structuredClone(state);
  change(next);
  try {
    localStorage.setItem(COMMUNITY_STORAGE_KEY, JSON.stringify(next));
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

export function publishPost({ title, body, category, activityId = '', image = '' }) {
  title = validText(title, 90, 'Title');
  body = validText(body, 2000, 'Post');
  if (!['Movement', 'Mindfulness', 'Food', 'Wellness'].includes(category)) throw new Error('Choose a topic.');
  if (activityId && !demoActivities.some((activity) => activity.id === activityId)) throw new Error('Choose an available activity.');
  if (image && (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(image) || image.length > 2800000)) throw new Error('Choose a JPG, PNG, or WebP photo under 2 MB.');
  const id = uid();
  save((next) => next.posts.unshift({ id, authorId: CURRENT_MEMBER, title, body, category, activityId, image, art: '', createdAt: now(), likedBy: [], comments: [] }));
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
  if (!demoActivities.some((activity) => activity.id === activityId)) throw new Error('Activity not found.');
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
