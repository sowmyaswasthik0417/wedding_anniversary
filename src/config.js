// ✏️ EDIT EVERYTHING HERE — names, dates, words. Use {him} and {her} inside texts.
export const config = {
  her: 'Sowmya',
  him: 'Swasthik',
  weddingDate: '2025-12-10T00:00:00',
  anniversary: '2025-12-10T00:00:00',
  firstConnect: '2021-02-24T00:00:00',
  reconnect: '2024-11-08T00:00:00',
  engaged: '2025-10-12T00:00:00', // 👈 check the year

  // Photos live in /public/photos. Replace or add freely.
  photos: [
    './photos/p1.jpg',
    './photos/p2.jpg',
    './photos/p3.jpg',
    './photos/p4.jpg',
    './photos/p5.jpg',
    './photos/p6.jpg',
    './photos/p7.jpg',
    './photos/p8.jpeg',
    './photos/p9.jpg',
    './photos/p10.jpg',
    './photos/p11.jpg',
    ...Array.from({ length: 9 }, (_, i) => `./photos/w${i + 1}.jpg`),
    './photos/p88.jpg',
    './photos/reccont.jpeg',
  ],

  // photo = position in the photos list above (0 = p1 … 10 = p11, 11 = w1 … 19 = w9, 20 = p88, 21 = reccont)
  timeline: [
    { date: '24 Feb 2021', title: 'Where it all began', text: 'We first connected. The timing was not ours yet — but our story had quietly begun.', photo: 7 },
    { date: '8 Nov 2024', title: 'Found each other again', text: 'Life brought us back, and this time it felt like home.', photo: 21 },
    { date: '12 Oct 2025', title: 'You asked, I said yes', text: 'The day we got engaged — my easiest yes, ever.', photo: 19 },
    { date: '10 Dec 2025', title: 'Mr. & Mrs.', text: 'Garlands, vows and a promise of forever. The best day of my life.', photo: 17 },
  ],

  reasons: [
    ['Your smile', 'It still makes my whole day brighter.'],
    ['Your patience', 'You love me on my best days and my messy ones.'],
    ['Your laugh', 'My favourite sound in the entire world.'],
    ['Your strength', 'With you beside me, I feel I can do anything.'],
    ['Our little world', 'Just us, our jokes, and a thousand tiny memories.'],
    ['Simply you', 'No reason needed. I just love you.'],
  ],

  letter: `My dearest {him},

It began with a hello in 2021. Life took us on different paths for a while, and in 2024 it brought us right back to each other. Some things are simply meant to be.

One year ago we promised each other forever. Today I want you to know that I would say yes again, a thousand times over.

Thank you for the laughter, for the patience, and for turning ordinary days into my favourite memories. With you, home is not a place — it is a feeling.

Here's to every sunrise, every beach walk, and every little moment still waiting for us.

Happy first anniversary, my love.`,
}
