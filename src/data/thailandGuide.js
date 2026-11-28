import { cityJourneys } from './guideJourneys.js';

// Editorial starting points, not live availability, prices, or medical advice.
export const guideReviewedOn = '28 November 2026';

export const guideSources = {
  bangkok: { label: 'TAT · Bangkok', url: 'https://www.tourismthailand.org/Destinations/Provinces/Bangkok/219' },
  chiangMai: { label: 'TAT · Chiang Mai', url: 'https://www.tourismthailand.org/Destinations/Provinces/Chiang-Mai/101' },
  phuket: { label: 'TAT · Phuket', url: 'https://www.tourismthailand.org/Destinations/Provinces/Phuket/350' },
  krabi: { label: 'TAT · Krabi', url: 'https://www.tourismthailand.org/Destinations/Provinces/Krabi/344' },
  bts: { label: 'BTS routes & fares', url: 'https://www.bts.co.th/eng/' },
  mrt: { label: 'MRT journey information', url: 'https://metro.bemplc.co.th/?lang=en' },
  transport: { label: 'TAT · travelling around Thailand', url: 'https://www.tourismthailand.org/Articles/plan-your-trip-around-thailand' },
  taxi: { label: 'Thai government · taxi guidance', url: 'https://thailand.go.th/public/visit-thailand-detail/001_04_059' },
  waterSafety: { label: 'Thai government · water safety', url: 'https://thailand.go.th/public/visit-thailand-detail/001_04_060' },
  rail: { label: 'State Railway of Thailand', url: 'https://www.railway.co.th/' },
  health: { label: 'Mahidol · Thai Travel Clinic', url: 'https://www.thaitravelclinic.com/' },
  medicines: { label: 'Thai FDA · personal medicines', url: 'https://en.fda.moph.go.th/our-services-new/our-services-frequently-asked-questions' },
  controlledMedicines: { label: 'Thai FDA · controlled medicines', url: 'https://permitfortraveler.fda.moph.go.th/' },
  airQuality: { label: 'Thai PCD · air quality', url: 'https://pcdweb.pcd.go.th/air-quality/dashboard' },
  entry: { label: 'Official Thai e-Visa', url: 'https://www.thaievisa.go.th/' },
  tdac: { label: 'Official arrival card (TDAC)', url: 'https://tdac.immigration.go.th/arrival-card/' },
  weather: { label: 'Thai Meteorological Department', url: 'https://www.tmd.go.th/en' },
  tourism: { label: 'Tourism Authority of Thailand', url: 'https://www.tourismthailand.org/' },
  food: { label: 'TAT · regional Thai food', url: 'https://www.tourismthailand.org/Articles/explore-thai-taste-thai-foodie-map-2-0-en' },
  customs: { label: 'Thai government · temple etiquette', url: 'https://thailand.go.th/public/visit-thailand-detail/009_138' },
  massage: { label: 'UNESCO · Nuad Thai', url: 'https://ich.unesco.org/en/RL/nuad-thai-traditional-thai-massage-01384?RL=01384' },
  emergency: { label: 'Thai government · help numbers', url: 'https://thailand.go.th/issue-focus-detail/essential-tourist-assistance-contact-numbers-to-ensure-a-smooth-and-safe-journey' },
};

export const guideCities = [
  {
    id: 'bangkok', name: 'Bangkok', thai: 'กรุงเทพมหานคร', region: 'Central', mood: 'A little of everything',
    image: 'bangkok', alt: 'Tuk-tuks and neon signs on a Bangkok street at night',
    description: 'Riverside temples, neighbourhood markets and a city that always has another corner to discover.',
    tags: ['Food & culture', 'City walks'],
    experience: 'Make time for the riverside, a temple visit or a market wander, with a quiet café stop in between.',
    transport: 'Use BTS or MRT for journeys near stations; plan the last stretch separately. Leave extra time for road traffic.',
    note: 'Try one neighbourhood at a time, rather than crossing the whole city in a day.', source: 'bangkok',
  },
  {
    id: 'chiang-mai', name: 'Chiang Mai', thai: 'เชียงใหม่', region: 'North', mood: 'Make room for slow',
    image: 'chiang-mai', alt: 'Ornate golden temple architecture in Chiang Mai',
    description: 'Lanna heritage, handmade crafts and mountain landscapes, with plenty of reasons to linger.',
    tags: ['Craft & temples', 'Nature'],
    experience: 'Explore Old City temples, browse local crafts, or plan a separate day for the mountains around the city.',
    transport: 'Arrange a taxi or local transfer for longer journeys. Confirm the route and price before using a songthaew.',
    note: 'Check air quality before outdoor plans; seasonal haze can affect Chiang Mai.', source: 'chiangMai',
  },
  {
    id: 'phuket', name: 'Phuket', thai: 'ภูเก็ต', region: 'South', mood: 'Coast meets culture',
    image: 'phuket', alt: 'Yellow heritage clock-tower building in Phuket Old Town',
    description: 'An island of beach mornings, colourful Old Town streets and a distinctive mix of local traditions.',
    tags: ['Beach time', 'Old Town'],
    experience: 'Pair a gentle beach morning with an Old Town wander. Choose one area so the day feels unhurried.',
    transport: 'Beaches and Old Town are spread out. Arrange transfers and check the return journey before setting off.',
    note: 'Respect beach warning flags. A red flag means stay out of the water.', source: 'phuket',
  },
  {
    id: 'krabi', name: 'Krabi', thai: 'กระบี่', region: 'South', mood: 'A breath of fresh air',
    image: 'krabi', alt: 'Turquoise bay and forest-covered limestone cliffs in Krabi',
    description: 'Limestone cliffs, island horizons and seaside places to spend a little more time outside.',
    tags: ['Coastal nature', 'Island days'],
    experience: 'Enjoy the coastline around Ao Nang, or plan a boat trip to nearby beaches when conditions allow.',
    transport: 'Some beaches need a boat connection. Confirm departure points, life jackets and the last return service.',
    note: 'Keep island plans flexible: sea conditions can change the day’s route.', source: 'krabi',
  },
];

