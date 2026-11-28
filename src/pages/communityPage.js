import { getCommunityActivities } from '../data/communityActivities.js';
import { searchCommunityPosts } from '../data/communitySearch.js';
import { validateAttachments, saveAttachments, readAttachment, discardUnpublishedAttachments } from '../data/communityMedia.js';
import { CURRENT_MEMBER, getMember, getCommunityState, getStorageNotice, publishPost, toggleLike, addComment, toggleRegistration, sendMessage } from '../data/communityStore.js';
import { escapeHTML as esc, icon, avatar, memberLink, formatDate, postVisual, renderMediaGallery, likeCount } from '../components/communityUI.js';
import { getChallengeState } from '../data/challengeStore.js';
import { profileScope } from '../data/profileSession.js';

const topics = ['All', 'Movement', 'Mindfulness', 'Food', 'Wellness'];
let selectedTopic = 'All';
let searchQuery = '';
const activityById = (id) => getCommunityActivities().find((activity) => activity.id === id);
const demoNote = () => `<p class="community-demo-note">Demo community · fictional people · your changes stay on this device</p>`;
const backLink = (href = '#/community', text = 'Back to community') => `<a class="community-back" href="${href}">${icon('back')}${text}</a>`;
const messageLink = (member) => member.id === CURRENT_MEMBER ? '' : `<a class="social-button secondary" href="#/messages/${member.id}">${icon('comment')} Message</a>`;
const empty = (title, body) => `<div class="community-empty"><span>${icon('people')}</span><h2>${title}</h2><p>${body}</p></div>`;

function postActions(post, compact = false) {
  const liked = post.likedBy.includes(CURRENT_MEMBER);
  return `<div class="post-actions">
    <button class="social-action ${liked ? 'is-liked' : ''}" data-like="${esc(post.id)}" aria-pressed="${liked}" aria-label="${liked ? 'Unlike' : 'Like'} ${esc(post.title)}" type="button">${icon('heart')}<span>${likeCount(post)}</span></button>
    ${compact ? '' : `<a class="social-action" href="#/post/${encodeURIComponent(post.id)}" aria-label="${post.comments.length} comments on ${esc(post.title)}">${icon('comment')}<span>${post.comments.length}</span></a>`}
  </div>`;
}

export function renderPostCard(post) {
  const member = getMember(post.authorId);
  return `<article class="community-post" data-topic="${esc(post.category)}">
    <a class="post-cover-link" href="#/post/${encodeURIComponent(post.id)}" aria-label="Read ${esc(post.title)}">${postVisual(post)}</a>
    <div class="post-card-body"><span class="post-topic">${esc(post.category)}</span>
      <h2><a href="#/post/${encodeURIComponent(post.id)}">${esc(post.title)}</a></h2>
      <div class="post-card-bottom">${memberLink(member, 'avatar-small')}${postActions(post, true)}</div>
    </div>
  </article>`;
}

function renderActivityPeople(activity) {
  const ids = getCommunityState().registrations[activity.id] ?? [];
  return `<a class="community-event" href="#/activity/${encodeURIComponent(activity.id)}">
    <div class="event-mini-date"><strong>${new Date(activity.startsAt).toLocaleDateString('en-GB', { day: 'numeric', timeZone: 'Asia/Bangkok' })}</strong><span>${new Date(activity.startsAt).toLocaleDateString('en-GB', { month: 'short', timeZone: 'Asia/Bangkok' })}</span></div>
    <div class="community-event-info"><h3>${esc(activity.title)}</h3><span class="event-guests"><span class="avatar-stack">${ids.slice(0, 3).map((id) => avatar(getMember(id), 'avatar-tiny')).join('')}</span>${ids.length} registered</span></div>${icon('arrow')}
  </a>`;
}

