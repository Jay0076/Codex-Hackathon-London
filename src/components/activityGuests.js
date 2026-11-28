import { getCommunityActivities, setCommunityActivities } from '../data/communityActivities.js';
import { CURRENT_MEMBER, getCommunityState, getMember, getStorageNotice, toggleRegistration } from '../data/communityStore.js';

const escape = (value) => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

export function activityGuestCount(id) {
  return new Set((getCommunityState().registrations[id] ?? []).filter(getMember)).size;
}

export function activityGuestButton(activity) {
  return `<button class="activity-guest-entry" type="button" data-view-guests="${escape(activity.id)}" aria-label="See who’s going to ${escape(activity.title)}" aria-haspopup="dialog">${activityGuestCount(activity.id)} registered · See who’s going <span aria-hidden="true">→</span></button>`;
}

export function createGuestButton(activity) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'activity-guest-entry';
  button.dataset.viewGuests = activity.id;
  button.setAttribute('aria-label', `See who’s going to ${activity.title}`);
  button.setAttribute('aria-haspopup', 'dialog');
  button.textContent = `${activityGuestCount(activity.id)} registered · See who’s going →`;
  return button;
}

/** Both catalogue shapes only need their own stable ID and title for registration. */
export function registerGuestActivities(activities) {
  const merged = new Map(getCommunityActivities().map((activity) => [activity.id, activity]));
  for (const activity of activities) merged.set(activity.id, activity);
  setCommunityActivities([...merged.values()]);
}

function element(tag, text = '', className = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

export function mountActivityGuests(activities) {
  registerGuestActivities(activities);
  let dialog, current, opener, body, status, rsvp, count, title;

  const refreshButtons = () => document.querySelectorAll('[data-view-guests]').forEach((button) => {
    button.textContent = `${activityGuestCount(button.dataset.viewGuests)} registered · See who’s going →`;
  });

  function renderList() {
    const ids = [...new Set(getCommunityState().registrations[current.id] ?? [])].filter(getMember);
    count.textContent = `${ids.length} registered ${ids.length === 1 ? 'guest' : 'guests'}`;
    const joined = ids.includes(CURRENT_MEMBER);
    rsvp.textContent = joined ? 'Cancel demo registration' : 'Join demo guest list';
    rsvp.setAttribute('aria-pressed', String(joined));
    rsvp.hidden = false;
    body.replaceChildren();
    if (!ids.length) {
      const empty = element('div', '', 'activity-guests-empty');
      empty.append(element('h3', 'Be the first to join'), element('p', 'Nobody has joined this demo guest list yet.'));
      body.append(empty);
    }
    for (const id of ids) {
      const member = getMember(id);
      const row = element('article', '', 'activity-guest-person');
      const initials = element('span', member.initials, 'activity-guest-avatar');
      initials.setAttribute('aria-hidden', 'true');
      const info = element('div');
      info.append(element('h3', member.name), element('p', member.location));
      const profile = element('button', 'View profile', 'activity-guests-secondary');
      profile.type = 'button';
      profile.setAttribute('aria-label', member.id === CURRENT_MEMBER ? 'View your profile' : `View ${member.name}’s profile`);
      profile.addEventListener('click', () => renderProfile(member));
      row.append(initials, info, profile);
      body.append(row);
    }
  }

  function renderProfile(member) {
    rsvp.hidden = true;
    const back = element('button', '← Back to guest list', 'activity-guests-secondary');
    back.type = 'button';
    back.addEventListener('click', () => { renderList(); body.querySelector('button')?.focus(); });
    const heading = element('h3', member.name, 'activity-guest-profile-name');
    heading.tabIndex = -1;
    const interests = element('div', '', 'activity-guest-interests');
    for (const interest of member.interests) interests.append(element('span', interest));
    body.replaceChildren(back, heading, element('p', member.location), element('p', member.bio), interests);
    heading.focus();
  }

  function createDialog() {
    dialog = element('dialog', '', 'activity-guests-dialog');
    dialog.setAttribute('aria-labelledby', 'activity-guests-title');
    dialog.setAttribute('aria-describedby', 'activity-guests-note');
    const header = element('header', '', 'activity-guests-header');
    const heading = element('div');
    title = element('h2', 'Who’s going');
    title.id = 'activity-guests-title';
    count = element('p');
    heading.append(title, count);
    const close = element('button', '×', 'activity-guests-close');
    close.type = 'button';
    close.setAttribute('aria-label', 'Close guest list');
    close.autofocus = true;
    close.addEventListener('click', () => dialog.close());
    header.append(heading, close);
    body = element('div', '', 'activity-guests-body');
    const note = element('p', 'Demo guest list · fictional profiles · changes stay on this device. Registration does not confirm attendance.', 'activity-guests-note');
    note.id = 'activity-guests-note';
    status = element('p', '', 'activity-guests-status');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    rsvp = element('button', '', 'activity-guests-rsvp');
    rsvp.type = 'button';
    rsvp.addEventListener('click', () => {
      try {
        toggleRegistration(current.id);
        renderList();
        refreshButtons();
        status.textContent = `${getCommunityState().registrations[current.id].includes(CURRENT_MEMBER) ? 'You joined' : 'You left'} the demo guest list. ${count.textContent}.`;
      } catch (error) { status.textContent = error.message; }
    });
    const footer = element('footer', '', 'activity-guests-footer');
    footer.append(rsvp, note, status);
    dialog.append(header, body, footer);
    dialog.addEventListener('close', () => { if (opener?.isConnected) opener.focus({ preventScroll: true }); });
    document.body.append(dialog);
  }

  function onClick(event) {
    const button = event.target.closest?.('[data-view-guests]');
    if (!button) return;
    current = getCommunityActivities().find((activity) => activity.id === button.dataset.viewGuests);
    if (!current) return;
    if (!dialog) createDialog();
    opener = button;
    title.textContent = `Who’s going · ${current.title}`;
    status.textContent = getStorageNotice();
    renderList();
    dialog.showModal();
  }

  const closeOnNavigation = () => { if (dialog?.open) dialog.close(); };
  document.addEventListener('click', onClick);
  window.addEventListener('hashchange', closeOnNavigation);
  return () => {
    document.removeEventListener('click', onClick);
    window.removeEventListener('hashchange', closeOnNavigation);
    dialog?.close();
    dialog?.remove();
  };
}
