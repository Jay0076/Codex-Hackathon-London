import { getChallengeState } from '../data/challengeStore.js';
import { getCommunityState, CURRENT_MEMBER } from '../data/communityStore.js';
import { getCommunityActivities } from '../data/communityActivities.js';

const esc = value => String(value ?? '').replace(/[&<>\"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', "'": '&#39;' }[c]));

export function renderChallengePage({ user, healthProfile, preferences } = {}) {
  const state = getChallengeState();
  const allActivities = getCommunityState();
  const registrations = allActivities.registrations;
  const count = state.completedActivityIds.length;
  const activities = state.activityIds.map(id => getCommunityActivities().find(activity => activity.id === id)).filter(Boolean);
  const steps = Array.from({ length: 6 }, (_, index) => ({ number: index + 1, activity: activities[index] || null }));
  const healthSummary = healthProfile
    ? `<div class="challenge-profile-summary"><span>YOUR PROFILE</span><strong>${esc(user?.displayName || 'WellDay member')}</strong><p>Age ${esc(healthProfile.age)} · ${esc(healthProfile.gender)} · ${esc(healthProfile.heightCm)} cm · ${esc(healthProfile.weightKg)} kg${preferences?.interests?.length ? ` · ${preferences.interests.map(esc).join(' · ')}` : ''}</p><a href="#/profile">Edit profile →</a></div>`
    : user ? `<a class="challenge-profile-summary" href="#/profile"><span>PERSONALISE YOUR PATH</span><strong>Complete your profile</strong><p>Add your details and activity interests.</p></a>` : '';

  return `
    <section class="page-wrap simple-page challenge-page snack-challenge-page">
      <div class="challenge-heading-row"><div><div class="eyebrow"><span class="eyebrow-line"></span>SMALL STEPS, GOOD MOMENTUM</div><h1>Your Snack<br /><em>Challenge.</em></h1><p class="hero-copy">Choose activities. Show up. Watch your trail grow.</p></div><a class="challenge-ai-link" href="#/health/chat/conversation"><span aria-hidden="true">✳</span><span><small>YOUR WELLNESS COMPANION</small><strong>Ask the AI assistant</strong></span><b>↗</b></a></div>
      ${healthSummary}
      <div class="challenge-board">
        <div class="challenge-topline"><div><span class="aside-kicker">YOUR PERSONAL TRAIL</span><h2>The good-day trail</h2></div><span class="progress-label">${count} OF 6 ACTIVITIES</span></div>
        <div class="challenge-milestone"><span>SMALL MILESTONE · 3 ACTIVITIES</span><span class="milestone-track"><i style="--progress:${Math.min(100, count / 3 * 100)}%"></i></span><b>${Math.min(count, 3)}/3</b></div>
        <div class="snake-path snack-path">
          ${steps.slice(0, 3).map((step) => renderActivityStep(step, state, registrations)).join('')}
          <div class="snake-step path-special ${state.checkpointComplete ? 'is-complete' : count >= 3 ? 'is-current' : 'is-locked'}"><button class="step-node" type="button" data-health-checkpoint ${count < 3 || state.checkpointComplete ? 'disabled' : ''} aria-label="Health Checkpoint">${state.checkpointComplete ? '✓' : '♥'}</button><span class="step-label">Health<br />checkpoint</span><small>${state.checkpointComplete ? 'Complete' : count >= 3 ? 'Ready' : 'After 3 activities'}</small></div>
          <div class="snake-step path-special reward ${state.rewardClaimed ? 'is-complete' : state.checkpointComplete ? 'is-current' : 'is-locked'}"><button class="step-node" type="button" data-claim-reward ${!state.checkpointComplete || state.rewardClaimed ? 'disabled' : ''} aria-label="Bonus reward">${state.rewardClaimed ? '✓' : '✳'}</button><span class="step-label">Little<br />bonus</span><small>${state.rewardClaimed ? '100 points added' : state.checkpointComplete ? 'Tap to claim' : 'Unlock at checkpoint'}</small></div>
          ${steps.slice(3).map((step) => renderActivityStep(step, state, registrations)).join('')}
        </div>
        <div class="challenge-large-milestone ${count === 6 ? 'is-unlocked' : ''}"><span class="milestone-star">✦</span><div><strong>Big milestone · 6 activities</strong><small>${count === 6 ? 'Your next chapter is ready.' : `${6 - count} more ${6 - count === 1 ? 'activity' : 'activities'} to your next chapter`}</small></div><span class="milestone-status">${count === 6 ? 'UNLOCKED' : `${count}/6`}</span></div>
        <div class="challenge-foot"><span>✦</span><p>Join and attend an activity. The host confirms your check-in before a step lights up.<br /><small>Demo progress is saved in this browser. Registration alone does not count.</small></p><a href="#/explore">Explore activities <b>↗</b></a></div>
      </div>
      ${!user ? '<div class="challenge-guest-note">You are exploring as a guest. <a href="#/profile">Sign in to save a personal trail →</a></div>' : ''}
    </section>`;
}

function renderActivityStep(step, state, registrations) {
  const activity = step.activity;
  const complete = activity && state.completedActivityIds.includes(activity.id);
  const registered = activity && (registrations[activity.id] || []).includes(CURRENT_MEMBER);
  const status = complete ? 'is-complete' : activity ? registered ? 'is-current' : 'is-selected' : step.number === state.activityIds.length + 1 ? 'is-current' : 'is-locked';
  const label = activity ? esc(activity.title) : step.number <= state.activityIds.length + 1 ? 'Choose an activity' : 'Open step';
  const href = activity ? `#/activity/${encodeURIComponent(activity.id)}` : '#/explore';
  return `<div class="snake-step activity-step ${status}" style="--step:${step.number}">
    <a class="step-node" href="${href}" aria-label="${activity ? `Open ${esc(activity.title)}` : `Choose activity for step ${step.number}`}" ${!activity && step.number > state.activityIds.length + 1 ? 'aria-disabled="true" tabindex="-1"' : ''}>${complete ? '✓' : step.number}</a>
    <span class="step-label">${label}</span>
    <small>${complete ? 'Host confirmed' : registered ? step.number === state.completedActivityIds.length + 1 ? 'Registered · check in' : 'Registered · waiting turn' : activity ? 'Tap to register' : 'Add an activity'}</small>
    ${activity && registered && !complete && step.number === state.completedActivityIds.length + 1 ? `<button class="host-confirm-button" type="button" data-host-confirm="${esc(activity.id)}">Demo host confirms</button>` : ''}
  </div>`;
}
