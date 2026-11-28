/** Fictional placeholders only. Thai teammates should replace and verify these records. */
const originalActivities = [
  {
    id: 'sample-movement-01',
    title: 'A slower kind of Sunday',
    category: 'Movement',
    description: 'A gentle movement session for all experience levels.',
    startsAt: '2026-12-06T09:00:00+07:00',
    city: 'Demo City',
    placeName: 'Sample Studio, Demo District',
    coordinates: { lat: 13.75, lng: 100.51 },
    pricingMode: 'free',
    priceTHB: null,
    organizer: 'Sample Wellness Studio',
    languages: ['English'],
    intensity: 'gentle',
    setting: 'indoor',
    format: 'in-person',
    popularity: 18,
    distanceKm: 2.4,
    interestTags: ['movement', 'beginner-friendly', 'wellbeing'],
    isDemo: true,
  },
  {
    id: 'sample-mindfulness-02',
    title: 'Make room to breathe',
    category: 'Mindfulness',
    description: 'A small-group guided breathing and relaxation session.',
    startsAt: '2026-12-07T17:30:00+07:00',
    city: 'Demo City',
    placeName: 'Sample Garden, Demo District',
    coordinates: { lat: 13.76, lng: 100.52 },
    pricingMode: 'paid',
    priceTHB: 450,
    organizer: 'Sample Community',
    languages: ['English', 'Thai — placeholder'],
    intensity: 'gentle',
    setting: 'outdoor',
    format: 'in-person',
    popularity: 31,
    distanceKm: 4.1,
    interestTags: ['mindfulness', 'relaxation', 'beginner-friendly'],
    isDemo: true,
  },
  {
    id: 'sample-food-03',
    title: 'Everyday food, made thoughtfully',
    category: 'Food',
    description: 'An introductory workshop about balanced everyday meals.',
    startsAt: '2026-12-08T11:00:00+07:00',
    city: 'Demo City',
    placeName: 'Sample Kitchen, Demo District',
    coordinates: { lat: 13.74, lng: 100.50 },
    pricingMode: 'pay-at-venue',
    priceTHB: null,
    organizer: 'Sample Food Collective',
    languages: ['English'],
    intensity: 'moderate',
    setting: 'indoor',
    format: 'in-person',
    popularity: 12,
    distanceKm: 6.8,
    interestTags: ['food', 'healthy eating', 'community'],
    isDemo: true,
  },
  {
    id: 'sample-online-04',
    title: 'A desk break that feels good',
    category: 'Movement',
    description: 'A short online mobility session designed for busy days.',
    startsAt: '2026-12-09T12:15:00+07:00',
    city: 'Online',
    placeName: 'Online session',
    coordinates: null,
    pricingMode: 'free',
    priceTHB: null,
    organizer: 'Sample Movement Club',
    languages: ['English'],
    intensity: 'moderate',
    setting: 'indoor',
    format: 'online',
    popularity: 42,
    distanceKm: 0,
    interestTags: ['movement', 'mobility', 'online'],
    isDemo: true,
  },
];

const hostNames = { 'lotus-movement': 'Lotus Movement Studio', 'stillwater-circle': 'Stillwater Circle', 'shared-table': 'The Shared Table', 'green-path': 'Green Path Collective' };
const sessionPlans = {
  Movement: { agenda: ['Meet the host and settle in', 'A guided session with options for your pace', 'A gentle finish and time for questions'], included: ['Guided group session', 'Shared equipment where needed', 'Time to meet the group'], bring: ['Comfortable clothes', 'A refillable water bottle', 'Any personal equipment you prefer'] },
  Mindfulness: { agenda: ['A welcome and a simple introduction', 'Guided quiet time, with optional sharing', 'A relaxed closing conversation'], included: ['Hosted small-group session', 'Simple materials for the activity', 'A quiet space to take a break'], bring: ['A water bottle', 'A notebook if you enjoy writing', 'Whatever helps you feel comfortable'] },
  Food: { agenda: ['Meet the group and explore the ingredients', 'Prepare or taste together with the host', 'Sit down, share the table and swap ideas'], included: ['Ingredients and tasting portions', 'Shared kitchen equipment', 'A take-home recipe or tasting notes'], bring: ['An appetite and a little curiosity', 'A reusable container', 'Questions about ingredients or allergens'] },
  Wellness: { agenda: ['Meet at the listed demo meeting point', 'An easy-paced outdoor activity with breaks', 'A final pause and a chance to chat'], included: ['A small-group host', 'A simple route introduction', 'Regular rest stops'], bring: ['Comfortable shoes', 'Water and sun protection', 'A light layer for changing weather'] },
};

