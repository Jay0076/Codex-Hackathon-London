import { escapeHTML as esc } from '../components/communityUI.js';
import { guideCities, guideTopics, guideSources, guideReviewedOn, selectGuideCities } from '../data/thailandGuide.js';
import { cityJourneys, guideEvents, guideInterests, recommendGuideEvents, readSavedGuideEvents, toggleSavedGuideEvent } from '../data/guideJourneys.js';
import { guidePhotos, cityPhotoSets, eventPhotoKeys, entryPhotoKeys } from '../data/guidePhotos.js';

const paths = {
  bookmark: '<path d="M6 3h12v18l-6-4-6 4Z"/>',
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5Z"/>',
  train: '<rect x="5" y="3" width="14" height="15" rx="4"/><path d="M5 11h14M9 3v8m6 5h.01M9 16h.01M8 21l2-3m6 3-2-3"/>',
  cross: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z"/>',
  bowl: '<path d="M3 12h18a9 9 0 0 1-18 0Zm5 9h8M7 3c-3 3 3 3 0 6m5-6c-3 3 3 3 0 6m5-6c-3 3 3 3 0 6"/>',
  bag: '<rect x="4" y="6" width="16" height="15" rx="3"/><path d="M9 6V3h6v3M9 10v7m6-7v7"/>',
  leaf: '<path d="M20 3C6 1 1 10 6 16s17 3 14-13ZM4 21 15 10"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  sound: '<path d="M3 10v4m4-7v10m5-14v18m5-14v10m4-7v4"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  phone: '<path d="m5 3 4 1 1 5-3 2a15 15 0 0 0 6 6l2-3 5 1 1 4c-1 5-9 1-13-3S0 4 5 3Z"/>',
  pin: '<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
};
const icon = name => `<svg class="tg-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
const sourceLink = key => `<a class="tg-source-link" href="${esc(guideSources[key].url)}" target="_blank" rel="noopener noreferrer">${esc(guideSources[key].label)} <span aria-hidden="true">↗</span><span class="tg-sr-only"> (opens in a new tab)</span></a>`;

function guideImage(key, { decorative = false, eager = false } = {}) {
  const photo = guidePhotos[key];
  return `<img src="${photo.src}" alt="${decorative ? '' : esc(photo.alt)}" width="960" height="640" loading="${eager ? 'eager' : 'lazy'}" decoding="async" />`;
}

function guideFigure(key, className = '', eager = false) {
  return `<figure class="tg-photo-figure ${className}">${guideImage(key, { eager })}<figcaption>${esc(guidePhotos[key].caption)}</figcaption></figure>`;
}

function cityHighlightPhoto(city, index) {
  const key = cityPhotoSets[city.id].highlights[index];
  return key ? guideFigure(key) : `<figure class="tg-photo-figure"><img src="/assets/guide/${city.image}.webp" alt="${esc(city.alt)}" width="600" height="400" loading="lazy" decoding="async" /><figcaption>${esc(city.name)}</figcaption></figure>`;
}

const cityState = { query: '', region: 'All' };
const cityPanels = {};
const eventState = { city: 'All', interest: 'All', savedOnly: false };
let guidePreferences = null;
const cityById = id => guideCities.find(city => city.id === id);
const eventIcon = category => ({ Food: 'bowl', Movement: 'sun', Mindfulness: 'sound', Wellness: 'leaf', Nature: 'compass' }[category]);
const entries = [
  { id: 'cities', icon: 'compass', title: 'Cities', description: 'Find your city, its character and your next event.', hint: '4 cities, 4 different rhythms' },
  { id: 'transport', icon: 'train', title: 'Transport', description: 'Know how to move around each place.', hint: 'Less transit, more Thailand' },
  { id: 'food', icon: 'bowl', title: 'Food', description: 'What to eat, where it belongs and how to make it.', hint: 'Taste the place' },
  { id: 'travel', icon: 'bag', title: 'Travel', description: 'Shape a trip that fits your pace.', hint: 'A little help planning' },
  { id: 'experiences', icon: 'leaf', title: 'Experiences', description: 'Cooking, yoga, Muay Thai, massage and kayaking.', hint: '8 curated events & experiences' },
  { id: 'health', icon: 'cross', title: 'Healthcare', description: 'Local care, personal medicines and useful numbers.', hint: 'Know where to turn' },
];

function quickHelp() {
  return `<aside class="tg-quick-help" aria-label="Useful numbers in Thailand"><span>${icon('phone')} In Thailand</span><a href="tel:1669"><strong>1669</strong><span>Medical</span></a><a href="tel:1155"><strong>1155</strong><span>Tourist Police</span></a><a href="tel:191"><strong>191</strong><span>Emergency</span></a></aside>`;
}

function editorialNote(keys = [], photos = false, urls = []) {
  const external = [...new Set(urls)].map(url => `<a class="tg-source-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(new URL(url).hostname.replace(/^www\./, ''))}<span aria-hidden="true">↗</span></a>`).join('');
  return `<footer class="tg-editorial-note"><details><summary>About this guide & sources</summary><div class="tg-credits">
    <p>Written as a WellDay introduction. City itineraries and recommendation reasons are editorial suggestions. Provider details were checked ${guideReviewedOn}; prices and schedules may change. No live availability or medical advice is provided.</p>
    <div>${[...new Set(keys)].map(sourceLink).join('')}${external}</div>
    ${photos ? `<p>Destination photographs: Unsplash · <a href="https://images.unsplash.com/photo-1508009603885-50cf7c579365" target="_blank" rel="noopener noreferrer">Bangkok</a> · <a href="https://unsplash.com/photos/brown-temple-during-daytime-onM72DaBLrA" target="_blank" rel="noopener noreferrer">Chiang Mai / Reiseuhu</a> · <a href="https://unsplash.com/photos/a-yellow-building-with-a-clock-on-the-top-of-it-W9GxDgMW60M" target="_blank" rel="noopener noreferrer">Phuket / set.sj</a> · <a href="https://unsplash.com/photos/gray-rocky-mountain-beside-body-of-water-during-daytime-xvJysije14M" target="_blank" rel="noopener noreferrer">Krabi / Chris Tweten</a> · <a href="https://unsplash.com/license" target="_blank" rel="noopener noreferrer">License</a>.</p>
      <p>Experience photographs are editorial illustrations and may show a different venue. Images are resized, compressed and cropped for the layout. Creative Commons photographs and their adapted crops remain under their linked licenses.</p>
      <ul class="tg-photo-credits">${Object.values(guidePhotos).map(photo => `<li><a href="${esc(photo.source)}" target="_blank" rel="noopener noreferrer">${esc(photo.caption)} / ${esc(photo.by)}</a> · <a href="${photo.licenseUrl}" target="_blank" rel="noopener noreferrer">${photo.license}</a></li>`).join('')}</ul>` : ''}
  </div></details></footer>`;
}

