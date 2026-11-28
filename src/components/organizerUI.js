import { escapeHTML as esc, icon } from './communityUI.js';
import { organizerHref } from './activityPresentation.js';
import { getDemoOrganizer } from '../data/demoOrganizers.js';
import { getOrganizerMessages, saveOrganizerMessage } from '../data/organizerMessages.js';

export function renderOrganizerCard(organizer) {
  if (!organizer) return '';
  return `<section class="activity-host-card" aria-label="About the organizer"><span class="activity-section-kicker">YOUR HOST</span>
    <a class="activity-host-identity" href="${organizerHref(organizer.id)}"><span class="organizer-mark">${esc(organizer.initials)}</span><span><strong>${esc(organizer.name)}</strong><small>${esc(organizer.city)} · Example organizer</small></span>${icon('arrow')}</a>
    <p>${esc(organizer.tagline)}</p><a class="organizer-profile-link" href="${organizerHref(organizer.id)}">About the host & past activities ${icon('arrow')}</a>
    <button class="social-button secondary organizer-contact-button" data-contact-organizer="${esc(organizer.id)}" type="button">${icon('comment')} Contact organizer</button>
  </section>`;
}

export function renderOrganizerContact(organizer) {
  if (!organizer) return '';
  return `<dialog class="organizer-contact-dialog" data-organizer-dialog aria-labelledby="organizer-contact-title" aria-describedby="organizer-contact-note">
    <div class="organizer-contact-heading"><div><span class="activity-section-kicker">DEMO CONVERSATION</span><h2 id="organizer-contact-title">Message ${esc(organizer.name)}</h2></div><button class="social-icon-button" type="button" data-close-organizer aria-label="Close organizer message">${icon('close')}</button></div>
    <p id="organizer-contact-note">This organizer is fictional. Demo messages stay in this browser and are not sent to a real person.</p>
    <div class="organizer-message-history" data-organizer-messages aria-label="Your saved demo messages"></div>
    <form data-organizer-message="${esc(organizer.id)}"><label class="social-field" for="organizer-message-text">Your message<textarea id="organizer-message-text" name="message" required maxlength="1000" rows="4" placeholder="Ask about the session, access needs or what to bring…"></textarea></label><p class="form-error" data-organizer-error role="alert"></p><p class="organizer-message-status" data-organizer-status role="status" aria-live="polite"></p><button class="social-button" type="submit">Save demo message ${icon('send')}</button></form>
  </dialog>`;
}

export function bindOrganizerActions(root) {
  const dialog = root.querySelector('[data-organizer-dialog]');
  const form = root.querySelector('[data-organizer-message]');
  if (!dialog || !form) return () => {};
  const organizerId = form.dataset.organizerMessage;
  let opener;
  const errors = form.querySelector('[data-organizer-error]');
  const status = form.querySelector('[data-organizer-status]');
  const history = dialog.querySelector('[data-organizer-messages]');
  function renderMessages() {
    const messages = getOrganizerMessages(organizerId);
    history.innerHTML = messages.length ? `<h3>Your saved demo messages</h3>${messages.map((message) => `<article><span>You · ${esc(new Date(message.createdAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))}</span><p>${esc(message.text)}</p></article>`).join('')}` : '<p class="organizer-message-empty">No messages yet. Start with a question about the activity.</p>';
  }
  const onClick = (event) => {
    const button = event.target.closest('[data-contact-organizer]');
    if (button && root.contains(button) && getDemoOrganizer(button.dataset.contactOrganizer)?.id === organizerId) {
      opener = button; errors.textContent = ''; status.textContent = '';
      try { renderMessages(); } catch (error) { errors.textContent = error.message; }
      dialog.showModal();
    }
    if (event.target.closest('[data-close-organizer]')) dialog.close();
  };
  const onSubmit = (event) => {
    event.preventDefault(); errors.textContent = ''; status.textContent = '';
    try {
      saveOrganizerMessage(organizerId, form.elements.message.value);
      renderMessages(); form.elements.message.value = '';
      status.textContent = 'Demo message saved. No message was sent to a real organizer.';
      form.elements.message.focus();
    } catch (error) { errors.textContent = error.message; }
  };
  const onClose = () => { if (opener?.isConnected) opener.focus({ preventScroll: true }); };
  root.addEventListener('click', onClick); form.addEventListener('submit', onSubmit); dialog.addEventListener('close', onClose);
  return () => { root.removeEventListener('click', onClick); form.removeEventListener('submit', onSubmit); dialog.removeEventListener('close', onClose); if (dialog.open) dialog.close(); };
}
