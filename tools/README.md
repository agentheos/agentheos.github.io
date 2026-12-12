# Site tools

Release steps, including when to run `check-facts.mjs`: `.github/CONTRIBUTING.md`.

- `facts.json`: the numbers and names the site and the org profile quote.
- `node tools/check-facts.mjs <source checkout> [<org profile README>]`: compares those with what the source ships (skills, agents, review lenses, Node version, package and CLI name, filter switch) and with what `index.html` says. Exit 1 lists each difference.
- `node tools/seo.test.mjs`: checks the page's structured data (a free, Apache-2.0 SoftwareApplication) and that the social description matches the meta description.
- `python3 tools/social-card.py`: redraws `social.png` from `facts.json` (needs Pillow). Copy it to the org profile's `profile/assets/agentheos-card.png` too.
- `node tools/demo/render.mjs --deps <dir>`: renders the demo video from `tools/demo/scenes.json`, with the numbers filled in from `facts.json`. It writes `brag.mp4` (1080p), `brag-720.mp4`, the poster `brag.jpg` and the captions file `brag.vtt` to the site root. `<dir>` is a folder outside the repo where you have run `npm i playwright ffmpeg-static` and `npx playwright install chromium`. `--core` leaves out the add-on scenes, and `--out <dir>` writes the files somewhere else. Edit the scenes, run `node --test tools/demo/scenes.test.mjs`, then render. After a render, raise the `?v=` on the video sources, poster and captions track in `index.html`.