function pageFrame(content, { home = false, backHref = '#/guide', backLabel = 'Thailand Guide', scope = '', interest } = {}) {
  return `<div class="page-wrap thailand-guide ${home ? 'tg-home' : 'tg-detail-page'}" data-guide-scope="${esc(scope)}" ${interest ? `data-guide-initial-interest="${esc(interest)}"` : ''}>
    <div class="tg-topline">${home ? '<span class="tg-eyebrow">THE WELLDAY FIELD GUIDE</span>' : `<a class="tg-back-link" href="${esc(backHref)}">${icon('arrow')}${esc(backLabel)}</a>`}<a class="tg-help-link" href="#/guide/help">${icon('phone')}Useful numbers</a></div>
    ${content}<p class="tg-feedback" data-guide-status role="status" aria-live="polite"></p>
  </div>`;
}

function pageHeading(title, subtitle, eyebrow = 'THAILAND GUIDE') {
  return `<header class="tg-page-heading"><span class="tg-eyebrow">${eyebrow}</span><h1>${title}</h1><p>${subtitle}</p></header>`;
}

function renderHome() {
  const saved = readSavedGuideEvents();
  return pageFrame(`<header class="tg-hub-intro"><div><h1>Thailand <em>Guide.</em></h1><p>Get to know a place. Find something worth doing there.</p></div><img src="/assets/guide/krabi.webp" width="280" height="180" alt="Limestone cliffs along the Krabi coast" /></header>
    <h2 class="tg-menu-label" id="tg-entries-title">What would you like to explore?</h2>
    <nav class="tg-entry-grid" aria-labelledby="tg-entries-title">${entries.map(entry => `<a class="tg-entry tg-photo-entry" href="#/guide/${entry.id}">${guideImage(entryPhotoKeys[entry.id], { decorative: true })}<div class="tg-entry-copy"><h3>${entry.title}</h3><span class="tg-entry-description">${entry.description}</span></div><span class="tg-entry-arrow">${icon('arrow')}</span></a>`).join('')}</nav>
    ${saved.length ? `<a class="tg-saved-entry" href="#/guide/saved">${icon('bookmark')}Your saved events <strong>${saved.length}</strong>${icon('arrow')}</a>` : ''}
    ${quickHelp()}${editorialNote(['emergency'], true)}`, { home: true });
}

