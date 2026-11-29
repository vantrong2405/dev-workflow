# Photo library for the mockup kits

Real photographs used instead of emoji or placeholder art, so mockups look like finished sites.

- Stock photos come from [Pexels](https://www.pexels.com/). The Pexels ID and page are listed in each set's `_sources.json`.
- The film, real estate and auto kits also use original generated media. Their `_sources.json` files record the origin.
- Files are resized WebP (640 px for products, 1000-1400 px for banners, destinations, rooms).
- Use: put `"image": "<set>/<name>.webp"` on a block item. `python3 ../../tools/photo.py list` shows the sets, `sheet <set>` makes a contact sheet,
  `fetch <pexels-id> <set>/<name>` adds a photo.
- Photos of people are stock models. Do not present them as real customers or employees of a real company.
- Some photos can show small brand names or trademarks. Prefer a different photo before shipping a mockup to a client.
