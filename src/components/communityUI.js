export function escapeHTML(value = '') {
  return String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

const paths = {
  'data-ai': '<path d="M4 6v14h16M8 16v-4M12 16V8M16 16v-3"/><path d="m18 2 1.1 2.9L22 6l-2.9 1.1L18 10l-1.1-2.9L14 6l2.9-1.1L18 2Z"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
  comment: '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  back: '<path d="M19 12H5m6-6-6 6 6 6"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  people: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.9M15 3.1a4 4 0 0 1 0 7.8"/><circle cx="9" cy="7" r="4"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  pin: '<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m16.2 7.8-2.8 5.6-5.6 2.8 2.8-5.6 5.6-2.8Z"/>',
  map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z"/><path d="M9 3v15m6-12v15"/>',
  route: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h3a3 3 0 0 0 3-3V8a3 3 0 0 1 3-3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/>',
  play: '<path d="m9 5 11 7-11 7Z"/>',
  next: '<path d="m9 5 7 7-7 7"/>',
  previous: '<path d="m15 5-7 7 7 7"/>',
};

export const icon = (name) => `<svg class="community-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] ?? paths.people}</svg>`;

export function avatar(member, size = '') {
  return `<span class="member-avatar avatar-${member.color} ${size}" aria-hidden="true">${escapeHTML(member.initials)}</span>`;
}

export function memberLink(member, size = '') {
  return `<a class="member-link" href="#/member/${member.id}">${avatar(member, size)}<span>${escapeHTML(member.name)}</span></a>`;
}

export function formatDate(value, time = false) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-GB', time ? { hour: '2-digit', minute: '2-digit' } : { day: 'numeric', month: 'short' }).format(date);
}

const rasterData = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
const assetPath = /^\/assets\/community\/[a-z0-9-]+\.(webp|jpg|jpeg|png|mp4|webm)$/;
const storedId = /^[a-f0-9-]{36}$/;

export function getPostMedia(post) {
  const media = Array.isArray(post.media) ? post.media.filter((item) => item && ['image', 'video'].includes(item.kind) &&
    ((typeof item.id === 'string' && storedId.test(item.id)) || (typeof item.src === 'string' && assetPath.test(item.src)))) : [];
  if (media.length) return media;
  return typeof post.image === 'string' && rasterData.test(post.image) ? [{ kind: 'image', src: post.image, alt: post.title }] : [];
}

export const likeCount = (post) => (Number.isSafeInteger(post.sampleLikeCount) && post.sampleLikeCount > 0 ? post.sampleLikeCount : 0) + post.likedBy.length;

function mediaElement(item, title, detail = false) {
  const attributes = item.id ? `data-media-id="${item.id}"` : `src="${escapeHTML(item.src)}"`;
  if (item.kind === 'video') {
    const poster = item.poster && assetPath.test(item.poster) ? ` poster="${escapeHTML(item.poster)}"` : '';
    return `<video class="post-video" ${attributes}${poster} ${detail ? 'controls' : 'muted tabindex="-1" aria-hidden="true"'} playsinline preload="metadata" aria-label="${escapeHTML(item.alt || title)}">Your browser cannot play this video.</video>`;
  }
  return `<img class="post-photo" ${attributes} alt="${escapeHTML(item.alt || title)}" loading="${detail ? 'eager' : 'lazy'}" decoding="async" />`;
}

export function postVisual(post) {
  const media = getPostMedia(post);
  if (!media.length) return `<div class="text-post-cover"><span>${escapeHTML(post.category)}</span><strong>${escapeHTML(post.title)}</strong></div>`;
  const first = media[0];
  const visual = first.kind === 'video' && first.poster && assetPath.test(first.poster)
    ? `<img class="post-photo" src="${escapeHTML(first.poster)}" alt="${escapeHTML(first.alt || post.title)}" loading="lazy" decoding="async" />`
    : mediaElement(first, post.title);
  return `${visual}${media.some((item) => item.kind === 'video') ? `<span class="post-media-badge">${icon('play')}${escapeHTML(first.duration || 'Video')}</span>` : media.length > 1 ? `<span class="post-media-badge">${icon('image')}${media.length}</span>` : ''}`;
}

export function renderMediaGallery(post) {
  const media = getPostMedia(post);
  if (!media.length) return '';
  return `<section class="post-gallery" data-gallery aria-label="Post photos and videos">
    <div class="gallery-slides">${media.map((item, index) => `<div class="gallery-slide" data-gallery-slide="${index}" ${index ? 'hidden' : ''}>${mediaElement(item, post.title, true)}<span class="attachment-error" data-attachment-error hidden></span></div>`).join('')}</div>
    ${media.length > 1 ? `<div class="gallery-controls"><button class="social-icon-button" data-gallery-previous type="button" aria-label="Previous photo or video">${icon('previous')}</button><span data-gallery-counter aria-live="polite">1 / ${media.length}</span><button class="social-icon-button" data-gallery-next type="button" aria-label="Next photo or video">${icon('next')}</button></div>` : ''}
  </section>`;
}
