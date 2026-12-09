#!/usr/bin/env python3
"""Plays the real game in headless Chrome and checks the core rules.

  python3 tests/test_game.py      (needs: pip install playwright, Google Chrome)
"""
import functools
import os
import sys
import threading
import unittest
from concurrent.futures import ProcessPoolExecutor
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from playwright.sync_api import sync_playwright

GAME_FOLDER = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
INDEX_URL = f'file://{GAME_FOLDER}/index.html'
CAMERA_ZOOM_MS = 400
BROWSERS_AT_ONCE = 6

TEST_HELPERS = """
window.advance = seconds => {
  for (let i = 0; i < seconds * 10 && !KT.state.over; i++) KT.Game.update(0.1);
};
window.sendToDoor = (id, side) => {
  const monster = KT.Monsters.get(id);
  monster.cfg.activeFrom = 0;
  monster.arriveAtDoor(side);
  return monster;
};
window.keepMonstersAway = () => KT.Monsters.list.forEach(monster => { monster.tick = () => {}; });
"""


class QuietFileHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


class BoothTestCase(unittest.TestCase):
    night = 1
    url = INDEX_URL

    @classmethod
    def setUpClass(cls):
        cls.playwright = sync_playwright().start()
        cls.browser = cls.playwright.chromium.launch(channel='chrome', args=['--autoplay-policy=no-user-gesture-required'])

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.playwright.stop()

    def setUp(self):
        self.errors = []
        self.page = self.browser.new_page(viewport={'width': 1600, 'height': 900})
        self.page.on('pageerror', lambda error: self.errors.append(str(error)))
        self.page.on('console', lambda message: self.errors.append(message.text) if message.text.startswith(('[bus]', '[timer]')) else None)
        self.page.goto(self.url)
        self.run_js(f'KT.Screens.intro = (night, done) => done(); KT.Game.startNight({self.night});')
        self.page.wait_for_function('KT.Game.running', timeout=15000)
        self.page.evaluate(TEST_HELPERS)
        self.run_js('KT.Game.running = false; KT.state.t = 25; keepMonstersAway();')

    def tearDown(self):
        self.page.close()
        self.assertEqual(self.errors, [])

    def run_js(self, body):
        return self.page.evaluate('() => {' + body + '}')


class PoetryEndingTest(BoothTestCase):
    night = 3

    def test_jd_reads_a_poem_in_the_lane(self):
        self.run_js('KT.Game.win();')
        self.page.wait_for_function("document.getElementById('lane-words').textContent.length > 20", timeout=8000)
        self.assertTrue(self.page.is_visible('#lane-jd'))
        self.assertFalse(self.page.is_visible('.ny-scene'))


class ShaneTest(BoothTestCase):
    night = 5

    def after_he_yells(self, action):
        return self.run_js("KT.Shane.secondsLeft = 0; advance(0.2);" + action + "return KT.state.over;")

    def test_shane_gets_you_if_you_do_not_hide(self):
        self.assertTrue(self.after_he_yells('advance(7);'))

    def test_doors_do_not_stop_shane(self):
        self.assertTrue(self.after_he_yells("KT.Office.toggleDoor('left'); KT.Office.toggleDoor('right'); advance(7);"))

    def test_shane_leaves_if_you_hide_the_whole_time(self):
        self.assertFalse(self.after_he_yells('KT.Hide.toggle(); advance(11);'))
        self.assertEqual(self.run_js('return [KT.Shane.phase, KT.Hide.isHiding(), KT.state.holdMonsters];'), ['drinking', False, 0])

    def test_shane_gets_you_if_you_come_out_too_soon(self):
        self.assertTrue(self.after_he_yells('KT.Hide.toggle(); advance(7); KT.Hide.toggle(); advance(0.2);'))

    def test_you_can_always_hide_from_shane(self):
        self.assertFalse(self.after_he_yells('KT.state.hideReadyAt = 999; KT.Hide.toggle(); advance(11);'))

    def test_shane_buys_everyone_a_round(self):
        at_doors = self.run_js("sendToDoor('william', 'right'); KT.Shane.secondsLeft = 0; advance(0.2); return KT.Monsters.atDoor('right').length;")
        self.assertEqual(at_doors, 0)

    def test_shane_yells_then_looks_then_leaves(self):
        said = self.run_js("""
            const said = [], say = KT.Voices.say;
            KT.Voices.say = function (name, options) { said.push(name); return say.call(this, name, options); };
            KT.Shane.secondsLeft = 0; advance(0.2); KT.Hide.toggle(); advance(11);
            return said.filter(name => name.startsWith('shane:'));""")
        self.assertEqual(said, ['shane:coming', 'shane:looking', 'shane:leave'])

    def test_the_whole_cast_takes_a_bow(self):
        self.run_js('KT.Game.win();')
        self.assertEqual(self.page.locator('#bow-cast canvas').count(), 13)


class HeidiTest(BoothTestCase):
    night = 4

    def setUp(self):
        super().setUp()
        self.run_js("KT.Visitors.expected = []; KTConfig.voices.enabled = false; KT.Events.fire('heidi');")

    def test_heidi_brings_you_a_beer(self):
        gained = self.run_js("""
            KT.state.power = 50; advance(9);
            const visitor = KT.Visitors.visit.person.name; advance(5);
            return [visitor, KT.state.power > 55];""")
        self.assertEqual(gained, ['Heidi Regina', True])

    def test_heidi_comes_back_if_someone_interrupts(self):
        visitor = self.run_js("""
            advance(9); const { side } = KT.Visitors.visit;
            KT.Office.toggleDoor(side); advance(1); KT.Office.toggleDoor(side); advance(5);
            return KT.Visitors.visit.person.name;""")
        self.assertEqual(visitor, 'Heidi Regina')

    def test_heidi_calms_tony_down_while_you_slack_off(self):
        result = self.run_js("""
            advance(20); const tony = sendToDoor('tony', 'left'); tony.attackTimer = 1; advance(6);
            return [KT.state.over, tony.atDoorSide, tony.waitT];""")
        self.assertEqual(result, [False, None, 90])

    def test_heidi_only_saves_you_from_tony_once(self):
        caught = self.run_js("""
            advance(20); sendToDoor('tony', 'left'); advance(6);
            sendToDoor('tony', 'left'); advance(15);
            return KT.state.over;""")
        self.assertTrue(caught)


