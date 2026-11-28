export function escapeHTML(value = '') {
  return String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

const paths = {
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

export function postVisual(post) {
  if (typeof post.image === 'string' && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(post.image)) {
    return `<img class="post-photo" src="${post.image}" alt="${escapeHTML(post.title)}" loading="lazy" />`;
  }
  if (!['tea', 'movement', 'food', 'walk'].includes(post.art)) return '';
  return `<div class="post-illustration illustration-${post.art}" aria-hidden="true">
    <span class="scene-window"></span><span class="scene-leaf leaf-a"></span><span class="scene-leaf leaf-b"></span>
    <span class="scene-main"></span><span class="scene-detail"></span>
    <span class="scene-caption">${{ tea: 'a moment to yourself', movement: 'show up as you are', food: 'made with a little care', walk: 'take the scenic route' }[post.art]}</span>
  </div>`;
}