function enrich(activity, { organizerId, photo, duration = 90, about, address, priceDetails } = {}) {
  const plan = sessionPlans[activity.category];
  const city = activity.city === 'Demo City' ? 'Bangkok' : activity.city;
  return {
    ...activity, city, organizerId, organizer: hostNames[organizerId],
    coverImage: `/assets/community/${photo}.webp`,
    coverAlt: `Illustrative stock photo for ${activity.title}; this is a fictional demo activity`,
    endsAt: new Date(new Date(activity.startsAt).getTime() + duration * 60000).toISOString(),
    address: address || (activity.format === 'online' ? 'Online · joining details are illustrative in this demo' : `${activity.placeName}, ${city}, Thailand · fictional demo venue`),
    about: about || `${activity.description} This small-group example leaves time to settle in, take breaks and get to know the people around you.`,
    hostNote: 'This is a fictional activity and organizer. Photos illustrate the activity type; no real booking, payment or attendance is arranged.',
    priceDetails: priceDetails || (activity.pricingMode === 'free' ? 'No fee for this demo activity. No payment is collected.' : activity.pricingMode === 'pay-at-venue' ? 'Example price per person, payable at the venue in a real service. No payment is collected in this demo.' : 'Example price per person, including the items listed below. No payment is collected in this demo.'),
    ...plan,
    ...(activity.format === 'online' ? { included: ['A hosted online session', 'Seated and standing options', 'Time for questions'], bring: ['A clear space to move', 'A stable internet connection', 'A refillable water bottle'] } : {}),
  };
}

const originalDetails = [
  { organizerId: 'lotus-movement', photo: 'yoga', about: 'Make a little space in your Sunday for gentle yoga and a slower start. The host guides a comfortable sequence of stretches and simple movements, with seated alternatives and plenty of pauses. You do not need previous yoga experience, and there is no expectation to match anyone else’s pace.' },
  { organizerId: 'stillwater-circle', photo: 'forest', about: 'Step out of the busy day for a guided pause in a quiet garden setting. Expect a gentle introduction to noticing your surroundings, comfortable breathing and a short period of quiet. Sharing with the group is optional; this is a social wellness session rather than therapy.' },
  { organizerId: 'shared-table', photo: 'salad', duration: 120, about: 'Prepare a colourful, everyday lunch with a small group. Explore a few approachable ingredients, build a bowl you would want to make again, then sit down together. Vegetarian options are part of the example menu. Ask the host about ingredients and allergens before joining.' },
  { organizerId: 'lotus-movement', photo: 'yoga', duration: 30, about: 'A short, guided break for a screen-heavy day. Join from a clear space at home for easy seated and standing movements, with options to skip anything that does not feel comfortable. The example session finishes with time for questions; no specialist equipment is needed.' },
];