function composer() {
  return `<dialog class="community-dialog" data-composer aria-labelledby="composer-title">
    <form data-post-form class="composer-form">
      <div class="dialog-heading"><div><span class="social-eyebrow">YOUR LITTLE CORNER</span><h2 id="composer-title">Share a moment</h2></div><button class="social-icon-button" type="button" data-close-composer aria-label="Close post editor">${icon('close')}</button></div>
      <p class="social-muted">A small discovery, a question, or a story worth sharing.</p>
      <label class="social-field">Title<input name="title" required maxlength="90" placeholder="What would you like to share?" /></label>
      <label class="social-field">Your post<textarea name="body" required maxlength="2000" rows="5" placeholder="Tell the community a little more…"></textarea></label>
      <div class="composer-selects"><label class="social-field">Topic<select name="category">${topics.slice(1).map((topic) => `<option>${topic}</option>`).join('')}</select></label>
      <label class="social-field">Link an activity <span class="field-optional">(optional)</span><select name="activityId"><option value="">No linked activity</option>${getCommunityActivities().map((activity) => `<option value="${esc(activity.id)}">${esc(activity.title)}</option>`).join('')}</select></label></div>
      <label class="media-upload">${icon('image')}<span>Add photos or a video <small>Up to 6 attachments · photos 5 MB each · one video up to 20 MB</small></span><input type="file" name="media" aria-label="Photos and video" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" multiple /></label>
      <div class="attachment-preview-list" data-attachment-previews></div>
      <p class="attachment-summary" data-attachment-summary>JPG, PNG, WebP, MP4, or WebM. You can add photos alongside a video.</p>
      <p class="form-error" data-form-error role="alert"></p>
      <div class="composer-footer"><span>Posting as <strong>You</strong> · demo</span><button class="social-button" type="submit">Publish post ${icon('arrow')}</button></div>
    </form>
  </dialog>`;
}

export function renderCommunityPage() {
  const posts = filteredPosts();
  return `<section class="page-wrap community-page community-discover">
    <div class="community-heading"><div><div class="mobile-kicker">GOOD DAYS, SHARED</div><div class="eyebrow"><span class="eyebrow-line"></span>GOOD DAYS, SHARED</div><h1>Community<span class="heading-period">.</span></h1><p class="hero-copy">Good energy starts with one hello.</p></div><button class="social-button create-post-button" type="button" data-open-composer>${icon('plus')}<span>Create a post</span></button></div>
    <div class="community-search"><label class="sr-only" for="community-search">Search community</label>${icon('search')}<input id="community-search" type="search" data-community-search value="${esc(searchQuery)}" maxlength="120" placeholder="Search stories, people, or topics" autocomplete="off" /><button class="social-icon-button" data-clear-search type="button" aria-label="Clear search" ${searchQuery ? '' : 'hidden'}>${icon('close')}</button></div>
    <div class="community-feed"><div class="feed-section-heading"><h2>Latest posts</h2><a href="#/explore" class="find-events-link">Find an activity ${icon('arrow')}</a></div>
      <div class="community-tabs" role="group" aria-label="Filter posts by topic">${topics.map((topic) => `<button type="button" class="community-tab ${selectedTopic === topic ? 'is-active' : ''}" data-community-topic="${topic}" aria-pressed="${selectedTopic === topic}">${topic === 'All' ? 'All topics' : topic}</button>`).join('')}</div>
      <div class="feed-results-heading"><p data-search-status role="status" aria-live="polite">${esc(resultLabel(posts.length))}</p><span>Shared by the community</span></div>
      <div class="post-grid" data-post-grid>${feedMarkup(posts)}</div>
    </div>${demoNote()}${composer()}
    <p class="community-status" data-community-status role="status">${esc(getStorageNotice())}</p>
  </section>`;
}

const filteredPosts = () => searchCommunityPosts(getCommunityState().posts, { query: searchQuery, topic: selectedTopic });
const resultLabel = (count) => `${count} ${searchQuery.trim() ? `results for “${searchQuery.trim()}”` : 'stories to explore'}`;
const feedMarkup = (posts) => posts.map(renderPostCard).join('') || `${empty('No stories found', 'Try a different word or clear your filters to explore more.')}<button class="social-button secondary reset-feed-button" type="button" data-reset-search>Clear search and filters</button>`;

