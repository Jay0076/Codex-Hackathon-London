import { createDemoProfile } from '../src/health/data.js';
export const requestFixture = () => ({ profile: createDemoProfile(), consent: { aiProcessing: true }, answers: [] });
export const analysisFixture = () => ({
  summary: 'Test fixture, not a live AI result. The fictional check-in provides context for rest and relaxation preferences.',
  observations: [{ title: 'A fictional sleep snapshot', explanation: 'Use the supplied sleep readings as context rather than a diagnosis.', evidenceIds: ['sleep', 'checkIn'] }],
  suggestions: ['Consider a relaxed schedule and discuss persistent symptoms with a qualified professional.'],
  followUpQuestions: [{ id: 'duration', question: 'How long has this fictional tiredness lasted?', options: ['A few days', 'Several weeks'] }, { id: 'goal', question: 'What kind of day would you enjoy?', options: ['A restful afternoon', 'A social activity'] }],
  activityPreferences: { categories: ['Mindfulness', 'Wellness'], interestTags: ['relaxation', 'beginner-friendly'], preferredIntensity: 'gentle', avoid: ['High-intensity sessions while feeling tired'], explanation: 'A gentle relaxation preference for the fictional scenario.', requiresProfessionalClearance: false },
  careGuidance: { level: 'wellness', text: 'This test fixture does not assess health or replace professional advice.' },
});
export function responseFixture(analysis = analysisFixture(), changes = {}) {
  return { id: 'resp_test_fixture_only', status: 'completed', model: 'test-model', output: [{ type: 'message', content: [{ type: 'output_text', text: JSON.stringify(analysis) }] }], ...changes };
}
export const fakeResponse = value => new Response(JSON.stringify(value), { status: 200, headers: { 'Content-Type': 'application/json' } });