class GameTest(BoothTestCase):
    def test_surviving_until_six_wins_the_night(self):
        self.run_js('advance(340);')
        self.assertTrue(self.page.is_visible('#screen-win'))

    def test_open_door_gets_you_caught(self):
        caught = self.run_js("sendToDoor('pat', 'left'); advance(20); return KT.state.over;")
        self.assertTrue(caught)

    def test_closed_door_sends_a_monster_away(self):
        at_door = self.run_js(
            "KT.Office.toggleDoor('left'); const pat = sendToDoor('pat', 'left'); advance(5); return pat.atDoorSide;")
        self.assertIsNone(at_door)

    def test_cap_fools_a_monster(self):
        result = self.run_js(
            "const pat = sendToDoor('pat', 'left'); pat.attackTimer = 1; KT.Items.wearCap(); advance(2);"
            'return [KT.state.over, pat.atDoorSide];')
        self.assertEqual(result, [False, None])

    def test_throwing_a_book_clears_the_door(self):
        at_door = self.run_js(
            "KT.Tasks.give('smallBook'); const pat = sendToDoor('pat', 'left'); KT.Items.use(0); return pat.atDoorSide;")
        self.assertIsNone(at_door)

    def test_cleaning_the_stage_pays_one_joke_book(self):
        inventory = self.run_js(
            'advance(1); KT.Tasks.mess.slice().forEach(m => KT.Tasks.clean(m.uid)); return KT.state.inventory;')
        self.assertEqual(inventory, ['smallBook'])

    def test_stage_cannot_be_cleaned_while_carrying_two_books(self):
        inventory = self.run_js(
            "advance(1); KT.Tasks.give('smallBook'); KT.Tasks.give('bigBook');"
            'KT.Tasks.mess.slice().forEach(m => KT.Tasks.clean(m.uid)); return KT.state.inventory;')
        self.assertEqual(inventory, ['smallBook', 'bigBook'])

    def test_next_cap_never_appears_where_the_last_one_was(self):
        repeats = self.run_js("""
            let repeats = 0;
            for (let i = 0; i < 100; i++) {
              const cap = KT.Items.onCams[0] || KT.Items.spawn();
              KT.Items.pickup(cap.uid);
              if (KT.Items.spawn().room === cap.room) repeats++;
            }
            return repeats;""")
        self.assertEqual(repeats, 0)

    def test_hiding_makes_a_monster_leave(self):
        result = self.run_js(
            "const pat = sendToDoor('pat', 'left'); KT.Hide.toggle(); advance(3); return [KT.state.over, pat.atDoorSide];")
        self.assertEqual(result, [False, None])

    def test_hiding_does_not_fool_william(self):
        caught = self.run_js(
            "const william = sendToDoor('william', 'left'); william.attackTimer = 2;"
            'KT.Hide.toggle(); advance(3); return KT.state.over;')
        self.assertTrue(caught)

    def test_breath_runs_out_and_needs_time_to_come_back(self):
        result = self.run_js(
            'KT.Hide.toggle(); advance(7); const ranOut = !KT.Hide.isHiding(); KT.Hide.toggle();'
            'return [ranOut, KT.Hide.isHiding()];')
        self.assertEqual(result, [True, False])

    def test_desk_controls_do_nothing_while_hiding(self):
        result = self.run_js(
            "KT.Hide.toggle(); KT.Office.toggleDoor('left'); KT.Office.toggleCams(); KT.PC.open();"
            'return [KT.state.doors.left, KT.state.camsUp, KT.state.pcOpen];')
        self.assertEqual(result, [False, False, False])

    def test_power_out_catches_you_in_the_open(self):
        self.assertTrue(self.run_js('KT.state.power = 0.001; advance(20); return KT.state.over;'))

    def test_hiding_survives_the_first_power_out_visit(self):
        over = self.run_js("""
            KT.state.power = 0.001;
            advance(0.2);
            while (!document.querySelector('#game.hide-now')) advance(0.1);
            KT.Hide.toggle();
            advance(8);
            return KT.state.over;""")
        self.assertFalse(over)

    def test_cap_fools_a_power_out_visitor(self):
        over = self.run_js("""
            KT.state.power = 0.001;
            advance(0.2);
            while (!document.querySelector('#game.hide-now')) advance(0.1);
            KT.Items.wearCap();
            advance(8);
            return KT.state.over;""")
        self.assertFalse(over)

    def test_hour_banner_stays_up_long_enough_to_read(self):
        self.run_js("KT.Hints.hide(); KTConfig.hints.enabled = false; KT.bus.emit('hour', 2);")
        self.page.wait_for_timeout(1500)
        self.assertEqual(self.page.get_attribute('#hour-banner', 'class'), 'on')

    def test_roast_job_waits_until_frankie_is_around(self):
        jobs = "return KT.Tasks.todoLines().map(({ id }) => id);"
        self.assertNotIn('reddit', self.run_js(jobs))
        self.assertIn('reddit', self.run_js('KT.state.hour = 2; ' + jobs))

    def test_leaving_an_edit_starts_its_round_again(self):
        left, back, ready = self.run_js("""
            const cutter = KT.PC.apps.cutter;
            KT.PC.open('cutter');
            cutter.start();
            advance(6);
            KT.PC.close();
            const left = cutter.phase;
            advance(6);
            KT.PC.open('cutter');
            const back = cutter.phase;
            advance(6);
            return [left, back, cutter.phase];""")
        self.assertEqual((left, back, ready), ('left', 'show', 'input'))

    def test_whole_edit_pays_a_golden_ticket(self):
        inventory = self.run_js("""
            const cutter = KT.PC.apps.cutter;
            KT.PC.open('cutter');
            cutter.start();
            KTConfig.tasks.cutter.rounds.forEach(() => {
              advance(6);
              [...cutter.seq].forEach(pad => cutter.press(pad));
            });
            return KT.state.inventory;""")
        self.assertEqual(inventory, ['goldenTicket'])

    def open_camera(self, room):
        self.run_js(f"if (!KT.state.camsUp) KT.Office.toggleCams(); KT.Cameras.show('{room}');")
        self.page.wait_for_timeout(CAMERA_ZOOM_MS)

    def click_scenery(self, room, spot_id):
        spot = self.run_js(f"return KTConfig.rooms.{room}.hotspots.find(spot => spot.id === '{spot_id}');")
        self.page.mouse.click((spot['x'] + spot['w'] / 2) * 16, (spot['y'] + spot['h'] / 2) * 9)

    def test_clicking_spotlight_mic_and_drums_brings_out_nicole(self):
        self.open_camera('stage')
        self.run_js('KT.Monsters.list.forEach(monster => { monster.room = null; });')
        for spot_id in ('spotlight', 'mic', 'drums'):
            self.click_scenery('stage', spot_id)
        self.assertTrue(self.run_js("return KT.Events.isActive('nicole');"))

    def test_door_cameras_show_whether_the_door_is_shut(self):
        pictures = self.run_js("""
            KT.Office.toggleDoor('right');
            KT.Office.toggleCams();
            return ['leftdoor', 'rightdoor'].map(room => {
              KT.Cameras.show(room);
              return KT.Cameras.bg.getAttribute('src');
            });""")
        self.assertEqual(pictures, ['assets/art/rooms/leftdoor.svg', 'assets/art/rooms/rightdoor_shut.svg'])

    def test_every_scenery_spot_can_be_clicked(self):
        self.run_js("window.inputs = []; KT.bus.on('input', id => inputs.push(id));")
        spots = self.run_js("""
            return Object.entries(KTConfig.rooms).flatMap(([room, config]) =>
              (config.hotspots || []).map(spot => [room, spot.id]));""")
        for room, spot_id in spots:
            self.open_camera(room)
            self.click_scenery(room, spot_id)
        inputs = self.run_js('return inputs;')
        missed = [spot for spot in spots if not any(i.startswith(':'.join(spot)) for i in inputs)]
        self.assertEqual(missed, [])

    def test_knocking_on_the_fridge_note_finds_heidi(self):
        self.open_camera('fridge')
        for _ in range(3):
            self.click_scenery('fridge', 'note')
        self.assertTrue(self.run_js("return KT.Events.actors.has('heidi');"))

    def test_knocking_on_the_stall_hole_gets_you_pulled(self):
        self.open_camera('toilets')
        for _ in range(3):
            self.click_scenery('toilets', 'hole')
        self.run_js('advance(0.1);')
        self.page.wait_for_timeout(300)
        self.page.mouse.click(1345, 530)
        self.assertTrue(self.run_js('return !!KT.Progress.get().achievements.bucketpull;'))


