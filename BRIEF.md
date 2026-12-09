# Kill Tony Nights: game brief

A lightweight browser game: a Five Nights at Freddy's style survival horror game with a Kill Tony theme. Unofficial fan project.

## Tech

- Plain HTML, CSS and vanilla JavaScript only. No frameworks, no game engine, no build step, no backend.
- Structure: `index.html`, `css/`, `js/` (one file per system: game loop, cameras, monsters, items, events/easter eggs, sound), `config/`, `assets/`.
- Must run by opening `index.html` or with a one-line local server (tell me the command).
- Keep downloads small: preload only what the current night needs.
- Code must make it easy to add new monsters, items, mechanics and easter eggs later. Timings, buffs, difficulty and triggers live in config files, not hard-coded.

## Art

- Do NOT use any photos in the game. Everything in `reference/` is reference only: never load or ship it.
- Draw everything as original stylised art in SVG/CSS/canvas: caricature-style characters and rooms, dark horror lighting, grainy CCTV camera effect.
- Keep each piece of art in its own file so I can swap in hand-drawn art later.
- `reference/unused/` is not part of the game.

## Player and desk

- You play Redban in the sound booth (the "office").
- Desk: camera monitor, left and right doors, a "stream power" meter that drains with camera and door use, an "I love Lucia" desk toy (clickable), and a rack of baseball caps.

## Nights

- 3-night structure (night select, difficulty per night in a config file). Only make **Night 1** fully playable for now.
- Night runs 12am to 6am, each hour about 60 seconds.
- Screens: title, night select, game over (jumpscare), 6am win.

## Cameras / rooms

- **Main stage** (reference/KillTonyStage.png): big riveted metal arch with round lights, dark curtain, drum kit, single mic stand in a spotlight, bucket, long red-skirted panel table.
- **Green room** (reference/GreenRoom.jpg): walls covered floor to ceiling in gig posters, couches, low wooden table, TVs on the wall.
- **Green room fridge**: close-up camera on the drinks fridge.
- **Stairs** (reference/PatONeill_Stairs.png): narrow stairwell, LED strip lights on the steps, poster at the bottom, caged wall light.
- **Toilets**: grimy backstage toilets, flickering light. Good for monsters hiding and easter eggs.
- **Hallway, bar, backstage, left door, right door**: make these up in the same style.

## Monsters

Original caricatures based on the reference images. Each is its own module with config values so I can tune them.

- **Pat O'Neill** (reference/PatONeill.jpg, PatONeill_Stairs.png): curly dark hair, huge wide grin, loud psychedelic colourful t-shirt, white pants. Skitzy and creepy. Teleports around the hallway and stairs, glitches the camera feed, gets closer the longer you watch him.
- **Frankie Magoo** (reference/Frankie_3panel.png): always comes back. Each time he's blocked, his return timer gets shorter. TODO: the reference has three people; Frankie is the one in all three, he tries to change his appearance each time.
- **Dedrick Flynn** (reference/DedrickFlynn.jpg): navy work jumpsuit with patches, black cap, beard. Mainly audio: a gargle sound plays from the side he's approaching; shut that door in time.
- **William Montgomery, "The Big Red Machine"** (reference/WilliamMontgomery.jpg): wild curly red hair, long bushy red beard, grey t-shirt, red mic. Slow and unstoppable. Doors only delay him. Only a golden ticket or Adam Ray stops him.

## Items

Inventory bar; items are found by spotting them on cameras.

- **Small joke book**: throw for a short stun.
- **Big joke book**: long stun, or sends the monster back to the stage.
- **Golden ticket**: banish one monster for the night.
- **Baseball caps**: short disguise against one monster.

## Helpers, buffs and easter eggs

All driven by one config-based event/easter egg system (trigger + effect), so I can keep adding them.

- **Adam Ray** (reference/AdamRay.png), secret summon. Clicking the Lucia toy, then a cap, then the green room camera summons him as his Dr. Phil character: bald on top with grey sides, thick grey moustache, big grin, dark suit, white shirt, navy and white striped tie, pointing at the camera, blue stage lights. He walks into the booth pointing at the player (sound: adam_ray), then storms off and drags one monster off screen "to the show". That monster is gone for the rest of the night.
- **Timmy No Brakes**, random buff event (reference/TimmyNoBrakes.jpg): slicked-back dark hair, thick moustache, oversized brown leather jacket, white shirt with black pinstripes, yellow wristband. At random times he appears on the fridge camera reaching for a can. Player has about 5 seconds to click him while on that camera.
  - Clicked: Tony's voice plays (sound: tony_put_that_back) with on-screen text "You better return those cans, buddy! Okie-dokie? Un-believable!" Timmy puts the can back and slinks off. Buff for the rest of the night (e.g. stream power drains 25% slower).
  - Missed: Timmy takes the beer, small penalty (e.g. a camera goes fuzzy for 30 seconds).
  - Tony (reference/TonyBeer.png: short light brown hair, black puffer vest, black tee) can appear as a caricature in the moment, or just as the voice line.
- **Nicole Tran**, secret summon buff. Sequence on the main stage camera (e.g. turn on the spotlight, click the mic stand, click the drum kit; configurable). She appears on stage and sings her Happy New Year song (sound: nicole_song; show a singing animation, no lyrics on screen). While she sings, every monster is drawn to the stage and frozen for about 20 seconds. Once per night. Placeholder silhouette until I add a reference.
- **Duet bonus**: if Adam Ray is summoned while Nicole is singing, they duet (sound: adam_nicole_duet). Monsters stay frozen for double the time, plus an achievement popup.
- **3 more small easter eggs** hidden on cameras or the desk (e.g. something odd appears on a camera at 3am).

## Sound

- A central `playSound(name)` that loads `assets/audio/<name>.mp3` and fails silently if the file is missing. I'll add the audio later.
- Event names: redban_scream, jumpscare, gargle_left, gargle_right, door_close, item_throw, adam_ray, tony_put_that_back, nicole_song, adam_nicole_duet, six_am.

## First task

Build a playable Night 1 with everything above (placeholder art is fine where needed), then tell me how to run it and what to tweak first.