function renderCityCard(city, visible) {
  const journey = cityJourneys[city.id];
  return `<article class="tg-city" data-guide-city="${city.id}" ${visible ? '' : 'hidden'}>
    <a class="tg-city-photo" href="#/guide/${city.id}" aria-label="Explore ${city.name}"><img src="/assets/guide/${city.image}.webp" alt="${esc(city.alt)}" width="600" height="400" loading="lazy" decoding="async" /><span class="tg-region">${city.region} Thailand</span></a>
    <div class="tg-city-body"><div class="tg-city-title"><h2><a href="#/guide/${city.id}">${city.name}</a></h2><span lang="th">${city.thai}</span></div><span class="tg-city-mood">${journey.tagline}</span>
    <p>${journey.highlights.map(item => item.title).join(' · ')}</p><div class="tg-tags">${journey.bestFor.slice(0,2).map(tag => `<span>${tag}</span>`).join('')}</div>
    <a class="tg-city-more" href="#/guide/${city.id}">Discover ${city.name}<span>${recommendGuideEvents({cityId:city.id}).length} events ${icon('arrow')}</span></a></div>
  </article>`;
}

function renderCities() {
  const visible = new Set(selectGuideCities(cityState).map(city => city.id));
  return pageFrame(`${pageHeading('Find your kind of <em>Thailand.</em>', 'Four places with different personalities. Start with what you enjoy, then build a day around it.', 'CITIES')}
    <div class="tg-city-controls"><div class="tg-region-filters" role="group" aria-label="Filter destinations by region">${['All', 'Central', 'North', 'South'].map(region => `<button type="button" data-guide-region="${region}" aria-pressed="${cityState.region === region}" class="${cityState.region === region ? 'is-active' : ''}">${region === 'All' ? 'All places' : region}</button>`).join('')}</div><label class="tg-search">${icon('search')}<span class="tg-sr-only">Search cities, interests or local food</span><input type="search" data-guide-search value="${esc(cityState.query)}" placeholder="Try a city, nature or khao soi…" autocomplete="off" /></label></div>
    <p class="tg-result-count" data-guide-count role="status" aria-live="polite">${visible.size} places to explore</p>
    <div class="tg-city-grid tg-city-discovery" data-guide-cities ${visible.size ? '' : 'hidden'}>${guideCities.map(city => renderCityCard(city, visible.has(city.id))).join('')}</div>
    <div class="tg-no-results" data-guide-empty ${visible.size ? 'hidden' : ''}>${icon('compass')}<h2>A different direction?</h2><p>Try a city name, a food or another region.</p><button type="button" data-guide-reset>Show all cities ${icon('arrow')}</button></div>
    ${editorialNote(guideCities.map(city => city.source), true)}`);
}

function saveButton(event) {
  const saved = readSavedGuideEvents().includes(event.id);
  return `<button type="button" class="tg-save-button ${saved ? 'is-saved' : ''}" data-guide-save="${event.id}" aria-pressed="${saved}" aria-label="${saved ? 'Remove' : 'Save'} ${esc(event.title)}">${icon('bookmark')}<span>${saved ? 'Saved' : 'Save'}</span></button>`;
}