export function renderPostPage(id) {
  const post = getCommunityState().posts.find((item) => item.id === id);
  if (!post) return `<section class="page-wrap community-page">${backLink()}${empty('Post not found', 'Return to the community to find another story.')}</section>`;
  const activity = activityById(post.activityId);
  const member = getMember(post.authorId);
  return `<section class="page-wrap community-page">${backLink()}<div class="post-detail-layout">
    <article class="post-detail">${renderMediaGallery(post)}<div class="post-detail-content"><span class="post-topic">${esc(post.category)}</span><h1>${esc(post.title)}</h1><div class="post-byline">${memberLink(member)}<span>${formatDate(post.createdAt)}</span>${messageLink(member)}</div><p class="post-full-text">${esc(post.body)}</p>
    ${activity ? `<a class="linked-activity" href="#/activity/${encodeURIComponent(activity.id)}">${icon('people')}<span><small>ACTIVITY IN THIS POST</small><strong>${esc(activity.title)}</strong></span>${icon('arrow')}</a>` : ''}${postActions(post)}</div></article>
    <section class="comment-panel" aria-labelledby="comments-heading"><h2 id="comments-heading">The conversation <span class="count">${post.comments.length}</span></h2><div class="comment-list">${post.comments.map((comment) => `<article class="community-comment">${memberLink(getMember(comment.authorId), 'avatar-small')}<p>${esc(comment.text)}</p><time>${formatDate(comment.createdAt)}</time></article>`).join('') || '<p class="social-muted">Start the conversation. A little hello is plenty.</p>'}</div>
    <form data-comment-form="${esc(post.id)}" class="comment-form"><label class="social-field">Add a comment<textarea name="comment" required maxlength="500" rows="3" placeholder="Leave a little kindness…"></textarea></label><p data-form-error class="form-error" role="alert"></p><button class="social-button" type="submit">Post comment ${icon('arrow')}</button></form></section>
    </div><p class="community-status" data-community-status role="status"></p></section>`;
}

export function renderActivityCommunityPage(id) {
  const activity = activityById(id);
  if (!activity) return `<section class="page-wrap community-page">${backLink('#/explore', 'Back to activities')}${empty('Activity not found', 'Explore the sample activities to meet their guests.')}</section>`;
  const ids = getCommunityState().registrations[id] ?? [];
  const joined = ids.includes(CURRENT_MEMBER);
  const posts = getCommunityState().posts.filter((post) => post.activityId === id);
  const challengeState = getChallengeState();
  const inChallenge = challengeState.activityIds.includes(id);
  const price = activity.pricingMode === 'free' ? 'Free' : activity.pricingMode === 'pay-at-venue' ? 'Pay at venue' : `฿${activity.priceTHB}`;
  const mapQuery = activity.coordinates ? `${activity.coordinates.lat},${activity.coordinates.lng}` : activity.placeName;
  return `<section class="page-wrap community-page">${backLink('#/explore', 'Back to activities')}
    <div class="activity-community-heading"><div><span class="social-eyebrow">${esc(activity.category)} · SAMPLE ACTIVITY</span><h1>${esc(activity.title)}</h1><p class="social-muted">${esc(activity.description)}</p><p class="activity-location">${icon('pin')}${esc(activity.placeName)} <span>·</span> ${new Date(activity.startsAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Bangkok' })} ICT</p></div>
    <div class="rsvp-card"><span class="social-eyebrow">${joined ? 'YOU ARE REGISTERED' : 'COME ALONG'}</span><button class="social-button ${joined ? 'secondary' : ''}" data-register="${esc(id)}" type="button">${icon(joined ? 'check' : 'plus')}${joined ? 'Cancel demo registration' : 'Register for this activity'}</button><button class="challenge-add-button ${inChallenge ? 'is-added' : ''}" type="button" data-add-challenge="${esc(id)}" aria-pressed="${inChallenge}">${inChallenge ? 'In your trail · Remove' : 'Add to Snack Challenge'} <span>${inChallenge ? '✓' : '+'}</span></button><p>${joined ? 'You are on the demo attendee list.' : 'Registration is simulated for this demo.'}<br />${esc(price)} · No payment is collected.</p></div></div>
    <div class="activity-detail-facts"><article><small>HOST</small><strong>${esc(activity.organizer)}</strong></article><article><small>PACE</small><strong>${esc(activity.intensity)}</strong></article><article><small>LANGUAGE</small><strong>${esc(activity.languages.join(', '))}</strong></article><article><small>FORMAT</small><strong>${activity.format === 'online' ? 'Online' : esc(activity.setting)}</strong></article></div>
    <div class="activity-map-actions"><a class="social-button secondary" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}" target="_blank" rel="noopener noreferrer">Open activity location ↗</a><a class="social-button secondary" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapQuery)}" target="_blank" rel="noopener noreferrer">Get directions ↗</a><a class="social-button secondary" href="#/challenge">View Snack Challenge ↗</a></div>
    <section class="guest-section"><div class="guest-section-heading"><h2>Who’s going <span class="count">${ids.length}</span></h2><span>Registered guests · attendance is not confirmed</span></div><div class="guest-grid">${ids.map((memberId) => { const member = getMember(memberId); return member ? `<article class="guest-card">${memberLink(member, 'avatar-large')}<p>${esc(member.bio)}</p><div class="interest-tags">${member.interests.map((interest) => `<span>${interest}</span>`).join('')}</div>${messageLink(member)}</article>` : ''; }).join('') || empty('Be the first to join', 'Add yourself to the demo guest list above.')}</div></section>
    ${posts.length ? `<section class="activity-stories"><div class="guest-section-heading"><h2>From the community</h2></div><div class="post-grid">${posts.map(renderPostCard).join('')}</div></section>` : ''}
    <p class="community-status" data-community-status role="status"></p></section>`;
}

