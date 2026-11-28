import { explore } from '../../data/explore.mjs';
import { createGuestButton, registerGuestActivities } from '../components/activityGuests.js';

const markup = `<p>Browse wellness events, classes and seminars in Thailand.</p><div class="toolbar"><div class="tabs"><button id="calendarBtn">Calendar</button><button id="listBtn">Activity list</button></div><select id="category" aria-label="Filter by category"><option value="">All categories</option></select></div><p id="categoryInfo" aria-live="polite" hidden></p><div class="layout" id="calendar"><section class="panel"><div class="month"><h2 id="month"></h2><button id="prev" aria-label="Previous month">‹</button><button id="next" aria-label="Next month">›</button></div><label class="month" id="datePicker">Activity dates <select id="activityDate"></select></label><div class="grid" id="grid"></div></section><aside class="panel"><h2 id="dateLabel"></h2><p id="count"></p><div id="agenda"></div></aside></div><h2 id="packageHeading" hidden style="margin-bottom:14px">Medical &amp; Healthcare packages</h2><section id="catalog" hidden></section>`;
let records;
async function loadActivities() {
  const response = await fetch('/data/activities.json');
  if (!response.ok) throw new Error('Catalogue unavailable');
  return response.json();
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
  const descriptions = {
  "Health & Medical Wellness": "Understanding obesity, health risks, prevention and personalised care.",
  "Nutrition & Healthy Eating": "Developing healthier eating habits, nutritional knowledge and practical food skills.",
  "Fitness & Physical Wellness": "Encouraging physical activity, mobility and confidence in movement.",
  "Mental & Emotional Wellness": "Addressing behavioural change, emotional wellbeing and psychological barriers to sustainable health.",
  "Social & Community Wellness": "Creating opportunities for social connection, shared learning and collective participation."
};
  const listOnly = new Set(['Health & Medical Wellness', 'Fitness & Physical Wellness']);
  function categoryRows() {
    const category = $('category').value;
    return all.filter(activity => !category || Object.hasOwn(activity.facets, category));
  }
  const baht = new Intl.NumberFormat('en-GB', {style:'currency', currency:'THB', currencyDisplay:'narrowSymbol', maximumFractionDigits:0});
  const displayDate = new Intl.DateTimeFormat('en-GB', {day:'numeric', month:'short', year:'numeric', timeZone:'UTC'});
  function dateLabel(activity) {
    const start = new Date(activity.startDate + 'T12:00:00Z');
    return activity.endDate && activity.endDate !== activity.startDate
      ? displayDate.formatRange(start, new Date(activity.endDate + 'T12:00:00Z'))
      : displayDate.format(start);
  }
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
      ? [dateLabel(activity), activity.startTime, activity.startTime && activity.timeZone].filter(Boolean).join(' ')
      : activity.schedule === 'recurring' ? 'Recurring class' : activity.schedule;
    const category = $('category').value;
    const organizer = activity.categoryOrganizers?.[category] || activity.organizer;
    const details = [timing, organizer, activity.city, activity.facets[category] || activity.description];
    content.append(element('p', details.filter(Boolean).join(' · ')));
    if (activity.priceTHB != null) {
      const price = (activity.priceQualifier === 'from' ? 'From ' : '') + baht.format(activity.priceTHB);
      content.append(element('strong', price, 'package-price'));
    }
    row.append(content);
    if (activity.startDate && (activity.endDate || activity.startDate) >= iso(new Date())) row.append(createGuestButton(activity));
    return row;
  }
  function focusUpcoming() {
    const today = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Asia/Bangkok'}).format(new Date());
    const dated = explore(categoryRows(), {sort: 'soon'})
      .filter(a => a.startDate);
    const upcoming = dated.find(a => (a.endDate || a.startDate) >= today);
    const date = upcoming ? (upcoming.startDate > today ? upcoming.startDate : today) : (dated.at(-1)?.startDate || today);
    day = new Date(date + 'T12:00:00');
  }
  function render(){
    const category = $('category').value;
    const rows = explore(categoryRows(), {sort: 'soon'});
    const onlyList = listOnly.has(category);
    const showList = onlyList || list;
    const calendarRows = rows;
    const catalogRows = showList ? rows : calendarRows.filter(a => !a.startDate);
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
    const dated = rows.filter(activity => activity.startDate);
    $('datePicker').hidden = dated.length === 0;
    const picker = $('activityDate');
    picker.replaceChildren(new Option('Choose an activity', ''), ...dated.map(activity =>
      new Option(dateLabel(activity) + ' · ' + activity.title, activity.id)));
    picker.value = dated.find(activity => activity.startDate <= iso(day) &&
      (activity.endDate || activity.startDate) >= iso(day))?.id || '';
    picker.onchange = () => {
      const activity = dated.find(item => item.id === picker.value);
      if (activity) { day = new Date(activity.startDate + 'T12:00:00'); render(); }
    };
    $('month').textContent = day.toLocaleString('en-GB', {month:'long', year:'numeric'});
    const grid=$('grid');grid.replaceChildren(...['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>element('div',d,'weekday')));
   const y=day.getFullYear(),m=day.getMonth(),offset=(new Date(y,m,1).getDay()+6)%7;
   for(let i=0;i<offset;i++)grid.append(element('div','','blank'));
   for(let i=1;i<=new Date(y,m+1,0).getDate();i++){const d=new Date(y,m,i),events=explore(calendarRows,{date:iso(d)}),b=element('button',String(i),'day'+(i===day.getDate()?' chosen':''));if(events.length)b.append(element('span',events[0].title,'chip'));if(events.length>1)b.append(element('small','+'+(events.length-1)));b.onclick=()=>{day=d;render()};grid.append(b)}
   const selected=explore(calendarRows,{date:iso(day),sort:'soon'});$('dateLabel').textContent=day.toLocaleString('en-GB',{weekday:'short',day:'numeric',month:'long'});$('count').textContent=selected.length+' scheduled '+(selected.length===1?'activity':'activities');$('agenda').replaceChildren(...selected.map(card));
  }
  for(const c of Object.keys(descriptions))$('category').add(new Option(c,c));
  $('category').onchange=()=>{focusUpcoming();render()};$('calendarBtn').onclick=()=>{list=false;focusUpcoming();render()};$('listBtn').onclick=()=>{list=true;render()};
  for(const [id,n] of [['prev',-1],['next',1]])$(id).onclick=()=>{day=new Date(day.getFullYear(),day.getMonth()+n,1);render()};render();
}
customElements.define('bangkok-calendar', BangkokCalendar);
