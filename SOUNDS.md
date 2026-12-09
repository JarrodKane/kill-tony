# Sound slots

Every sound in the game goes through `playSound(name)`. It loads `assets/audio/<name>.mp3`.
If that file isn't there, the game plays a small synth beep instead (turn the beeps off with
`settings.sound.placeholderBeeps` in `config/settings.js`).

**To add a sound:** drop an mp3 named exactly like the slot into `assets/audio/`. That's it.
To use another file name or format, point the slot at it in `KTConfig.audio` (bottom of `config/art.js`).

## Voice clips: Clip Studio

The real Kill Tony clips are picked in **Clip Studio**, a small app that runs only on this Mac.
Double-click **Clip Studio.command** in the game folder to open it.

1. **Add a video:** paste a YouTube link (uses yt-dlp), or drop an `.mp4` into `reference/video/`
   and press Refresh.
2. **Transcribe** it (Whisper, word timings). Takes about a third of the video's length.
3. **Pick what to fill:** the "Needs audio" list on the right shows every voice line and sound
   effect without a real clip. Press **+ Add audio** on one.
4. **Drag across words** in the transcript. For a sound with no words (a gargle, a bang), play the
   video and press **Clip starts here** (`S`) and **Clip ends here** (`E`), or click a **♪** gap in
   the transcript. `Space` plays or stops it, `Enter` saves, `Esc` closes.
   Not sure which video? Use **Search words in every video**.
5. Check the subtitle, who's speaking and the ticked **moments**, then **Save**. Save cuts
   `assets/audio/<name>.mp3` and updates `config/clips.js`, which the game reads.
6. Green words are already in a clip: click them to edit it.
7. **Done with a video?** "Delete video" removes the video file. Its clips stay.

Sound effects that come from one door (Dedrick's gargle, knocks, bangs) also get a
`<name>__left.mp3` and `<name>__right.mp3`, made automatically.

Moments (door arrivals, give-ups, roast, game over, win...) and how often each speaks are in
`config/voices.js`. A clip is picked at random, never the same twice in a row, and voice lines never
talk over each other. The subtitle replaces the monster's written line for that moment.

The list behind it is `tools/audio/clip_list.json`. Command-line tools still work:
`tools/audio/clips.py search|laughs|cut|check|build` (see the top of that file).
The game only plays the files in `assets/audio/`; nothing in `reference/` is loaded or shipped.

## Monsters

| Slot | When it plays | Where to find it |
|---|---|---|
| `gargle` | Dedrick approaching. Gets louder as he gets closer; the side tells you which door to shut. | The Dedrick Flynn clips. Pick it in Clip Studio, which makes the left and right versions. |
| `pat_giggle` | Pat reaches your door. | Pat O'Neill sets (the two shorts and ep 796). A nervous laugh or giggle. |
| `door_bang` | William banging on a closed door. | Any heavy thud. |
| `kitten_meow` | 5 AM: one hour left. | The kitten that ends a comic's minute. |
| `bear_roar` | A monster got you (with the jumpscare). | The West Hollywood bear. |
| `jumpscare` | You got got. | A deep hit or a band sting. The bear roar plays on top. |

## Booth / office

| Slot | When it plays | Where to find it |
|---|---|---|
| `door_close` | Door shut / opened. | |
| `monitor` | Cameras up/down, PC opened. | |
| `cam_switch` | Switching camera. | Short click or static burst (under a third of a second). |
| `switch` | Clicking a camera hotspot, a PC icon or a correct answer. | |
| `lucia_squeak` | Clicking the Lucia bobblehead. | |
| `hour_chime` | Every hour except 5 AM (that's the kitten). | |
| `six_am` | You survived. | Kill Tony theme / band outro ("Happy New Year! #647" has the band). |
| `new_year_song` | Stand-in tune (Auld Lang Syne) while Nicole and Dr. Phil sing on the win screen. Plays only until a clip is ticked for **6 AM win (Nicole + Dr. Phil sing)** in Clip Studio. | "Happy New Year! #647". |
| (no stand-in) | Night 3 ends with JD McCann reading in Hosier Lane. He reads any clip ticked for **6 AM win, Night 3 (JD reads a poem)** in Clip Studio. | "Tight Wet Poetry Recital". |
| `fiona_horn` | Fiona parks at your left door (from Night 2). | Two friendly beeps. |
| `werewolf_howl` | Joe Rogan gets on the werewolf (Night 3). | A howl, from the side he's coming from. |
| `werewolf_gallop` | Right after the howl, for 6 seconds. | Heavy galloping, getting louder. |
| `donnell_knock` | Donnell knocks at your door (Night 2). | Three quick knocks. |
| `power_down` | Stream power runs out. | |
| `hide` | You duck under the desk. | A thump / Redban grunting. |
| `footsteps` | Someone walks round the booth while you hide, or after a power-out. | Slow footsteps. |
| `redban_scream` | The poster on the stairs camera (easter egg). | "Redban is a Menace!", "The Quickest Joke Redban Has Ever Told". |

## Throwing things

| Slot | When it plays | Where to find it |
|---|---|---|
| `item_throw` | You throw a joke book / ticket. | A whoosh. |
| `crowd_laugh`, `crowd_laugh2`, `crowd_laugh3` | A throw lands, an edit is finished (the "Item hits" moment in Clip Studio). | Real laughs from Pat's and other sets. |
| `joke_groan` | A joke book bounces off William. | Audience groan / "ohhh". |
| `item_pickup` | Picking up a cap on the cameras. | |

## Tasks (TO-DO note)

| Slot | When it plays | Where to find it |
|---|---|---|
| `mess_clean` | Clicking a bit of mess on the stage camera. | Very short (a third of a second): you click these fast. |
| `task_complete` | A job pays out an item. | Redban's "ding" or a short sting. |
| `edit_bell` | KT Cutter **BELL** pad. | The bell from any episode (it's in most bucket pulls). |
| `edit_laugh` | KT Cutter **LAUGH** pad. | A one-second laugh. |
| `edit_band` | KT Cutter **BAND** pad. | A band sting, under a second like all the pads. |
| `edit_bucket` | KT Cutter **BUCKET** pad. | "Bucket Pull Freaks Out on Kill Tony": the bucket rattle / name draw. |
| `edit_wrong` | Wrong pad in KT Cutter. | Record scratch, buzzer. |
| `keyboard` | Typing a Reddit post / starting an upload. | |
| `pc_post` | Sending a Reddit post. | |
| `walk_on` | The BAND button on the mixer. | William's walk-on music. |

## Events / easter eggs

| Slot | When it plays | Where to find it |
|---|---|---|
| `adam_ray` | Adam Ray walks in and drags a monster off. | |
| `nicole_song` | Nicole sings (freezes everyone). | |
| `adam_nicole_duet` | Both at once. | |
| `tony_put_that_back` | Catching Timmy No Brakes at the fridge. | "Timmy No Brakes - First Kill Tony Appearances" / "TonyBeer". |
| `achievement` | Achievement unlocked. | |

Keep clips short (most under 2 seconds; songs can be long). These are clips of a real
show: fine for a personal fan project, but don't sell or publish the game with them in it.

## Feel / UI (synth beeps until you add a file)
| Slot | When |
|---|---|
| `item_hit` | A thrown item lands |
| `heartbeat` | Power is low (loops) |
| `ui_click` | Menu buttons |
| `night_start` | You pick a night |
| `crowd_cheer` | 6 AM (applause after Pat's set) |
| `voicemail_beep` | Tony's voicemail starts |
| `ambience` | Booth hum under the whole night (loops) |