function renderEventCard(event, { compact = false, hidden = false } = {}) {
  const city = cityById(event.cityId);
  const matched = guidePreferences?.interests?.find(value => event.tags.some(tag => tag.toLowerCase() === String(value).toLowerCase()));
  const reasonLabel = guidePreferences?.intensity === 'gentle' && event.pace === 'high' ? 'A higher-energy option' : matched ? `Matches your ${esc(matched.toLowerCase())} interest` : 'Why we picked it';
  return `<article class="tg-event-card ${compact ? 'is-compact' : ''}" data-guide-event-card="${event.id}" ${hidden ? 'hidden' : ''}>
    <a class="tg-event-photo" href="#/guide/event-${event.id}" aria-label="View ${esc(event.title)}">${guideImage(eventPhotoKeys[event.id])}<span>Illustrative photo</span></a>
    <div class="tg-event-body">
    <div class="tg-event-top"><span class="tg-event-kind">${icon(eventIcon(event.category))}${event.category}${event.pace==='high'?' · High energy':''}</span><span>${city.name}</span></div>
    <h3><a href="#/guide/event-${event.id}">${event.title}</a></h3><p class="tg-event-provider">${event.provider}</p>
    <p class="tg-event-summary">${event.description}</p><p class="tg-event-why"><strong>${reasonLabel}</strong>${event.why}</p>
    <div class="tg-event-facts"><span>${event.duration}</span><strong>${event.price}</strong></div>
    <div class="tg-event-actions"><a class="tg-event-link" href="#/guide/event-${event.id}" data-guide-event-link="${event.id}">Event details ${icon('arrow')}</a>${saveButton(event)}</div></div>
  </article>`;
}

function eventFilters({ city = false } = {}) {
  return `<div class="tg-event-controls">${city ? `<label class="tg-select-label">City<select data-guide-event-city>${['All', ...guideCities.map(item=>item.id)].map(id => `<option value="${id}" ${eventState.city === id ? 'selected' : ''}>${id === 'All' ? 'All cities' : cityById(id).name}</option>`).join('')}</select></label>` : ''}
    <div class="tg-interest-filters" role="group" aria-label="Event interests">${guideInterests.map(interest => `<button type="button" data-guide-interest="${interest}" aria-pressed="${interest === eventState.interest}" class="${interest === eventState.interest ? 'is-active' : ''}">${interest}</button>`).join('')}</div>
    <button class="tg-saved-filter" type="button" data-guide-saved-filter aria-pressed="${eventState.savedOnly}">${icon('bookmark')}Saved only</button></div>`;
}

function eventList(cityId = '') {
  const savedIds = readSavedGuideEvents();
  const visible = new Set(recommendGuideEvents({cityId: cityId || eventState.city, interest:eventState.interest, preferences:guidePreferences, savedOnly:eventState.savedOnly, savedIds}).map(event=>event.id));
  const events = recommendGuideEvents({cityId, preferences:guidePreferences});
  return `${eventFilters({city:!cityId})}<p class="tg-result-count" data-guide-event-count role="status" aria-live="polite">${visible.size} matching events & experiences</p>
    <div class="tg-events-grid" data-guide-events>${events.map(event=>renderEventCard(event,{hidden:!visible.has(event.id)})).join('')}</div>
    <div class="tg-no-results" data-guide-event-empty ${visible.size ? 'hidden' : ''}><h3>${eventState.savedOnly ? 'Your next good day starts here.' : 'Try another kind of day.'}</h3><p>Explore all interests${cityId ? ' in this city' : ' and cities'}, or save an event that catches your eye.</p><button type="button" data-guide-event-reset>Show all events ${icon('arrow')}</button></div>`;
}

