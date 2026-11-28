/** Fictional stories; licensed stock photos illustrate the demo, not real attendance. */
const photo = (name, alt) => ({ kind: 'image', src: `/assets/community/${name}.webp`, alt });
const pictures = {
  matcha: photo('matcha', 'Two iced matcha drinks and a brownie on a café table'),
  yoga: photo('yoga', 'A person practising yoga in the soft morning light'),
  salad: photo('salad', 'A colourful bowl of vegetables, avocado, and chickpeas'),
  forest: photo('forest', 'A small waterfall surrounded by green forest'),
  beach: photo('beach', 'A tropical beach framed by palm trees'),
  journal: photo('journal', 'A notebook and coffee ready for a quiet morning'),
  icedMatcha: photo('iced-matcha', 'An iced green matcha drink in natural light'),
  teaTable: photo('tea-table', 'A green tea drink and pastry next to a plant'),
};

const video = { kind: 'video', src: '/assets/community/forest-pause.mp4', poster: '/assets/community/forest-pause.jpg', mime: 'video/mp4', duration: '0:06', alt: 'A short video of a waterfall flowing through a tropical forest' };
const authors = ['mali', 'alex', 'niran', 'sophie', 'pim'];

function story(id, authorId, title, body, category, media, replies, activityId = '') {
  const index = definitions.length;
  const comments = replies.map((text, position) => ({ id: `${id}-reply-${position}`, authorId: authors[(index + position + 1) % authors.length], text, createdAt: '2026-11-28T08:30:00Z' }));
  return { id, authorId, title, body, category, media, activityId, image: '', art: '', createdAt: '2026-11-28T08:00:00Z', likedBy: [authors[(index + 1) % authors.length]], sampleLikeCount: 24 + index * 17, comments };
}

const definitions = [];
const add = (...args) => definitions.push(story(...args));

add('slow-mornings', 'mali', 'A slow morning, a matcha, and absolutely no plans',
  'Two drinks, one brownie, and a conversation that lasted longer than we expected. I am learning to leave a little unplanned space in the weekend. What does your perfect slow morning look like?\n\n#SlowMornings #CafeDays #Bangkok', 'Mindfulness', [pictures.matcha, pictures.teaTable],
  ['The best mornings have no timetable.', 'A café catch-up before the breathing session sounds perfect.', 'Saving this as my reminder to slow down.', 'I always bring a book and end up chatting instead.'], 'sample-mindfulness-02');
add('first-session', 'alex', 'Going to yoga alone? This is your sign to try it',
  'I nearly talked myself out of signing up because I would be going alone. Turns out plenty of us are beginners. Comfortable clothes, a water bottle, and showing up are my whole plan. Anyone else joining A slower kind of Sunday?\n\n#BeginnerYoga #MeetNewPeople', 'Movement', [pictures.yoga],
  ['I am registered too! See you there.', 'Fellow beginner here. Looking forward to it.', 'Thank you for saying this. Going alone can feel intimidating.', 'The first class is always the hardest one to book.', 'Would love to say hello before the session.'], 'sample-movement-01');
add('market-bowl', 'niran', 'My favourite lunch has more colours than rules',
  'A handful of greens, rice, something crunchy, and whatever looks good at the market. No complicated recipe today. I am joining the everyday food workshop for a few new ideas. What would you add?\n\n#EverydayFood #MarketToTable', 'Food', [pictures.salad],
  ['Roasted chickpeas for the crunch!', 'A squeeze of lime makes everything better.', 'This is my kind of lunch.', 'Would love to swap recipes at the workshop.'], 'sample-food-03');
add('walking-company', 'sophie', 'The weekend plan: find some green, bring a friend',
  'A shady path and someone to chat with is plenty. We stopped more than we walked, which was exactly the point. I love an outing where nobody is checking the pace.\n\n#WeekendWalk #OutsideTogether #ChiangMai', 'Wellness', [pictures.forest, pictures.beach],
  ['A walk with no step target is underrated.', 'The sound of water is the best part.', 'This would be such a lovely small-group outing.', 'Always here for the slow walking club.']);
add('forest-pause', 'pim', 'Six seconds of doing nothing. Sound on if you like.',
  'A tiny nature break for the middle of your scroll. No talking, no music, just water and leaves. What little sounds help you switch off?\n\n#NatureBreak #SmallMoments', 'Mindfulness', [video],
  ['I watched this twice.', 'This is exactly the break my afternoon needed.', 'Water sounds and no notifications. Yes please.', 'A good reminder to go outside.']);
add('beach-day', 'mali', 'A beach day with nothing on the to-do list',
  'Brought a hat, a book, and far too many snacks. Some afternoons are better without a plan. I would choose a long chat in the shade over a packed itinerary any day.\n\n#SlowTravel #Thailand #BeachDays', 'Wellness', [pictures.beach],
  ['A book and a shady spot is the whole itinerary.', 'Snacks are the most important item.', 'This looks like the reset I need.']);