export const guideTopics = [
  {
    id: 'transport', icon: 'train', label: 'Transport', subtitle: 'Trains, local rides and journeys between places.',
    articles: [
      { title: 'Bangkok: start with rail', text: 'The BTS Skytrain and MRT are useful starting points for a city journey. Check the operator’s map, fare and last service; the networks have different ticketing arrangements.', sources: ['bts', 'mrt'] },
      { title: 'Taxis, tuk-tuks & local rides', text: 'For a metered taxi, ask for the meter. For a tuk-tuk or shared local ride, agree the fare and destination first. Keep your accommodation address available in Thai.', sources: ['taxi', 'transport'] },
      { title: 'Travelling between places', text: 'Compare trains, coaches and flights for your route, including the transfer at each end. Check current schedules directly. For boats, check conditions, wear a suitable life jacket and confirm the return journey.', sources: ['rail', 'transport', 'waterSafety'] },
    ],
  },
  {
    id: 'health', icon: 'cross', label: 'Healthcare', subtitle: 'Local medical services, personal medicines and everyday care.',
    articles: [
      { title: 'Finding medical care', text: 'For non-emergency care, contact a local clinic or hospital and ask about appointments, language support and fees. Mahidol University’s Thai Travel Clinic in Bangkok provides travel-health consultations for Thai and international travellers. For a medical emergency in Thailand, call 1669.', sources: ['health', 'emergency'] },
      { title: 'Insurance & medicines', text: 'Check your policy’s cover and assistance contacts before travelling. Keep personal medicines in their original packaging with the prescription. Check Thai FDA guidance for your medicine; controlled medicines may have additional requirements.', sources: ['medicines', 'controlledMedicines'] },
      { title: 'Planning a comfortable day', text: 'Plan shade and water breaks, use mosquito protection, and check local air quality before outdoor activities. For advice on vaccines or personal health needs, consult a qualified travel-health professional. Thailand’s Pollution Control Department publishes local air-quality information.', sources: ['health', 'airQuality'] },
    ],
  },
  {
    id: 'food', icon: 'bowl', label: 'Food', subtitle: 'Thai dishes, regional flavours and the ingredients behind them.',
    articles: [
      { title: 'Get to know Thai dishes', text: 'Start with a plate of pad Thai noodles, a bowl of tom yum or a curry built from a fragrant paste. Recipes change from one region and kitchen to another. Order a few different dishes to share, ask what makes the local version distinctive, and notice the herbs and ingredients you meet again at the market.', sources: ['food'] },
      { title: 'Markets & regional flavours', text: 'Explore fresh markets and ingredients such as lemongrass, galangal and turmeric. A market visit or cooking class can introduce the ingredients behind your meal. Follow your city’s local food traditions rather than expecting the same dishes everywhere.', sources: ['food', 'tourism'] },
      { title: 'Ordering for your preferences', text: 'Ask about spice levels, ingredients and preparation before ordering. Explain dietary preferences and carry a translated allergy message if needed. Check with the vendor or restaurant whether they can accommodate you rather than assuming a dish is suitable.', sources: ['tourism'] },
    ],
  },
  {
    id: 'travel', icon: 'bag', label: 'Travel', subtitle: 'Arrival, weather, everyday essentials and local customs.',
    articles: [
      { title: 'Before you arrive', text: 'Check entry and visa requirements for your passport and the official Thailand Digital Arrival Card requirements. Use official government services and recheck the rules close to departure.', sources: ['entry', 'tdac'] },
      { title: 'Weather shapes the day', text: 'Check the forecast for your destination rather than relying on one season for all of Thailand. Keep outdoor and island plans flexible, and follow local weather and marine warnings.', sources: ['weather'] },
      { title: 'Your everyday travel kit', text: 'The currency is Thai baht (THB). Carry some small notes, check payment and exchange fees, and save your accommodation address and useful contacts offline. Pack water, sun protection and a light rain layer.', sources: ['tourism'] },
      { title: 'A thoughtful temple visit', text: 'Follow the dress guidance at each site, cover shoulders and knees where required, and remove shoes when asked. Keep voices low and ask before photographing people or religious ceremonies.', sources: ['customs'] },
    ],
  },
];

export function selectGuideCities({ query = '', region = 'All' } = {}) {
  const words = String(query).trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  return guideCities.filter(city => {
    const text = [city.name, city.thai, city.region, city.mood, city.description, ...city.tags, cityJourneys[city.id]?.food.name, ...cityJourneys[city.id].bestFor, ...cityJourneys[city.id].highlights.map(item => item.title)].join(' ').toLocaleLowerCase();
    return (region === 'All' || city.region === region) && words.every(word => text.includes(word));
  });
}