function renderCityDetail(city) {
  const journey = cityJourneys[city.id];
  const panel = cityPanels[city.id] || 'discover';
  const picks = recommendGuideEvents({cityId:city.id, preferences:guidePreferences});
  const panelButton = (id,label) => `<button type="button" data-guide-city-tab="${id}" data-city="${city.id}" aria-pressed="${panel===id}" aria-controls="tg-city-${id}" class="${panel===id ? 'is-active' : ''}">${label}</button>`;
  return pageFrame(`<header class="tg-city-hero"><img src="/assets/guide/${city.image}.webp" alt="${esc(city.alt)}" width="600" height="400" /><div>
    <span class="tg-eyebrow">${city.region.toUpperCase()} THAILAND · <span lang="th">${city.thai}</span></span><h1>${city.name}</h1><p class="tg-city-tagline">${journey.tagline}</p><div class="tg-tags">${journey.bestFor.map(tag=>`<span>${tag}</span>`).join('')}</div><p class="tg-stay-note">${journey.stay}</p>
    <button type="button" class="tg-city-event-callout" data-guide-city-tab="events" data-city="${city.id}">${picks.length} events picked for this city ${icon('arrow')}</button>
    </div></header>
    <nav class="tg-city-tabs" aria-label="City guide sections">${panelButton('discover','Discover')}${panelButton('plan','Plan your time')}${panelButton('events',`Events (${picks.length})`)}</nav>
    <section id="tg-city-discover" class="tg-city-panel" data-guide-city-panel="discover" ${panel==='discover'?'':'hidden'}>
      <div class="tg-city-editorial"><div><h2>What makes ${city.name} different?</h2><p class="tg-city-introduction">${journey.introduction}</p>
      <div class="tg-highlights">${journey.highlights.map((item,index)=>`<article>${cityHighlightPhoto(city,index)}<div><h3>${item.title}</h3><p>${item.text}</p></div></article>`).join('')}</div>
      <div class="tg-local-food">${guideFigure(cityPhotoSets[city.id].food)}<div><span class="tg-eyebrow">EAT SOMETHING OF THIS PLACE</span><h3>${journey.food.name}</h3><p>${journey.food.text}</p><a href="#/guide/food">Get to know Thai food ${icon('arrow')}</a></div></div></div>
      <aside class="tg-city-picks"><span class="tg-eyebrow">MAKE THE INTRODUCTION A REAL DAY</span><h2>Start with an event.</h2>${picks.map(event=>renderEventCard(event,{compact:true})).join('')}</aside></div>
    </section>
    <section id="tg-city-plan" class="tg-city-panel" data-guide-city-panel="plan" ${panel==='plan'?'':'hidden'}><div class="tg-plan-layout"><section><h2>Our suggested rhythm</h2><p class="tg-section-copy">An editorial starting point. Adjust the pace and confirm your event before fixing the rest of the day.</p><ol class="tg-day-plan">${journey.day.map(stop=>`<li><span>${stop.time}</span><div><h3>${stop.title}</h3><p>${stop.text}</p></div></li>`).join('')}</ol></section><aside><h2>Choose your base</h2>${journey.areas.map(area=>`<article class="tg-area"><h3>${area.name}</h3><p>${area.reason}</p></article>`).join('')}<p class="tg-city-tip">${icon('compass')}<span>${journey.practical}</span></p><button type="button" class="tg-primary" data-guide-city-tab="events" data-city="${city.id}">Choose your event ${icon('arrow')}</button></aside></div></section>
    <section id="tg-city-events" class="tg-city-panel" data-guide-city-panel="events" ${panel==='events'?'':'hidden'}><h2>A good day in ${city.name}</h2><p class="tg-section-copy">Real provider-listed regular classes and experiences. Read the details here, then confirm a date with the host.</p>${eventList(city.id)}</section>
    ${editorialNote([city.source],true,[...journey.sourceUrls,...picks.flatMap(event=>event.sourceUrls)])}`,{backHref:'#/guide/cities',backLabel:'All cities',scope:city.id});
}

