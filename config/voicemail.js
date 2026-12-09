// =====================================================================
// VOICEMAIL: a message plays at the start of a night (FNAF phone-call
// style) while nothing is moving yet. Skippable.
// Each line shows for `seconds`. Give a line a `sound` to play a clip with
// it (assets/audio/<sound>.mp3), e.g. a real voice line later.
// =====================================================================
window.KTConfig = window.KTConfig || {};

KTConfig.voicemail = {
  enabled: true,
  startDelay: 1.2,          // seconds into the night before it starts
  beep: 'voicemail_beep',   // sound at the start
  readSpeed: 2.8,           // words per second; lines never go faster than this
  nights: {
    1: {
      from: 'TONY (cell)',
      lines: [
        { seconds: 3.4, text: 'Hey Redban, it\'s me. Quick one before the show.' },
        { seconds: 4.2, text: 'Some of the regulars got... weird. Pat\'s been on the stairs for three days. His hairline left without him.' },
        { seconds: 3.4, text: 'If you hear somebody yell FOLKS, that\'s Pat. Shut that door.' },
        { seconds: 3.8, text: 'Only shut the doors when someone\'s actually there. The stream power bill is insane.' },
        { seconds: 3.8, text: 'You hear the kitten, you\'ve got one hour left. Get caught and it\'s the angry West Hollywood bear.' },
        { seconds: 4.0, text: 'Do the stuff on your sticky note. Clean the stage, cut a clip. You get things to throw.' },
        { seconds: 3.4, text: 'If you hear gargling, that\'s Dedrick. Shut the door on that side. Don\'t ask.' },
        { seconds: 3.6, text: 'And William can\'t be stunned. Don\'t even try. He just wants his walk-on music.' },
        { seconds: 2.8, text: 'Make it to six. Love you, buddy. Bye.' }
      ]
    },
    2: {
      from: 'TONY (cell)',
      lines: [
        { seconds: 3.4, text: 'Redban! You lived! Great. Same thing tonight, only worse.' },
        { seconds: 3.4, text: 'Donnell Rawlings is here. He\'s sensitive. He\'s gonna come up and talk to you.' },
        { seconds: 3.8, text: 'Do NOT shut the door on him. Look at him. Let him talk. Ignore him and he crashes out.' },
        { seconds: 3.4, text: 'Pat got off the stairs, by the way. He could be anywhere now. Just follow the glare.' },
        { seconds: 3.8, text: 'And William\'s coming early. Still whining about his walk-on music. The BAND, Redban. Nobody ever plays it.' },
        { seconds: 3.8, text: 'Good news: Fiona Cauley\'s at the bar. She\'ll come guard your left door for a bit. Everybody\'s scared of her.' },
        { seconds: 2.8, text: 'Okay, gotta go. Don\'t fuck this up.' }
      ]
    },
    3: {
      from: 'TONY (cell)',
      lines: [
        { seconds: 3.4, text: 'Redban. Big night. Joe\'s here. He\'s doing his podcast in the green room.' },
        { seconds: 3.8, text: 'Check in on him. Green room camera, few seconds, that\'s it. He just needs somebody watching.' },
        { seconds: 3.8, text: 'If nobody watches, he gets on the werewolf. Yes, a werewolf. Yes, he needs help getting up there.' },
        { seconds: 3.4, text: 'You hear a howl, you shut THAT door. And don\'t hide. It can smell you. We can all smell you.' },
        { seconds: 3.0, text: 'Everybody else is coming too. Love you. Do NOT mention his height.' }
      ]
    },
    4: {
      from: 'TONY (cell)',
      lines: [
        { seconds: 3.4, text: 'Redban. Tonight we do it like the show. I pull names out of the bucket, they get a minute.' },
        { seconds: 3.4, text: 'Every hour, new names. Only those guys come for you. Look under the clock to see who\'s up.' },
        { seconds: 3.8, text: 'And I\'m coming up there to check on you. I want to see you WORKING. Cameras up, door open. Don\'t look at me.' },
        { seconds: 3.4, text: 'Editing clips is fine too. If I catch you on that fucking subreddit, you\'re done.' },
        { seconds: 2.6, text: 'Okay. Let\'s start the show.' }
      ]
    },
    5: {
      from: 'TONY (cell)',
      lines: [
        { seconds: 3.4, text: 'Redban. Last night of the run. Small problem. Shane Gillis is at the bar.' },
        { seconds: 3.8, text: 'He\'s on his ninth Bud Light and he keeps asking where you are. He wants you to come drink.' },
        { seconds: 3.8, text: 'You hear him yell, you get under that desk and you STAY there till he\'s gone. Doors don\'t stop him.' },
        { seconds: 3.4, text: 'Good news: he buys everybody else a round. They\'ll all leave you alone.' },
        { seconds: 2.8, text: 'Make it to six and the whole show\'s yours, buddy. For a minute.' }
      ]
    },
    6: {
      from: 'UNKNOWN NUMBER',
      lines: [
        { seconds: 3.0, text: 'Redban. It\'s Tony. The run\'s over. Why are you still in the booth?' },
        { seconds: 3.4, text: 'There\'s no show tonight. So who\'s pulling names out of the bucket?' },
        { seconds: 3.4, text: 'They\'re all in there with you. Shane, Donnell, the wolf. Everybody you already know how to beat.' },
        { seconds: 2.8, text: 'Also there\'s a guy who looks like me. Look busy.' }
      ]
    }
  }
};