class CastTest(BoothTestCase):
    night = 4

    def test_every_character_can_act_out_every_mood(self):
        self.run_js('return Promise.all(Object.keys(Toons.characters).map(id => KT.Art.loadToon(id)))')
        self.run_js("""
            const pen = new Toons.Ink.Pen(document.createElement('canvas').getContext('2d'));
            Object.values(Toons.characters).forEach(character =>
              ['idle', 'door', 'sing', 'charge', 'roll', 'frozen', 'scare'].forEach(mood =>
                character.draw(pen, { time: 1.5, mood })));""")

    def test_every_face_is_loaded_before_the_night_starts(self):
        missing = self.run_js("""
            const cast = KT.Game.artFor(KT.state.nightCfg).filter(id => KT.Art.isToon(id));
            return cast.flatMap(id => Toons.characters[id].faces).filter(face => !Toons.Faces.has(face));""")
        self.assertEqual(missing, [])

    def test_every_night_opens_with_its_own_clip(self):
        silent_nights = self.run_js(
            "return KTConfig.nights.filter(night => night.playable && !KT.Voices.has(`nightIntro:${night.id}`)).map(({ id }) => id);")
        self.assertEqual(silent_nights, [])

    def test_jumpscare_stars_whoever_got_you(self):
        self.run_js("sendToDoor('dedrick', 'left'); advance(30);")
        self.assertEqual(self.page.get_attribute('#jumpscare canvas', 'data-toon'), 'dedrick')


class NightTwoTest(BoothTestCase):
    night = 2

    def test_donnell_leaves_happy_when_you_look_at_him(self):
        result = self.run_js(
            "const donnell = sendToDoor('donnell', 'left'); advance(7); return [KT.state.over, donnell.atDoorSide];")
        self.assertEqual(result, [False, None])

    def test_donnell_crashes_out_if_you_shut_the_door_on_him(self):
        caught = self.run_js("KT.Office.toggleDoor('left'); sendToDoor('donnell', 'left'); advance(12); return KT.state.over;")
        self.assertTrue(caught)

    def test_donnell_crashes_out_if_you_stay_on_the_cameras(self):
        caught = self.run_js("KT.Office.toggleCams(); sendToDoor('donnell', 'left'); advance(12); return KT.state.over;")
        self.assertTrue(caught)

    def test_donnell_crashes_out_if_you_stay_on_the_pc(self):
        caught = self.run_js("KT.PC.open(); sendToDoor('donnell', 'left'); advance(12); return KT.state.over;")
        self.assertTrue(caught)

    def test_donnell_waits_while_someone_else_is_at_a_door(self):
        at_door = self.run_js("""
            sendToDoor('pat', 'left');
            const donnell = KT.Monsters.get('donnell');
            donnell.idx = donnell.path.length - 1;
            donnell.advance();
            return donnell.atDoorSide;""")
        self.assertIsNone(at_door)

    def test_band_button_sends_william_back_to_the_stage_once(self):
        self.run_js("sendToDoor('william', 'left');")
        self.page.click('#band-btn')
        self.assertEqual(self.run_js("return KT.Monsters.get('william').room;"), 'stage')
        self.run_js("sendToDoor('william', 'left'); KT.BandButton.press();")
        self.assertEqual(self.run_js("return KT.Monsters.get('william').atDoorSide;"), 'left')


