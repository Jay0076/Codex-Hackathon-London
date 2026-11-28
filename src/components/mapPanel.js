export function renderMapPanel(activities) {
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
      ${activities.filter((activity) => activity.format === 'in-person').map((activity, index) => `
        <button class="map-pin pin-${index}" type="button" aria-label="${activity.title}">
          <span>${index === 0 ? 'Free' : `฿${activity.priceTHB || 0}`}</span><i></i>
        </button>`).join('')}
      <div class="map-placeholder-note"><span class="pulse-dot"></span>Map integration placeholder</div>
      <button class="map-zoom" type="button" aria-label="Zoom in">+</button>
      <div class="map-scale">DEMO MAP · NOT TO SCALE</div>
    </section>`;
}

