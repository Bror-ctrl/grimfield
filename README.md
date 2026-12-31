# Grimfield

Co-op zombie survival for 1 to 4 players in the browser. Play at https://bror-ctrl.github.io/grimfield/

One player presses **Host a game** and shares the 5-letter room code. The others type it and press **Join friends**.

The code is in `src/`. After a change, run `python3 build.py lib/three.min.js lib/peerjs.min.js` to rebuild `index.html`.

Uses [three.js](https://threejs.org) and [PeerJS](https://peerjs.com), both under the MIT license.