export function renderMemberPage(id = CURRENT_MEMBER) {
  const member = getMember(id);
  if (!member) return `<section class="page-wrap community-page">${backLink()}${empty('Member not found', 'Meet someone else in the demo community.')}</section>`;
  const { posts, registrations } = getCommunityState();
  const authored = posts.filter((post) => post.authorId === id);
  const activities = getCommunityActivities().filter((activity) => registrations[activity.id]?.includes(id));
  return `<section class="page-wrap community-page">${backLink()}<div class="member-profile-heading">${avatar(member, 'avatar-profile')}<div><span class="social-eyebrow">${id === CURRENT_MEMBER ? 'YOUR DEMO PROFILE · NO LOGIN NEEDED' : 'COMMUNITY MEMBER · FICTIONAL PROFILE'}</span><h1>${esc(member.name)}</h1><p>${esc(member.bio)}</p><span class="profile-location">${icon('pin')}${esc(member.location)}</span><div class="interest-tags">${member.interests.map((interest) => `<span>${interest}</span>`).join('')}</div></div>${messageLink(member)}</div>
    <div class="member-profile-content"><section><h2>${id === CURRENT_MEMBER ? 'Your posts' : 'Shared moments'} <span class="count">${authored.length}</span></h2><div class="post-grid">${authored.map(renderPostCard).join('') || empty('Your story starts here', '<a href="#/community" class="community-text-link">Visit the community to create your first post.</a>')}</div></section><aside class="community-sidebar-section"><span class="social-eyebrow">ON THE CALENDAR</span><h2>Registered activities</h2>${activities.map(renderActivityPeople).join('') || '<p class="social-muted">No demo registrations yet. <a class="community-text-link" href="#/explore">Explore activities</a></p>'}</aside></div><p class="community-status" data-community-status role="status"></p></section>`;
}

