/** Synthetic fixtures only; these do not reproduce either vendor's API schema. */
export const personas = [
  { id: 'nok', name: 'Nok', label: 'Busy days, less rest', city: 'Bangkok', energy: 'low', stress: 'high', notes: 'Busy workdays, late nights, and tight shoulders. I would like a relaxing afternoon in Bangkok.' },
  { id: 'emma', name: 'Emma', label: 'Returning to movement', city: 'Phuket', energy: 'okay', stress: 'moderate', notes: 'Returning to movement after a knee procedure. I want to understand which activities to discuss with my physiotherapist before trying them.' },
  { id: 'ploy', name: 'Ploy', label: 'A steady routine', city: 'Bangkok', energy: 'high', stress: 'low', notes: 'I feel well and enjoy movement. I would like a social wellness experience without a medical focus.' },
];

export const sourceLabels = { whoop_demo: 'WHOOP demo', apple_demo: 'Apple Health demo', manual: 'Manual demo entry' };

export function createDemoProfile(personaId = 'nok', source = 'whoop_demo') {
  const person = personas.find(p => p.id === personaId) ?? personas[0];
  let seed = person.id.charCodeAt(0) * 327;
  const random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const daily = Array.from({ length: 30 }, (_, i) => {
    const noise = random() - 0.5;
    const date = new Date(Date.UTC(2026, 9, 29 + i)).toISOString().slice(0, 10);
    const sleep = person.id === 'nok' ? 350 - i * 0.7 : person.id === 'emma' ? 455 : 463;
    const rhr = person.id === 'nok' ? 65 + i * 0.36 : person.id === 'emma' ? 62 : 55;
    const steps = person.id === 'nok' ? 6100 - i * 55 : person.id === 'emma' ? 1500 + i * 85 : 10200;
    return {
      date,
      sleepMinutes: Math.round(sleep + noise * 35),
      restingHeartRateBpm: Math.round(rhr + noise * 3),
      steps: source === 'apple_demo' ? Math.round(steps + noise * 600) : null,
      recoveryPercent: source === 'whoop_demo' ? Math.round((person.id === 'nok' ? 42 : 76) + noise * 18) : null,
    };
  });
  return {
    schemaVersion: '1.0', isDemo: true, source, daily,
    checkIn: { energy: person.energy, stress: person.stress, notes: person.notes },
    preferences: { city: person.city, budgetTHB: 2500 },
  };
}

