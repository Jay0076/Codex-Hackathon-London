import { explore } from '../../data/explore.mjs';
import { createGuestButton, registerGuestActivities } from '../components/activityGuests.js';

const markup = `<h2>Bangkok activity calendar</h2><p>Browse wellness events, classes and seminars in Bangkok.</p><div class="toolbar"><div class="tabs"><button id="calendarBtn">Calendar</button><button id="listBtn">Activity list</button></div><select id="category" aria-label="Filter by category"><option value="">All categories</option></select></div><p id="categoryInfo" aria-live="polite" hidden></p><div class="layout" id="calendar"><section class="panel"><div class="month"><h2 id="month"></h2><button id="prev" aria-label="Previous month">‹</button><button id="next" aria-label="Next month">›</button></div><div class="grid" id="grid"></div></section><aside class="panel"><h2 id="dateLabel"></h2><p id="count"></p><div id="agenda"></div></aside></div><h2 id="packageHeading" hidden style="margin-bottom:14px">Medical &amp; Healthcare packages</h2><section id="catalog" hidden></section>`;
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
function renderCalendar(host, all) {
  const $=id=>host.querySelector("#" + id);
  let day=new Date(2026,11,9),list=false;
  function element(tag,text,cls){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e}
  const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  const medical = 'Medical & Healthcare';
  const packageCategories = new Set([medical, 'Fitness']);
  const providerSites = { HDmall: 'https://hdmall.co.th/' };
  const baht = new Intl.NumberFormat('en-GB', {style:'currency', currency:'THB', currencyDisplay:'narrowSymbol', maximumFractionDigits:0});
  function activityPhoto(activity) {
    if (!activity.posterUrl) return document.createDocumentFragment();
    const image = document.createElement('img');
    image.className = 'activity-photo';
    image.src = activity.posterUrl;
    image.onerror = () => image.remove();
    image.alt = activity.title + ' – event artwork';
    image.loading = 'lazy';
    return image;
  }
  function packageCard(activity) {
    const row = element('article', '', 'card');
    const website = activity.websiteUrl ?? providerSites[activity.source];
    const price = activity.priceTHB == null ? (website ? '' : 'Unavailable')
      : (activity.priceQualifier === 'from' ? 'From ' : '') + baht.format(activity.priceTHB);
    const priceDisplay = element('strong', price, 'package-price');
    if (activity.priceTHB == null && website) {
      const link = element('a', 'more information');
      link.href = website;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute('aria-label', 'more information about ' + activity.title);
      priceDisplay.append(link);
    }
    row.append(activityPhoto(activity), element('h3', activity.title), element('p', [activity.description, activity.place, ...activity.interestTags, activity.schedule === 'recurring' ? 'Recurring class' : null, activity.city || 'Thailand', activity.source].filter(Boolean).join(' · ')), priceDisplay);
    if (activity.format !== 'Appointment') row.append(createGuestButton(activity));
    return row;
  }
  function card(a) {
    if (a.format === 'Appointment' || packageCategories.has(a.category)) return packageCard(a);
    const row = element('article', '', 'card');
    row.append(activityPhoto(a), element('small', a.category), element('h3', a.title),
      element('p', [a.startDate, a.startTime, a.startTime && a.timeZone, a.city || a.format, a.place].filter(Boolean).join(' · ') || a.source));
    if (a.source === 'Luma') {
      row.append(element('p', [...a.interestTags, a.description].filter(Boolean).join(' · ')));
      const link = element('a', 'more information');
      link.href = a.websiteUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute('aria-label', 'more information about ' + a.title);
      row.append(link);
    }
    row.append(createGuestButton(a));
    return row;
  }
  function render(){
   const category=$('category').value, rows=explore(all,{category,sort:'soon'}),opts={category,date:iso(day)};
   const descriptions = {
   'Medical & Healthcare': 'Hospital packages, health screenings, medical check-ups and specialist consultations.',
   Fitness: 'Gym memberships, personal training, yoga, Pilates and fitness classes.'
 };
 const info = [descriptions[category], rows.length === 0 ? 'No Bangkok listings in this category yet.' : ''].filter(Boolean).join(' ');
 $('categoryInfo').textContent = info;
 $('categoryInfo').hidden = !info;
 const appointmentsOnly = category && rows.length > 0 && rows.every(a => a.format === 'Appointment');
 const packages = packageCategories.has(category) || appointmentsOnly;
   $('packageHeading').textContent = category === 'Fitness' ? 'Fitness classes and packages' : category === 'Medical & Healthcare' ? 'Medical & Healthcare packages' : category + ' appointments';
   $('packageHeading').hidden = !packages;
   $('catalog').classList.toggle('packages', packages);
   $('calendarBtn').disabled = packages;
   if (packages) {
     $('calendar').hidden = true;
     $('catalog').hidden = false;
     $('calendarBtn').className = '';
     $('listBtn').className = 'active';
     $('catalog').replaceChildren(...rows.map(packageCard));
     return;
   }
   $('calendar').hidden=list;$('catalog').hidden=!list;$('calendarBtn').className=list?'':'active';$('listBtn').className=list?'active':'';
   $('catalog').replaceChildren(...rows.map(card));$('month').textContent=day.toLocaleString('en-GB',{month:'long',year:'numeric'});
   const grid=$('grid');grid.replaceChildren(...['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>element('div',d,'weekday')));
   const y=day.getFullYear(),m=day.getMonth(),offset=(new Date(y,m,1).getDay()+6)%7;
   for(let i=0;i<offset;i++)grid.append(element('div','','blank'));
   for(let i=1;i<=new Date(y,m+1,0).getDate();i++){const d=new Date(y,m,i),events=explore(rows,{date:iso(d)}),b=element('button',String(i),'day'+(i===day.getDate()?' chosen':''));if(events.length)b.append(element('span',events[0].title,'chip'));if(events.length>1)b.append(element('small','+'+(events.length-1)));b.onclick=()=>{day=d;render()};grid.append(b)}
   const selected=explore(all,{...opts,sort:'soon'});$('dateLabel').textContent=day.toLocaleString('en-GB',{weekday:'short',day:'numeric',month:'long'});$('count').textContent=selected.length+' scheduled '+(selected.length===1?'activity':'activities');$('agenda').replaceChildren(...selected.map(card));
  }
  for(const c of ['Mental Health','Medical & Healthcare','Wellness Events','Spa & Therapies','Fitness','Health events & Seminars'])$('category').add(new Option(c,c));
  $('category').onchange=render;$('calendarBtn').onclick=()=>{list=false;render()};$('listBtn').onclick=()=>{list=true;render()};
  for(const [id,n] of [['prev',-1],['next',1]])$(id).onclick=()=>{day=new Date(day.getFullYear(),day.getMonth()+n,1);render()};render();
}
customElements.define('bangkok-calendar', BangkokCalendar);