export function renderMessagesPage(id) {
  const { threads } = getCommunityState();
  const member = id && id !== CURRENT_MEMBER ? getMember(id) : null;
  const threadIds = [...new Set([...(member ? [member.id] : []), ...Object.keys(threads)])].filter((memberId) => getMember(memberId) && memberId !== CURRENT_MEMBER);
  threadIds.sort((a, b) => (threads[b]?.at(-1)?.createdAt ?? '').localeCompare(threads[a]?.at(-1)?.createdAt ?? ''));
  const messages = member ? threads[member.id] ?? [] : [];
  return `<section class="page-wrap community-page messages-page"><div class="messages-title"><div><div class="eyebrow"><span class="eyebrow-line"></span>A LITTLE HELLO</div><h1>Messages<span class="heading-period">.</span></h1></div><a class="community-text-link" href="#/community">Meet the community ${icon('arrow')}</a></div>${demoNote()}
    <div class="messages-layout ${member ? 'has-conversation' : ''}"><aside class="conversation-list" aria-label="Conversations"><h2>Your conversations</h2>${threadIds.map((memberId) => { const person = getMember(memberId); const last = threads[memberId]?.at(-1); return `<a href="#/messages/${memberId}" class="conversation-preview ${memberId === id ? 'is-active' : ''}" ${memberId === id ? 'aria-current="page"' : ''}>${avatar(person)}<span><strong>${person.name}</strong><small>${last ? `${last.senderId === CURRENT_MEMBER ? 'You: ' : ''}${esc(last.text)}` : 'Start a conversation'}</small></span>${icon('arrow')}</a>`; }).join('')}</aside>
    <section class="conversation-pane" aria-label="${member ? `Conversation with ${member.name}` : 'Select a conversation'}">${member ? `<header class="conversation-heading"><a class="mobile-inbox-back social-icon-button" href="#/messages" aria-label="Back to all conversations">${icon('back')}</a>${memberLink(member)}<span>Demo conversation</span></header><div class="conversation-messages" data-message-list role="log" aria-label="Messages with ${member.name}">${messages.map((message) => `<div class="message-row ${message.senderId === CURRENT_MEMBER ? 'from-you' : ''}"><div class="message-bubble"><span class="sr-only">${message.senderId === CURRENT_MEMBER ? 'You' : esc(member.name)}: </span><p>${esc(message.text)}</p><time datetime="${esc(message.createdAt)}">${formatDate(message.createdAt)} · ${formatDate(message.createdAt, true)}</time></div></div>`).join('') || `<div class="conversation-empty">${avatar(member, 'avatar-large')}<h2>Say hello to ${member.name}</h2><p>You could ask about an activity or share an interest.</p><button class="conversation-starter" data-message-starter type="button">“Hi ${member.name}! Are you joining any activities?”</button></div>`}</div><form class="message-form" data-message-form="${member.id}"><label class="sr-only" for="message-text">Message ${member.name}</label><textarea id="message-text" name="message" required maxlength="1000" rows="2" placeholder="Write a message…"></textarea><button class="social-icon-button message-send" type="submit" aria-label="Send demo message">${icon('send')}</button><p class="message-demo-hint">Saved on this device. Messages are not delivered to other people.</p><p class="form-error" data-form-error role="alert"></p></form>` : empty(id ? 'Conversation not found' : 'A connection starts with hello', 'Choose a conversation, or meet someone through an activity or a post.')}</section>
    </div><p class="community-status" data-community-status role="status"></p></section>`;
}

