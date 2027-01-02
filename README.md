# Grimfield

Co-op zombie survival for 1 to 4 players in the browser. Play at https://bror-ctrl.github.io/grimfield/

One player presses **Host a game** and shares the 5-letter room code. The others type it and press **Join**.

The code is in `src/`. After a change, run `python3 build.py lib/three.min.js lib/peerjs.min.js` to rebuild `index.html`.

Uses [three.js](https://threejs.org) and [PeerJS](https://peerjs.com), both under the MIT license.

To install it as an app, open the page in Chrome or Edge and press **Install as an app** in the menu. `manifest.webmanifest`, `sw.js` and `icons/` make that work and must stay next to `index.html`.

Survivors' voices in `voice/` are computer made with [Chatterbox](https://github.com/resemble-ai/chatterbox) (MIT): its own standard voice and three made-up ones. `tools/voices.py` tells how to make them again. What changes from time to time (answers, places, trades, chats) is put together from pieces in `voice/talk/`, made by `tools/talklines.js` and `tools/talkvoices.py`.

The radio stations live in `radio/`, which must stay next to `index.html`: songs marked CC0 (see `radio/CREDITS.md`) and announcers made with Chatterbox. `tools/radio.py` and `tools/radiolines.py` make it again.
