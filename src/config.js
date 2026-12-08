import discoveredPhotos from 'virtual:photos'

// Curated starting order; any extra image dropped into /public/photos is automatically appended.
const preferredOrder = [
  'p1.jpg', 'p2.jpg', 'p3.jpg', 'p4.jpg', 'p5.jpg', 'p6.jpg', 'p7.jpg',
  'p8.jpeg', 'p9.jpg', 'p10.jpg', 'p11.jpg', 'p88.jpg', 'reccont.jpeg',
  'w1.jpg', 'w9.jpg', 'w2.jpg', 'w3.jpg',
  'p12.jpg', 'p13.jpg', 'p14.jpg', 'p15.jpg', 'p16.jpg',
  'w4.jpg', 'w5.jpg', 'w6.jpg', 'w7.jpg', 'w8.jpg',
  'p17.jpg', 'p18.jpg', 'p19.jpg',
].map((name) => `./photos/${name}`)

const discoveredSet = new Set(discoveredPhotos)
const orderedPhotos = [
  ...preferredOrder.filter((p) => discoveredSet.has(p)),
  ...discoveredPhotos.filter((p) => !preferredOrder.includes(p)),
]

export const resolvePhoto = (ref) => {
  if (typeof ref === 'number') return orderedPhotos[ref] ?? orderedPhotos[0]
  if (typeof ref === 'string') {
    if (ref.startsWith('./') || ref.startsWith('/')) return ref
    return orderedPhotos.find((p) => p.endsWith(`/${ref}`)) ?? `./photos/${ref}`
  }
  return orderedPhotos[0]
}

// ✏️ EDIT EVERYTHING HERE — names, dates, words. Use {him} and {her} inside texts.
export const config = {
  her: 'Sowmya',
  him: 'Swasthik',
  weddingDate: '2025-12-10T00:00:00',
  anniversary: '2025-12-10T00:00:00',
  firstConnect: '2021-02-24T00:00:00',
  reconnect: '2024-11-08T00:00:00',
  engaged: '2025-10-12T00:00:00',

  // Automatically includes every image in /public/photos (drop new pictures there anytime!).
  photos: orderedPhotos,

  // Timeline chapters can reference a photo by filename (e.g. 'w7.jpg') so adding photos never shifts indices.
  timeline: [
    { date: '24 Feb 2021', title: 'Where it all began', text: 'We first connected. The timing was not ours yet — but our story had quietly begun.', photo: 'p8.jpeg' },
    { date: '8 Nov 2024', title: 'Found each other again', text: 'Life brought us back, and this time it felt like home.', photo: 'reccont.jpeg' },
    { date: '12 Oct 2025', title: 'My Favourite Yes', text: 'The day we got engaged — my easiest yes, ever.', photo: 'w9.jpg' },
    { date: '10 Dec 2025', title: 'Mr. & Mrs.', text: 'Garlands, vows and a promise of forever. The best day of my life.', photo: 'w7.jpg' },
    { date: 'Year One · 2026', title: 'Still falling for you', text: 'Every celebration, every quiet laugh, and every ordinary day since we said I do — you are still my favourite place to be.', photo: 'p19.jpg' },
  ],

  reasons: [
    ['Your smile', 'It still makes my whole day brighter.'],
    ['Your patience', 'You love me on my best days and my messy ones.'],
    ['Your laugh', 'My favourite sound in the entire world.'],
    ['Your strength', 'With you beside me, I feel I can do anything.'],
    ['Our little world', 'Just us, our jokes, and a thousand tiny memories.'],
    ['Simply you', 'No reason needed. I just love you.'],
  ],

  letter: `<strong>My dearest {him},</strong>

It began with a hello in 2021. Life took us on different paths for a while, and in 2024, it brought us right back to each other. Some things are simply meant to be.

One year ago, we promised each other forever. Today, I want you to know that I would say yes again, a thousand times over.

Thank you for the laughter, for your patience, for putting up with all my moods, and for supporting me throughout this beautiful journey. Thank you for turning ordinary days into my favourite memories.

I have one little wish for all the years ahead of us. Please never leave my side. Stand by me, stand up for me, and support me, especially when things get difficult. You know how much you mean to me and how much I depend on your love and support. Please never let me feel alone, even when we have disagreements. All I ask for is your love, loyalty, honesty, and understanding. No matter what life brings, I hope we always choose each other.

With you, I have found a happiness, comfort, and freedom to be myself that I never experienced, even in my parents' home. Thank you for giving me a space where I can be myself without pretending to be someone else. I am genuinely happy being here with you, and I hope this happiness stays with us forever.

With you, home is not a place — it is a feeling. You are my comfort, my safe place, and my favourite person.

We may not always agree on everything, and I know I am not always easy to handle, but I hope we never give up on each other. Through every misunderstanding, every difficult day, and every beautiful moment, I want us to hold on to each other a little tighter.

Thank you for being a part of my life, for accepting me as I am, and for making this journey so special.

I don't wish for a perfect life. I simply wish for a life where we remain loyal, loving, and supportive of each other until the very end.

<strong>Happy first anniversary, my love.</strong>

One year down, a lifetime to go. ❤️

<strong>Forever yours.</strong>`,
}
