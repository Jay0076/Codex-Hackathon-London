import { profileStorage } from './profileSession.js';

// City advice is editorial. Experiences are real provider-listed recurring offers,
// checked on 2026-11-28; these records do not represent live seats or ticket bookings.
export const cityJourneys = {
  bangkok: {
    tagline: 'Street-food evenings. Riverside mornings.',
    introduction: 'Bangkok brings very different days together: temple courtyards by the river, Chinese-Thai food around Yaowarat, and neighbourhoods full of small discoveries. We would build your first visit around one riverside day and one food-led day, leaving room between them.',
    bestFor: ['First-time visitors', 'Food lovers', 'Culture & city life'], stay: 'Our suggestion: 2–3 days',
    highlights: [
      { title: 'The river & Wat Pho', text: 'Start with the temple district, then spend time along the Chao Phraya. Wat Pho also connects the visit to the living tradition of Thai massage.' },
      { title: 'Yaowarat after dark', text: 'Bangkok’s Chinatown makes food the evening’s activity. Choose a few dishes to share rather than treating the whole district as one restaurant stop.' },
      { title: 'Talat Noi & Song Wat', text: 'Look for old shophouses, Chinese shrines and the streets around the river. This is our pick for a slower neighbourhood wander.' },
    ],
    food: { name: 'Noodles, tom yum & Chinatown small plates', text: 'Use Bangkok to try several styles of Thai food. For a deeper introduction, choose a cooking class that starts at a fresh market.' },
    areas: [{ name: 'Riverside / Old Town', reason: 'Choose this for temple visits and the historic city.' }, { name: 'Near a BTS or MRT station', reason: 'Choose this for a practical base when moving between neighbourhoods.' }],
    day: [
      { time: 'Morning', title: 'Begin at the river', text: 'Visit Wat Pho and explore the surrounding temple district before your day gets busy.' },
      { time: 'Afternoon', title: 'Choose one hands-on experience', text: 'Take a cooking class, or leave time for a walk-in massage. Keep the rest of the afternoon light.' },
      { time: 'Evening', title: 'Make dinner the plan', text: 'Explore Yaowarat at your own pace and share a few small dishes.' },
    ],
    practical: 'Plan by neighbourhood. Crossing the city repeatedly can turn a relaxed day into time in traffic; use rail where it fits your route.',
    sourceUrls: ['https://www.tourismthailand.org/Articles/the-adventure-through-bangkok-s-chinatown', 'https://www.tourismthailand.org/Articles/1-day-in-talat-noi'],
  },
  'chiang-mai': {
    tagline: 'Lanna culture, mountain horizons and a slower day.',
    introduction: 'Chiang Mai is a northern city with its own food, temple traditions and craft culture. The Old City is a useful starting point, while Doi Suthep and the countryside offer a different scale of day. Our pick is to combine one cultural outing with one small-group class.',
    bestFor: ['Slower travel', 'Craft & cooking', 'Nature with city comforts'], stay: 'Our suggestion: 3 days',
    highlights: [
      { title: 'Old City temple walks', text: 'Spend time inside the old city rather than racing between landmarks. Leave gaps for a café, a craft stop or a yoga class.' },
      { title: 'Doi Suthep & the hills', text: 'The mountain temple is one of Chiang Mai’s defining places. Arrange the trip separately from a packed city itinerary.' },
      { title: 'Markets & handmade work', text: 'Walking-street markets and local craft traditions make this a good city to browse slowly and learn how things are made.' },
    ],
    food: { name: 'Khao soi & northern Thai flavours', text: 'Begin with khao soi, the north’s curry noodle soup. Use a farm cooking class to get closer to the herbs, curry pastes and ingredients behind the food.' },
    areas: [{ name: 'Old City', reason: 'Choose this for temples, quiet lanes and an easy cultural starting point.' }, { name: 'Nimman area', reason: 'Choose this for cafés, contemporary shops and a different side of the city.' }],
    day: [
      { time: 'Morning', title: 'Cook at a farm', text: 'Choose the morning cooking programme if you want a market visit, ingredient discovery and a meal you make yourself.' },
      { time: 'Afternoon', title: 'Keep one gentle stop', text: 'After the return transfer, leave time for a café or a short Old City walk.' },
      { time: 'Another morning', title: 'Make room for the hills', text: 'Put Doi Suthep on a separate morning instead of squeezing it after a full class.' },
    ],
    practical: 'Check air quality before an outdoor day. Seasonal haze can change a mountain or walking plan; keep an indoor class as an alternative.',
    sourceUrls: ['https://www.tourismthailand.org/Restaurant/khao-soi-samoe-chai', 'https://pcdweb.pcd.go.th/air-quality/dashboard'],
  },
  phuket: {
    tagline: 'An island with more than one personality.',
    introduction: 'Phuket can be a beach holiday, a food trip or an active break, depending on where you base yourself. Old Town brings colourful Sino-Portuguese streets and Chinese-Thai heritage; the coast and the training areas offer very different experiences. Choose the version of Phuket you want first.',
    bestFor: ['Beach + food trips', 'Active breaks', 'Friends with mixed interests'], stay: 'Our suggestion: 3–4 days',
    highlights: [
      { title: 'Phuket Old Town', text: 'Explore the shophouses and local kitchens rather than making the whole island a beach stop. The streets around Thalang and Phang Nga roads are a useful start.' },
      { title: 'A beach that fits your day', text: 'Pick one beach area and give it time. Avoid building a day around several distant beaches just to tick them off.' },
      { title: 'Try Muay Thai in Chalong', text: 'A beginner class gives an active day a distinctly Thai focus. Choose the beginner group and expect a proper workout.' },
    ],
    food: { name: 'Hokkien noodles & local pastries', text: 'Look for Hokkien noodles and phongpia pastries as you explore the island’s Chinese-Thai food heritage. Leave a meal for Old Town, or try a hands-on Thai cooking session.' },
    areas: [{ name: 'Old Town', reason: 'Choose this when food, heritage streets and culture are the priority.' }, { name: 'Your chosen beach / Chalong', reason: 'Stay near the coast for beach days, or near your training venue for an active trip.' }],
    day: [
      { time: 'Morning', title: 'Choose beach or training', text: 'Keep it to one focus: an unhurried beach morning or a beginner Muay Thai class.' },
      { time: 'Afternoon', title: 'Cook something local', text: 'A two-hour cooking session offers a useful change of pace; check travel time to Kathu.' },
      { time: 'Another evening', title: 'Eat in Old Town', text: 'Give the heritage streets and a local noodle meal their own outing rather than another cross-island detour.' },
    ],
    practical: 'Phuket is spread out. Transfers can shape the budget and the day, so cluster activities by area and respect beach warning flags.',
    sourceUrls: ['https://www.tourismthailand.org/Articles/phuket', 'https://www.tourismthailand.org/Articles/10-things-to-do-in-phuket'],
  },
  krabi: {
    tagline: 'Limestone cliffs, mangroves and time outside.',
    introduction: 'Krabi is a good match when the landscape is the main reason to travel: dramatic coastal cliffs, mangrove waterways and beaches reached by boat. Ao Nang is a practical base for excursions; Krabi Town gives a different, more everyday setting. We would mix one water outing with one relaxed land-based day.',
    bestFor: ['Nature & coast', 'Gentle adventures', 'An unhurried escape'], stay: 'Our suggestion: 2–3 days',
    highlights: [
      { title: 'Railay’s limestone coast', text: 'The setting is the attraction: cliffs, sand and the approach by water. Treat it as a proper outing and plan the return boat.' },
      { title: 'Ao Thalane mangroves', text: 'Kayaking offers a closer look at channels, canyons and mangrove life. A guided outing is our pick for a first visit.' },
      { title: 'A different day in Krabi Town', text: 'Take a break from island-hopping for the town, a local meal or a cooking class. You do not need a boat excursion every day.' },
    ],
    food: { name: 'Southern Thai cooking & seafood', text: 'Use the coast as a reason to explore local cooking, not just a beach-view restaurant. A cooking class is also a useful alternative when water plans change.' },
    areas: [{ name: 'Ao Nang', reason: 'Choose this for a convenient starting point for coastal and boat outings.' }, { name: 'Krabi Town', reason: 'Choose this for the town’s everyday rhythm and a different base from the beach strip.' }],
    day: [
      { time: 'Morning', title: 'Paddle the mangroves', text: 'Book a guided Ao Thalane outing and let the operator set a route around the tide and conditions.' },
      { time: 'Afternoon', title: 'Leave a real pause', text: 'Keep time for a meal and rest after a water activity rather than adding another transfer.' },
      { time: 'Another day', title: 'Cook or head for Railay', text: 'Choose a cooking workshop for a land-based day, or a boat outing when conditions suit.' },
    ],
    practical: 'Boat and kayak plans depend on conditions. Confirm transfers, a suitable life jacket and the last return; keep a land-based alternative.',
    sourceUrls: ['https://thai.tourismthailand.org/Attraction/อ่าวท่าเลน', 'https://www.tourismthailand.org/Articles/krabi-s-mythical-mountains'],
  },
};

