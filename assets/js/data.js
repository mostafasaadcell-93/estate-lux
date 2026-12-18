/**
 * Estate Lux: site data.
 *
 * MEDIA: every photo registered once by id. src = full WebP, thumb = 1100px WebP for cards,
 * lqip = tiny blurred preview shown while it loads. All photos are stock placeholders.
 */
window.EL_MEDIA = {
  "pool-night": {"src":"assets/media/pool-night.webp","thumb":"assets/media/pool-night-sm.webp","width":1920,"height":1031,"alt":"Pool lit at night in front of a residence","lqip":"data:image/webp;base64,UklGRrwAAABXRUJQVlA4ILAAAADwBACdASoYAA0APu1iqk2ppaQiMAgBMB2JbACdMoRwIsBxf9j/gUFu9ME+zhdtZaAA/rxpQo/O9ib14ShmG2RrdiwjGGI/BjwVrCvRlFO1yCObRNlr7qHMRxBdGHxu3ec5JNWlmLWK2DcKe156NqmvlWpZeMtmI5O1XjI4zssRLl380CGlEZn2OWAsf9rXCvIi4AuCBw8HvO4HJGgxFC37GeDcXOIqHsSSdYqQB/AAAA=="},
  "white-kitchen": {"src":"assets/media/white-kitchen.webp","thumb":"assets/media/white-kitchen-sm.webp","width":1420,"height":730,"alt":"White kitchen with an island and timber stools","lqip":"data:image/webp;base64,UklGRpoAAABXRUJQVlA4II4AAADwAwCdASoYAAwAPu1iqU2ppaOiMAgBMB2JYgCdAB6wMTbiJBk/s4AAAP5YHka5YFJ+E6atvH9k5AOkRduZQCj9YdLEVrsxFyemKhYgSGhVhJHAx1Ccl6f96ZvXI+Qkja8msAy9JQKCN75/ctWFdkdzxrVUtxN+SncIK/wVzWN4PblCvJksrnLdcI0TZkAA"},
  "soft-bedroom": {"src":"assets/media/soft-bedroom.webp","thumb":"assets/media/soft-bedroom-sm.webp","width":1340,"height":740,"alt":"Bedroom with layered bedding and a reading corner","lqip":"data:image/webp;base64,UklGRpYAAABXRUJQVlA4IIoAAADwAwCdASoYAA0APu1iqU2ppaQiMAgBMB2JQBYdhHuEfN9Gjk1ZzASgAM49dOs7qAGLdqvNwd6UZx9RPmw1pKm/qIfnNvqBSKQgWLXG8HsjhAts2xU0R8s28KlEsCcK7JUI5VSad1XTLh/qISv2bZh6vb//HwXJnI5lX9f4+E9Fs5nsnhCfgHRAAAA="},
  "brick-duplex": {"src":"assets/media/brick-duplex.webp","thumb":"assets/media/brick-duplex-sm.webp","width":1920,"height":1152,"alt":"Modern brick and black-clad residential building","lqip":"data:image/webp;base64,UklGRqYAAABXRUJQVlA4IJoAAACQBACdASoYAA4APu1iqU2ppaOiMAgBMB2JagCdMoAlphOcrTufTzxgEaTX7wAA/ucj7P9PFQyVqgben8adnFQhodWxoRqEgKJLqAS+7s4KmJP//beF7/9lqaDGwVQpPGH6X6rJuBsFO5OSkfQE8XOPu6sNA6qPcgLFjY+CvQ/UUrFP/p5p0T2lIgn8tWkwhoR5YJLIjmk4AAAA"},
  "bright-living": {"src":"assets/media/bright-living.webp","thumb":"assets/media/bright-living-sm.webp","width":2200,"height":1182,"alt":"Bright living room with a tall window and white sofa","lqip":"data:image/webp;base64,UklGRpQAAABXRUJQVlA4IIgAAADwAwCdASoYAA0APu1iqU2ppaOiMAgBMB2JQBadMYdb3o0BBo4aSYTgAP7te2YTHydjrtUo7unXFQeHghHSa0KzS1sYuN82ezNzAwQcD8jD7Kgr0hCeW/xUJQ5UU/LQAplcm7St+ehIndddVYvaMs3J+0vf7x35l614tcprgWLtUquNrUSpYAAA"},
  "dining": {"src":"assets/media/dining.webp","thumb":"assets/media/dining-sm.webp","width":1340,"height":740,"alt":"Dining table beside tall windows","lqip":"data:image/webp;base64,UklGRp4AAABXRUJQVlA4IJIAAAAQBACdASoYAA0APu1iqk2ppaQiMAgBMB2JYwDE2CPneYjoL3G1wYjrIAD+6uUrCEdk1OLkX4PPha8BHPLxGYXz+Zuc+Ovnwe4omJOriBDHVQXPpzoKIg/Dtsq/ghFAD/obLA3HZajBh2XCkSQE71T6O9Hj2g0jEzRLCtsud7p/olD+JsIpuAH7LRV2/2wwX4AAAA=="},
  "glass-bedroom": {"src":"assets/media/glass-bedroom.webp","thumb":"assets/media/glass-bedroom-sm.webp","width":1420,"height":730,"alt":"Bedroom with a timber bed and a glass partition","lqip":"data:image/webp;base64,UklGRpIAAABXRUJQVlA4IIYAAABQBACdASoYAAwAPu1iqU2ppaOiMAgBMB2JYwAAYZ0F88Bdz7iZyG30XuQAAPa9i/3YOlnHRvT85REBsp/UTOEeHihHd18q321oDzt/R4YuzR28UDaFeLOjzDxO/uh3XpTcOjNKg/tnq6+Fp1dzgqUNjtpOFdiANbyacpD3v0HaCrzKJzwAAA=="},
  "art-living": {"src":"assets/media/art-living.webp","thumb":"assets/media/art-living-sm.webp","width":1340,"height":740,"alt":"Renovated living room with framed art and plants","lqip":"data:image/webp;base64,UklGRqoAAABXRUJQVlA4IJ4AAABwBACdASoYAA0APu1iqU2ppaOiMAgBMB2JZACdAdwAs1Dfb2yRkeQbBiETAADOMITADewf1/KZ8QfHoeJXqMmh5Q7yntlj6X8ktezA9opp7Eti2/d3mN3Za4ptBe8EPsP6r5P0bR27bpBVGOuEn/iJmErthyjouVoDZ4ksm0p7rgI7gOp0TVNd+UK/BJLsufLtHCEY5gGD24gw3ohgAA=="},
  "garden-villa": {"src":"assets/media/garden-villa.webp","thumb":"assets/media/garden-villa-sm.webp","width":1920,"height":1080,"alt":"White villa with a pool and palm trees","lqip":"data:image/webp;base64,UklGRrIAAABXRUJQVlA4IKYAAAAQBACdASoYAA4APu1iqU2ppaOiMAgBMB2JbACdH8ACYinUny7fGfmmQAD+kRMdv42xuaWPTNS7Nire6iasiPH8/eINZg5rqz30+d0yeGWXH/6rQlrBiilIH/fErP2H2Y9WsErr7coEkB2WbzXaoh0IfaGvbIrFt1rkIE1NanHqf/HFKWxjp/KDtVZV1OV07ktUOhlzkyCgZeSW+PkY1CH6B+vQIAAA"}
};

