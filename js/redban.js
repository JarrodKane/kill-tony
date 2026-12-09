// Redban (you), at his desk on the two door cameras while that door is open.
(function () {
  'use strict';
  const KT = window.KT;
  const SPOTS = { leftdoor: { art: 'redban', x: 85.3, y: 59.2, h: 16.5 }, rightdoor: { art: 'redban_right', x: 14.7, y: 59.2, h: 16.5 } };

  KT.Redban = {
    camSprites(room) {
      const { boothDoor } = KTConfig.rooms[room];
      if (!boothDoor || KT.Office.isDoorClosed(boothDoor.side)) return [];
      return [{ key: 'redban', mood: this.isInDanger(room) ? 'nervous' : 'idle', cls: 'in-booth', z: 1, ...SPOTS[room] }];
    },
    isInDanger(room) {
      return KT.Monsters.camSprites(room).length > 0 || KT.Monsters.atDoor(KTConfig.rooms[room].boothDoor.side).length > 0;
    }
  };
})();
