// =====================================================================
// FLAVOUR: what makes each night feel different without changing the rules.
//   wallpaper  on the booth PC's desktop
//   clips      what you're cutting in KT Cutter
//   mess       extra mess on the stage, on top of the usual (config/tasks.js)
//   posts      r/killtony posts about Frankie, each with its own comments
//   bigPost    the one at the top, once a night. It also sends `hits` back to
//              the stage, dazed for `seconds` (a list of monster ids, or 'everyone')
// `anyNight` is mixed in with every night's posts.
// =====================================================================
window.KTConfig = window.KTConfig || {};

KTConfig.flavour = {
  postsShown: 3,

  anyNight: {
    posts: [
      { title: 'Frankie wears a new disguise every week because nobody ever wanted the first guy back',
        comments: ['lmaooo he changed hats again', 'the hat has better stage presence', 'he thinks we can\'t tell', 'bucket pull this man immediately'] },
      { title: 'I\'ve sat through funerals with more laughs than Frankie\'s last minute. Fuck it, bury him too',
        comments: ['at least the funeral had a closer', 'the widow did crowd work', 'he\'d come back in a fake moustache', 'too far. do another one'] },
      { title: 'Can we talk about how Frankie keeps trying to sneak into the booth?',
        comments: ['let him in, Redban needs a friend', 'he said he was "from the cable company"', 'there is no cable company', 'Redban is the real menace here'] },
      { title: 'PSA: if a guy in a backwards cap says he\'s "not Frankie", it\'s Frankie',
        comments: ['not the backwards cap 💀', 'he told me his name was Frank E. Magoo', 'the E stands for Frankie', 'this sub is undefeated'] }
    ]
  },

  nights: {
    1: {
      wallpaper: 'OPEN MIC',
      clips: ['Guy does his whole minute facing the wall', 'Tony asks a man what he does for work for 11 minutes', 'First-timer thanks his mom, bombs, thanks her again'],
      mess: [{ art: 'mess_paper', name: 'list of 40 open mics' }, { art: 'mess_paper', name: 'somebody\'s first joke' }],
      posts: [
        { title: 'Frankie signed up for open mic under four different names and still didn\'t get pulled',
          comments: ['even the bucket knows', 'one of them was "Not Frankie"', 'the other three were worse', 'statistically impressive'] },
        { title: 'Rate my Frankie costume. It\'s just a hat',
          comments: ['10/10, I was fooled', 'sir that IS Frankie', 'where\'s the second hat', 'too realistic, I left the room'] }
      ],
      bigPost: {
        title: 'MISSING: Pat O\'Neill\'s hairline. Last seen heading north. Reward',
        hits: ['pat'], seconds: 20,
        text: 'Pat read it too. He\'s on the stage, checking his hairline in a spoon.',
        comments: ['I think it crossed state lines', 'saw it at a gas station in Waco', 'it looked happy', 'please respect the forehead\'s privacy']
      }
    },
    2: {
      wallpaper: 'FEELINGS',
      clips: ['Donnell explains why he isn\'t mad (14 minutes)', 'Donnell leaves, comes back, leaves again', 'Panel goes quiet. Donnell heard that'],
      mess: [{ art: 'mess_paper', name: 'Donnell\'s notes about you' }, { art: 'mess_paper', name: 'used tissue (Donnell\'s fine)' }],
      posts: [
        { title: 'Frankie told Donnell he liked his set. Donnell is still asking what he meant by that',
          comments: ['what DID he mean by that', 'it\'s been six hours', 'Donnell has a whiteboard now', 'praying for Frankie'] },
        { title: 'Frankie\'s new disguise is "guy who is over it". He is not over it',
          comments: ['sunglasses indoors, classic', 'I saw a tear', 'it fogged the lenses', 'somebody hug him. not me'] }
      ],
      bigPost: {
        title: 'Donnell Rawlings is the toughest, least sensitive man in comedy. No notes',
        hits: ['donnell'], seconds: 25,
        text: 'Donnell is on the stage, reading the comments out loud to nobody.',
        comments: ['never seen that man cry. twice', 'what do you mean "no notes"', 'he\'s in the replies', 'he\'s in ALL the replies']
      }
    },
    3: {
      wallpaper: 'WOLF NIGHT',
      clips: ['Joe explains wolves to a wolf', 'Joe asks a bucket pull if he\'s ever done DMT', 'Three hours on elk. Cut it to thirty seconds'],
      mess: [{ art: 'mess_hair', name: 'clump of wolf fur' }, { art: 'mess_spill', name: 'wolf drool' }, { art: 'mess_hair', name: 'more wolf fur' }],
      posts: [
        { title: 'Frankie dressed up as a werewolf to fit in. The werewolf asked him to leave',
          comments: ['the WEREWOLF has standards', 'it was a bath mat', 'wolf did a tight five about it', 'Jamie pull up the bath mat'] },
        { title: 'Breaking: Frankie bombs so hard the wolf stopped howling',
          comments: ['nature is healing', 'that wolf used to love comedy', 'animal cruelty', 'it\'s entirely possible'] }
      ],
      bigPost: {
        title: 'Joe is live in the green room RIGHT NOW. He sounds about six foot four',
        hits: ['rogan'], seconds: 20,
        text: 'Two million people are watching Joe\'s podcast. He couldn\'t be happier.',
        comments: ['tuned in, he\'s on chimps', 'voice of a very tall man', 'who is the tiny guy on the wolf', 'JAMIE']
      }
    },
    4: {
      wallpaper: 'GET TO WORK',
      clips: ['Tony reads a name out wrong, blames Redban', 'Bucket pull cries. Tony asks about his shoes', 'Redban hits the wrong button (compilation, 3 hrs)'],
      mess: [{ art: 'mess_paper', name: 'bucket slip: "Tony\'s dad"' }, { art: 'mess_paper', name: 'bucket slip: "Redban is fired"' }, { art: 'mess_paper', name: 'bucket slip in crayon' }],
      posts: [
        { title: 'Frankie\'s name came out of the bucket and the bucket apologised',
          comments: ['classy bucket', 'the bucket has done more minutes than him', 'get the bucket a Netflix special', 'bucket 1, Frankie 0'] },
        { title: 'Tony interviewed Frankie for 9 minutes and learned nothing',
          comments: ['"what do you do for work" "hats"', 'he answered as someone else', 'twice', 'Tony looked at the camera like The Office'] }
      ],
      bigPost: {
        title: 'Tony Hinchcliffe\'s outfit tonight? Incredible. Whoever runs his sound must work so hard',
        hits: ['tony'], seconds: 25,
        text: 'Tony saw the post. He\'s on the stage, showing everybody the outfit.',
        comments: ['this is definitely not Redban', 'posted from "BOOTH-PC"', 'the jacket IS nice', 'get back to work Redban']
      }
    },
    5: {
      wallpaper: 'ONE BEER',
      clips: ['Shane tells one story. It\'s a trilogy', 'William drinks eleven root beers on stage', 'Last call, take four'],
      mess: [{ art: 'mess_can', name: 'one of Shane\'s cans' }, { art: 'mess_can', name: 'another of Shane\'s cans' }, { art: 'mess_spill', name: 'root beer puddle' }],
      posts: [
        { title: 'Shane bought Frankie a beer and then asked him who he was',
          comments: ['and then asked again', 'Frankie said "Doug"', 'they\'re best friends now, him and Doug', 'RIP Doug'] },
        { title: 'Frankie tried to pay his tab as somebody else',
          comments: ['the bartender also didn\'t know him', 'card said "MR HAT"', 'declined', 'so was his set'] }
      ],
      bigPost: {
        title: 'FREE BEER at the main stage. Shane\'s paying. He doesn\'t know yet',
        hits: 'everyone', seconds: 15,
        text: 'Everybody ran to the stage. There is no beer.',
        comments: ['omw', 'omw', 'there\'s no beer here', 'WHERE IS THE BEER REDBAN']
      }
    },
    6: {
      wallpaper: 'HELP',
      clips: ['episode_final_FINAL_9_REAL.mov', 'Forty minutes of screaming. Find the joke', 'Security footage of you. Right now'],
      mess: [{ art: 'mess_hair', name: 'hair. Nobody\'s claiming it' }, { art: 'mess_paper', name: 'note: "he\'s behind you"' }, { art: 'mess_can', name: 'can, still warm' }],
      posts: [
        { title: 'There are now three Frankies in the building and none of them are Frankie',
          comments: ['I\'m one of them', 'me too', 'which one of us is posting', 'guys I think I\'m Frankie'] },
        { title: 'Frankie took the hat off. There was another hat',
          comments: ['it\'s hats all the way down', 'he screamed. the hat screamed', 'delete this', 'I\'ve seen the last hat. don\'t look'] }
      ],
      bigPost: {
        title: 'I have locked the doors. Nobody is leaving this show. Signed, the sound guy',
        hits: 'everyone', seconds: 20,
        text: 'For once, they\'re scared of YOU.',
        comments: ['Redban has snapped', 'finally', 'he\'s been in there six nights', 'somebody check on the Lucia toy']
      }
    }
  }
};
