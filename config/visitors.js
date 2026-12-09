// =====================================================================
// VISITORS: friends who drop by a doorway, say their bit and leave. They
// never hurt you. Which nights they turn up on is set in config/nights.js.
//   who       the name in front of their subtitles
//   comes     [from, to] hour they turn up (2.5 = half past two). Heidi has none: you have to find her
//   comesBack seconds until they try again if they had to leave early
//   bits      one is picked each visit and shown line by line
//   leaveEarly what they say if a monster turns up or you shut the door
//   thanks    actions once they finish (see the list in config/events.js)
// Give one a clip in Clip Studio ("JD McCann reads you a poem" and so on)
// and it plays instead of the written bits.
// =====================================================================
window.KTConfig = window.KTConfig || {};

KTConfig.visitors = {
  lineSeconds: 3.4,
  people: {
    jd: {
      name: 'JD McCann', who: 'JD', art: 'jd', comes: [2.2, 3.6],
      arriveLine: 'JD McCann is here. He has a poem.',
      bits: [
        ['"Ode to a Sound Booth."', 'O Redban, pale and lit by screens,', 'Surrounded by your energy drinks,', 'A man came through the toilet wall.', 'It matters not what anyone thinks.', 'Thank you.'],
        ['"The Bucket."', 'I put my name inside a bucket.', 'The bucket did not call my name.', 'I went outside and told the moon.', 'The moon has also never been on the show.', 'Thank you.'],
        ['"Sixty Seconds."', 'A minute is a lovely thing.', 'A bird can sing. A heart can mend.', 'I used mine on a joke about my arse,', 'And then a cat came, and it was the end.', 'Thank you.'],
        ['"William."', 'Who screams so late? Who bangs the door?', 'Whose beard is that? Whose root beer?', 'Be gentle, Redban. Let him roar.', 'But do not, under any circumstances, let him in here.', 'Thank you.']
      ],
      leaveEarly: 'Poetry is dead. And I might be next.'
    },
    hans: {
      name: 'Hans Kim', who: 'HANS', art: 'hans', comes: [1, 2],
      arriveLine: 'Hans Kim came to say hi.',
      bits: [
        ['Hey Redban. I wrote a new minute.', 'It\'s four minutes long.', 'You can have my hat. I need to focus.'],
        ['Hi Redban. I\'m not scared of the monsters.', 'I\'ve had a one-on-one with Tony.', 'Here, take this hat.']
      ],
      leaveEarly: 'Okay, bye!',
      thanks: [{ type: 'cap' }, { type: 'toast', text: 'Hans gave you a spare cap.' }]
    },
    ari: {
      name: 'Ari Matti', who: 'ARI', art: 'ari', comes: [4, 5.2],
      arriveLine: 'Ari Matti is in your doorway.',
      bits: [
        ['Redban! You sit in the dark with wires all night.', 'In Estonia we call this "a nice apartment."', 'I fixed your power. Don\'t ask how.'],
        ['There is a screaming man with a beard in the hallway.', 'In Estonia he would be minister of culture.', 'Here, I plugged you into the bar.']
      ],
      leaveEarly: 'This one is not my problem. Good luck!',
      thanks: [{ type: 'power', add: 6 }, { type: 'toast', text: 'Ari plugged you into the bar. (+6% stream power)' }]
    },
    heidi: {
      name: 'Heidi Regina', who: 'HEIDI', art: 'heidi', comesBack: 5,
      arriveLine: 'Heidi brought you a beer.',
      bits: [['Hi Redban! I got you a beer.']],
      leaveEarly: 'I\'ll come back!',
      thanks: [{ type: 'sound', name: 'item_pickup' }, { type: 'power', add: 8 }, { type: 'toast', text: 'Cold beer. (+8% stream power)' }]
    }
  }
};
