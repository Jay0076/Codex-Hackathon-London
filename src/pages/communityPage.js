import { demoActivities } from '../data/demoActivities.js';
import { CURRENT_MEMBER, communityMembers, getMember, getCommunityState, getStorageNotice, publishPost, toggleLike, addComment, toggleRegistration, sendMessage } from '../data/communityStore.js';
import { escapeHTML as esc, icon, avatar, memberLink, formatDate, postVisual } from '../components/communityUI.js';

const topics = ['All', 'Movement', 'Mindfulness', 'Food', 'Wellness'];
let selectedTopic = 'All';
const activityById = (id) => demoActivities.find((activity) => activity.id === id);
const demoNote = () => `<p class="community-demo-note">Demo community · fictional people · your changes stay on this device</p>`;
const backLink = (href = '#/community', text = 'Back to community') => `<a class="community-back" href="${href}">${icon('back')}${text}</a>`;
const messageLink = (member) => member.id === CURRENT_MEMBER ? '' : `<a class="social-button secondary" href="#/messages/${member.id}">${icon('comment')} Message</a>`;
const empty = (title, body) => `<div class="community-empty"><span>${icon('people')}</span><h2>${title}</h2><p>${body}</p></div>`;

function postActions(post) {
  const liked = post.likedBy.includes(CURRENT_MEMBER);
  return `<div class="post-actions">
    <button class="social-action ${liked ? 'is-liked' : ''}" data-like="${esc(post.id)}" aria-pressed="${liked}" aria-label="${liked ? 'Unlike' : 'Like'} ${esc(post.title)}" type="button">${icon('heart')}<span>${post.likedBy.length}</span></button>
    <a class="social-action" href="#/post/${encodeURIComponent(post.id)}" aria-label="${post.comments.length} comments on ${esc(post.title)}">${icon('comment')}<span>${post.comments.length}</span></a>
  </div>`;
}

export function renderPostCard(post) {
  const member = getMember(post.authorId);
  return `<article class="community-post" data-topic="${esc(post.category)}">
    <a class="post-cover-link" href="#/post/${encodeURIComponent(post.id)}" aria-label="Read ${esc(post.title)}">${postVisual(post)}</a>
    <div class="post-card-body"><span class="post-topic">${esc(post.category)}</span>
      <h2><a href="#/post/${encodeURIComponent(post.id)}">${esc(post.title)}</a></h2>
      <p class="post-excerpt">${esc(post.body)}</p>
      <div class="post-card-bottom">${memberLink(member, 'avatar-small')}${postActions(post)}</div>
    </div>
  </article>`;
}

function renderActivityPeople(activity) {
  const ids = getCommunityState().registrations[activity.id] ?? [];
  return `<a class="community-event" href="#/activity/${activity.id}">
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
      <label class="social-field">Link an activity <span class="field-optional">(optional)</span><select name="activityId"><option value="">No linked activity</option>${demoActivities.map((activity) => `<option value="${activity.id}">${esc(activity.title)}</option>`).join('')}</select></label></div>
      <label class="photo-upload">${icon('image')}<span>Add a photo <small>JPG, PNG, WebP · up to 2 MB</small></span><input type="file" name="photo" accept="image/jpeg,image/png,image/webp" /></label>
      <div class="photo-preview" hidden><img alt="Selected photo preview" /><button class="social-button secondary" data-remove-photo type="button">Remove photo</button></div>
      <p class="form-error" data-form-error role="alert"></p>
      <div class="composer-footer"><span>Posting as <strong>You</strong> · demo</span><button class="social-button" type="submit">Publish post ${icon('arrow')}</button></div>
    </form>
  </dialog>`;
}