const extraDefinitions = [
  ['sunrise-stretch', 'Sunrise stretches, no rush', 'Movement', '2026-12-12T07:30:00+07:00', 60, 'Lotus Studio, Demo District', 'Bangkok', 300, 'lotus-movement', 'yoga', 'An easy morning stretch and a friendly start to the weekend.'],
  ['first-pilates', 'Your first gentle Pilates class', 'Movement', '2026-12-13T10:00:00+07:00', 75, 'Lotus Studio, Demo District', 'Bangkok', 450, 'lotus-movement', 'yoga', 'Try the basics with a small group, clear explanations and plenty of options.'],
  ['coastal-mobility', 'Move a little, by the sea', 'Movement', '2026-12-19T08:00:00+07:00', 60, 'Coastal Lawn, Demo District', 'Phuket', 0, 'lotus-movement', 'beach', 'A relaxed outdoor mobility session with a sea view and frequent breaks.'],
  ['journal-morning', 'A notebook and a quieter morning', 'Mindfulness', '2026-12-05T09:30:00+07:00', 90, 'Stillwater Room, Demo District', 'Bangkok', 250, 'stillwater-circle', 'journal', 'Three simple writing prompts, a warm drink and time to think.'],
  ['tea-pause', 'Tea, without the hurry', 'Mindfulness', '2026-12-10T15:00:00+07:00', 75, 'Stillwater Tea Room, Demo District', 'Bangkok', 350, 'stillwater-circle', 'tea-table', 'Notice the taste, put down your phone and enjoy an unhurried tea break.'],
  ['forest-listening', 'A little forest listening', 'Mindfulness', '2026-12-14T08:30:00+07:00', 90, 'Green Meeting Point, Demo District', 'Chiang Mai', 200, 'stillwater-circle', 'forest', 'A slow nature pause with listening prompts and optional conversation.'],
  ['sunset-reflection', 'Sunset and a page to yourself', 'Mindfulness', '2026-12-20T17:00:00+07:00', 75, 'Coastal Garden, Demo District', 'Phuket', 300, 'stillwater-circle', 'beach', 'Bring a notebook for a quiet reflection session as the afternoon softens.'],
  ['market-bowl', 'From market colours to your bowl', 'Food', '2026-12-05T11:00:00+07:00', 120, 'Shared Table Kitchen, Demo District', 'Chiang Mai', 650, 'shared-table', 'salad', 'Make a seasonal lunch, learn a simple dressing and share the table.'],
  ['matcha-table', 'Meet over matcha', 'Food', '2026-12-11T14:00:00+07:00', 90, 'Shared Table Café, Demo District', 'Bangkok', 350, 'shared-table', 'matcha', 'A small-group matcha tasting with a little history and easy conversation.'],
  ['plant-kitchen', 'A plant-forward lunch together', 'Food', '2026-12-15T11:30:00+07:00', 120, 'Shared Table Kitchen, Demo District', 'Chiang Mai', 700, 'shared-table', 'salad', 'Try a few adaptable vegetarian recipes and sit down to what you make.'],
  ['iced-tea-lab', 'The little iced tea workshop', 'Food', '2026-12-18T14:30:00+07:00', 90, 'Shared Table Café, Demo District', 'Bangkok', 400, 'shared-table', 'iced-matcha', 'Explore tea, citrus and fresh flavours in a hands-on afternoon workshop.'],
  ['green-weekend', 'A greener kind of weekend', 'Wellness', '2026-12-05T08:00:00+07:00', 120, 'Forest Gate, Demo District', 'Chiang Mai', 0, 'green-path', 'forest', 'An easy nature walk with shady pauses and time to meet the group.'],
  ['coastal-company', 'Good company on the coast', 'Wellness', '2026-12-09T08:00:00+07:00', 90, 'Coastal Meeting Point, Demo District', 'Phuket', 150, 'green-path', 'beach', 'A gentle coastal stroll with frequent stops and no distance target.'],
  ['screen-free-hour', 'One screen-free hour outside', 'Wellness', '2026-12-12T16:00:00+07:00', 60, 'Green Garden, Demo District', 'Bangkok', 0, 'green-path', 'forest', 'Leave notifications aside for a hosted outdoor break and a relaxed chat.'],
  ['weekend-picnic', 'A small picnic, a new hello', 'Wellness', '2026-12-16T10:00:00+07:00', 120, 'Garden Lawn, Demo District', 'Chiang Mai', 250, 'green-path', 'salad', 'An informal garden picnic with conversation prompts and space to unwind.'],
  ['slow-beach-morning', 'A slow beach morning', 'Wellness', '2026-12-20T08:30:00+07:00', 120, 'Coastal Meeting Point, Demo District', 'Phuket', 200, 'green-path', 'beach', 'A short walk, a shady pause and a morning with very little on the agenda.'],
];

function fromDefinition([id, title, category, startsAt, duration, placeName, city, priceTHB, organizerId, photo, description], index = 0) {
  return enrich({ id: `demo-${id}`, title, category, description, startsAt, city, placeName, coordinates: city === 'Phuket' ? { lat: 7.88, lng: 98.39 } : city === 'Chiang Mai' ? { lat: 18.79, lng: 98.99 } : { lat: 13.75, lng: 100.51 }, pricingMode: priceTHB === 0 ? 'free' : 'paid', priceTHB: priceTHB || null, languages: ['English', 'Thai — demo'], intensity: 'gentle', setting: ['forest', 'beach'].includes(photo) ? 'outdoor' : 'indoor', format: 'in-person', popularity: 15 + index, distanceKm: 1.2 + index % 8, interestTags: [category.toLowerCase(), 'beginner-friendly', 'community'], isDemo: true }, { organizerId, photo, duration });
}