function renderTopic(topic) {
  const sources = topic.articles.flatMap(article=>article.sources);
  let introduction = '';
  if (topic.id === 'food') introduction = `<section class="tg-food-regions" aria-label="What to eat by city">${guideCities.map(city=>`<article>${guideFigure(cityPhotoSets[city.id].food)}<div class="tg-visual-card-copy"><span class="tg-eyebrow">${city.name}</span><h2>${cityJourneys[city.id].food.name}</h2><p>${cityJourneys[city.id].food.text}</p><a href="#/guide/${city.id}">Explore this city ${icon('arrow')}</a></div></article>`).join('')}</section><a class="tg-primary tg-topic-cta" href="#/guide/experiences-food">Find a Thai cooking event ${icon('arrow')}</a>`;
  if (topic.id === 'transport') introduction = `${guideFigure('skytrain','tg-topic-photo',true)}<section class="tg-transport-cities" aria-label="Transport by city">${guideCities.map(city=>`<article><h2>${city.name}</h2><p>${city.transport}</p><a href="#/guide/${city.id}">Plan a day here ${icon('arrow')}</a></article>`).join('')}</section>`;
  if (topic.id === 'travel') introduction = `<section class="tg-trip-ideas" aria-label="Trip ideas"><article>${guideFigure('doi-suthep')}<div class="tg-visual-card-copy"><span class="tg-eyebrow">FOOD + NORTHERN CULTURE</span><h2>Bangkok & Chiang Mai</h2><p>Pair riverside Bangkok and street-food evenings with the north’s temples, cooking and quieter city days.</p></div></article><article>${guideFigure('ao-thalane')}<div class="tg-visual-card-copy"><span class="tg-eyebrow">CITY + COASTAL NATURE</span><h2>Bangkok & Krabi</h2><p>Start with a city introduction, then leave space for mangroves, a boat outing and a slower coastal base.</p></div></article><article>${guideFigure('phuket-beach')}<div class="tg-visual-card-copy"><span class="tg-eyebrow">ONE ISLAND, DIFFERENT DAYS</span><h2>A Phuket base</h2><p>Choose one base and alternate beach time, a local cooking session and a beginner workout. Build around transfer times.</p></div></article></section>`;
  if (topic.id === 'health') introduction = guideFigure('healthcare','tg-topic-photo tg-health-photo',true);
  return pageFrame(`${pageHeading(topic.label,topic.subtitle)}${topic.id==='health'?quickHelp():''}${introduction}<section class="tg-reading" aria-label="${topic.label}">${topic.articles.map((article,index)=>`<details class="tg-article" ${index===0?'open':''}><summary><span class="tg-article-number">0${index+1}</span><h2>${article.title}</h2>${icon('chevron')}</summary><div><p>${article.text}</p></div></details>`).join('')}</section>${editorialNote(sources,true)}`);
}

function renderExperiences({foodOnly=false,savedOnly=false}={}) {
  if (foodOnly) { eventState.interest='Food'; eventState.savedOnly=false; eventState.city='All'; }
  if (savedOnly) { eventState.savedOnly=true; eventState.interest='All'; eventState.city='All'; }
  return pageFrame(`${pageHeading(savedOnly?'Your saved <em>days.</em>':'Something worth <em>doing.</em>', 'Meet a place through its people, food and traditions. Find an event, understand why it fits, and save it for your trip.', 'EVENTS & EXPERIENCES')}
    <div class="tg-events-intro"><strong>Find your next good day.</strong><p>Cook at a farm in Chiang Mai. Learn Muay Thai in Phuket. Paddle Krabi’s mangroves. Each pick below explains what you will do, what it costs and why we chose it.</p></div>
    ${eventList()}<p class="tg-schedule-note">Regular programmes, not live ticket inventory. Final dates, prices and places are confirmed by the provider.</p>${editorialNote([],true,guideEvents.flatMap(event=>event.sourceUrls))}`,{interest:foodOnly?'Food':undefined});
}

