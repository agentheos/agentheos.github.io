# Site tools

- `facts.json`: the numbers and names the site and the org profile quote.
- `node tools/check-facts.mjs <source checkout> [<org profile README>]`: compares those with what the source ships (skills, agents, review lenses, Node version, package and CLI name, filter switch) and with what `index.html` says. Exit 1 lists each difference.
- `node tools/seo.test.mjs`: checks the page's structured data (a free, Apache-2.0 SoftwareApplication) and that the social description matches the meta description.
- `python3 tools/social-card.py`: redraws `social.png` from `facts.json` (needs Pillow). Copy it to the org profile's `profile/assets/agentheos-card.png` too.