class CrowdTest(BoothTestCase):
    night = 5

    def test_everyone_in_a_room_stands_somewhere_else(self):
        crowded = self.run_js("""
            const isCrowded = room => {
                KT.Monsters.list.forEach(monster => { monster.room = room; });
                const places = KT.Monsters.camSprites(room).map(({ x }) => x);
                return new Set(places).size < places.length;
            };
            return ['stage', 'backstage', 'hallway', 'stairs', 'leftdoor', 'rightdoor'].filter(isCrowded);""")
        self.assertEqual(crowded, [])

    def test_nobody_moves_over_when_someone_leaves(self):
        before, after = self.run_js("""
            const [frankie, william] = ['frankie', 'william'].map(id => KT.Monsters.get(id));
            const whereIsWilliam = () => KT.Monsters.camSprites('hallway').find(({ key }) => key === 'm-william').x;
            frankie.room = william.room = 'hallway';
            const before = whereIsWilliam();
            frankie.room = 'leftdoor';
            return [before, whereIsWilliam()];""")
        self.assertEqual(before, after)

    def test_shane_waits_until_fiona_has_gone(self):
        self.assertEqual(self.run_js("KT.Fiona.parkAtDoor(); KT.Shane.secondsLeft = 0; advance(5); return KT.Shane.phase;"), 'drinking')

    def test_fiona_waits_until_shane_has_gone(self):
        self.assertEqual(self.run_js("KT.Shane.setOff(); KT.Fiona.secondsLeft = 0; advance(2); return KT.Fiona.phase;"), 'waiting')

    def test_fiona_does_not_barge_in_on_a_friend(self):
        phase = self.run_js("KT.Visitors.arrive('jd', 'left'); KT.Fiona.rollOver(); KT.Fiona.secondsLeft = 0; advance(1); return KT.Fiona.phase;")
        self.assertEqual(phase, 'rolling')


class RedditTest(BoothTestCase):
    night = 2

    def titles_on(self, night):
        return set(self.run_js(f"KT.state.night = {night}; KT.PC.apps.reddit.reset(); return KTConfig.flavour.nights[{night}].posts.concat(KTConfig.flavour.nights[{night}].bigPost).map(post => post.title);"))

    def test_every_night_has_its_own_posts(self):
        nights = [self.titles_on(night) for night in range(1, 7)]
        self.assertEqual(len(set.union(*nights)), sum(map(len, nights)))

    def test_every_post_fits_in_the_window(self):
        too_tall = self.run_js("""
            document.body.classList.add('small');
            return KTConfig.nights.map(({ id }) => id).filter(night => {
                KT.state.night = night;
                KT.PC.apps.reddit.reset();
                KT.PC.open('reddit');
                const body = document.querySelector('.pc-body');
                return body.scrollHeight > body.clientHeight;
            });""")
        self.assertEqual(too_tall, [])

    def test_big_post_sends_donnell_away_once(self):
        donnell_at, big_posts_left = self.run_js("""
            KT.state.hour = 1;
            const donnell = sendToDoor('donnell', 'left');
            KT.PC.open('reddit');
            document.querySelector('.big-post').click();
            advance(4.5);
            KT.state.t += 200;
            KT.PC.refresh();
            return [donnell.atDoorSide, document.querySelectorAll('.big-post').length];""")
        self.assertEqual([donnell_at, big_posts_left], [None, 0])


class SelectScreenTest(BoothTestCase):
    def secrets_board(self, found):
        return self.run_js(f"KT.Screens.renderSecrets({found}); return document.querySelector('.secrets').textContent;")

    def test_only_found_secrets_are_listed(self):
        self.assertEqual(self.secrets_board('{}'), '')
        self.assertEqual(self.secrets_board("{ lucia: { title: 'Lucia Superfan' } }"), 'SECRETS FOUND★ Lucia Superfan')

    def test_how_to_play_leaves_out_later_nights(self):
        self.run_js("KT.Screens.show('title'); KT.Screens.toggleHowTo();")
        self.assertTrue(self.page.is_visible('#howto [data-toon=pat]'))
        self.assertFalse(self.page.is_visible('#howto [data-toon=shane]'))

    def test_the_menu_talks(self):
        said = self.run_js("""
            const said = [];
            KT.Voices.say = moment => said.push(moment);
            KT.Screens.show('title');
            document.querySelector('.lineup [data-toon=tony]').click();
            document.getElementById('btn-play').click();
            document.querySelector('.night-card.locked').click();
            return said;""")
        self.assertEqual(said, ['seen:tony', 'menu:play', 'menu:locked'])


class VoicemailTest(BoothTestCase):
    def test_you_can_step_back_and_forth_through_it(self):
        lines = self.run_js("""
            KT.Voicemail.start(KT.state.nightCfg);
            KT.Game.running = true;
            advance(2);
            const text = () => document.querySelector('.vm-text').textContent;
            const first = text();
            document.querySelector('.vm-next').click();
            const second = text();
            document.querySelector('.vm-back').click();
            return [first, second, text()];""")
        self.assertNotEqual(lines[0], lines[1])
        self.assertEqual(lines[0], lines[2])


class DMadnessTest(BoothTestCase):
    def test_he_walks_back_to_the_stage_and_tony_introduces_him(self):
        rooms, said = self.run_js("""
            const said = [];
            KT.Voices.say = moment => said.push(moment);
            KT.Monsters.list.forEach(monster => { monster.room = null; });
            KT.DMadness.secondsLeft = 0;
            const rooms = [];
            for (let i = 0; i < 400; i++) {
              KT.Game.update(0.1);
              if (rooms[rooms.length - 1] !== KT.DMadness.room) rooms.push(KT.DMadness.room);
            }
            KT.Voicemail.stop();
            KT.state.camsUp = true;
            KT.state.cam = 'stage';
            advance(2);
            return [rooms, said];""")
        self.assertEqual(rooms, ['toilets', 'hallway', 'backstage', 'stage'])
        self.assertIn('seen:dmadness', said)

    def test_he_walks_past_a_full_room(self):
        room = self.run_js("""
            KT.Monsters.list.forEach(monster => { monster.room = 'backstage'; });
            KT.DMadness.stops = [['backstage', 5], ['stage', 30]];
            KT.DMadness.secondsLeft = 0;
            advance(0.2);
            return KT.DMadness.room;""")
        self.assertEqual(room, 'stage')