export function bindCommunityActions(root, refresh) {
  let disposed = false;
  const urls = new Map();
  let pending = [];
  const status = root.querySelector('[data-community-status]');
  const report = (error, form) => {
    const target = form?.querySelector('[data-form-error]') ?? status;
    if (target) target.textContent = error.message;
  };

  function mountAttachments() {
    for (const [element, url] of urls) {
      if (!element.isConnected) { URL.revokeObjectURL(url); urls.delete(element); }
    }
    root.querySelectorAll('[data-media-id]:not([data-media-mounted])').forEach(async (element) => {
      element.dataset.mediaMounted = 'true';
      try {
        const blob = await readAttachment(element.dataset.mediaId);
        if (disposed || !element.isConnected) return;
        const url = URL.createObjectURL(blob);
        urls.set(element, url);
        element.src = url;
      } catch (error) {
        if (disposed || !element.isConnected) return;
        const note = element.parentElement.querySelector('[data-attachment-error]');
        if (note) { note.textContent = error.message; note.hidden = false; }
        element.setAttribute('aria-label', error.message);
      }
    });
  }
  mountAttachments();

  function updateFeed() {
    const grid = root.querySelector('[data-post-grid]');
    if (!grid) return;
    const posts = filteredPosts();
    grid.innerHTML = feedMarkup(posts);
    root.querySelector('[data-search-status]').textContent = resultLabel(posts.length);
    root.querySelector('[data-clear-search]').hidden = !searchQuery;
    root.querySelectorAll('[data-community-topic]').forEach((button) => {
      const selected = button.dataset.communityTopic === selectedTopic;
      button.classList.toggle('is-active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    mountAttachments();
  }

  root.querySelector('[data-community-search]')?.addEventListener('input', (event) => {
    searchQuery = event.currentTarget.value;
    updateFeed();
  });
  root.querySelectorAll('[data-community-topic]').forEach((button) => button.addEventListener('click', () => { selectedTopic = button.dataset.communityTopic; updateFeed(); }));

  const clickHandler = (event) => {
    const like = event.target.closest('[data-like]');
    if (like && root.contains(like)) {
      try {
        toggleLike(like.dataset.like);
        const post = getCommunityState().posts.find((item) => item.id === like.dataset.like);
        const liked = post.likedBy.includes(CURRENT_MEMBER);
        like.classList.toggle('is-liked', liked);
        like.setAttribute('aria-pressed', String(liked));
        like.setAttribute('aria-label', `${liked ? 'Unlike' : 'Like'} ${post.title}`);
        like.querySelector('span').textContent = likeCount(post);
        if (status) status.textContent = liked ? 'Post liked.' : 'Like removed.';
      } catch (error) { report(error); }
    }
    if (event.target.closest('[data-clear-search], [data-reset-search]')) {
      searchQuery = '';
      if (event.target.closest('[data-reset-search]')) selectedTopic = 'All';
      const input = root.querySelector('[data-community-search]');
      input.value = '';
      updateFeed();
      input.focus({ preventScroll: true });
    }
    const remove = event.target.closest('[data-remove-attachment]');
    if (remove) {
      const [removed] = pending.splice(Number(remove.dataset.removeAttachment), 1);
      if (removed) URL.revokeObjectURL(removed.url);
      renderPreviews();
    }
  };
  root.addEventListener('click', clickHandler);

  root.querySelector('[data-register]')?.addEventListener('click', (event) => {
    try {
      toggleRegistration(event.currentTarget.dataset.register);
      refresh();
      root.querySelector('[data-register]')?.focus({ preventScroll: true });
      root.querySelector('[data-community-status]').textContent = 'Demo guest list updated.';
    } catch (error) { report(error); }
  });
  root.querySelector('[data-comment-form]')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    try {
      addComment(form.dataset.commentForm, form.elements.comment.value);
      refresh();
      root.querySelector('[data-comment-form] textarea')?.focus({ preventScroll: true });
      const list = root.querySelector('.comment-list');
      if (list) list.scrollTop = list.scrollHeight;
      root.querySelector('[data-community-status]').textContent = 'Comment posted.';
    } catch (error) { report(error, form); }
  });
  root.querySelector('[data-message-form]')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    try {
      sendMessage(form.dataset.messageForm, form.elements.message.value);
      refresh();
      root.querySelector('[data-message-form] textarea')?.focus({ preventScroll: true });
      root.querySelector('[data-community-status]').textContent = 'Demo message saved on this device.';
    } catch (error) { report(error, form); }
  });
  root.querySelector('[data-message-starter]')?.addEventListener('click', (event) => {
    const textarea = root.querySelector('[data-message-form] textarea');
    textarea.value = event.currentTarget.textContent.replace(/[“”]/g, '');
    textarea.focus();
  });
  const messageList = root.querySelector('[data-message-list]');
  if (messageList) messageList.scrollTop = messageList.scrollHeight;

  const gallery = root.querySelector('[data-gallery]');
  let activeSlide = 0;
  const showSlide = (direction) => {
    const slides = [...gallery.querySelectorAll('[data-gallery-slide]')];
    slides[activeSlide].querySelector('video')?.pause();
    activeSlide = (activeSlide + direction + slides.length) % slides.length;
    slides.forEach((slide, index) => { slide.hidden = index !== activeSlide; });
    gallery.querySelector('[data-gallery-counter]').textContent = `${activeSlide + 1} / ${slides.length}`;
  };
  gallery?.querySelector('[data-gallery-previous]')?.addEventListener('click', () => showSlide(-1));
  gallery?.querySelector('[data-gallery-next]')?.addEventListener('click', () => showSlide(1));

  const dialog = root.querySelector('[data-composer]');
  const form = dialog?.querySelector('form');
  function renderPreviews() {
    if (!form) return;
    form.querySelector('[data-attachment-previews]').innerHTML = pending.map(({ file, url }, index) => `<div class="attachment-preview">${file.type.startsWith('video/') ? `<video src="${url}" controls playsinline preload="metadata" aria-label="Selected video preview"></video>` : `<img src="${url}" alt="${esc(file.name)}" />`}<button class="social-icon-button" data-remove-attachment="${index}" type="button" aria-label="Remove ${esc(file.name)}">${icon('close')}</button><span>${esc(file.name)}</span></div>`).join('');
    form.querySelector('[data-attachment-summary]').textContent = pending.length ? `${pending.length} of 6 attachments · ${(pending.reduce((sum, item) => sum + item.file.size, 0) / 1024 / 1024).toFixed(1)} MB` : 'JPG, PNG, WebP, MP4, or WebM. You can add photos alongside a video.';
  }
  if (form) {
    let publishing = false;
    root.querySelector('[data-open-composer]').addEventListener('click', () => dialog.showModal());
    root.querySelector('[data-close-composer]').addEventListener('click', () => { if (!publishing) dialog.close(); });
    dialog.addEventListener('cancel', (event) => { if (publishing) event.preventDefault(); });
    form.elements.media.addEventListener('change', () => {
      const files = [...form.elements.media.files];
      form.elements.media.value = '';
      form.querySelector('[data-form-error]').textContent = '';
      try {
        validateAttachments([...pending.map((item) => item.file), ...files]);
        pending.push(...files.map((file) => ({ file, url: URL.createObjectURL(file) })));
        renderPreviews();
      } catch (error) { report(error, form); }
    });
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (publishing) return;
      const submit = form.querySelector('[type="submit"]');
      const originalLabel = submit.innerHTML;
      publishing = true;
      submit.disabled = true;
      submit.textContent = 'Publishing…';
      let attachments = [];
      const publishingScope = profileScope();
      try {
        if (!form.elements.title.value.trim() || !form.elements.body.value.trim()) throw new Error('Add a title and some text before publishing.');
        attachments = await saveAttachments(pending.map((item) => item.file));
        if (publishingScope !== profileScope()) throw new Error('The profile changed. Open your profile before publishing again.');
        const id = publishPost({ title: form.elements.title.value, body: form.elements.body.value, category: form.elements.category.value, activityId: form.elements.activityId.value, media: attachments });
        if (!disposed) { dialog.close(); window.location.hash = `/post/${id}`; }
      } catch (error) {
        try { await discardUnpublishedAttachments(attachments); } catch { /* Keep the form available even when browser storage fails. */ }
        if (!disposed) report(error, form);
      } finally {
        publishing = false;
        submit.disabled = false;
        submit.innerHTML = originalLabel;
      }
    });
  }

  return () => {
    disposed = true;
    root.removeEventListener('click', clickHandler);
    root.querySelectorAll('video').forEach((video) => video.pause());
    for (const url of urls.values()) URL.revokeObjectURL(url);
    pending.forEach((item) => URL.revokeObjectURL(item.url));
  };
}
