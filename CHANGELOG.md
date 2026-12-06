# Update log

## Site v1.11 — five new games
- Added 2048 (MIT, Gabriele Cirulli) and a separately saved extended-goal adaptation targeting 2^53, using the original swipe and keyboard controls.
- Added ClearField (MIT, Keresztes Zsolt and contributors), a mobile-first Minesweeper implementation with mouse, touch, keyboard and flag controls.
- Added the standalone Chromium T-Rex runner (BSD), with local sprites and audio, and improved the touch start prompt.
- Added Block Drop, based on the MIT-licensed tetrisjs implementation by Valentyn Kolesnikov, with native mobile controls and English default.
- Included licence notices and genuine upstream screenshots/icons. Each game downloads on demand; shared 2048 files are reused. Existing downloaded games remain in cache.
- OpenTTD and We Become What We Behold require further asset/build verification. Multiplayer unchanged.

## Site v1.10 — game bubbles and on-demand offline games
- Replaced the homepage with compact game bubbles, actual cropped screenshots for Ocean Playground and Colour Mix, search and a downloaded-games filter.
- The service worker now precaches only the homepage, favicon and thumbnails; games are saved when selected, with per-file loading progress and offline availability checks. Existing saved local games migrate to the new cache.
- Added Project Sand from the GPL-3.0-or-later upstream, with source, licence, credits, native touch/mouse controls and touch-cancel handling. Its actual canvas preview is saved locally after playing.
- Other shortlisted third-party builds are not published because redistribution rights and controls have not been verified. Multiplayer remains unchanged.

## Site v1.9 — offline support
- Added a scoped service worker to cache the homepage, Ocean Playground single-player, Colour Mix and the favicon after the first successful online visit.
- Online requests prefer fresh content and fall back to saved copies when disconnected. Old cache versions are cleaned on activation.
- Multiplayer and external links still require internet. Browser storage may be cleared or evicted.

## Ocean Playground — full-engine multiplayer beta 2
- Replaced the simplified online compartment simulation with isolated copies of the original v1.2.1 physics engine, run on the host at a target of 64 Hz.
- Render relays guest inputs and compressed hull topology/material-mask updates; clients interpolate connected-fragment poses and render the original ship textures and tool interface.
- Restored selectable aircraft and crew tools, recovery tug attachment and tension, shared solid ice, a large navigation map and approximate cross-vessel collisions.
- Simulated-browser tests verified four vessel instances, chisel fractures, guest material reconstruction, aircraft spawning, hook attachment and lobby message routing. Live Render/iPad performance and destruction latency remain unverified. Cross-vessel effects and the world remain partially isolated; keep the host visible. Single-player and Colour Mix are unchanged.

## Ocean Playground — multiplayer beta
- Added Multiplayer to the normal game's Settings, opening the Render lobby in the same tab.
- Online beta: four-player private rooms, 50 km ocean, 33 selectable vessels, server-controlled movement, compartment damage and flooding, iceberg and ship collisions, recovery tug towing and lobby permissions.
- The existing single-player physics and tools remain unchanged. Online physics is a separate lighter model; full tool parity, aircraft, crew AI and multi-vessel single-player are not part of this beta.

## iliketurtles v1.8
- Added Colour Mix v1.0 to the games library.
- Ocean Playground v1.2.1 is unchanged.

## iliketurtles v1.7
- Updated Ocean Playground to v1.2.1.

## iliketurtles v1.6
- Updated Ocean Playground to v1.2.

## iliketurtles v1.5
- Added a cheese-turtle favicon and updated Ocean Playground to v1.1.

## iliketurtles v1.4
- Released Ocean Playground v1.0.

## iliketurtles v1.3
- Updated Ocean Playground to v0.9.

## iliketurtles v1.2
- Removed Physics Swordfight from the site.
- Refocused the games library on Ocean Playground. Its v0.8 build is unchanged.

## iliketurtles v1.1
- Added Physics Swordfight v0.1, an experimental browser adaptation with touchscreen controls.
- Added its game card and search entry to the homepage.
- Ocean Playground is unchanged.

## iliketurtles v1.0
- Added the games homepage with a dark green colour scheme and game search.
- Ocean Playground v0.8 is now available on its own game page.

## Ocean Playground

### v1.2.1
- Increased submerged bow breach size according to impact speed and vessel size.
- Improved iceberg collisions at lower Antarctic travel speeds.
- Tested Titanic head-on and glancing collisions, reverse travel and calm-water control.

### v1.2
- Solid iceberg impacts can open submerged hull breaches.
- Added Iceberg scrape, a projected side collision that opens progressive breaches as the ship passes.
- Damage depends on approach speed and surviving material; flooding and structural failure use existing physics.
- Tested full-speed Titanic sinking, reverse scrape, low-speed approach and undamaged control.

### v1.1
- Added solid, fixed icebergs with submerged geometry and momentum-based hull collision damage.
- Manual icebergs spawn clear of the hull, ahead in the direction of travel.
- Antarctica has natural icebergs, snow, slower propulsion and cold-water drag.
- All seven worlds have distinct environmental profiles; added currents, swells, shallow-water drag and sandbanks.
- Added world descriptions and a current-world indicator.

### v1.0
- Refreshed ocean lighting, sky, clouds, hull shading, tool illustrations and navigation icons.
- Reduced rigid hull sections while retaining fine material cells; complete chisel cuts can create new fractures inside sections.
- Chisel strokes follow drag movement without skipping material cells.
- More forgiving water entry, stronger intact hulls, and improved damping and planing.
- Verified the full fleet, tool activation, rescue recovery and aircraft controls in browser regression tests.

### v0.9
- Finer material cells and more structural sections across all vessels.
- Single-cell chisel tool.
- Eleven-position throttle with forward, stop and reverse; aircraft use reverse positions as air brakes.
- Improved pressure-driven flooding, water-entry damage, wake coupling and depth-sensitive waves.
- Helicopter and submarine collisions with solid material, terrain and other rescue vehicles.
- Preserved Captain Squeak's high-speed behaviour.

### v0.8
- Added the recovery submarine tool and improved crew AI.
- Remade the Kraken and Megalodon.
- Improved water, hitboxes and ship details.
- Captain Squeak can now reach a target speed of 500 mph.

### v0.7
- Added illustrated tool icons, a ten-position throttle and smoother camera tracking.
- Improved flight physics, explosions and boat models.
- Added helicopter rescue cables and submarine wreck recovery.

### v0.6
- Improved fire, water and terrain interactions.
- Fixed large broken hull sections remaining afloat.
- Improved tool models and animations.

### v0.5
- Improved aircraft and vessel physics.
- Replaced in-world emoji effects with animated objects.
- Improved explosions.

### v0.4
- Added E and two-finger tap to unequip tools.
- Improved flooding, waves, splashes and ship graphics.

### v0.3
- Added localised material damage and organised the tools menu.

### v0.2
- Improved hull stability, flooding and structural breakage.

### v0.1
- First playable version with ships, tools and a basic physics sandbox.

## Colour Mix

### v1.0
- Added ten virtual paints with subtractive pigment mixing, adjustable quantities and undo.
- Added free mixing, 24 colour challenges with hints, and a locally saved colour collection.
- No ads, accounts or purchases.