class LayoutTest(BoothTestCase):
    def test_the_game_fits_a_resized_window(self):
        self.page.set_viewport_size({'width': 1746, 'height': 971})
        self.page.wait_for_function('Math.abs(document.getElementById("game").getBoundingClientRect().height - 971) < 1')

    def test_every_clip_fits_in_kt_cutter(self):
        too_tall = self.run_js("""
            const clips = Object.values(KTConfig.flavour.nights).flatMap(night => night.clips || []);
            const cutter = KT.PC.apps.cutter, body = document.querySelector('.pc-body');
            KT.PC.open('cutter');
            return clips.filter(clip => {
              cutter.clipName = () => clip;
              KT.PC.refresh();
              return body.scrollHeight > body.clientHeight;
            });""")
        self.assertEqual(too_tall, [])


class FionaTest(BoothTestCase):
    night = 3

    def test_fiona_rolls_up_to_the_left_door_during_the_night(self):
        guarding = self.run_js("""
            KT.Monsters.list.forEach(monster => monster.banish());
            while (KT.Fiona.phase !== 'guarding' && !KT.state.over) advance(0.1);
            return [KT.Fiona.isGuarding('left'), KT.Fiona.isGuarding('right')];""")
        self.assertEqual(guarding, [True, False])

    def test_fiona_turns_everyone_away_from_the_left_door(self):
        still_there = self.run_js("""
            KT.Fiona.parkAtDoor();
            return KT.Monsters.list.map(monster => monster.id).filter(id => sendToDoor(id, 'left').atDoorSide);""")
        self.assertEqual(still_there, [])

    def test_fiona_clears_whoever_is_already_at_the_left_door(self):
        at_door = self.run_js("const william = sendToDoor('william', 'left'); KT.Fiona.parkAtDoor(); return william.atDoorSide;")
        self.assertIsNone(at_door)

    def test_fiona_does_not_cover_the_right_door(self):
        at_door = self.run_js("KT.Fiona.parkAtDoor(); return sendToDoor('pat', 'right').atDoorSide;")
        self.assertEqual(at_door, 'right')

    def test_fiona_leaves_after_a_while(self):
        guarding = self.run_js("KT.Fiona.parkAtDoor(); advance(39); return KT.Fiona.isGuarding('left');")
        self.assertFalse(guarding)


class KittenAndBearTest(BoothTestCase):
    night = 2

    def sounds_after(self, action):
        return self.run_js("""
            const played = [], playSound = KT.playSound;
            KT.playSound = (name, options) => { played.push(name); return playSound(name, options); };
            """ + action + """
            return played.filter(name => ['kitten_meow', 'bear_roar'].includes(name));""")

    def test_kitten_meows_when_one_hour_is_left(self):
        before, after = [self.sounds_after(f"KT.state.hour = 4; KT.state.t = {seconds}; advance(1);") for seconds in (290, 299.5)]
        self.assertEqual((before, after), ([], ['kitten_meow']))

    def test_bear_roars_when_you_are_caught(self):
        self.assertEqual(self.sounds_after("sendToDoor('pat', 'left'); advance(20);"), ['bear_roar'])


class PickedSoundEffectTest(BoothTestCase):
    def setUp(self):
        super().setUp()
        self.run_js("KTConfig.clips = [{ sound: 'crowd_laugh', text: '', events: ['sound:gargle:dedrick'], sides: true }];")

    def test_dedricks_gargle_comes_from_the_side_he_is_on(self):
        files = self.run_js("return [-1, 1].map(pan => KT.Voices.effectFile('gargle', pan));")
        self.assertEqual(files, ['crowd_laugh__left', 'crowd_laugh__right'])

    def test_long_mumble_gets_louder_instead_of_starting_again(self):
        is_same, got_louder = self.run_js("""
            const mumble = volume => KT.playSound('gargle', { volume, letFinish: true });
            const first = mumble(0.2), quiet = first.volume;
            return [mumble(0.9) === first, first.volume > quiet];""")
        self.assertTrue(is_same and got_louder)

    def test_mumble_stops_when_dedrick_reaches_the_door(self):
        is_paused = self.run_js("""
            const mumble = KT.playSound('gargle', {});
            sendToDoor('dedrick', 'left');
            return mumble.paused;""")
        self.assertTrue(is_paused)

    def test_sound_without_a_picked_clip_uses_its_own_file(self):
        self.assertIsNone(self.run_js("return KT.Voices.effectFile('door_bang', 1);"))


class LipSyncTest(BoothTestCase):
    def follow(self, clip):
        return self.run_js(
            f"KTConfig.clips = [{clip}]; KTConfig.mouths = {{ line: '09' }};"
            "const audio = { currentTime: 1.5 / KTConfig.mouthFramesPerSecond, paused: false, ended: false };"
            "KT.LipSync.follow(audio, { file: 'line__left', moment: 'blocked:pat' });"
            "return ['pat_skinwalker', 'tony'].map(toon => KT.LipSync.mouthOf(toon) ?? null);")

    def test_mouth_follows_the_clip_of_whoever_the_moment_is_about(self):
        self.assertEqual(self.follow("{ sound: 'line' }"), [1, None])

    def test_monster_keeps_quiet_while_tony_talks_about_him(self):
        self.assertEqual(self.follow("{ sound: 'line', who: 'TONY' }"), [None, 1])