/**
 * LISTINGS: order here = order on the site.
 *   kind: "land" draws a contour-map poster (no photo needed); "home" uses photos from EL_MEDIA.
 *   status: "new" | "sold"        price: USD, or null for "Price on request"
 *   area: sqm, or null            coords: shown on the poster, as on Estate Lux's own posts
 *   seed: any number; it decides the shape of the contour lines on the poster
 *   sample: true marks an invented listing that only fills the demo. Replace these with real ones.
 *
 * Only "Prime plots in Baabdat" comes from Estate Lux's Instagram (their Baabdat post).
 */
window.EL_LISTINGS = [
  {
    slug: "baabdat-prime-plots", kind: "land", status: "new", title: "Prime plots in Baabdat",
    place: "Baabdat", region: "Metn", coords: "33.8873° N / 35.6675° E", seed: 41,
    price: null, area: null, type: "Land",
    summary: "Our newest prime plots in Baabdat. Ask us for the sizes and prices available.",
    description: "Estate Lux's newest prime plots in Baabdat, in the Metn hills. Get in touch for the plot sizes, the prices and a visit to the land.",
    features: ["Prime location in Baabdat", "Several plots available", "Visit with our team", "Sizes and prices on request"]
  },
  {
    slug: "broummana-view-plot", kind: "land", status: "new", title: "View plot in Broummana", sample: true,
    place: "Broummana", region: "Metn", coords: "33.88° N / 35.62° E", seed: 7,
    price: 520000, area: 1150, type: "Land",
    summary: "A 1,150 sqm plot with an open view, on a quiet residential road.",
    description: "A 1,150 sqm plot in Broummana with an open view towards Beirut and the sea, on a quiet residential road. Suitable for a private villa.",
    features: ["1,150 sqm", "Open view", "Road access", "Suitable for a villa"]
  },
  {
    slug: "rabieh-garden-villa", kind: "home", status: "new", title: "Garden villa in Rabieh", sample: true,
    place: "Rabieh", region: "Metn", price: 1650000, area: 520, beds: 5, type: "Villa",
    summary: "A 520 sqm five-bedroom villa with a pool and a private garden.",
    description: "A five-bedroom villa in Rabieh with a pool, a private garden, a white fitted kitchen and bright bedrooms on the upper floor.",
    features: ["520 sqm", "5 bedrooms", "Private pool", "Garden", "Fitted kitchen", "Covered parking"],
    coverId: "garden-villa", galleryIds: ["garden-villa", "pool-night", "white-kitchen", "soft-bedroom"]
  },
  {
    slug: "bikfaya-hillside-land", kind: "land", status: "new", title: "Hillside land in Bikfaya", sample: true,
    place: "Bikfaya", region: "Metn", coords: "33.92° N / 35.68° E", seed: 23,
    price: 600000, area: 2400, type: "Land",
    summary: "A 2,400 sqm hillside plot among pine trees, for a home or to hold.",
    description: "A 2,400 sqm hillside plot in Bikfaya among pine trees, with a mountain view and access from the main road. A plot to build on or to hold as an investment.",
    features: ["2,400 sqm", "Mountain view", "Main road access", "Pine trees on the land"]
  },
  {
    slug: "broummana-apartment", kind: "home", status: "new", title: "Bright apartment in Broummana", sample: true,
    place: "Broummana", region: "Metn", price: 395000, area: 210, beds: 3, type: "Apartment",
    summary: "A 210 sqm three-bedroom apartment with tall windows and a dining room.",
    description: "A three-bedroom apartment in Broummana with a bright living room, tall windows, a dining room and a master bedroom with a glass partition.",
    features: ["210 sqm", "3 bedrooms", "Tall windows", "Dining room", "Parking"],
    coverId: "bright-living", galleryIds: ["bright-living", "dining", "glass-bedroom"]
  },
  {
    slug: "beit-mery-corner-plot", kind: "land", status: "new", title: "Corner plot in Beit Mery", sample: true,
    place: "Beit Mery", region: "Metn", coords: "33.85° N / 35.60° E", seed: 58,
    price: 430000, area: 860, type: "Land",
    summary: "An 860 sqm corner plot on two roads, close to the centre of the village.",
    description: "An 860 sqm corner plot in Beit Mery on two roads, a short walk from the centre of the village. A practical size for a single home.",
    features: ["860 sqm", "Corner plot on two roads", "Close to the village centre", "Suitable for a home"]
  },
  {
    slug: "ain-saadeh-land", kind: "land", status: "sold", title: "Land in Ain Saadeh", sample: true,
    place: "Ain Saadeh", region: "Metn", coords: "33.87° N / 35.58° E", seed: 90,
    price: null, area: 1300, type: "Land",
    summary: "A 1,300 sqm plot with a city view.",
    description: "A 1,300 sqm plot in Ain Saadeh with a view over the city.",
    features: ["1,300 sqm", "City view", "Road access"]
  },
  {
    slug: "mansourieh-apartment", kind: "home", status: "sold", title: "Apartment in Mansourieh", sample: true,
    place: "Mansourieh", region: "Metn", price: null, area: 165, beds: 3, type: "Apartment",
    summary: "A 165 sqm three-bedroom apartment in a modern building.",
    description: "A three-bedroom apartment in a modern building in Mansourieh, with a renovated living room.",
    features: ["165 sqm", "3 bedrooms", "Modern building", "Renovated living room"],
    coverId: "brick-duplex", galleryIds: ["brick-duplex", "art-living"]
  }
];

window.EL_CONTACT = {
  phone: { display: "+961 70 4444 95", wa: "96170444495" },
  instagram: { handle: "estateluxrealestate", url: "https://instagram.com/estateluxrealestate" },
  facebook: { handle: "Estateluxrealestate", url: "https://facebook.com/Estateluxrealestate" }
};