export const guideEvents = [
  {
    id: 'bangkok-cooking', cityId: 'bangkok', title: 'Market-to-kitchen Thai cooking', provider: 'Bangkok Thai Cooking Academy',
    category: 'Food', tags: ['Food', 'Culture', 'community', 'healthy eating'], pace: 'gentle',
    description: 'Visit a fresh market, make curry paste and cook your own selection of Thai dishes in an air-conditioned kitchen.',
    why: 'A hands-on way to understand the flavours you will keep finding around Bangkok.',
    duration: 'About 3–3½ hours', price: '฿1,300 / person', schedule: 'Morning or afternoon · Mon–Sat',
    place: 'On Nut, Bangkok', meeting: 'Provider lists a meeting point at BTS On Nut, Exit 3; confirm your class instructions.',
    expect: ['A guided market introduction', 'Your own cooking and curry-paste preparation', 'A meal built from the dishes you make'],
    prepare: 'Tell the school about dietary needs before booking and leave room for the meal.',
    booking: 'Book a class in advance. Confirm the current menu, meeting point and final price.',
    sourceUrls: ['https://bangkokthaicookingacademy.com/learn-thai-cooking/'],
    bookingUrl: 'https://bangkokthaicookingacademy.com/learn-thai-cooking/', bookingLabel: 'Choose a class with the school',
  },
  {
    id: 'bangkok-wat-pho', cityId: 'bangkok', title: 'Traditional Thai massage at Wat Pho', provider: 'Watpo Thai Traditional Medical School',
    category: 'Wellness', tags: ['Wellness', 'Culture', 'Mindfulness'], pace: 'gentle',
    description: 'Make time for a traditional massage at the school’s pavilion within the Wat Pho temple grounds.',
    why: 'Connects a riverside temple visit with a living Thai tradition, without another trip across the city.',
    duration: '30, 60 or 120 minutes', price: '฿520 / 60 min', schedule: 'Walk-in service · daily',
    place: 'Wat Pho temple pavilion, Bangkok', meeting: 'Use the temple pavilion branch. Allow for temple entry separately.',
    expect: ['Choose a duration from the service menu', 'Discuss comfort and suitability before starting', 'Keep the rest of the temple outing unhurried'],
    prepare: 'Wear comfortable clothing and tell the practitioner about health concerns. This is not a substitute for medical care.',
    booking: 'The temple pavilion lists walk-ins only, with no advance booking. Check current hours before going.',
    sourceUrls: ['https://watpomassage.com/en/service', 'https://watpho.com/en/contact/plan'],
    bookingUrl: 'https://watpomassage.com/en/service', bookingLabel: 'Check pavilion hours',
  },
  {
    id: 'chiang-mai-farm', cityId: 'chiang-mai', title: 'A morning at Thai Farm Cooking School', provider: 'Thai Farm Cooking School',
    category: 'Food', tags: ['Food', 'Culture', 'Nature', 'healthy eating', 'community'], pace: 'gentle',
    description: 'Follow ingredients from a local market and organic farm into a meal you cook yourself.',
    why: 'Pairs Chiang Mai’s countryside with a small-group activity and a practical skill to take home.',
    duration: 'Morning outing · about 6 hours', price: '฿1,200 / person', schedule: 'Morning programme · reserve a date',
    place: 'Countryside outside Chiang Mai', meeting: 'Pick-up is listed around 08:00–08:30 within the school’s service area; confirm your address.',
    expect: ['A local market stop and farm ingredient walk', 'Make curry paste and dishes from five categories', 'Your own station, meal and a digital recipe book'],
    prepare: 'Confirm the pickup zone and dietary needs. The advertised return is around 14:00–14:30, so keep your next plan flexible.',
    booking: 'Book directly with the school and confirm transport and the day’s menu.',
    sourceUrls: ['https://thaifarmcooking.com/half-day-morning-cooking-class/'],
    bookingUrl: 'https://thaifarmcooking.com/half-day-morning-cooking-class/', bookingLabel: 'Choose a date with the school',
  },
  {
    id: 'chiang-mai-yoga', cityId: 'chiang-mai', title: 'Gentle Hatha & Sound Bath', provider: 'Wild Rose Yoga',
    category: 'Mindfulness', tags: ['Mindfulness', 'Movement', 'Wellness'], pace: 'gentle',
    description: 'A beginner-friendly gentle yoga and sound-bath class in Chiang Mai’s Old City.',
    why: 'An easy-to-place pause between temple walks and café stops, particularly if you want a quieter afternoon.',
    duration: '90 minutes', price: '฿400 / class', schedule: 'Selected class times · pre-booking required',
    place: 'Wild Rose Yoga, Chiang Mai Old City', meeting: 'Confirm the Gentle Hatha & Sound Bath session specifically; other classes can have different levels.',
    expect: ['A gentle Hatha practice', 'A sound-bath component', 'Time in a local Old City studio'],
    prepare: 'Wear clothes you can move in and arrive before the class begins. Check suitability with the teacher if you have health concerns.',
    booking: 'The studio requires pre-booking; its advertised booking window is generally two days before a class. Confirm the next session.',
    sourceUrls: ['https://www.wildroseyoga.org/yoga-class-chiang-mai-schedule/'],
    bookingUrl: 'https://www.wildroseyoga.org/yoga-class-chiang-mai-schedule/', bookingLabel: 'Check the studio’s next class',
  },
  {
    id: 'phuket-cooking', cityId: 'phuket', title: 'Andaman Thai cooking at PUM', provider: 'PUM Thai Cooking School',
    category: 'Food', tags: ['Food', 'Culture', 'community', 'healthy eating'], pace: 'gentle',
    description: 'A compact hands-on class making three Thai dishes, with a choice of menus.',
    why: 'Fits around a beach day and turns the island’s food into something you can make yourself.',
    duration: '2 hours', price: '฿1,499 / person', schedule: 'Several advertised daytime / evening starts',
    place: 'Kathu, Phuket', meeting: 'The school lists its current address as 17/111 Praphuketkaew Road, Kathu. Confirm the location before arranging a transfer.',
    expect: ['Choose a three-dish menu', 'Hands-on Thai cooking', 'A recipe book to take away'],
    prepare: 'Tell the school about dietary needs and check transfer time; Kathu is not Phuket Old Town.',
    booking: 'Reserve a session and confirm the menu, start time and current price with PUM.',
    sourceUrls: ['https://www.pumthaifoodchain.co.th/'],
    bookingUrl: 'https://www.pumthaifoodchain.co.th/', bookingLabel: 'Choose a session with PUM',
  },
  {
    id: 'phuket-muay-thai', cityId: 'phuket', title: 'Beginner Muay Thai at Tiger', provider: 'Tiger Muay Thai',
    category: 'Movement', tags: ['Movement', 'Culture', 'Wellness'], pace: 'high',
    description: 'Learn basic Muay Thai stance, movement and techniques in the camp’s beginner programme.',
    why: 'A distinctive active experience for someone who wants their Phuket trip to include more than the beach.',
    duration: '2-hour scheduled class', price: '฿500 listed single-class base price', schedule: 'Mon–Sat · morning / afternoon programme',
    place: 'Tiger Muay Thai, Chalong, Phuket', meeting: 'Check in at the camp and ask for the beginner group. Confirm the current class and drop-in rules.',
    expect: ['Fundamental movement and techniques', 'Pad or bag work and conditioning', 'A structured beginner group rather than an advanced class'],
    prepare: 'Expect a demanding workout. Ask about required wraps, gloves and shin pads, rental costs and how to opt out of contact drills.',
    booking: 'The advertised single class is a camp drop-in purchase. Confirm the final fee, tax, equipment and schedule before travelling.',
    sourceUrls: ['https://www.tigermuaythai.com/training/muay-thai-training-program-beginners', 'https://www.tigermuaythai.com/prices'],
    bookingUrl: 'https://www.tigermuaythai.com/training/muay-thai-training-program-beginners', bookingLabel: 'Check beginner class details',
  },
  {
    id: 'krabi-kayak', cityId: 'krabi', title: 'Guided kayaking in Ao Thalane', provider: 'Sea Kayak Krabi',
    category: 'Nature', tags: ['Nature', 'Movement', 'Wellness'], pace: 'moderate',
    description: 'Explore mangrove channels and limestone scenery on a guided kayaking outing.',
    why: 'Puts you inside the landscape Krabi is known for, with a different rhythm from an island-hopping boat tour.',
    duration: 'Half-day options · confirm route', price: 'Quote depends on route & transfers', schedule: 'Departure depends on tide & conditions',
    place: 'Ao Thalane, Krabi', meeting: 'Ask the operator to confirm your pickup or meeting point and the route for your day.',
    expect: ['A guided paddling route', 'Mangrove and limestone scenery', 'An itinerary adjusted to the water conditions'],
    prepare: 'Ask about paddling demands, suitable life jackets, transfers and what is included. Bring sun protection and protect belongings from water.',
    booking: 'Confirm the route, tide-dependent timing and total cost directly; no fixed-date departure or live seat count is shown here.',
    sourceUrls: ['https://www.seakayakkrabi.com/', 'https://www.seakayak-krabi.com/thalane.html'],
    bookingUrl: 'https://www.seakayakkrabi.com/', bookingLabel: 'Ask about a kayaking departure',
  },
  {
    id: 'krabi-cooking', cityId: 'krabi', title: 'Afternoon cooking with Ya’s school', provider: 'Krabi Ya’s Cookery School',
    category: 'Food', tags: ['Food', 'Culture', 'community', 'healthy eating'], pace: 'gentle',
    description: 'Spend an afternoon learning Thai ingredients and preparing classic dishes with hands-on instruction.',
    why: 'A social, land-based alternative for a Krabi day when you want a break from boats and beaches.',
    duration: 'Afternoon workshop', price: '฿1,600 / person', schedule: 'Advertised start 13:30 · reserve a date',
    place: 'Krabi Ya’s Cookery School, Krabi', meeting: 'Confirm the school’s meeting point and whether transfers apply to your booking.',
    expect: ['An introduction to ingredients', 'Hands-on preparation of Thai dishes', 'Recipes to use again at home'],
    prepare: 'Tell the school about dietary preferences and check the current menu and return arrangements.',
    booking: 'The school lists an afternoon class. Confirm your date, duration and inclusions before paying.',
    sourceUrls: ['https://yacookeryschool.com/shop/'],
    bookingUrl: 'https://yacookeryschool.com/shop/', bookingLabel: 'Choose a class with the school',
  },
];