class ConversationTest(BoothTestCase):
    """Who talks when. Clips are played by stand-ins, so nothing depends on real audio."""
    night = 4

    def setUp(self):
        super().setUp()
        self.run_js("""
            KT.Voicemail.stop();
            KT.Voices.hush('tony');   // the intro line
            KT.Bucket.introduce = () => {};   // stand-ins never end, so Tony would talk all night
            KT.playSound = (name, options = {}) => Object.assign(new EventTarget(),
              { name, volume: options.volume ?? 1, paused: false, ended: false, currentTime: 0, pause() { this.paused = true; } });
            KT.Sound.fadeOut = audio => audio.pause();
            window.said = [];
            const say = KT.Voices.say;
            KT.Voices.say = function (moment, options) {
              const audio = say.call(this, moment, options);
              if (audio) said.push({ moment, audio });
              return audio;
            };
            window.line = moment => said.find(line => line.moment === moment)?.audio;""")

    def test_every_monster_talks_when_they_reach_the_door(self):
        silent = self.run_js("""
            return KT.Monsters.list.map(({ id }) => id).filter(id => {
              const monster = sendToDoor(id, 'right');
              advance(1);
              monster.leaveDoor();
              return !line('atDoor:' + id);
            });""")
        self.assertEqual(silent, [])

    def test_monster_stops_talking_when_they_leave_the_door(self):
        self.assertTrue(self.run_js(
            "const frankie = sendToDoor('frankie', 'left'); frankie.sendToStage(); return line('atDoor:frankie').paused;"))

    def test_shut_door_muffles_whoever_is_behind_it(self):
        before, after = self.run_js("""
            sendToDoor('frankie', 'left');
            const open = line('atDoor:frankie').volume;
            KT.Office.toggleDoor('left');
            return [open, line('atDoor:frankie').volume];""")
        self.assertLess(after, before)

    def watch_toilets(self):
        self.run_js("KT.Office.toggleCams(); KT.Cameras.show('toilets'); advance(1.5);")

    def test_people_on_camera_talk_until_you_look_away(self):
        self.watch_toilets()
        is_quiet = "return line('seen:dedrick').paused;"
        self.assertFalse(self.run_js(is_quiet))
        self.run_js("KT.Cameras.show('bar'); advance(0.2);")
        self.assertTrue(self.run_js(is_quiet))

    def test_clicking_fiona_gets_one_joke_at_a_time(self):
        jokes = self.run_js("""
            KT.Fiona.parkAtDoor();
            advance(1);
            const click = () => document.querySelector('#doorway-left .friend').click();
            click();
            click();
            return said.filter(({ moment }) => moment === 'fiona:joke').length;""")
        self.assertEqual(jokes, 1)

    def test_whoever_got_you_has_the_last_word(self):
        self.run_js("KT.Game.jumpscare(KT.Monsters.get('pat'));")
        self.page.wait_for_function("line('caught:pat')", timeout=5000)
        self.assertFalse(self.run_js("return !!line('gameOver');"))
        self.run_js("line('caught:pat').dispatchEvent(new Event('ended'));")
        self.page.wait_for_function("line('gameOver')", timeout=3000)


class KeyboardTest(BoothTestCase):
    def press_door_key(self, options):
        return self.run_js(
            f"KT.Game.running = true; window.dispatchEvent(new KeyboardEvent('keydown', {{ key: 'a', {options} }}));"
            'KT.Game.running = false; return KT.state.doors.left;')

    def test_door_key_shuts_the_door(self):
        self.assertTrue(self.press_door_key(''))

    def test_holding_the_door_key_does_not_flap_the_door(self):
        self.assertFalse(self.press_door_key('repeat: true'))

    def test_browser_shortcuts_do_not_touch_the_doors(self):
        self.assertFalse(self.press_door_key('metaKey: true'))


    def test_space_does_not_press_the_last_clicked_button_while_paused(self):
        self.page.click('#door-btn-left')
        self.run_js('KT.Game.running = true; KT.Game.pause(true);')
        self.page.keyboard.press(' ')
        self.assertTrue(self.run_js('return KT.state.doors.left;'))

    def test_e_opens_and_closes_the_pc(self):
        self.run_js('KT.Game.running = true;')
        is_open = []
        for _ in range(2):
            self.page.keyboard.press('e')
            is_open.append(self.run_js('return KT.state.pcOpen;'))
        self.assertEqual(is_open, [True, False])


class CheatTest(BoothTestCase):
    def cheat(self, command):
        self.run_js('KT.Game.running = true; KT.Game.pause(true);')
        self.page.click('#pause-title', click_count=5)
        self.page.keyboard.type(command)
        self.page.keyboard.press('Enter')

    def resume(self):
        self.run_js('KT.Game.pause(false); KT.Game.running = false;')

    def test_box_is_hidden_until_paused_is_clicked_five_times(self):
        self.run_js('KT.Game.running = true; KT.Game.pause(true);')
        self.page.click('#pause-title', click_count=4)
        self.assertFalse(self.page.is_visible('#cheat-box'))

    def test_win(self):
        self.cheat('win')
        self.assertTrue(self.page.is_visible('#screen-win'))
        self.assertEqual(self.run_js('return [KT.Progress.get().unlocked, KT.Progress.get().best[1] || 0];'), [2, 0])

    def test_god_survives_an_open_door_and_a_power_out(self):
        self.cheat('god')
        self.resume()
        self.assertFalse(self.run_js("sendToDoor('pat', 'left'); advance(20); KT.state.power = 0.001; advance(90); return KT.state.over;"))

    def test_power_never_runs_down(self):
        self.cheat('power')
        self.resume()
        self.assertEqual(self.run_js('advance(30); return KT.state.power;'), 100)

    def test_hour_skips_ahead(self):
        self.cheat('hour')
        self.resume()
        self.assertEqual(self.run_js('advance(0.1); return KT.state.hour;'), 1)

    def test_items_fills_your_pockets(self):
        self.cheat('items')
        self.assertEqual(self.run_js('return KT.state.inventory;'), ['goldenTicket'] * 4)

    def test_unlock_opens_every_night(self):
        self.cheat('unlock')
        self.assertEqual(self.run_js('return KT.Progress.get().unlocked;'), 6)

    def test_night_jumps_to_that_night(self):
        self.cheat('night 4')
        self.page.wait_for_function('KT.Game.running && KT.state.night === 4', timeout=15000)

    def test_wrong_word_does_nothing(self):
        self.cheat('pizza')
        self.assertEqual(self.page.inner_text('#cheat-reply'), 'Nope.')
        self.assertFalse(self.run_js('return KT.Cheats.isCheating();'))