function renderGuideEvent(event) {
  const city=cityById(event.cityId);
  return pageFrame(`<header class="tg-event-hero">${guideFigure(eventPhotoKeys[event.id],'',true)}<div>${pageHeading(event.title,event.provider,`${city.name.toUpperCase()} · ${event.category.toUpperCase()}`)}<p class="tg-image-context">Experience inspiration · photographs may show a different venue.</p></div></header>
    <div class="tg-event-detail-layout"><article><p class="tg-event-lede">${event.description}</p><section class="tg-detail-why"><span class="tg-eyebrow">WHY WE RECOMMEND IT</span><p>${event.why}</p></section>
    <h2>What your time here looks like</h2><ol class="tg-what-to-expect">${event.expect.map(text=>`<li>${text}</li>`).join('')}</ol><h2>Before you go</h2><p>${event.prepare}</p><h2>Where to meet</h2><p>${event.meeting}</p></article>
    <aside class="tg-event-booking"><span class="tg-event-kind">${icon(eventIcon(event.category))}${event.category} · Regular experience</span><dl><div><dt>Where</dt><dd>${event.place}</dd></div><div><dt>Pace</dt><dd>${event.pace==='high'?'High energy · beginner technique':event.pace==='moderate'?'Active outdoor experience':'Gentle pace'}</dd></div><div><dt>Time to allow</dt><dd>${event.duration}</dd></div><div><dt>Provider’s listed price</dt><dd>${event.price}</dd></div><div><dt>Programme</dt><dd>${event.schedule}</dd></div></dl><p>${event.booking}</p><div class="tg-event-detail-actions">${saveButton(event)}<a class="tg-provider-action" href="${esc(event.bookingUrl)}" target="_blank" rel="noopener noreferrer">${event.bookingLabel}<span aria-hidden="true">↗</span><span class="tg-sr-only"> (opens the provider’s website)</span></a></div><small>Saving makes a shortlist on this device; it does not reserve a place. Provider information checked ${guideReviewedOn}.</small></aside></div>
    <a class="tg-related-single" href="#/guide/${city.id}">More of ${city.name} ${icon('arrow')}</a>${editorialNote([],true,event.sourceUrls)}`,{backHref:`#/guide/${city.id}`,backLabel:`Back to ${city.name}`,scope:event.cityId});
}

function renderHelp() {
  return pageFrame(`${pageHeading('Useful <em>numbers.</em>','For calls made while you’re in Thailand.')}<div class="tg-help-numbers"><a href="tel:1669"><span>Medical emergency</span><strong>1669</strong><span>Call for an ambulance ${icon('phone')}</span></a><a href="tel:1155"><span>Tourist Police</span><strong>1155</strong><span>Tourist assistance ${icon('phone')}</span></a><a href="tel:191"><span>General emergency</span><strong>191</strong><span>Police emergency ${icon('phone')}</span></a></div>${editorialNote(['emergency'])}`);
}

export function renderGuidePage(id,{preferences=null}={}) {
  guidePreferences=preferences;
  if (!id) return renderHome();
  if (id==='cities') return renderCities();
  if (id==='culture') id='food';
  if (['wellbeing','experiences','experiences-food','saved'].includes(id)) return renderExperiences({foodOnly:id==='experiences-food',savedOnly:id==='saved'});
  if (id==='help') return renderHelp();
  const event=id.startsWith('event-') && guideEvents.find(item=>`event-${item.id}`===id);
  if (event) return renderGuideEvent(event);
  const city=cityById(id);
  if (city) return renderCityDetail(city);
  const topic=guideTopics.find(item=>item.id===id);
  if (topic) return renderTopic(topic);
  return pageFrame(`${pageHeading('Let’s find your <em>way.</em>','This guide page could not be found.')}<a class="tg-primary" href="#/guide">Back to Thailand Guide ${icon('arrow')}</a>`);
}

