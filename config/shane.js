// =====================================================================
// SHANE GILLIS: nights with `shane: true`. He's drinking at the bar. Every so
// often he yells and comes to drag you out for a beer. Everybody else goes for
// a round. Doors don't stop him: hide under the desk until he's gone. Hiding
// from him is free. His clips are the shane moments in Clip Studio.
// =====================================================================
window.KTConfig = window.KTConfig || {};

KTConfig.shane = {
  name: 'Shane Gillis',
  firstVisit: [40, 50],     // seconds into the night
  nextVisit: [60, 85],      // seconds between visits
  warningSeconds: 6,        // from his yell to the booth
  inDoorwaySeconds: 2,      // the last part of that, when you can see him
  searchSeconds: 3.2,       // how long he looks around
  side: 'left',
  spots: { bar: { x: 70.5, y: 98, h: 52 }, hallway: { x: 73, y: 90, h: 56 } },
  warning: 'SHANE WANTS YOU TO COME DRINK. HIDE! (H)',
  roundLine: 'Shane bought a round. Everybody went to the bar.',
  leaveLines: [
    'Shane left you a warm Bud Light.',
    'Shane went back to the bar.',
    'Shane drank your energy drink and left.',
    'Shane told the mixer a story about his dad and left.'
  ],
  killLine: 'One beer, he said. It is now Thursday.'
};
