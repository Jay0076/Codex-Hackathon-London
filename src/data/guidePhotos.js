// Editorial photographs, not provider marketing images. Credit and license links
// are shown in the guide's collapsed photo credits. Files are bundled locally.
const unsplash = 'https://unsplash.com/license';
const photo = (file, alt, caption, by, source, license = 'Unsplash License', licenseUrl = unsplash) =>
  ({ src: `/assets/guide/${file}`, alt, caption, by, source, license, licenseUrl });

export const guidePhotos = {
  'wat-pho': photo('wat-pho.webp', 'The golden Reclining Buddha inside Wat Pho in Bangkok', 'Wat Pho · Bangkok', 'Martijn Vonk', 'https://unsplash.com/photos/a-large-golden-reclining-buddha-statue-with-intricate-ceiling-details-Ls3ATunm9Ow'),
  yaowarat: photo('yaowarat.webp', 'A brightly lit street-food stall on Yaowarat Road at night', 'Yaowarat after dark · Bangkok', 'Jeffrey van Rossum', 'https://unsplash.com/photos/street-food-stall-at-night-with-blurred-motion-ESN9SjOlnf4'),
  'talat-noi': photo('talat-noi.webp', 'A narrow lane and green doorway in Bangkok’s Talat Noi neighbourhood', 'Small discoveries in Talat Noi', 'Alexander Kaufmann', 'https://unsplash.com/photos/a-narrow-alleyway-leads-to-a-vibrant-green-door-oVmab2GFEjU'),
  'doi-suthep': photo('doi-suthep.webp', 'A golden Buddha and gilded pagoda at Wat Phra That Doi Suthep', 'Doi Suthep · Chiang Mai', 'Marloes van der Veer', 'https://unsplash.com/photos/a-golden-buddha-statue-in-front-of-a-golden-pagoda-P_xUaqmteHE'),
  'chiang-mai-market': photo('chiang-mai-market.webp', 'Fresh fruit and produce at a colourful Chiang Mai market stall', 'A taste of the local market · Chiang Mai', 'Ting Chen', 'https://unsplash.com/photos/a-vibrant-market-stall-filled-with-fresh-fruits-and-vegetables--dgv3op9t14'),
  'phuket-beach': photo('phuket-beach.webp', 'A sandy Phuket cove edged by green hills and blue water', 'A slower island day · Phuket', 'Stanislav Rozhkov', 'https://unsplash.com/photos/a-beach-with-people-and-trees-sEhecICTLgw'),
  'muay-thai': photo('muay-thai.webp', 'A Muay Thai practitioner training with a punching bag in Phuket', 'Muay Thai training · illustrative photo', 'Antonio Araujo', 'https://unsplash.com/photos/a-man-in-a-boxing-ring-with-a-punching-bag-7AB7t77uwVU'),
  'ao-thalane': photo('ao-thalane.webp', 'Limestone cliffs and green trees bordering the water at Ao Thalane', 'Ao Thalane · Krabi', 'Mizan', 'https://unsplash.com/photos/green-trees-near-body-of-water-under-blue-sky-during-daytime-krcLjxlJaiw'),
  'cooking-class': photo('cooking-class.webp', 'Participants in aprons adding fresh ingredients to cooking pots', 'Hands-on Thai cooking · illustrative photo', 'Jarden Bellamkonda', 'https://unsplash.com/photos/people-cooking-in-maroon-aprons-KdhLaa52u_s'),
  'pad-thai': photo('pad-thai.webp', 'Pad Thai noodles served with fresh herbs and a lime wedge', 'Pad Thai · noodles, herbs and lime', 'Madeline Liu', 'https://unsplash.com/photos/pad-thai-noodles-with-a-lime-wedge-and-garnish-VLoHtbniqwY'),
  'red-curry': photo('red-curry.webp', 'A bowl of red curry with chillies and herbs on a wooden table', 'Thai red curry · flavour inspiration', 'emy', 'https://unsplash.com/photos/flat-lay-photography-of-vegetable-soup-on-white-ceramic-cup-XoByiBymX20'),
  'green-curry': photo('green-curry.webp', 'Thai green curry served in a bowl', 'Thai green curry · cooking inspiration', 'Andrew Relf', 'https://unsplash.com/photos/a-bowl-of-food-qEzLiabQe8M'),
  'khao-soi': photo('khao-soi.jpg', 'Northern Thai khao soi with crispy noodles, curry broth and side condiments', 'Khao soi · northern Thai curry noodles', 'Takeaway', 'https://commons.wikimedia.org/wiki/File:Khao_soi_Chiang_Mai.jpg', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/'),
  'phuket-phongpia': photo('phuket-phongpia.jpg', 'A round Hokkien phongpia pastry photographed in Phuket', 'Phongpia · Phuket’s Hokkien heritage', 'Chunpeang1tan', 'https://commons.wikimedia.org/wiki/File:Phuket-Phongpia.jpg', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'),
  'yoga-practice': photo('yoga-practice.webp', 'A seated yoga practitioner with hands together behind her back', 'Yoga practice · illustrative photo', 'sippakorn yamkasikorn', 'https://unsplash.com/photos/woman-in-black-sports-bra-and-black-and-white-skirt-sitting-on-white-and-black-textile-D35YLlQybF4'),
  skytrain: photo('skytrain.webp', 'Bangkok’s elevated BTS Skytrain tracks running between city buildings', 'BTS Skytrain · Bangkok', 'Teodor Kuduschiev', 'https://unsplash.com/photos/elevated-train-tracks-run-through-a-modern-cityscape-plNzBrGU13c'),
  healthcare: photo('healthcare.webp', 'A stethoscope and medical equipment in a clinical setting', 'Healthcare · illustrative photo', 'Markus Spiske', 'https://unsplash.com/photos/a-close-up-of-a-stethoscope-on-a-table-eDcsfNgW38k'),
};

export const cityPhotoSets = {
  bangkok: { highlights: ['wat-pho', 'yaowarat', 'talat-noi'], food: 'pad-thai' },
  'chiang-mai': { highlights: [null, 'doi-suthep', 'chiang-mai-market'], food: 'khao-soi' },
  phuket: { highlights: [null, 'phuket-beach', 'muay-thai'], food: 'phuket-phongpia' },
  krabi: { highlights: [null, 'ao-thalane', 'cooking-class'], food: 'red-curry' },
};

export const eventPhotoKeys = {
  'bangkok-cooking': 'cooking-class', 'bangkok-wat-pho': 'wat-pho',
  'chiang-mai-farm': 'chiang-mai-market', 'chiang-mai-yoga': 'yoga-practice',
  'phuket-cooking': 'green-curry', 'phuket-muay-thai': 'muay-thai',
  'krabi-kayak': 'ao-thalane', 'krabi-cooking': 'pad-thai',
};

export const entryPhotoKeys = { cities: 'wat-pho', transport: 'skytrain', food: 'pad-thai', travel: 'phuket-beach', experiences: 'cooking-class', health: 'healthcare' };
