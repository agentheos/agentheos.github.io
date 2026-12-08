# Site tools

- `facts.json`: the numbers and names the site and the org profile quote.
- `node tools/check-facts.mjs <source checkout> [<org profile README>]`: compares those with what the source ships (skills, agents, review lenses, Node version, package and CLI name, filter switch) and with what `index.html` says. Exit 1 lists each difference.
- `python3 tools/social-card.py`: redraws `social.png` from `facts.json` (needs Pillow). Copy it to the org profile's `profile/assets/agentheos-card.png` too.
