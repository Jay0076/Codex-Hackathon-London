import { getDemoOrganizer } from './demoOrganizers.js';
import { profileStorage } from './profileSession.js';

export const ORGANIZER_MESSAGES_KEY = 'wellday.demo.organizer-messages.v1';

function readAll(storage) {
  const raw = storage.getItem(ORGANIZER_MESSAGES_KEY);
  if (!raw) return [];
  let messages;
  try { messages = JSON.parse(raw); } catch { throw new Error('Saved demo messages could not be loaded. Your draft is still here.'); }
  if (!Array.isArray(messages) || !messages.every((message) => message && typeof message.id === 'string' && getDemoOrganizer(message.organizerId) && typeof message.text === 'string' && message.text.length <= 1000 && Number.isFinite(Date.parse(message.createdAt)))) throw new Error('Saved demo messages could not be loaded. Your draft is still here.');
  return messages;
}

export function getOrganizerMessages(organizerId, storage = profileStorage()) {
  if (!getDemoOrganizer(organizerId)) throw new Error('Organizer not found.');
  return readAll(storage).filter((message) => message.organizerId === organizerId);
}

/** This demo saves a note locally; it never sends email or contacts a real host. */
export function saveOrganizerMessage(organizerId, value, storage = profileStorage()) {
  if (!getDemoOrganizer(organizerId)) throw new Error('Organizer not found.');
  const text = String(value ?? '').trim();
  if (!text || text.length > 1000) throw new Error('Write a message between 1 and 1,000 characters.');
  const messages = readAll(storage);
  if (messages.length >= 100) throw new Error('This demo message box is full. Your draft has not been changed.');
  const message = { id: crypto.randomUUID(), organizerId, text, createdAt: new Date().toISOString() };
  try { storage.setItem(ORGANIZER_MESSAGES_KEY, JSON.stringify([...messages, message])); }
  catch { throw new Error('Could not save this demo message. Your draft is still here; check browser storage and try again.'); }
  return message;
}