export const guideInterests = ['All', 'Food', 'Movement', 'Mindfulness', 'Wellness', 'Nature'];
export const GUIDE_SAVED_EVENTS_KEY = 'wellday-guide-saved-events-v1';

export function recommendGuideEvents({ cityId, interest = 'All', preferences, savedOnly = false, savedIds = [], limit = Infinity } = {}) {
  const preferred = Array.isArray(preferences?.interests) ? preferences.interests.map(value => String(value).toLowerCase()) : [];
  const score = event => event.tags.filter(tag => preferred.includes(tag.toLowerCase())).length
    + (preferences?.intensity === event.pace ? 0.5 : 0)
    - (preferences?.intensity === 'gentle' && event.pace === 'high' ? 5 : 0);
  return guideEvents.filter(event => (!cityId || cityId === 'All' || event.cityId === cityId)
    && (interest === 'All' || event.tags.includes(interest)) && (!savedOnly || savedIds.includes(event.id)))
    .map((event, index) => ({ event, index, score: score(event) }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit).map(({ event }) => event);
}

export function readSavedGuideEvents(storage) {
  try {
    const raw = JSON.parse((storage ?? profileStorage()).getItem(GUIDE_SAVED_EVENTS_KEY) || '[]');
    return Array.isArray(raw) ? [...new Set(raw.filter(id => guideEvents.some(event => event.id === id)))] : [];
  } catch { return []; }
}

export function toggleSavedGuideEvent(id, storage) {
  if (!guideEvents.some(event => event.id === id)) throw new Error('This event is no longer in the guide.');
  const target = storage ?? profileStorage();
  const saved = readSavedGuideEvents(target);
  const next = saved.includes(id) ? saved.filter(value => value !== id) : [...saved, id];
  try { target.setItem(GUIDE_SAVED_EVENTS_KEY, JSON.stringify(next)); }
  catch { throw new Error('Could not save on this device. Your previous plans are unchanged.'); }
  return next;
}
