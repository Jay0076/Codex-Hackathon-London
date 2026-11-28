export function renderMapPanel(activities) {
  const pins = activities.filter(activity => activity.format === 'in-person').map((activity, index) => {
    const x = 18 + ((index * 23) % 68);
    const y = 27 + ((index * 19) % 53);
    const price = activity.pricingMode === 'free' ? 'Free' : activity.priceTHB ? `฿${activity.priceTHB}` : 'Venue';
    return `<a class="map-pin pin-${index % 3}" href="#/activity/${encodeURIComponent(activity.id)}" style="left:${x}%;top:${y}%;right:auto;bottom:auto" aria-label="Open ${activity.title}"><span>${price}</span><i></i></a>`;
  }).join('');
  return `
    <section class="map-panel" aria-label="Demo activity map">
      <div class="map-grid"></div>
      <svg class="map-streets" viewBox="0 0 640 520" preserveAspectRatio="none" aria-hidden="true">
        <path d="M-20 104 C110 145 115 42 224 77 S374 152 660 67" />
        <path d="M-10 280 C135 220 218 354 330 286 S489 226 664 300" />
        <path d="M37 540 C111 417 244 466 305 388 S412 205 487 -20" />
        <path d="M235 540 C284 420 208 347 275 255 S417 133 402 -20" />
        <path d="M505 540 C450 430 536 385 479 287 S526 145 637 92" />
        <path class="waterway" d="M-10 414 C114 379 112 483 234 439 S445 403 664 469" />
      </svg>
      <div class="map-neighborhood neighborhood-a">RIVERSIDE<br /><small>LOCAL AREA</small></div>
      <div class="map-neighborhood neighborhood-b">GARDEN<br /><small>LOCAL AREA</small></div>
      <div class="map-neighborhood neighborhood-c">OLD TOWN<br /><small>LOCAL AREA</small></div>
      ${pins}
      <div class="map-placeholder-note"><span class="pulse-dot"></span>Illustrative demo map · tap a pin for details</div>
      <button class="map-zoom" type="button" aria-label="Zoom in">+</button>
      <div class="map-scale">DEMO MAP · NOT TO SCALE</div>
    </section>`;
}
