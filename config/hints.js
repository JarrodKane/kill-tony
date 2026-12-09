// =====================================================================
// FIRST-TIME HINTS: the game tells new players what to do the first time
// each thing happens. Each hint shows once per browser (remembered in
// localStorage). Set enabled: false to turn them all off.
// {name} = monster name, {side} = LEFT / RIGHT, {key} = A / D, {item} = item name
// =====================================================================
window.KTConfig = window.KTConfig || {};

KTConfig.hints = {
  enabled: true,
  seconds: 5,                 // how long a hint stays up
  lines: {
    start: 'Survive till 6 AM. Watch both doorways. Do the jobs on the TO-DO note to get stuff to throw.',
    atDoor: '{name} is at the {side} door! Shut it ({key}) or throw something (1).',
    gargle: 'That\'s Dedrick mumbling on the {side}. He\'s coming: shut the {side} door when he shows up.',
    firstItem: 'You got a {item}! Tap it (or press 1) to throw it at whoever is at your door.',
    hide: 'Doors busy? HIDE under the desk (H). They look around and leave. William always checks, though.',
    donnell: 'Donnell just wants to talk. Leave the {side} door OPEN and look at him. Ignore him and he crashes out.',
    tony: 'It\'s the boss. LOOK BUSY! Leave the {side} door OPEN and get on the cameras until he leaves.',
    roganRestless: 'Joe needs an audience! Watch his podcast on the GREEN ROOM camera (2B) until he calms down.',
    roganCharge: 'Joe got on the werewolf! He\'s coming from the {side}. Shut the {side} door!',
    lowPower: 'Stream power is low! Only shut doors when someone is actually there.',
    patWatch: 'Pat gets closer the longer you watch him. Look away!',
    frankie: 'Frankie keeps coming back. Roast him on r/killtony (booth PC) to send him packing.'
  },
  // Used instead on phones / tablets (no keyboard). Missing = use the line above.
  touchLines: {
    hide: 'Doors busy? Tap HIDE to duck under the desk. They look around and leave. William always checks, though.',
    atDoor: '{name} is at the {side} door! Tap the flashing DOOR button, or tap an item to throw it.',
    firstItem: 'You got a {item}! Tap it at the top of the screen to throw it at whoever is at your door.'
  }
};
