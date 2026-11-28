import { renderMemberPage } from './communityPage.js';

/** The hackathon uses a fixed demo identity; no account or login is required. */
export function renderProfilePage() {
  return renderMemberPage('you');
}

