# Estate Lux — demo website

A pitch demo for Estate Lux (Instagram: estateluxrealestate). Static HTML, CSS and JavaScript, no build step.
Open `index.html` or deploy the folder as it is (Vercel: framework "Other", no build command).

## What is in it

- Home: their headline "Looking for the perfect land investment?" over a contour map that slowly drifts,
  a search by type / area / budget, new listings, "Why us?", services, a "Sold out" row,
  a "Find me a plot" form and a "List your property" form.
- Land is shown as a contour-map poster (place name, country, coordinates), like the Baabdat poster on
  their Instagram. The maps are drawn in the browser by `assets/js/topo.js`, so they need no image files.
- Listings: filters for new / sold out, type, area and budget, sorting, and a saved shortlist (hearts).
- A page per listing: plot facts for land, photo gallery with lightbox for homes, visit and WhatsApp buttons.
- About us and Contact us.
- Every form opens WhatsApp on +961 70 4444 95 with the message already written.
- Arabic and English, switched from the header. Opening intro once per visit.

## Files

- `assets/js/data.js` — listings, photos and contact details. This is the file to edit.
- `assets/js/i18n.js` — the Arabic text.
- `assets/js/topo.js` — the contour-map drawing.
- `assets/js/site.js` — the engine (routing, cards, filters, forms, lightbox).
- `assets/css/site.css` — the design.

## To replace before going live

1. **Listings.** Only "Prime plots in Baabdat" comes from their Instagram, and it has no size or price yet.
   The other seven listings are samples (`sample: true`) with invented sizes and prices, including the two
   marked sold. Replace them with real listings and remove `sample: true`.
2. **Coordinates.** Baabdat's are copied from their poster. The samples use rounded, approximate ones.
3. **Maps.** A poster's contour lines come from its `seed` number; they are an illustration, not the real
   terrain. Each land page says so.
4. **Photos.** The home photos are stock placeholders.
5. **Logo.** The mark in the header is a redraw. Put their logo file in when they send it.
6. **Text.** "Why us?", the four services, the About text and the steps were written for the demo.
   The slogans ("Turning properties into possibilities", "Discover our newest prime plots", the land
   headline) and the phone number come from their profile and posts.
7. **Facebook link.** Set to facebook.com/Estateluxrealestate from the name on their profile; check it opens their page.
