// =====================================================================
// VOICES: real Kill Tony clips that play on game events.
//
// WHICH clips play WHERE is set in Clip Studio (tools/clipper), which
// writes config/clips.js. This file only sets how each moment behaves:
//   label    what the moment is (shown in Clip Studio)
//   chance   0-1, how often that moment speaks at all
//   overlap  true = may play over a voice line (laughs, cheers)
//   caption  false = no subtitle for this moment
//   cutsIn   true = never skipped: whoever is talking gets cut off
//   after    seconds to wait first, so a knock or a howl can finish
// A clip is picked at random. None repeats until they've all had a turn.
// Voice lines never overlap: `gap` seconds must pass after one ends.
//
// `effects` are the sound effects, as 'sound:<name>' or 'sound:<name>:<person>'.
// A clip picked for one replaces the computer-made sound.
//   sided    true = it comes from the left or right door
// =====================================================================
window.KTConfig = window.KTConfig || {};

KTConfig.voices = {
  enabled: true,
  volume: 0.9,
  gap: 1.2,
  overheard: { volume: 0.7, lookFor: 1, quietFor: 20 },  // people on camera: seconds you watch before they talk, and before they talk again
  shutDoorVolume: 0.45,   // how loud someone is through a shut door

  events: {
    'atDoor:pat':        { label: 'Pat arrives at a door',             cutsIn: true, after: 0.8 },
    'atDoor:dedrick':    { label: 'Dedrick arrives at a door',         cutsIn: true },
    'atDoor:frankie':    { label: 'Frankie arrives at a door',         cutsIn: true },
    'atDoor:william':    { label: 'William arrives at a door',         cutsIn: true },
    'atDoor:donnell':    { label: 'Donnell arrives at a door (after his knock)', cutsIn: true, after: 0.6 },
    'ignored:donnell':   { label: 'Donnell is being ignored',          chance: 0.7 },
    'pleased:donnell':   { label: 'Donnell leaves happy',              chance: 1 },
    'atDoor:tony':       { label: 'Tony comes to check on you',        cutsIn: true },
    'ignored:tony':      { label: 'Tony catches you slacking off',     chance: 1 },
    'pleased:tony':      { label: 'Tony leaves happy (you looked busy)', chance: 1 },
    'atDoor:rogan':      { label: 'Joe Rogan reaches a door (on the werewolf)', cutsIn: true },
    'restless:rogan':    { label: 'Joe Rogan is losing viewers (warning)', chance: 1 },
    'calmed:rogan':      { label: 'Joe Rogan calms down (you watched)', chance: 0.6 },
    'charging:rogan':    { label: 'Joe Rogan gets on the werewolf',    cutsIn: true, after: 1.1 },
    'blocked:rogan':     { label: 'Joe Rogan gives up (door held)',    chance: 0.8 },
    'fiona:arrive':      { label: 'Fiona parks at your left door',     cutsIn: true, after: 0.6 },
    'fiona:turnAway':    { label: 'Fiona sends a monster away',        chance: 1 },
    'fiona:leave':       { label: 'Fiona heads back to the bar',       cutsIn: true },
    'fiona:joke':        { label: 'You click Fiona (she tells a joke)', chance: 1 },
    'pulled:pat':        { label: 'Tony pulls Pat from the bucket (Night 4)',     chance: 1 },
    'pulled:dedrick':    { label: 'Tony pulls Dedrick from the bucket (Night 4)', chance: 1 },
    'pulled:frankie':    { label: 'Tony pulls Frankie from the bucket (Night 4)', chance: 1 },
    'pulled:donnell':    { label: 'Tony pulls Donnell from the bucket (Night 4)', chance: 1 },
    'pulled:william':    { label: 'Tony pulls William from the bucket (Night 4)', chance: 1 },
    'pulled:rogan':      { label: 'Tony pulls Joe Rogan from the bucket (Night 4)', chance: 1 },
    'seen:pat':          { label: 'You spot Pat on a camera',          chance: 1 },
    'seen:dedrick':      { label: 'You spot Dedrick on a camera',      chance: 1 },
    'seen:frankie':      { label: 'You spot Frankie on a camera',      chance: 1 },
    'seen:donnell':      { label: 'You spot Donnell on a camera',      chance: 1 },
    'seen:william':      { label: 'You spot William on a camera',      chance: 1 },
    'seen:rogan':        { label: 'You watch Joe Rogan do his podcast', chance: 1 },
    'seen:tony':         { label: 'You spot Tony on a camera',         chance: 1 },
    'seen:fiona':        { label: 'You spot Fiona on a camera',        chance: 1 },
    'shane:coming':      { label: 'Shane yells: he\'s coming to get you (Night 5)', cutsIn: true },
    'shane:looking':     { label: 'Shane looks for you in the booth', cutsIn: true },
    'shane:leave':       { label: 'Shane gives up and goes back to the bar', cutsIn: true },
    'seen:dmadness':     { label: 'You spot D-Madness on a camera',    chance: 1 },
    'seen:shane':        { label: 'You spot Shane on a camera',        chance: 1 },
    'visit:jd':          { label: 'JD McCann reads you a poem',        chance: 1 },
    'visit:hans':        { label: 'Hans Kim drops by',                 chance: 1 },
    'visit:ari':         { label: 'Ari Matti drops by',                chance: 1 },
    'heidi:found':       { label: 'You find Heidi behind the beer fridge', chance: 1 },
    'visit:heidi':       { label: 'Heidi brings you a beer',           chance: 1 },
    'heidi:calm':        { label: 'Heidi calms Tony down at your door (Night 4)', cutsIn: true, after: 1.5 },
    'blocked:pat':       { label: 'Pat gives up (door held)',          chance: 0.6 },
    'blocked:dedrick':   { label: 'Dedrick gives up (door held)',      chance: 0.7 },
    'blocked:frankie':   { label: 'Frankie gives up (door held)',      chance: 0.7 },
    'blocked:william':   { label: 'William steps back (door held)',    chance: 0.8 },
    'roast':             { label: 'Reddit roast lands on Frankie',     chance: 1 },
    'bounced':           { label: 'Item bounces off William',          chance: 0.8 },
    'used:goldenTicket': { label: 'Golden ticket thrown',              chance: 1 },
    'laugh':             { label: 'Item hits (crowd laugh)',           chance: 0.7, overlap: true, caption: false },
    'cutterWrong':       { label: 'Mistake in KT Cutter',              chance: 0.6 },
    'timmy:appear':      { label: 'Timmy shows up on the fridge cam',  chance: 0.9 },
    'timmy:fail':        { label: 'Timmy got away with a can',         chance: 1 },
    'menu:play':         { label: 'Menu: you press PLAY',              caption: false },
    'menu:how':          { label: 'Menu: you open HOW TO PLAY',        caption: false },
    'menu:locked':       { label: 'Menu: you click a locked night',    caption: false },
    'menu:quit':         { label: 'Menu: you quit to the title',       caption: false },
    'nightIntro:1':      { label: 'Night 1 starts (12 AM screen)',     chance: 1 },
    'nightIntro:2':      { label: 'Night 2 starts (12 AM screen)',     chance: 1 },
    'nightIntro:3':      { label: 'Night 3 starts (12 AM screen)',     chance: 1 },
    'nightIntro:4':      { label: 'Night 4 starts (12 AM screen)',     chance: 1 },
    'nightIntro:5':      { label: 'Night 5 starts (12 AM screen)',     chance: 1 },
    'nightIntro:6':      { label: 'Night 6 starts (12 AM screen)',     chance: 1 },
    'caught:pat':        { label: 'Pat got you (his last word)',       chance: 1 },
    'caught:dedrick':    { label: 'Dedrick got you (his last word)',   chance: 1 },
    'caught:frankie':    { label: 'Frankie got you (his last word)',   chance: 1 },
    'caught:donnell':    { label: 'Donnell got you (his last word)',   chance: 1 },
    'caught:william':    { label: 'William got you (his last word)',   chance: 1 },
    'caught:rogan':      { label: 'Joe Rogan got you (his last word)', chance: 1 },
    'caught:shane':      { label: 'Shane got you (his last word)',     chance: 1 },
    'gameOver':          { label: 'Game over screen, after the last word', chance: 1 },
    'cheer':             { label: '6 AM win (crowd)',                  chance: 1, overlap: true, caption: false },
    'winSong':           { label: '6 AM win (Nicole + Dr. Phil sing)', chance: 1, caption: false },
    'winPoem':           { label: '6 AM win, Night 3 (JD reads a poem)', chance: 1, caption: false },
    'winBow':            { label: '6 AM win, Night 5 (everyone takes a bow)', chance: 1 },
    'win':               { label: '6 AM win (voice, after the song)', chance: 1 }
  },

  effects: {
    'sound:gargle:dedrick':            { label: 'Dedrick gargles or mumbles on his way to you', sided: true },
    'sound:pat_giggle:pat':            { label: 'Pat giggles outside your door', sided: true },
    'sound:donnell_knock:donnell':     { label: 'Donnell knocks', sided: true },
    'sound:werewolf_howl:rogan':       { label: 'The werewolf howls (Joe is coming)', sided: true },
    'sound:werewolf_gallop:rogan':     { label: 'The werewolf gallops (about 6 seconds)', sided: true },
    'sound:fiona_horn:fiona':          { label: 'Fiona beeps as she parks', sided: true },
    'sound:tony_put_that_back:timmy':  { label: 'You catch Timmy and Tony tells him off' },
    'sound:joke_groan:william':        { label: 'Crowd groans: your joke did nothing to William' },
    'sound:redban_scream:redban':      { label: 'Redban yells (the stairs poster)' },
    'sound:hide:redban':               { label: 'Redban ducks under the desk' },
    'sound:adam_ray:adam':             { label: 'Adam Ray storms in' },
    'sound:adam_nicole_duet:adam':     { label: 'Adam Ray and Nicole sing together' },
    'sound:nicole_song:nicole':        { label: 'Nicole sings on stage (about 20 seconds)' },
    'sound:kitten_meow':               { label: 'Kitten meows: 5 AM, one hour left' },
    'sound:bear_roar':                 { label: 'The bear roars: a monster got you' },
    'sound:jumpscare':                 { label: 'Jumpscare hit, under the bear roar' },
    'sound:door_bang':                 { label: 'Someone bangs on your shut door', sided: true },
    'sound:door_close':                { label: 'A door opens or shuts', sided: true },
    'sound:footsteps':                 { label: 'Footsteps while you hide or the power is out' },
    'sound:power_down':                { label: 'The stream power runs out' },
    'sound:hour_chime':                { label: 'The clock strikes a new hour' },
    'sound:six_am':                    { label: '6 AM: you survived (theme or band)' },
    'sound:cam_switch':                { label: 'You switch cameras (very short)' },
    'sound:item_throw':                { label: 'You throw something' },
    'sound:item_hit':                  { label: 'Your throw hits someone', sided: true },
    'sound:item_pickup':               { label: 'You pick something up on the cameras' },
    'sound:mess_clean':                { label: 'You pick up a mess on the stage (very short)' },
    'sound:task_complete':             { label: 'You finish a job on the TO-DO note' },
    'sound:edit_bell':                 { label: 'KT Cutter: BELL button' },
    'sound:edit_laugh':                { label: 'KT Cutter: LAUGH button' },
    'sound:edit_band':                 { label: 'KT Cutter: BAND button (under a second)' },
    'sound:walk_on':                   { label: 'You press the BAND button on the mixer (walk-on music)' },
    'sound:edit_bucket':               { label: 'KT Cutter: BUCKET button' },
    'sound:edit_wrong':                { label: 'KT Cutter: wrong button' },
    'sound:pc_post':                   { label: 'You send a Reddit post' },
    'sound:ui_click':                  { label: 'Menu: you click a button (very short)' },
    'sound:night_start':               { label: 'Menu: you pick a night (under a second)' },
    'sound:achievement':               { label: 'Achievement unlocked' },
    'sound:lucia_squeak':              { label: 'You squeak the Lucia bobblehead' }
  }
};
