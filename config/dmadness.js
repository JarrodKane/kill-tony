// =====================================================================
// D-MADNESS: the Kill Tony band's bass player. Harmless. Every so often he
// gets up to pee, and you can watch him find his way back to the stage.
//   firstTrip / between  seconds before he heads off (a range)
//   route                the rooms he walks through, and seconds in each
//   stageSeconds         how long he plays before the next pee break
// Tony introduces him when you watch him (the 'seen:dmadness' moment in Clip Studio).
// =====================================================================
window.KTConfig = window.KTConfig || {};

KTConfig.dmadness = {
  name: 'D-Madness',
  art: 'dmadness',
  firstTrip: [15, 45],
  between: [40, 80],
  route: [['toilets', 9], ['hallway', 8], ['backstage', 8]],
  stageSeconds: 30
};