export const demoActivities = [
  ...originalActivities.map((activity, index) => enrich(index === 2 ? { ...activity, priceTHB: 550 } : activity, originalDetails[index])),
  ...extraDefinitions.map(fromDefinition),
];

/** Past sessions are fictional history, not evidence of real events or attendance. */
export const pastDemoActivities = [
  ['lotus-autumn', 'An easy introduction to yoga', 'Movement', '2026-11-14T09:00:00+07:00', 90, 'Lotus Studio, Demo District', 'Bangkok', 300, 'lotus-movement', 'yoga', 'A previous example of the studio’s beginner-friendly movement mornings.'],
  ['lotus-mobility', 'A gentler desk break', 'Movement', '2026-10-17T12:00:00+07:00', 45, 'Lotus Studio, Demo District', 'Bangkok', 0, 'lotus-movement', 'yoga', 'An illustrative small-group mobility session with seated options.'],
  ['lotus-coast', 'Morning movement by the sea', 'Movement', '2026-09-12T08:00:00+07:00', 60, 'Coastal Lawn, Demo District', 'Phuket', 200, 'lotus-movement', 'beach', 'An example of an earlier outdoor movement session.'],
  ['stillwater-journal', 'A page before the day begins', 'Mindfulness', '2026-11-07T09:30:00+07:00', 90, 'Stillwater Room, Demo District', 'Bangkok', 250, 'stillwater-circle', 'journal', 'An earlier fictional journaling morning with optional sharing.'],
  ['stillwater-forest', 'Quiet time among the trees', 'Mindfulness', '2026-10-11T08:30:00+07:00', 90, 'Forest Gate, Demo District', 'Chiang Mai', 200, 'stillwater-circle', 'forest', 'An example of a hosted nature-listening session.'],
  ['stillwater-tea', 'An unhurried cup of tea', 'Mindfulness', '2026-09-19T15:00:00+07:00', 75, 'Stillwater Tea Room, Demo District', 'Bangkok', 300, 'stillwater-circle', 'tea-table', 'A fictional past tea gathering and quiet conversation.'],
  ['table-lunch', 'A colourful lunch from scratch', 'Food', '2026-11-15T11:00:00+07:00', 120, 'Shared Table Kitchen, Demo District', 'Chiang Mai', 650, 'shared-table', 'salad', 'A previous example cooking session and shared vegetarian lunch.'],
  ['table-matcha', 'The afternoon matcha table', 'Food', '2026-10-24T14:00:00+07:00', 90, 'Shared Table Café, Demo District', 'Bangkok', 350, 'shared-table', 'matcha', 'An illustrative hosted tasting with the food collective.'],
  ['table-tea', 'Tea and something homemade', 'Food', '2026-09-20T14:00:00+07:00', 90, 'Shared Table Café, Demo District', 'Bangkok', 400, 'shared-table', 'tea-table', 'An example of an earlier recipe-sharing afternoon.'],
  ['green-forest', 'A very slow forest Sunday', 'Wellness', '2026-11-08T08:00:00+07:00', 120, 'Forest Gate, Demo District', 'Chiang Mai', 0, 'green-path', 'forest', 'An earlier fictional nature walk with frequent rest stops.'],
  ['green-coast', 'A coastal morning together', 'Wellness', '2026-10-18T08:30:00+07:00', 90, 'Coastal Meeting Point, Demo District', 'Phuket', 150, 'green-path', 'beach', 'An example of a relaxed hosted coastal walk.'],
  ['green-picnic', 'Lunch under the trees', 'Wellness', '2026-09-26T10:00:00+07:00', 120, 'Garden Lawn, Demo District', 'Chiang Mai', 250, 'green-path', 'salad', 'An illustrative past picnic with the outdoor community.'],
].map((definition, index) => ({ ...fromDefinition(definition, index), isPast: true }));

export const findDemoActivity = (id) => [...demoActivities, ...pastDemoActivities].find((activity) => activity.id === id);
