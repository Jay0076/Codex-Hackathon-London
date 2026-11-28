import { explore } from '../../data/explore.mjs';
import { createGuestButton, registerGuestActivities } from '../components/activityGuests.js';

const markup = `<h2>Bangkok activity calendar</h2><p>Browse wellness events, classes and seminars in Thailand.</p><div class="toolbar"><div class="tabs"><button id="calendarBtn">Calendar</button><button id="listBtn">Activity list</button></div><select id="category" aria-label="Filter by category"><option value="">All categories</option></select></div><p id="categoryInfo" aria-live="polite" hidden></p><div class="layout" id="calendar"><section class="panel"><div class="month"><h2 id="month"></h2><button id="prev" aria-label="Previous month">‹</button><button id="next" aria-label="Next month">›</button></div><div class="grid" id="grid"></div></section><aside class="panel"><h2 id="dateLabel"></h2><p id="count"></p><div id="agenda"></div></aside></div><h2 id="packageHeading" hidden style="margin-bottom:14px">Medical &amp; Healthcare packages</h2><section id="catalog" hidden></section>`;
let records;
async function loadActivities() {
  const response = await fetch('/data/activities.json');
  if (!response.ok) throw new Error('Catalogue unavailable');
  return (await response.json()).filter(activity => activity.city === 'Bangkok');
}
class BangkokCalendar extends HTMLElement {
  async connectedCallback() {
    try {
      records ??= loadActivities();
      const activities = await records;
      if (!this.isConnected) return;
      registerGuestActivities(activities);
      this.innerHTML = markup;
      renderCalendar(this, activities);
    } catch {
      records = undefined;
      this.textContent = 'The Bangkok activities could not be loaded. Refresh to try again.';
    }
  }
}
export function renderCalendar(host, all) {
  const $=id=>host.querySelector("#" + id);
  let day=new Date(),list=true;
  function element(tag,text,cls){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e}
  const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  const listOnly = new Set(['Medical & Healthcare', 'Spa & Therapies', 'Fitness']);
  const baht = new Intl.NumberFormat('en-GB', {style:'currency', currency:'THB', currencyDisplay:'narrowSymbol', maximumFractionDigits:0});
  function activityPhoto(activity) {
    if (!activity.posterUrl) return document.createDocumentFragment();
    const image = document.createElement('img');
    image.className = 'activity-photo';
    image.src = activity.posterUrl;
    image.onerror = () => image.remove();
    image.alt = activity.posterAlt || activity.title;
    image.loading = 'lazy';
    return image;
  }
  function card(activity) {
    const row = element('article', '', 'card');
    const content = element(activity.websiteUrl ? 'a' : 'div', '', 'activity-content');
    if (activity.websiteUrl) {
      content.href = activity.websiteUrl;
      content.target = '_blank';
      content.rel = 'noopener noreferrer';
      content.setAttribute('aria-label', activity.title + ' (opens in a new tab)');
    }
    content.append(activityPhoto(activity), element('h3', activity.title));
    const timing = activity.startDate
      ? [activity.startDate, activity.startTime, activity.startTime && activity.timeZone].filter(Boolean).join(' ')
      : activity.schedule === 'recurring' ? 'Recurring class' : activity.schedule;
    const details = [timing, activity.place, activity.city, activity.description, ...activity.interestTags];
    content.append(element('p', details.filter(Boolean).join(' · ')));
    if (activity.priceTHB != null) {
      const price = (activity.priceQualifier === 'from' ? 'From ' : '') + baht.format(activity.priceTHB);
      content.append(element('strong', price, 'package-price'));
    }
    row.append(content);
    if (activity.format !== 'Appointment') row.append(createGuestButton(activity));
    return row;
  }
  function focusUpcoming() {
    const today = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Asia/Bangkok'}).format(new Date());
    const dated = explore(all, {category: $('category').value, sort: 'soon'})
      .filter(a => !listOnly.has(a.category) && a.startDate);
    const upcoming = dated.find(a => (a.endDate || a.startDate) >= today);
    const date = upcoming && upcoming.startDate > today ? upcoming.startDate : today;
    day = new Date(date + 'T12:00:00');
  }
  function render(){
    const category = $('category').value;
    const rows = explore(all, {category, sort: 'soon'});
    const onlyList = listOnly.has(category);
    const showList = onlyList || list;
    const calendarRows = rows.filter(a => !listOnly.has(a.category));
    const catalogRows = showList ? rows : calendarRows.filter(a => !a.startDate);
    const descriptions = {
      'Medical & Healthcare': 'Hospital packages, health screenings, medical check-ups and specialist consultations.',
      Fitness: 'Gym memberships, personal training, yoga, Pilates and fitness classes.'
    };
    $('categoryInfo').textContent = descriptions[category] || '';
    $('categoryInfo').hidden = !descriptions[category];
    $('calendarBtn').hidden = onlyList;
    $('calendarBtn').className = showList ? '' : 'active';
    $('listBtn').className = showList ? 'active' : '';
    $('calendar').hidden = showList;
    $('catalog').hidden = !catalogRows.length;
    $('catalog').classList.toggle('packages', onlyList);
    $('catalog').replaceChildren(...catalogRows.map(card));
    const heading = showList ? (onlyList ? category : '') : 'By appointment or without a confirmed date';
    $('packageHeading').textContent = heading;
    $('packageHeading').hidden = !heading || !catalogRows.length;
    if (showList) return;
    $('month').textContent = day.toLocaleString('en-GB', {month:'long', year:'numeric'});
    const grid=$('grid');grid.replaceChildren(...['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>element('div',d,'weekday')));
   const y=day.getFullYear(),m=day.getMonth(),offset=(new Date(y,m,1).getDay()+6)%7;
   for(let i=0;i<offset;i++)grid.append(element('div','','blank'));
   for(let i=1;i<=new Date(y,m+1,0).getDate();i++){const d=new Date(y,m,i),events=explore(calendarRows,{date:iso(d)}),b=element('button',String(i),'day'+(i===day.getDate()?' chosen':''));if(events.length)b.append(element('span',events[0].title,'chip'));if(events.length>1)b.append(element('small','+'+(events.length-1)));b.onclick=()=>{day=d;render()};grid.append(b)}
   const selected=explore(calendarRows,{date:iso(day),sort:'soon'});$('dateLabel').textContent=day.toLocaleString('en-GB',{weekday:'short',day:'numeric',month:'long'});$('count').textContent=selected.length+' scheduled '+(selected.length===1?'activity':'activities');$('agenda').replaceChildren(...selected.map(card));
  }
  for(const c of ['Mental Health','Medical & Healthcare','Wellness Events','Spa & Therapies','Fitness','Health events & Seminars'])$('category').add(new Option(c,c));
  $('category').onchange=()=>{focusUpcoming();render()};$('calendarBtn').onclick=()=>{list=false;focusUpcoming();render()};$('listBtn').onclick=()=>{list=true;render()};
  for(const [id,n] of [['prev',-1],['next',1]])$(id).onclick=()=>{day=new Date(day.getFullYear(),day.getMonth()+n,1);render()};render();
}
customElements.define('bangkok-calendar', BangkokCalendar);