class VisitorTest(BoothTestCase):
    night = 3

    def setUp(self):
        super().setUp()
        self.run_js('KTConfig.clips = [];')

    def test_every_visitor_drops_by_during_the_night(self):
        still_expected = self.run_js("""
            KT.Monsters.list.forEach(monster => monster.banish());
            advance(334);
            return KT.Visitors.expected.map(guest => guest.id);""")
        self.assertEqual(still_expected, [])

    def test_jd_reads_his_whole_poem_then_leaves(self):
        visiting = self.run_js("""
            KT.Visitors.arrive('jd', 'left');
            advance(10);
            const reading = !!KT.Visitors.visit;
            advance(KTConfig.visitors.lineSeconds * 6);
            return [reading, !!KT.Visitors.visit];""")
        self.assertEqual(visiting, [True, False])

    def test_visitor_runs_off_when_a_monster_turns_up(self):
        visit = self.run_js("KT.Visitors.arrive('ari', 'left'); sendToDoor('pat', 'left'); advance(0.2); return KT.Visitors.visit;")
        self.assertIsNone(visit)

    def test_shutting_the_door_on_hans_means_no_cap(self):
        caps_gained = self.run_js("""
            const before = KT.state.caps.length;
            KT.Visitors.arrive('hans', 'left');
            KT.Office.toggleDoor('left');
            advance(15);
            return KT.state.caps.length - before;""")
        self.assertEqual(caps_gained, 0)

    def test_hans_leaves_you_a_cap(self):
        caps_gained = self.run_js("""
            const before = KT.state.caps.length;
            KT.Visitors.arrive('hans', 'left');
            advance(15);
            return KT.state.caps.length - before;""")
        self.assertEqual(caps_gained, 1)

    def test_visitors_wait_until_you_are_off_the_cameras(self):
        visit = self.run_js("KT.state.t = 130; KT.Office.toggleCams(); advance(5); return KT.Visitors.visit;")
        self.assertIsNone(visit)


class NightThreeTest(BoothTestCase):
    night = 3

    def setUp(self):
        super().setUp()
        self.run_js("""
            window.rogan = KT.Monsters.get('rogan');
            delete rogan.tick;
            window.chargeFrom = side => { rogan.startCharge(); rogan.side = side; };""")

    def test_rogan_gets_on_the_werewolf_when_nobody_watches(self):
        result = self.run_js('advance(rogan.cfg.patienceSeconds + 1); return [rogan.isCharging, rogan.art()];')
        self.assertEqual(result, [True, 'rogan_rage'])

    def test_watching_the_podcast_calms_rogan_down(self):
        anger = self.run_js(
            "rogan.anger = 0.9; KT.Office.toggleCams(); KT.Cameras.show('greenroom'); advance(4); return rogan.anger;")
        self.assertEqual(anger, 0)

    def test_watching_another_camera_does_not_calm_rogan_down(self):
        anger = self.run_js("rogan.anger = 0.5; KT.Office.toggleCams(); KT.Cameras.show('bar'); advance(4); return rogan.anger;")
        self.assertGreater(anger, 0.5)

    def test_werewolf_gets_you_through_an_open_door(self):
        self.assertTrue(self.run_js("chargeFrom('left'); advance(12); return KT.state.over;"))

    def test_werewolf_finds_you_under_the_desk(self):
        caught = self.run_js("sendToDoor('rogan', 'left'); KT.Hide.toggle(); advance(5); return KT.state.over;")
        self.assertTrue(caught)

    def test_shut_door_sends_rogan_back_to_his_podcast(self):
        result = self.run_js(
            "KT.Office.toggleDoor('left'); chargeFrom('left'); advance(8);"
            'return [KT.state.over, rogan.isCharging, rogan.room, rogan.art()];')
        self.assertEqual(result, [False, False, 'greenroom', 'rogan'])

    def test_ramming_a_shut_door_costs_power(self):
        lost = self.run_js(
            "KT.Office.toggleDoor('left'); const before = KT.state.power; rogan.arriveAtDoor('left');"
            'return before - KT.state.power;')
        self.assertEqual(lost, 4)

    def test_joke_book_knocks_rogan_off_the_door(self):
        result = self.run_js(
            "KT.Tasks.give('smallBook'); sendToDoor('rogan', 'left'); KT.Items.use(0); return [rogan.atDoorSide, rogan.room];")
        self.assertEqual(result, [None, 'greenroom'])


