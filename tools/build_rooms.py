#!/usr/bin/env python3
"""Draws every camera room except the stage into assets/art/rooms/.

  python3 tools/build_rooms.py

Each room is a class in tools/rooms/. Rooms with depth are placed in metres and
projected, so walls, floors, doors and posters share one vanishing point.
"""
from pathlib import Path

from rooms.backstage import Backstage
from rooms.bar import Bar
from rooms.beer_fridge import BeerFridge
from rooms.booth_corridor import OPEN, SHUT, BoothCorridor
from rooms.green_room import GreenRoom
from rooms.hallway import Hallway
from rooms.stairs import Stairs
from rooms.toilets import Toilets

OUTPUT_FOLDER = Path(__file__).resolve().parent.parent / 'assets' / 'art' / 'rooms'
BOOTH_DOOR_ON_LEFT, BOOTH_DOOR_ON_RIGHT = -1, 1


def all_rooms():
    return {
        'stairs': Stairs(),
        'rightdoor': BoothCorridor(BOOTH_DOOR_ON_LEFT, OPEN),
        'rightdoor_shut': BoothCorridor(BOOTH_DOOR_ON_LEFT, SHUT),
        'leftdoor': BoothCorridor(BOOTH_DOOR_ON_RIGHT, OPEN),
        'leftdoor_shut': BoothCorridor(BOOTH_DOOR_ON_RIGHT, SHUT),
        'greenroom': GreenRoom(),
        'fridge': BeerFridge(),
        'hallway': Hallway(),
        'bar': Bar(),
        'backstage': Backstage(),
        'toilets': Toilets(),
    }


def main():
    for name, room in all_rooms().items():
        (OUTPUT_FOLDER / f'{name}.svg').write_text(room.to_svg(), encoding='utf-8')
        print(f'{name}.svg')


if __name__ == '__main__':
    main()
