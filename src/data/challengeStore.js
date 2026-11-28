import { profileStorage } from './profileSession.js';

const KEY = 'wellday-snack-challenge-v1';

const initial = () => ({ activityIds: [], completedActivityIds: [], checkpointComplete: false, rewardClaimed: false });

export function getChallengeState() {
  try {
    const state = JSON.parse(profileStorage().getItem(KEY) || 'null');
    if (!state || !Array.isArray(state.activityIds) || !Array.isArray(state.completedActivityIds)) return initial();
    return { ...initial(), ...state };
  } catch { return initial(); }
}

function save(state) {
  profileStorage().setItem(KEY, JSON.stringify(state));
  return state;
}

export function toggleChallengeActivity(activityId) {
  const state = getChallengeState();
  if (state.activityIds.includes(activityId)) {
    state.activityIds = state.activityIds.filter(id => id !== activityId);
    state.completedActivityIds = state.completedActivityIds.filter(id => id !== activityId);
  } else if (state.activityIds.length < 6) {
    state.activityIds.push(activityId);
  }
  return save(state);
}

export function completeChallengeActivity(activityId) {
  const state = getChallengeState();
  const stepIndex = state.activityIds.indexOf(activityId);
  if (stepIndex === state.completedActivityIds.length && !state.completedActivityIds.includes(activityId)) {
    state.completedActivityIds.push(activityId);
  }
  return save(state);
}

export function completeHealthCheckpoint() {
  const state = getChallengeState();
  if (state.completedActivityIds.length >= 3) state.checkpointComplete = true;
  return save(state);
}

export function claimChallengeReward() {
  const state = getChallengeState();
  if (state.checkpointComplete && state.completedActivityIds.length >= 3) state.rewardClaimed = true;
  return save(state);
}