class NightFourTest(BoothTestCase):
    night = 4

    def visit_from_tony(self, setup, seconds):
        """Returns [were you caught, is Tony still at the door]."""
        return self.run_js(
            f"{setup} const tony = sendToDoor('tony', 'left'); advance({seconds}); return [KT.state.over, !!tony.atDoorSide];")

    def test_tony_leaves_happy_when_you_are_on_the_cameras(self):
        self.assertEqual(self.visit_from_tony('KT.Office.toggleCams();', 7), [False, False])

    def test_tony_leaves_happy_when_you_are_editing(self):
        self.assertEqual(self.visit_from_tony("KT.PC.open('cutter');", 7), [False, False])

    def test_tony_gets_you_if_you_just_look_at_him(self):
        self.assertEqual(self.visit_from_tony('', 12)[0], True)

    def test_tony_gets_you_if_you_shut_the_door_on_him(self):
        self.assertEqual(self.visit_from_tony("KT.Office.toggleDoor('left'); KT.Office.toggleCams();", 12)[0], True)

    def test_reddit_makes_tony_lose_patience_faster(self):
        looking, on_reddit = self.run_js("""
            const tony = sendToDoor('tony', 'left');
            const patienceLost = () => { const before = tony.attackTimer; advance(1); return before - tony.attackTimer; };
            const looking = patienceLost();
            KT.PC.open('reddit');
            return [looking, patienceLost()];""")
        self.assertGreater(on_reddit, looking * 1.5)

    def test_nobody_gets_past_tony(self):
        visitors = self.run_js("""
            sendToDoor('tony', 'left');
            ['pat', 'dedrick', 'frankie', 'william', 'rogan'].forEach(id => sendToDoor(id, 'left'));
            return KT.Monsters.atDoor('left').map(({ id }) => id);""")
        self.assertEqual(visitors, ['tony'])

    def test_tony_pulls_names_and_nobody_else_moves(self):
        pulled, active = self.run_js("""
            KT.Bucket.pull(2);
            return [KT.Bucket.upNow, KT.Monsters.active()].map(list => list.map(({ id }) => id).sort());""")
        self.assertEqual(len(pulled), 2)
        self.assertEqual(active, sorted(pulled + ['tony']))

    def test_everyone_gets_pulled_before_anyone_is_pulled_twice(self):
        pulled = self.run_js("""
            KT.Bucket.slips = [];
            return [1, 2, 3].flatMap(hour => { KT.Bucket.pull(hour); return KT.Bucket.upNow.map(({ id }) => id); });""")
        self.assertEqual(sorted(pulled), ['dedrick', 'frankie', 'pat', 'rogan', 'william'])

    def test_golden_ticket_takes_a_name_out_of_the_bucket(self):
        pulled = self.run_js("""
            KT.Monsters.get('william').banish();
            return [1, 2, 3, 4, 5].flatMap(hour => { KT.Bucket.pull(hour); return KT.Bucket.upNow.map(({ id }) => id); });""")
        self.assertNotIn('william', pulled)

    def test_whoever_is_at_your_door_when_their_minute_ends_stays(self):
        at_door = self.run_js("""
            const pat = KT.Monsters.get('pat');
            KT.Bucket.upNow = [pat];
            pat.arriveAtDoor('left');
            KT.Bucket.slips = KT.Monsters.list.filter(({ id }) => ['frankie', 'william'].includes(id));
            KT.Bucket.pull(1);
            return pat.atDoorSide;""")
        self.assertEqual(at_door, 'left')

    def test_people_take_turns_at_the_doors(self):
        turns = self.run_js("""
            sendToDoor('pat', 'left');
            const frankie = KT.Monsters.get('frankie');
            const straightAway = frankie.isMyTurn('right');
            KT.state.t += 5;
            return [straightAway, frankie.isMyTurn('right'), frankie.isMyTurn('left')];""")
        self.assertEqual(turns, [False, True, False])

    def test_an_emptied_doorway_stays_empty_for_a_moment(self):
        turns = self.run_js("""
            const pat = sendToDoor('pat', 'left');
            KT.state.t += 10;
            pat.leaveDoor();
            const frankie = KT.Monsters.get('frankie');
            const straightAway = frankie.isMyTurn('left');
            KT.state.t += 5;
            return [straightAway, frankie.isMyTurn('left')];""")
        self.assertEqual(turns, [False, True])

    def test_tony_does_not_cover_the_other_door(self):
        self.assertEqual(self.run_js("sendToDoor('tony', 'left'); return sendToDoor('pat', 'right').atDoorSide;"), 'right')


class PhoneTest(BoothTestCase):
    def test_phones_get_a_pause_button(self):
        self.assertFalse(self.page.is_visible('#pause-btn'))
        self.run_js("document.body.classList.add('touch'); KT.Game.running = true;")
        self.page.click('#pause-btn')
        self.assertTrue(self.page.is_visible('#screen-pause'))


class OnlineTest(BoothTestCase):
    """The game served like a website, where sound goes through Web Audio."""
    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        handler = functools.partial(QuietFileHandler, directory=GAME_FOLDER)
        cls.server = ThreadingHTTPServer(('127.0.0.1', 0), handler)
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()
        cls.url = f'http://127.0.0.1:{cls.server.server_port}/index.html'

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        super().tearDownClass()

    def test_a_clip_plays_to_the_end(self):
        self.run_js("window.clip = KT.playSound('pat_folks_shout'); clip.addEventListener('ended', () => { window.hasEnded = true; });")
        self.page.wait_for_function('window.hasEnded', timeout=8000)
        self.assertTrue(self.run_js('return clip instanceof KT.WebClip && clip.ended && clip.duration > 0;'))

    def test_a_paused_clip_carries_on(self):
        self.run_js("window.clip = KT.playSound('jd_nixon');")
        self.page.wait_for_function('clip.currentTime > 0.3')
        self.run_js('KT.Sound.pauseAll(); window.stoppedAt = clip.currentTime;')
        self.page.wait_for_timeout(300)
        self.assertTrue(self.run_js('return clip.paused && clip.currentTime === stoppedAt;'))
        self.run_js('KT.Sound.resumeAll();')
        self.page.wait_for_function('clip.currentTime > stoppedAt')

    def test_a_night_only_loads_its_own_sounds(self):
        sounds = self.run_js('return KT.Voices.soundsFor(KT.state.nightCfg);')
        self.assertIn('pat_folks_shout', sounds)
        self.assertFalse([sound for sound in sounds if sound.startswith(('shane', 'rogan', 'donnell', 'jd', 'hans'))])


class NightProgressTest(BoothTestCase):
    def test_winning_night_one_leads_to_night_two(self):
        self.run_js('advance(340);')
        self.page.click('#btn-next')
        self.page.wait_for_function('KT.Game.running && KT.state.night === 2')


def run_share(test_ids):
    result = unittest.TextTestRunner(verbosity=0, stream=open(os.devnull, 'w')).run(unittest.defaultTestLoader.loadTestsFromNames(test_ids))
    return [f'{test}\n{trace}' for test, trace in result.failures + result.errors]


def run_side_by_side():
    tests = [test.id() for group in unittest.defaultTestLoader.loadTestsFromName('test_game') for test in group]
    with ProcessPoolExecutor(BROWSERS_AT_ONCE) as browsers:
        shares = [tests[start::BROWSERS_AT_ONCE] for start in range(BROWSERS_AT_ONCE)]
        problems = [problem for share in browsers.map(run_share, shares) for problem in share]
    print(*problems, f'{len(tests)} tests, {len(problems)} failed', sep='\n')
    return 1 if problems else 0


if __name__ == '__main__':
    if len(sys.argv) > 1:
        unittest.main()   # e.g. GameTest.test_cap_fools_a_monster
    sys.exit(run_side_by_side())