export function renderCommunityPage() {
  const { posts } = getCommunityState();
  return `<section class="page-wrap community-page">
    <div class="community-heading"><div><div class="eyebrow"><span class="eyebrow-line"></span>GOOD DAYS, SHARED</div><h1>Find your <em>people.</em></h1><p class="hero-copy">Meet the people behind the plans. Share the little things that make you feel well.</p></div><button class="social-button" type="button" data-open-composer>${icon('plus')} Create a post</button></div>
    ${demoNote()}
    <div class="community-layout"><div class="community-feed">
      <div class="community-tabs" role="group" aria-label="Filter posts by topic">${topics.map((topic) => `<button type="button" class="community-tab ${selectedTopic === topic ? 'is-active' : ''}" data-community-topic="${topic}" aria-pressed="${selectedTopic === topic}">${topic === 'All' ? 'For you' : topic}</button>`).join('')}</div>
      <div class="post-grid" data-post-grid>${posts.filter((post) => selectedTopic === 'All' || selectedTopic === post.category).map(renderPostCard).join('') || empty('A fresh start', 'Be the first to share something in this topic.')}</div>
    </div><aside class="community-sidebar">
      <section class="community-sidebar-section"><span class="social-eyebrow">MAKE A CONNECTION</span><h2>See who’s going</h2><p>A familiar face before you arrive.</p>${demoActivities.slice(0, 3).map(renderActivityPeople).join('')}<a class="community-text-link" href="#/explore">Explore all activities ${icon('arrow')}</a></section>
      <section class="community-sidebar-section people-section"><span class="social-eyebrow">SAY HELLO</span><h2>Around the community</h2>${communityMembers.filter((member) => member.id !== CURRENT_MEMBER).slice(0, 3).map((member) => `<div class="suggested-member"><div>${memberLink(member)}<span class="member-interests">${member.interests.join(' · ')}</span></div><a class="social-icon-button" href="#/messages/${member.id}" aria-label="Message ${member.name}">${icon('comment')}</a></div>`).join('')}</section>
      <div class="community-kind-note">A little kindness goes a long way.<br />Be welcoming. Respect each other’s space.</div>
    </aside></div>${composer()}
    <p class="community-status" data-community-status role="status">${esc(getStorageNotice())}</p>
  </section>`;
}