add('notebook-morning', 'sophie', 'Three lines in a notebook before opening my phone',
  'Something I noticed. Something I am looking forward to. One small thing I can do today. That is the whole routine — some days it is messy and that is fine.\n\n#Journaling #SmallHabits', 'Mindfulness', [pictures.journal],
  ['Three lines feels much more doable than three pages.', 'Trying this tomorrow morning.', 'The messy days still count.', 'I keep mine next to the kettle.']);
add('matcha-friends', 'pim', 'The best part of trying a new café is the company',
  'A friend ordered for both of us and now I have a new favourite afternoon drink. Next mission: a café catch-up after a community activity. Who would be up for that?\n\n#CafeCatchUp #NewFriends #Matcha', 'Food', [pictures.icedMatcha, pictures.matcha],
  ['Always up for a post-activity café stop.', 'This is how good little traditions start.', 'Count me in after the food workshop.']);
add('yoga-bag', 'niran', 'What I actually brought to my first yoga session',
  'Water. A small towel. Clothes I could move in. That was it. I spent much longer worrying about being prepared than getting ready. Posting this for anyone doing the same.\n\n#FirstTimer #Yoga #BeginnerFriendly', 'Movement', [pictures.yoga, pictures.journal],
  ['The overthinking is so relatable.', 'A useful reminder that simple is enough.', 'See you at the Sunday session.'], 'sample-movement-01');
add('lunch-together', 'alex', 'A lunch idea worth sharing with the whole table',
  'Everyone brought one ingredient and we made a big lunch together. Very little planning, a lot of passing bowls around. Would happily make this a regular thing.\n\n#CookingTogether #CommunityTable', 'Food', [pictures.salad, pictures.teaTable],
  ['A bring-one-ingredient lunch is such a good idea.', 'I volunteer to bring the avocados.', 'This would be fun after the cooking workshop.', 'The washing-up team deserves a mention too.'], 'sample-food-03');
add('outside-after-work', 'sophie', 'A little green at the end of a screen-heavy day',
  'I did not need a big adventure. I needed to leave my desk and look at something that was not a screen. Even a short outdoor pause felt worthwhile.\n\n#AfterWork #Outside #SlowWalk', 'Wellness', [pictures.forest],
  ['A very good reminder for today.', 'Leaving the laptop now.', 'I like doing this before dinner.']);
add('tea-and-chat', 'mali', 'Tea, a pastry, and the conversation we kept postponing',
  'Finally made time for a friend instead of sending another “we should catch up soon”. Nothing special planned — which made it easier to actually do.\n\n#MakeTime #TeaBreak #Friendship', 'Food', [pictures.teaTable],
  ['Sending this to the friend I keep saying that to.', 'The simple plans are the ones that happen.', 'A tiny weekday catch-up is still a catch-up.']);
add('breathing-before-class', 'pim', 'For anyone feeling nervous before their first group activity',
  'I arrive a little early, find one person to say hello to, and remind myself that other people might be nervous too. It does not have to turn into a perfect social day. A hello is a good start.\n\n#FirstHello #MindfulMoments', 'Mindfulness', [pictures.journal, pictures.matcha],
  ['One hello is a lovely goal.', 'I needed to read this before Sunday.', 'You never know who else is hoping someone says hi.', 'This community feels very welcoming.'], 'sample-mindfulness-02');
add('desk-break', 'alex', 'A desk break that turned into my favourite ten minutes',
  'Closed the laptop, moved around a little, and remembered to drink the water sitting right next to me. There is a short online movement session next week if you want company for your break.\n\n#DeskBreak #GentleMovement', 'Movement', [pictures.yoga],
  ['The untouched glass of water is too real.', 'Putting the online session in my calendar.', 'A gentle reset between meetings sounds good.'], 'sample-online-04');
add('weekend-two-things', 'niran', 'My weekend list has exactly two things on it',
  'Something outside. Something shared with another person. Everything else is a bonus. This weekend I am thinking about a gentle walk and making lunch together.\n\n#WeekendPlans #SimpleThings #ChiangMai', 'Wellness', [pictures.beach, pictures.forest],
  ['A two-item list I can get behind.', 'Leaving space for unexpected plans is the best.', 'A walk followed by lunch? Perfect.']);
add('matcha-notifications', 'sophie', 'One drink with my notifications switched off',
  'A small experiment in being where I actually am. Finished the drink while it was still cold and noticed the music playing in the café. Would recommend giving yourself an uninterrupted little break.\n\n#UnplugForAMoment #CafePause', 'Mindfulness', [pictures.icedMatcha],
  ['Finishing the drink before the ice melts is a win.', 'Such a nice way to make a normal moment feel different.', 'Trying this on my next lunch break.']);

export const demoCommunityPosts = definitions;
