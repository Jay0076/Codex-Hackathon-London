import { getMember } from './communityStore.js';
import { getCommunityActivities } from './communityActivities.js';

const normalize = (value) => String(value ?? '').normalize('NFKD').replace(/\p{M}/gu, '').toLocaleLowerCase().trim();

export function searchCommunityPosts(posts, { query = '', topic = 'All' } = {}) {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  return posts.filter((post) => {
    if (topic !== 'All' && post.category !== topic) return false;
    const author = getMember(post.authorId);
    const activity = getCommunityActivities().find((item) => item.id === post.activityId);
    const haystack = normalize([post.title, post.body, post.category, author?.name, author?.location, activity?.title].join(' '));
    return words.every((word) => haystack.includes(word));
  });
}