export function renderPostPage(id) {
  const post = getCommunityState().posts.find((item) => item.id === id);
  if (!post) return `<section class="page-wrap community-page">${backLink()}${empty('Post not found', 'Return to the community to find another story.')}</section>`;
  const activity = activityById(post.activityId);
  const member = getMember(post.authorId);
  return `<section class="page-wrap community-page">${backLink()}<div class="post-detail-layout">
    <article class="post-detail"><div class="post-detail-visual">${postVisual(post)}</div><div class="post-detail-content"><span class="post-topic">${esc(post.category)}</span><h1>${esc(post.title)}</h1><div class="post-byline">${memberLink(member)}<span>${formatDate(post.createdAt)}</span>${messageLink(member)}</div><p class="post-full-text">${esc(post.body)}</p>
    ${activity ? `<a class="linked-activity" href="#/activity/${activity.id}">${icon('people')}<span><small>ACTIVITY IN THIS POST</small><strong>${esc(activity.title)}</strong></span>${icon('arrow')}</a>` : ''}${postActions(post)}</div></article>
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
  return `<section class="page-wrap community-page">${backLink('#/explore', 'Back to activities')}
    <div class="activity-community-heading"><div><span class="social-eyebrow">${esc(activity.category)} · SAMPLE ACTIVITY</span><h1>${esc(activity.title)}</h1><p class="social-muted">${esc(activity.description)}</p><p class="activity-location">${icon('pin')}${esc(activity.placeName)} <span>·</span> ${new Date(activity.startsAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Bangkok' })} ICT</p></div>
    <div class="rsvp-card"><span class="social-eyebrow">${joined ? 'YOU ARE ON THE LIST' : 'COME ALONG'}</span><button class="social-button ${joined ? 'secondary' : ''}" data-register="${id}" type="button">${icon(joined ? 'check' : 'plus')}${joined ? 'Cancel demo registration' : 'Join demo guest list'}</button><p>${joined ? 'Your demo profile is visible in the guest list.' : 'Joining adds your demo profile to the public guest list.'}<br />Demo only · no booking or payment.</p></div></div>
    <section class="guest-section"><div class="guest-section-heading"><h2>Who’s going <span class="count">${ids.length}</span></h2><span>Registered guests · attendance is not confirmed</span></div><div class="guest-grid">${ids.map((memberId) => { const member = getMember(memberId); return member ? `<article class="guest-card">${memberLink(member, 'avatar-large')}<p>${esc(member.bio)}</p><div class="interest-tags">${member.interests.map((interest) => `<span>${interest}</span>`).join('')}</div>${messageLink(member)}</article>` : ''; }).join('') || empty('Be the first to join', 'Add yourself to the demo guest list above.')}</div></section>
    ${posts.length ? `<section class="activity-stories"><div class="guest-section-heading"><h2>From the community</h2></div><div class="post-grid">${posts.map(renderPostCard).join('')}</div></section>` : ''}
    <p class="community-status" data-community-status role="status"></p></section>`;
}

export function renderMemberPage(id = CURRENT_MEMBER) {
  const member = getMember(id);
  if (!member) return `<section class="page-wrap community-page">${backLink()}${empty('Member not found', 'Meet someone else in the demo community.')}</section>`;
  const { posts, registrations } = getCommunityState();
  const authored = posts.filter((post) => post.authorId === id);
  const activities = demoActivities.filter((activity) => registrations[activity.id]?.includes(id));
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
  const status = root.querySelector('[data-community-status]');
  const report = (error, form) => {
    const target = form?.querySelector('[data-form-error]') ?? status;
    if (target) target.textContent = error.message;
  };

  root.querySelectorAll('[data-community-topic]').forEach((button) => button.addEventListener('click', () => {
    selectedTopic = button.dataset.communityTopic;
    refresh();
    root.querySelector(`[data-community-topic="${selectedTopic}"]`)?.focus({ preventScroll: true });
  }));

  root.querySelectorAll('[data-like]').forEach((button) => button.addEventListener('click', () => {
    try {
      toggleLike(button.dataset.like);
      const post = getCommunityState().posts.find((item) => item.id === button.dataset.like);
      const liked = post.likedBy.includes(CURRENT_MEMBER);
      button.classList.toggle('is-liked', liked);
      button.setAttribute('aria-pressed', String(liked));
      button.setAttribute('aria-label', `${liked ? 'Unlike' : 'Like'} ${post.title}`);
      button.querySelector('span').textContent = post.likedBy.length;
      if (status) status.textContent = liked ? 'Post liked.' : 'Like removed.';
    } catch (error) { report(error); }
  }));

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

  const dialog = root.querySelector('[data-composer]');
  if (!dialog) return;
  let image = '';
  let photoReadVersion = 0;
  const form = dialog.querySelector('form');
  const preview = form.querySelector('.photo-preview');
  const clearPhoto = () => { photoReadVersion++; image = ''; form.elements.photo.value = ''; preview.hidden = true; preview.querySelector('img').removeAttribute('src'); form.querySelector('[type="submit"]').disabled = false; };
  root.querySelector('[data-open-composer]').addEventListener('click', () => dialog.showModal());
  root.querySelector('[data-close-composer]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => { if (event.target === dialog) { const box = dialog.getBoundingClientRect(); if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close(); } });
  form.querySelector('[data-remove-photo]').addEventListener('click', clearPhoto);
  form.elements.photo.addEventListener('change', async () => {
    const readVersion = ++photoReadVersion;
    const file = form.elements.photo.files[0];
    const submit = form.querySelector('[type="submit"]');
    image = '';
    preview.hidden = true;
    form.querySelector('[data-form-error]').textContent = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024) {
      clearPhoto();
      report(new Error('Choose a JPG, PNG, or WebP photo under 2 MB.'), form);
      return;
    }
    submit.disabled = true;
    try {
      const data = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = () => reject(new Error('Could not read this photo. Choose another file.')); reader.readAsDataURL(file); });
      if (readVersion !== photoReadVersion || form.elements.photo.files[0] !== file) return;
      image = data;
      preview.querySelector('img').src = image;
      preview.hidden = false;
    } catch (error) { clearPhoto(); report(error, form); }
    finally { if (readVersion === photoReadVersion) submit.disabled = false; }
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    try {
      const id = publishPost({ title: form.elements.title.value, body: form.elements.body.value, category: form.elements.category.value, activityId: form.elements.activityId.value, image });
      dialog.close();
      window.location.hash = `/post/${id}`;
    } catch (error) { report(error, form); }
  });
}
