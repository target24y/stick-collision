# STICK: COLLISION

A 2D stickman fighting game with a story and a fighter workshop. Seven fighters and any you make, eight arenas, six fighting modes, and *The Fractured Realm*: eight fully voiced chapters. Runs entirely in the browser with no dependencies, server, account or paid service. Version 5.

## Play

Open `dist/index.html` in a current version of Chrome, Edge or Firefox. Double-clicking the file works. Keep the `dist/media` folder beside it: that is the voices, music and effects. Without it the game still runs, on subtitles and built-in sounds.

**Story** is the first item in the menu. It saves by itself at every scene. In scenes, any attack button moves on; Esc pauses. Every scene can be skipped, and watched again from its chapter's page. What you find is kept in **The Archives**.

**Fighter Workshop** is the second. Make your own fighter, test them, and take them into Quick Fight, Versus, Training, Survival or Tournament. Fighters are kept in this browser, so export the ones you care about. **Target**, the seventh fighter, is the first card there. See [CHARACTER_CREATOR.md](docs/CHARACTER_CREATOR.md).

| | Player 1 | Player 2 | Gamepad |
|---|---|---|---|
| Move | A / D | Left / Right | Stick or D-pad |
| Jump | W | Up | Up |
| Guard | S | Down | LT or down |
| Light | F | J or Num 1 | A or X |
| Heavy | G | K or Num 2 | B or Y |
| Special | H | L or Num 3 | RB |
| Guard + special | S + H | Down + L | LT + RB |
| Finisher (3+ hit combo, 1 bar) or Ultimate (3 bars) | R | I or Num 5 | RT |
| Dash | Space or double-tap | O or Num 0 | LB |

Hold a direction to break into a run. Press Dash while being hit to break out of a combo (2 bars). After three hits the Ultimate key performs the finisher; hold Guard with it to get the full ultimate instead.

**On a phone or tablet:** hold it sideways. Put your left thumb anywhere on the left half to get the thumbstick: up jumps, down guards, two quick flicks dash. The buttons are on the right, and **Power** is guard + special in one tap. Size, visibility, vibration and plain arrows are in Settings, Touch. To go back, press Back at the top left, swipe in from the left edge, or use your phone's own back gesture. In a fight it pauses. On an iPhone use Share, Add to Home Screen, and open it from there to get the full screen.

**The last fight:** the Campaign ends with Target. He cannot be beaten, on any difficulty.

**Learning combos:** Training, then pause, then Combo library. Each fighter has seven, with the buttons and a live preview. "Show me in the arena" performs it, "Practise this" tracks your progress, and Training options has slow motion, collision boundaries and rival behaviour.

**Replays:** after a match choose Replay, or one of its best moments. Save keeps it under Replays in the main menu.

**Story comfort:** Gentle, Normal and Fierce; subtitles in three sizes; scenes that wait for you or move on by themselves; five separate volumes. After failing twice a fight can be passed over. "Keep story offline" in Settings stores all the sound on a website version.

**Comfort:** Settings can calm or switch off the camera, shorten entrances and ultimates, and reduce effects. Reduced motion does all of the calming at once.

Any attack button skips an entrance or a victory. Esc or P pauses. In one-player modes both key sets control you. Keys can be changed in Settings, Controls.
With one gamepad in Versus, the pad is player 2.

## Develop

Needs Node 20.11 or newer. There is nothing to install.

    npm run serve    # http://127.0.0.1:5178, rebuilds on every page load
    npm test         # rules, combos, balance, AI, story and save checks, no browser needed
    npm run qa       # checks dist/ in headless Edge or Chrome: saves, modes, input, replays, memory
    node tools/measure.mjs src 3 2   # spacing, combo and variety figures
    npm run build    # writes dist/
    npm run font     # regenerates the display typeface
    node tools/story-run.mjs     # plays the whole story in a real browser and reports what happened
    node tools/storyboard.mjs <folder> [chapter]     # one picture per spoken line
    node tools/workshop-doc.mjs  # rewrites the ability and fighter file documents
    node tools/script-doc.mjs    # rewrites docs/DIALOGUE_SCRIPTS.md

The documents are in `docs/`. Start with [STORY_BIBLE.md](docs/STORY_BIBLE.md) (it gives everything away), [STORY_ARCHITECTURE.md](docs/STORY_ARCHITECTURE.md) and [ASSET_LICENSES.md](docs/ASSET_LICENSES.md).

## Publish on GitHub Pages

1. Push this folder as the root of a repository.
2. In the repository: Settings, Pages, Source: **GitHub Actions**.
3. In Actions, open **Deploy to GitHub Pages** and press **Run workflow**.

The workflow never runs by itself. All paths are relative, so it works under `/repository-name/`.