export function bindGuidePage(root) {
  const page=root.querySelector('.thailand-guide');
  if (!page) return;
  const controller=new AbortController();
  const options={signal:controller.signal};
  const status=page.querySelector('[data-guide-status]');
  const cityInput=page.querySelector('[data-guide-search]');
  const scope=page.dataset.guideScope;
  const citySelect=page.querySelector('[data-guide-event-city]');
  if(page.dataset.guideInitialInterest) eventState.interest=page.dataset.guideInitialInterest;

  function updateCities() {
    cityState.query=cityInput.value;
    const visible=new Set(selectGuideCities(cityState).map(city=>city.id));
    page.querySelectorAll('[data-guide-city]').forEach(card=>{card.hidden=!visible.has(card.dataset.guideCity);});
    page.querySelector('[data-guide-count]').textContent=`${visible.size} ${visible.size===1?'place':'places'} to explore`;
    page.querySelector('[data-guide-empty]').hidden=visible.size>0;
    page.querySelector('[data-guide-cities]').hidden=visible.size===0;
    page.querySelectorAll('[data-guide-region]').forEach(button=>{const active=button.dataset.guideRegion===cityState.region;button.setAttribute('aria-pressed',String(active));button.classList.toggle('is-active',active);});
  }
  function updateEvents() {
    const container=page.querySelector('[data-guide-events]');
    if(!container) return;
    const events=recommendGuideEvents({cityId:scope||eventState.city,interest:eventState.interest,preferences:guidePreferences,savedOnly:eventState.savedOnly,savedIds:readSavedGuideEvents()});
    const visible=new Set(events.map(event=>event.id));
    container.querySelectorAll('[data-guide-event-card]').forEach(card=>{card.hidden=!visible.has(card.dataset.guideEventCard);});
    page.querySelector('[data-guide-event-count]').textContent=`${events.length} matching events & experiences`;
    page.querySelector('[data-guide-event-empty]').hidden=events.length>0;
    page.querySelectorAll('[data-guide-interest]').forEach(button=>{const active=button.dataset.guideInterest===eventState.interest;button.setAttribute('aria-pressed',String(active));button.classList.toggle('is-active',active);});
    page.querySelector('[data-guide-saved-filter]')?.setAttribute('aria-pressed',String(eventState.savedOnly));
  }
  function switchPanel(button) {
    const panel=button.dataset.guideCityTab;
    cityPanels[button.dataset.city]=panel;
    page.querySelectorAll('[data-guide-city-panel]').forEach(section=>{section.hidden=section.dataset.guideCityPanel!==panel;});
    page.querySelectorAll('.tg-city-tabs [data-guide-city-tab]').forEach(tab=>{const active=tab.dataset.guideCityTab===panel;tab.setAttribute('aria-pressed',String(active));tab.classList.toggle('is-active',active);});
    status.textContent=`Showing ${panel==='discover'?'the city introduction':panel==='plan'?'the suggested plan':'recommended events'}.`;
    updateEvents();
  }
  cityInput?.addEventListener('input',updateCities,options);
  citySelect?.addEventListener('change',()=>{eventState.city=citySelect.value;updateEvents();},options);
  page.addEventListener('click',event=>{
    const filter=event.target.closest('[data-guide-region]');
    if(filter){cityState.region=filter.dataset.guideRegion;updateCities();}
    if(event.target.closest('[data-guide-reset]')){cityState.region='All';cityInput.value='';updateCities();cityInput.focus();}
    const tab=event.target.closest('[data-guide-city-tab]');
    if(tab) switchPanel(tab);
    const interest=event.target.closest('[data-guide-interest]');
    if(interest){eventState.interest=interest.dataset.guideInterest;updateEvents();}
    if(event.target.closest('[data-guide-saved-filter]')){eventState.savedOnly=!eventState.savedOnly;updateEvents();}
    if(event.target.closest('[data-guide-event-reset]')){eventState.interest='All';eventState.savedOnly=false;eventState.city='All';if(citySelect)citySelect.value='All';updateEvents();}
    const save=event.target.closest('[data-guide-save]');
    if(save){
      try{
        const ids=toggleSavedGuideEvent(save.dataset.guideSave);
        const saved=ids.includes(save.dataset.guideSave);
        const record=guideEvents.find(item=>item.id===save.dataset.guideSave);
        page.querySelectorAll('[data-guide-save]').forEach(button=>{const active=ids.includes(button.dataset.guideSave);button.classList.toggle('is-saved',active);button.setAttribute('aria-pressed',String(active));const item=guideEvents.find(value=>value.id===button.dataset.guideSave);button.setAttribute('aria-label',`${active?'Remove':'Save'} ${item.title}`);button.querySelector('span').textContent=active?'Saved':'Save';});
        status.textContent=`${record.title} ${saved?'saved to':'removed from'} your plans. ${ids.length} saved ${ids.length===1?'event':'events'}.`;
        updateEvents();
        if (save.closest('[data-guide-event-card]')?.hidden) page.querySelector('[data-guide-saved-filter]')?.focus({preventScroll:true});
      }catch(error){status.textContent=error.message;}
    }
  },options);
  return ()=>controller.abort();
}
