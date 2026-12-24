/* The kitchens on kitchens.html (owner's photos, Dec 2).
   Plan units: cm. x runs east, y runs south from the north wall, rooms about 350 × 350 (11′ 6″).
   before: a typical standard kitchen for the room, drawn for comparison (not the client's actual old kitchen).
   after:  our design, read from the photos. f = the side the cabinet fronts face.
   board:  materials cut from the finished photos (image px). eye: camera for the 3D view [x, y, height]. */

const D5 = (k) => [
  k.s0,
  k.s1,
  'The walls and cabinets rise from the plan into a 3D model, and the view comes down to eye level, so the layout and the space around it can be checked before anything is ordered.',
  k.s3,
  ...(k.sR ? [k.sR] : []),
  k.s4,
  ...(k.sP ? [k.sP] : []),
];

// the rounded end of the Bucharim bar, clockwise from its square top-right corner
const BAR = (() => {
  const p = [[140, 221], [140, 285], [50, 285], [50, 285]], arc = (cx, cy, r, a0, a1) => { for (let i = 0; i <= 6; i++) { const a = a0 + (a1 - a0) * i / 6; p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
  arc(64, 235, 14, Math.PI, Math.PI * 1.5); p.push([140, 221]); return p;
})();

// the outer edge of the Ramat Shlomo bar: straight, 22 cm past the wall, with softly rounded corners (from its end back to the wall)
const BAR_RS = (() => {
  const p = [], arc = (cx, cy, r, a0, a1) => { for (let i = 0; i <= 8; i++) { const a = a0 + (a1 - a0) * i / 8; p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
  arc(-22, 146, 12, Math.PI / 2, Math.PI); arc(-22, 42, 12, Math.PI, Math.PI * 1.5); return p;
})();

export const KITCHENS = [
  {
    // Measured from the owner's CAD plan of this kitchen (Dec 2; the file is hers, not on the site). x = 0 at the
    // outer edge of the granite bar, y = 0 at the back wall. At the back left (x 0–84, y 0–66) is the corner where the
    // bathroom tub sits; the wall runs down its east side and then west along its south side, on past the bar (owner, Dec 2). The peninsula starts under it. 121 cm walkway; side run 60 deep; coffee station in a niche against the far wall with
    // a 74 cm opening to the hallway beside it (no door).
    id: 'waterfall', name: 'Kitchen in Rama Alef, Beit Shemesh',
    photo: { src: 'img/kitchen-waterfall-finished.jpg', w: 1632, h: 1326, fit: 'contain', alt: 'The finished kitchen: a raised granite bar that wraps down at the end of the peninsula, a sink and a two-burner cooktop in the white counter, a steel hood, oak wall cabinets with an open shelf, two black pendants with wood tops, a second sink and a steel dishwasher.' },
    room: { w: 291, d: 500, h: 260 }, walls: [{ side: 'n', from: 72 }, { rect: [-50, 54, 134, 12] }, { rect: [72, -12, 12, 78] }, { side: 'e', to: 426 }, { side: 's', from: -12, to: 108 }, { side: 's', from: 183, to: 303 }],
    colors: { front: '#f5f5f3', counter: '#f3f3f1', counterTex: 'plain', vein: '#cfcfcf', handle: '#a3a5a6', upperHandles: 'none', floor: '#bdbab4', floorTex: 'marble', wood: '#d9bc9c', waterfall: '#7b7c6c', waterfallVein: '#3a3d35', waterfallVein2: '#c98f4f', backsplash: '#f2f2f0' },
    splash: [{ wall: 'n', from: 84, to: 291, top: 258 }, { wall: 'e', from: 65, to: 261, top: 145 }],
    before: [
      { t: 'base', x: 84, y: 0, w: 147, d: 60, f: 's' },
      { t: 'base', x: 231, y: 0, w: 60, d: 250, f: 'w' },
      { t: 'sink', x: 110, y: 8, w: 48, d: 44 },
      { t: 'sink', x: 164, y: 8, w: 48, d: 44 },
      { t: 'cook', x: 237, y: 120, w: 48, d: 60 },
      { t: 'fridge', x: 226, y: 265, w: 65, d: 72, f: 'w' },
      { t: 'upper', x: 84, y: 0, w: 147, d: 35 },
    ],
    after: [
      // peninsula, 192 cm: domino, three drawers, 50 cm sink; raised granite bar on the living side
      { t: 'base', x: 50, y: 66, w: 60, d: 192, f: 'e' },
      { t: 'panel', x: 44, y: 66, w: 6, d: 192, h: 101, mat: 'white', plan: false },
      { t: 'waterfall', x: 0, y: 66, w: 50, d: 196, raise: 15, end: 's' },
      { t: 'cook', x: 55, y: 81, w: 50, d: 30, burners: 2 },
      { t: 'sink', x: 57, y: 199, w: 47, d: 47, tap: 'w' },
      // back wall: 60 cm cooktop under a steel chimney hood
      { t: 'base', x: 84, y: 0, w: 207, d: 65, f: 's' },
      { t: 'cook', x: 135, y: 8, w: 60, d: 50 },
      { t: 'hood', x: 120, y: 0, w: 90, d: 50, z0: 160, style: 'chimney' },
      // side run: drawers, 60 cm sink, dishwasher, tall oven unit, fridge between 2 cm panels with a cabinet above
      { t: 'base', x: 231, y: 65, w: 60, d: 196, f: 'w' },
      { t: 'sink', x: 237, y: 133, w: 48, d: 58, tap: 'e' },
      { t: 'dw', x: 231, y: 196, w: 60, d: 65, f: 'w', steel: true },
      { t: 'ovens', x: 231, y: 261, w: 60, d: 60, f: 'w', count: 1, label: 'OVEN', h: 258 },
      { t: 'panel', x: 216, y: 321, w: 75, d: 2, h: 258, mat: 'white' },
      { t: 'fridge', x: 212, y: 323, w: 79, d: 91, f: 'w', h: 200, cap: false },
      { t: 'panel', x: 216, y: 414, w: 75, d: 2, h: 258, mat: 'white' },
      { t: 'upper', x: 231, y: 323, w: 60, d: 91, f: 'w', z0: 202, z1: 258 },
      { t: 'upper', x: 255, y: 0, w: 36, d: 261, f: 'w', mat: 'wood', z0: 145, z1: 198 },
      { t: 'upper', x: 255, y: 20, w: 36, d: 100, f: 'w', mat: 'open', z0: 198, z1: 218, plan: false },
      { t: 'upper', x: 255, y: 0, w: 36, d: 20, f: 'w', mat: 'wood', z0: 198, z1: 218, plan: false },
      { t: 'upper', x: 255, y: 120, w: 36, d: 141, f: 'w', mat: 'wood', z0: 198, z1: 218, plan: false },
      { t: 'upper', x: 255, y: 0, w: 36, d: 261, f: 'w', mat: 'wood', z0: 218, z1: 258, plan: false },
      // coffee station block (CAD detail): from the wall, a coat closet and a pantry (55 + 55, 50 deep, opening to the
      // living-room side and the hallway side), then shelves (28 deep) and a dead space for the wiring behind, then the
      // coffee station itself: 3 drawers 90 wide, 50 deep, side panels standing 10 proud each side, oak lift-ups above
      { t: 'tall', x: -2, y: 442, w: 55, d: 50, f: 'w', h: 250, label: 'COATS' },
      { t: 'tall', x: 53, y: 442, w: 55, d: 50, f: 'e', h: 250, label: 'PANTRY' },
      { t: 'panel', x: 8, y: 414, w: 90, d: 28, h: 140, mat: 'white', plan: false },
      { t: 'upper', x: 8, y: 414, w: 45, d: 28, f: 'n', mat: 'open', z0: 140, z1: 250, plan: false },
      { t: 'panel', x: 53, y: 414, w: 45, d: 28, h: 250, mat: 'white', plan: false },
      { t: 'panel', x: -2, y: 364, w: 10, d: 78, h: 250, mat: 'white' },
      { t: 'panel', x: 98, y: 364, w: 10, d: 78, h: 250, mat: 'white' },
      { t: 'base', x: 8, y: 364, w: 90, d: 50, f: 'n', style: 'drawers' },
      { t: 'upper', x: 8, y: 384, w: 90, d: 30, f: 'n', mat: 'wood', z0: 150, z1: 200, plan: false },
      { t: 'upper', x: 8, y: 384, w: 90, d: 30, f: 'n', mat: 'wood', z0: 200, z1: 250 },
      { t: 'pendant', x: 70, y: 120, z: 178, style: 'cylinder', plan: false },
      { t: 'pendant', x: 70, y: 210, z: 178, style: 'cylinder', plan: false },
    ],
    eye: { pos: [-55, 335, 150], look: [200, 105, 95], fov: 56 },
    boardImage: { src: 'img/kitchen-waterfall-board.jpg', w: 1200, h: 896, alt: 'Materials board: the granite, a white counter sample, a long steel handle, woven rope, a white cabinet front, light oak, a steel tap, a gray floor tile and a black pendant with a wood top.' },
    board: [
      { label: 'Granite', src: 'img/kitchen-waterfall-granite.jpg', iw: 960, ih: 1280, x: 60, y: 200, w: 760, h: 860 },
      { label: 'White fronts, steel handles', src: 'img/kitchen-waterfall-front.jpg', iw: 960, ih: 1280, x: 220, y: 620, w: 400, h: 270 },
      { label: 'Light oak, open shelf', src: 'img/kitchen-waterfall-front.jpg', iw: 960, ih: 1280, x: 700, y: 150, w: 260, h: 330 },
      { label: 'Pendant', src: 'img/pendant-showroom.jpg', iw: 960, ih: 1280, x: 320, y: 600, w: 160, h: 320 },
      { label: 'Steel hood', src: 'img/kitchen-waterfall-front.jpg', iw: 960, ih: 1280, x: 310, y: 110, w: 250, h: 280 },
    ],
    people: { src: 'img/kitchen-grandparents.jpg', w: 1102, h: 896, alt: 'The finished kitchen with people in it: a grandfather at the granite bar with an open Gemara, looking up at a grandmother who laughs as she carries a pot to the cooktop.' },
    render: { src: 'img/kitchen-waterfall-render.jpg', w: 1121, h: 944, alt: 'A photo-realistic rendering of the kitchen: the granite bar wrapping down at the end of the peninsula, the domino and sink in the white counter, the steel hood, oak wall cabinets with an open shelf, the dishwasher, the oven and two black pendants with wood tops.' },
    dots: [['#6f6e5e', 'Granite'], ['#f5f5f3', 'White'], ['#d9bc9c', 'Oak'], ['#b8babb', 'Steel'], ['#b2afa9', 'Gray tile']],
    text: D5({
      s0: 'The original kitchen: one L of cabinets, two sinks side by side, the cooktop on the side wall and a space left for the fridge.',
      s1: 'This kitchen was designed for grandparents, with a bar where he can sit while she cooks. We added a peninsula between the kitchen and the living room: a 50 cm sink and a two-burner domino on the kitchen side, and a raised granite bar on the living-room side that wraps down to the floor at the end. There’s a steel hood over the back-wall cooktop. On the side wall are the sink, the dishwasher, a tall oven unit and the fridge between panels, with oak wall cabinets up to the ceiling and an open shelf. Across the room sits a coffee station with oak lift-up doors, with a coat closet and a pantry built in behind it.',
      s3: 'The materials, seen together before anything is ordered: the granite for the bar, a white counter and cabinet front, long steel handles, light oak for the wall cabinets, a steel tap, the gray floor tile and the black pendant with a wood top.',
      sR: 'A photo-realistic rendering, made from the 3D model with the chosen materials, so you can see how the kitchen will look before anything is built.',
      s4: 'The finished kitchen. The granite bar sits above the white counter and wraps down to the floor at the end of the peninsula.',
      sP: 'She cooks facing into the room; he sits right across from her with his Gemara, trading a few words between pages. Designed for the way they actually spend their days—with room to spare for the grandchildren.',
    }),
  },
  {
    // Measured from the owner's own drawings for the cabinet maker (plan and three elevations, Dec 2015) and drawn "before"
    // from the photos of the old kitchen (Nov 2015). x = 0 at the hall-side wall, y = 0 at the meat wall, windows on the east.
    // Not on the drawings, so estimated: the sizes of the old freestanding pieces. The wall by the doorway was shortened by about 40 cm (owner, Dec 22).
    id: 'peninsula', name: 'Kitchen in Bucharim, Jerusalem',
    photo: { src: 'img/kitchen-peninsula.jpg', w: 1061, h: 752, fit: 'contain', alt: 'The finished kitchen: cream raised-panel cabinets, two wall ovens, a gray stone counter that runs round three walls and ends in a bar with two leather chairs, a sink on each side, and a cooktop between two windows.' },
    room: { w: 359, d: 285, h: 266 },
    walls: ['n', 'e', 's', { side: 'w', from: -12, to: 141 }],
    wallsBefore: ['n', 'e', 's', { side: 'w', from: -12, to: 181 }],
    windows: [{ wall: 'e', from: 88, to: 172, sill: 100, head: 245, split: true, cross: 178, stone: true }, { wall: 'e', from: 192, to: 282, sill: 100, head: 245, split: true, cross: 178, stone: true }],
    colors: { front: '#f1ebdc', frontStyle: 'raised', groove: '#d2c9b5', counter: '#a09a9a', counterTex: 'quartzite', vein: '#4f4a4d', vein2: '#d2cbc6', counterRough: .18, handle: '#a9a7a2', toe: '#a3a19d', floor: '#c5b5a0', floorTex: 'tile', stool: '#8f979c', stoolLeg: '#b9bcbe', backsplash: 'subway', wall: '#f0ece3', windowFrame: '#ece7da' },
    splash: [{ wall: 'n', from: 155, to: 359, top: 140 }, { wall: 'e', from: 0, to: 85, top: 140 }, { wall: 'e', from: 85, to: 285, top: 97 }, { wall: 'e', from: 175, to: 189, top: 140 }, { wall: 's', from: 50, to: 359, top: 140 }],
    before: [
      { t: 'base', x: 0, y: 0, w: 359, d: 88, pts: [[0, 0], [359, 0], [359, 88], [322, 88], [290, 60], [68, 60], [0, 60], [0, 0]] },
      { t: 'sink', x: 142, y: 10, w: 48, d: 40 },
      { t: 'sink', x: 198, y: 10, w: 54, d: 40 },
      { t: 'upper', x: 0, y: 0, w: 359, d: 35 },
      { t: 'fridge', x: 0, y: 66, w: 68, d: 72 },
      { t: 'freezer', x: 301, y: 92, w: 58, d: 55 },
      { t: 'range', x: 299, y: 151, w: 60, d: 60 },
      { t: 'table', x: 72, y: 222, w: 138, d: 63, r: 16, label: 'TABLE' },
      { t: 'chair', x: 215, y: 232, w: 40, d: 40 },
      { t: 'chair', x: 118, y: 178, w: 40, d: 40 },
    ],
    after: [
      // meat wall: fridge 95, two ovens with a microwave above 60, dishwasher 60, sink cabinet 80, corner
      { t: 'fridge', x: 2, y: 0, w: 91, d: 70, f: 's', french: true, h: 180, cap: false },
      { t: 'upper', x: 0, y: 0, w: 95, d: 60, f: 's', z0: 183, z1: 266, n: 2 },
      { t: 'ovens', x: 95, y: 0, w: 60, d: 60, f: 's', count: 2, zOvens: 12, split: 182, h: 266, label: '2 OVENS + MW' },
      { t: 'base', x: 155, y: 0, w: 60, d: 60, f: 's', noTop: true, n: 1, style: 'door', plan: false },
      { t: 'base', x: 215, y: 0, w: 84, d: 60, f: 's', noTop: true, n: 2, style: 'door', plan: false },
      { t: 'dw', x: 155, y: 0, w: 60, d: 60, f: 's', strip: true },
      { t: 'base', x: 299, y: 0, w: 60, d: 60, f: 's', noTop: true, noFronts: true, plan: false },
      { t: 'sink', x: 226, y: 10, w: 58, d: 42, tap: 'n' },
      // window wall: a 45 door, two 56 drawer units, the cooktop between the windows
      { t: 'base', x: 299, y: 60, w: 60, d: 49, f: 'w', noTop: true, n: 1, style: 'door', plan: false },
      { t: 'base', x: 299, y: 109, w: 60, d: 112, f: 'w', noTop: true, n: 2, style: 'drawers', plan: false },
      { t: 'cook', x: 304, y: 152, w: 50, d: 60, glass: true },
      // dairy wall: corner, 45 door, sink 60, drawers 50, then the counter runs straight on as a bar, same depth, with a 30 cm deep cabinet under it (owner, Dec 22)
      { t: 'base', x: 299, y: 221, w: 60, d: 64, f: 'n', noTop: true, noFronts: true, plan: false },
      { t: 'base', x: 250, y: 223, w: 49, d: 62, f: 'n', noTop: true, n: 1, style: 'door', plan: false },
      { t: 'base', x: 190, y: 223, w: 60, d: 62, f: 'n', noTop: true, n: 1, style: 'door', plan: false },
      { t: 'base', x: 140, y: 223, w: 50, d: 62, f: 'n', noTop: true, n: 1, style: 'drawers', plan: false },
      { t: 'base', x: 66, y: 255, w: 74, d: 30, f: 'n', noTop: true, n: 2, style: 'door', plan: false },
      { t: 'sink', x: 191, y: 232, w: 58, d: 42, tap: 's' },
      // the plan shows the counter whole, bar included, without the cabinet joints (owner, Dec 24)
      { t: 'counter', x: 40, y: 0, w: 319, d: 285, only2d: true, pts: [[155, 0], [359, 0], [359, 285], ...BAR.slice(3), [297, 221], [297, 62], [155, 62], [155, 0]] },
      { t: 'label', text: 'BAR', x: 92, y: 239 },
      { t: 'under', x: 90, y: 250, w: 230, d: 35 }, // the wall cabinets on this side, as one line
      { t: 'slab', plan: false, pts: [[155, 0], [359, 0], [359, 285], ...BAR.slice(3), [297, 221], [297, 62], [155, 62]] },
      // two seats, one on the long side and one at the end, tucked under the counter (owner, Dec 24)
      { t: 'chair', x: 84, y: 195, w: 42, d: 42, back: 'n', h: 64, tuck: true },
      { t: 'chair', x: 22, y: 232, w: 42, d: 42, back: 'w', h: 64, tuck: true },
      { t: 'seam', dash: true, pts: [[155, 35], [326, 35], [326, 86], [359, 86]] }, // wall cabinets round the corner, one line on the plan
      // wall cabinets: 140–216 cm with lift-up doors above to the ceiling on the meat side
      { t: 'upper', x: 155, y: 0, w: 174, d: 35, f: 's', z0: 140, z1: 216, light: true, n: 4, plan: false },
      { t: 'upper', x: 155, y: 0, w: 174, d: 35, f: 's', z0: 216, z1: 266, n: 2, plan: false },
      { t: 'upper', x: 326, y: 0, w: 33, d: 86, f: 'w', z0: 140, z1: 216, light: true, n: 1, plan: false },
      { t: 'upper', x: 326, y: 0, w: 33, d: 86, f: 'w', z0: 216, z1: 266, n: 1, plan: false },
      { t: 'upper', x: 120, y: 250, w: 200, d: 35, f: 'n', z0: 140, z1: 216, light: true, n: 4, plan: false },
      { t: 'upper', x: 90, y: 250, w: 30, d: 35, f: 'n', z0: 140, z1: 216, mat: 'glass', n: 1, plan: false },
    ],
    eye: { pos: [-42, 226, 166], look: [235, 112, 92], fov: 66 },
    compare: {
      before: { src: 'img/bucharim-before.jpg', alt: 'Before: white cabinets with a black counter, and a freezer with a microwave on top and a stove standing loose under the two windows.' },
      after: { src: 'img/bucharim-after.jpg', alt: 'After: cream raised-panel cabinets and one gray stone counter running under the two windows, with the cooktop between them.' },
      w: 737, h: 524,
      text: 'The same wall of this kitchen, before and after. The freezer and stove stood on their own beneath the windows. Now one continuous counter runs all the way around, with the cooktop built in. Drag the handle to compare.',
    },
    people: { src: 'img/kitchen-peninsula-story-teabags.jpg', w: 1173, h: 832, alt: 'The finished kitchen on a Thursday night: a woman seen from behind, cooking at the back counter, with pots on the cooktop and the stone bar full of challahs, salads, a kugel, a cake and two cups of tea.' },
    render: { src: 'img/kitchen-peninsula-render.jpg', w: 1152, h: 864, alt: 'A photo-realistic rendering of the design from the entrance: a steel fridge and two wall ovens on the left, cream raised-panel cabinets, a gas cooktop between two windows, and a gray stone counter that runs on as a bar with two leather chairs.' },
    boardImage: { src: 'img/kitchen-peninsula-board.jpg', w: 1200, h: 900, alt: 'The materials laid out together: a slab of gray stone with dark veins, a cream raised-panel door, marble backsplash tile, beige stone-look floor tile, stitched gray leather, a steel handle and a steel tap.' },
    dots: [['#7f848a', 'Gray stone'], ['#f1ebdc', 'Cream'], ['#e4e3e1', 'Marble tile'], ['#b9a998', 'Stone-look floor'], ['#7d7a75', 'Gray leather']],
    text: D5({
      s0: 'The original kitchen, drawn from photos: one wall of white cabinets with two sinks, a fridge by the doorway, a freezer and a stove standing on their own under the windows, and a table against the tiled wall.',
      s1: 'We shortened the wall by the doorway by about 40 cm to open up the entrance, and ran the counter around three walls, with a sink on each side: meat along the fridge and ovens, dairy on the wall across, and the cooktop between the windows. The table became a stone bar with seating.',
      s3: 'The materials: veined gray stone, cream raised-panel doors, marble tile behind the counters, stone-look floor tile, gray leather for the chairs, and steel.',
      sR: 'A photo-realistic rendering, made from the 3D model with the chosen materials, showing the whole room in daylight from the entrance.',
      s4: 'The finished kitchen, with lights under the wall cabinets.',
      sP: 'After work, she prepares for a busy Shabbos with multiple married children and their young families, spreading everything across a continuous counter with a meat sink on one side and a dairy sink on the other. When the cooking winds down, the stone bar at the end is waiting for her and her husband to share a cup of tea.',
    }),
  },
  {
    // Measured from the owner's drawings for the cabinet maker (plan and four elevations, 4 May 2014) and the changes sent on
    // 11 May 2014 (both sinks on one wall, glass lift-up doors, drawers and a bar where the wall was). "Before" is from the
    // contractor's plan of the apartment. The drawings are turned round here so the sink wall is at the top (north).
    // Not in the later drawings, so taken from 4 May: the entrance wall (south), without its sink.
    id: 'two-sinks', name: 'Kitchen in Ramat Shlomo, Jerusalem',
    photo: { src: 'img/kitchen-two-sinks-finished.jpg', w: 1371, h: 736, fit: 'contain', alt: 'The finished kitchen: two square steel sinks with rounded corners on a black granite counter, cream cabinets with steel handles, and a row of gray glass lift-up doors with cream cabinets above.' },
    room: { w: 345, d: 332, h: 260 },
    walls: ['n', 'e', 's', { side: 'w', from: -12, to: 30 }, { rect: [-12, 30, 12, 126], gap: [86, 260], plan: false }, { side: 'w', from: 242 }],
    wallsBefore: ['n', 'e', { rect: [-12, 332, 113, 12] }, { rect: [188, 332, 169, 12] }, { side: 'w', from: -12, to: 156 }, { side: 'w', from: 242 }],
    windows: [{ wall: 'e', from: 62, to: 187, sill: 118, head: 205, split: true }, { wall: 's', from: 131, to: 188, sill: 86, head: 190, open: true }],
    colors: { front: '#EFEBE1', counter: '#1f2023', counterTex: 'speckle', vein: '#5a5650', vein2: '#8d8a85', counterRough: .2, upperGlass: '#8f9398', upper2: '#efebe1', floor: '#d9d4cc', floorTex: 'tile', handle: '#a3a5a6', backsplash: 'band', bandZ: [112, 118], stool: '#26241f', stoolLeg: '#26241f' },
    splash: [{ wall: 'n', from: 0, to: 345, top: 140 }, { wall: 'e', from: 0, to: 332, top: 118 }, { wall: 'e', from: 187, to: 332, bottom: 118, top: 140 }, { wall: 'e', from: 0, to: 62, bottom: 118, top: 140 }],
    before: [
      { t: 'base', x: 0, y: 0, w: 345, d: 60, f: 's' },
      { t: 'sink', x: 105, y: 9, w: 50, d: 42 },
      { t: 'sink', x: 185, y: 9, w: 50, d: 42 },
      { t: 'range', x: 285, y: 95, w: 60, d: 60 },
      { t: 'fridge', x: 275, y: 262, w: 70, d: 70 },
    ],
    after: [
      // sink wall, from the bar: corner 55, door 45, drawers 75, sink cabinet 60, pull-out 45, corner
      { t: 'base', x: 0, y: 0, w: 55, d: 60, f: 's', noTop: true, noFronts: true, plan: false },
      { t: 'base', x: 55, y: 0, w: 45, d: 60, f: 's', noTop: true, n: 1, style: 'door', plan: false },
      { t: 'base', x: 100, y: 0, w: 75, d: 60, f: 's', noTop: true, n: 1, plan: false },
      { t: 'base', x: 175, y: 0, w: 60, d: 60, f: 's', noTop: true, n: 1, plan: false },
      { t: 'base', x: 235, y: 0, w: 45, d: 60, f: 's', noTop: true, n: 1, style: 'door', plan: false },
      { t: 'base', x: 280, y: 0, w: 65, d: 60, f: 's', noTop: true, noFronts: true, plan: false },
      { t: 'sink', x: 58, y: 9, w: 40, d: 42, r: 11, tap: 'n' },
      { t: 'sink', x: 181, y: 9, w: 48, d: 42, r: 11, tap: 'n' },
      { t: 'sink', x: 190, y: 281, w: 48, d: 42, r: 11, tap: 's' }, // third sink, beside the pass-through, in the 76 cabinet (owner, Dec 24)
      // bar side: a 94 drawer unit where the wall was, the counter runs out over the half wall as a straight bar with rounded corners (owner, Dec 23)
      // under the bar side: a cart on wheels that pulls out for challah baking (owner, Dec 23); its size is assumed
      { t: 'cart', x: 2, y: 63, w: 50, d: 87, f: 'e', h: 78 },
      { t: 'panel', x: 0, y: 153, w: 55, d: 3, h: 86, plan: false },
      // the plan shows the counters whole, bar included, without the cabinet joints (owner, Dec 24: "looks very choppy")
      { t: 'counter', x: -34, y: 0, w: 379, d: 158, only2d: true, pts: [[0, 0], [345, 0], [345, 104], [283, 104], [283, 62], [57, 62], [57, 158], ...BAR_RS, [0, 30], [0, 0]] },
      { t: 'counter', x: 130, y: 200, w: 215, d: 132, only2d: true, pts: [[283, 200], [345, 200], [345, 332], [130, 332], [130, 270], [283, 270], [283, 200]] },
      { t: 'seam', dash: true, pts: [[345, 272], [285, 272], [285, 302], [188, 302], [188, 332]] }, // wall cabinets on the entrance wall
      { t: 'stool', x: -48, y: 50, w: 32, d: 32, h: 62, tuck: true },
      { t: 'stool', x: -48, y: 104, w: 32, d: 32, h: 62, tuck: true },
      // window wall: drawers 37, the range (100 opening), built-in oven 60, corner
      { t: 'base', x: 285, y: 60, w: 60, d: 42, f: 'w', noTop: true, n: 1, style: 'drawers', plan: false },
      { t: 'range', x: 277, y: 107, w: 66, d: 90, f: 'w', color: '#571a20' },
      { t: 'base', x: 285, y: 202, w: 60, d: 70, f: 'w', noTop: true, noFronts: true, plan: false },
      { t: 'oven', x: 285, y: 207, w: 60, d: 60, f: 'w' },
      // entrance wall: corner, door 45, cabinet 76, pull-out bin 35, tall pantry facing the room, with a microwave in its side opening over the counter (owner, Dec 24), fridge 90
      { t: 'base', x: 285, y: 272, w: 60, d: 60, f: 'n', noTop: true, noFronts: true, plan: false },
      { t: 'base', x: 240, y: 272, w: 45, d: 60, f: 'n', noTop: true, n: 1, style: 'door', plan: false },
      { t: 'base', x: 164, y: 272, w: 76, d: 60, f: 'n', noTop: true, n: 2, style: 'door', plan: false },
      { t: 'base', x: 130, y: 272, w: 34, d: 60, f: 'n', noTop: true, n: 1, style: 'door', plan: false },
      { t: 'tall', x: 90, y: 272, w: 40, d: 60, f: 'n', h: 260, label: 'PANTRY + MW', mwSide: true },
      { t: 'fridge', x: 2, y: 262, w: 86, d: 68, f: 'n', h: 185, cap: false },
      { t: 'upper', x: 0, y: 272, w: 90, d: 60, f: 'n', z0: 190, z1: 260, n: 2 },
      { t: 'slab', plan: false, pts: [[0, 0], [345, 0], [345, 104], [283, 104], [283, 62], [57, 62], [57, 158], ...BAR_RS, [0, 30]] },
      { t: 'slab', plan: false, pts: [[283, 200], [345, 200], [345, 332], [130, 332], [130, 270], [283, 270]] },
      // the way the groceries come in: from the entrance, through the opening, onto the counter (owner, Dec 24; plan only)
      { t: 'seam', pts: [[274, 366], [159.5, 366], [159.5, 306]], dash: true }, { t: 'seam', pts: [[153.5, 314], [159.5, 305], [165.5, 314]] },
      { t: 'label', text: 'ENTRANCE', big: 8.5, x: 320, y: 366 }, { t: 'label', text: 'PASS-THROUGH', big: 8.5, x: 92, y: 366 }, { t: 'label', text: 'FOR GROCERIES', big: 8.5, x: 92, y: 381 },
      // wall cabinets: one straight run on the sink wall, wall to wall; none over the bar (owner, Dec 23: removed, they did not like the look)
      { t: 'under', x: 0, y: 0, w: 345, d: 30 }, // drawn as one dashed line on the plan
      { t: 'upper', x: 0, y: 0, w: 345, d: 30, f: 's', mat: 'glass', z0: 140, z1: 190, n: 3, plan: false },
      { t: 'upper', x: 0, y: 0, w: 345, d: 30, f: 's', mat: 'upper2', z0: 190, z1: 260, n: 6, plan: false },
      { t: 'upper', x: 315, y: 202, w: 30, d: 70, f: 'w', z0: 140, z1: 190, n: 1, plan: false },
      { t: 'upper', x: 315, y: 202, w: 30, d: 70, f: 'w', z0: 190, z1: 260, n: 2, plan: false },
      { t: 'upper', x: 285, y: 272, w: 60, d: 60, f: 'n', z0: 140, z1: 260, n: 1, plan: false },
      { t: 'upper', x: 188, y: 302, w: 97, d: 30, f: 'n', z0: 140, z1: 190, n: 1, plan: false },
      { t: 'upper', x: 188, y: 302, w: 97, d: 30, f: 'n', z0: 190, z1: 260, n: 2, plan: false },
    ],
    eye: { pos: [225, 268, 165], look: [96, 20, 74], fov: 80 },
    // wide: this picture has the rendering's view, not the finished photo's
    people: { src: 'img/kitchen-two-sinks-family-bar.jpg', w: 1056, h: 939, wide: true, alt: 'The kitchen on a busy afternoon: a mother in a headscarf with a baby on her hip and a small girl holding her skirt, a boy and a girl at the bar outside the kitchen building with magnetic tiles, another boy running across the floor, and a cart pulled out from under the bar with challah dough on it.' },
    render: { src: 'img/kitchen-two-sinks-wide-render.jpg', w: 1056, h: 939, alt: 'A photo-realistic rendering of the design: a black granite counter with two square steel sinks, cream cabinets with a row of gray glass doors, white tile with one silver band, an open bar on the left with a cream cart on wheels under it, and a burgundy range on the right.' },
    boardImage: { src: 'img/kitchen-two-sinks-board.jpg', w: 1152, h: 864, alt: 'The materials laid out together: a slab of black speckled granite, white glossy tile with a textured silver band, a cream cabinet front, a gray glass door with a slim metal edge, a steel bar handle and a curved steel tap.' },
    board: [
      { label: 'Gray glass', x: 540, y: 85, w: 430, h: 215 },
      { label: 'Black granite', x: 600, y: 480, w: 400, h: 110 },
      { label: 'Tap', x: 790, y: 350, w: 150, h: 170 },
      { label: 'Tile with a textured band', x: 20, y: 320, w: 480, h: 140 },
      { label: 'Cream fronts', x: 380, y: 560, w: 580, h: 192 },
    ],
    dots: [['#262827', 'Black granite'], ['#ece4d6', 'Cream'], ['#838887', 'Gray glass'], ['#f4f4f3', 'White tile'], ['#a29c94', 'Steel']],
    text: D5({
      s0: 'The original kitchen, drawn from the building plan: one counter with two sinks along the left wall as you walk in, the stove standing alone under the window, the fridge in the corner, and a wide opening to the entrance.',
      s1: 'The challenge was fitting three sinks into a small kitchen without making it feel cramped. We wrapped the counter around the room so each sink gets its own dedicated prep space: the meat and dairy sinks sit across from each other, with the parve sink tucked nearby by the bar. The wall beside the parve sink stays open above the counter and finishes with a two-seat stone bar on the far side, keeping seating out of the way so prep stays clear of traffic. Beneath it, a rolling cart pulls out for challah prep and tucks neatly away. By the window, the range sits beside a second oven, and the entrance wall is partially closed off to anchor the fridge, a tall pantry cabinet, and a microwave that opens toward the counter. The rest remains an open pass-through so groceries move straight in from the doorway. Ceiling-height wall cabinets maximize storage, accented with gray glass lift-up doors on the lower tier.',
      s3: 'The materials: black speckled granite, cream cabinet fronts, gray glass for the lift-up doors, white tile with a textured silver band, and steel handles and taps.',
      sR: 'A photo-realistic rendering, made from the 3D model with the chosen materials, showing the open floor, with the bar and the cart under it on the left and the range on the right.',
      s4: 'The finished kitchen: the left wall, with two of the three sinks and the gray glass doors above them.',
      sP: 'She is almost always right in the middle of things—cooking, baking, and fielding children who run in and out all day across the open floor. Everything has a place, the kids stay close, and there is always room for the next batch of challah. It is a small kitchen, and it works hard for them.',
    }),
  },
  {
    // The owner's newest kitchen, in their current home (built 2022-23). Room, window, pillar, island and tall wall from
    // the building plan of 22 May 2022; the walls before from the demolition plan of the same date. The cabinet widths on
    // the window and back walls, the sinks and the cooktop are read from the finished photos (an earlier plan had the cooktop on the island).
    // Dishwasher, island shelves, stools and back-wall doors measured from the owner's photo with the stools (Dec 23).
    id: 'blue-island', name: 'Kitchen in Kiryat Sefer, Modiin Illit', originalName: 'The original space', pad: 120, marginY: 128, beforeD: 420, sideDimLater: true, dimLeft: true, columns: [[185, 0, 20, 21], [185, 210, 20, 41]],
    people: { src: 'img/kitchen-blue-island-family.jpg', w: 1171, h: 864, alt: 'The finished kitchen with five people cooking and baking at once: one stirs a pot at the cooktop, one works at the back counter, a woman in a headscarf rolls out dough on the island, one decorates cookies on a stool, and one takes a tray of cookies out of the oven.' },
    photo: { src: 'img/kitchen-blue-island-finished.jpg', w: 1171, h: 864, fit: 'contain', alt: 'The finished kitchen: a gray-blue and oak island with a sink, open shelves with baskets and two wooden stools, built around a pillar clad in small gray stones, with white framed cabinets, a cooktop by the window, and a steel fridge between two black ovens.' },
    room: { w: 428, d: 290, h: 240 },
    walls: ['n', { side: 'w', from: -12, to: 290 }, { side: 'e', from: -12, to: 291 },
      // the new bathroom under the stairs, from the building plan (drawing only)
      { rect: [440, 100, 103, 10], only2d: true }, { rect: [532, 100, 11, 180], only2d: true }, { rect: [440, 270, 17, 10], only2d: true }, { rect: [527, 270, 16, 10], only2d: true }],
    wallsBefore: ['n', { side: 'w', from: -12, to: 418 }, { rect: [0, 98, 80, 10] }, { rect: [70, 98, 10, 122] }, { rect: [70, 210, 115, 10] }, { rect: [185, 0, 20, 21] }, { rect: [185, 210, 20, 107] }, { rect: [205, 238, 240, 10] }, { rect: [435, 238, 10, 180] }, { rect: [0, 397, 205, 20] }, { rect: [205, 407, 80, 10] }, { rect: [355, 407, 90, 10] }, { rect: [428, 247, 17, 24] }, { rect: [435, -12, 10, 92] }, { rect: [440, -12, 105, 12] }, { rect: [535, -12, 10, 260] }, { rect: [445, 238, 10, 10] }, { rect: [525, 238, 10, 10] }],
    windows: [{ wall: 'w', from: 0, to: 148, sill: 100, head: 236, split: true }],
    colors: { front: '#f3f3f1', frontStyle: 'shaker', navy: '#5d5f62', counter: '#ecebe8', counterTex: 'veined', vein: '#c4c1bc', vein2: '#dcdad6', counterRough: .2, backsplash: 'stone', handle: '#c9a45c', wood: '#97765a', fridge: '#8b8e8f', toe: '#77746e', floor: '#a39f97', floorTex: 'marble', windowFrame: '#33363a', stool: '#d8d2c7' },
    splash: [{ wall: 'n', from: 0, to: 428, top: 147 }, { wall: 'w', from: 148, to: 290, top: 147 }, { wall: 'w', from: 0, to: 148, top: 99 }],
    before: [
      // rooms and fixtures as the owner described them (Dec 23), on the walls of the demolition plan
      { t: 'label', text: 'BOYS’ ROOM', x: 300, y: 120, size: 10 }, { t: 'label', text: 'LAUNDRY ROOM', x: 128, y: 304, size: 10, maxW: 104 }, { t: 'label', text: 'BATHROOM', x: 254, y: 322, size: 10, maxW: 90 },
      { t: 'sinkround', x: 7, y: 340, w: 46, d: 46 }, { t: 'label', text: 'WATER HEATER', x: 90, y: 363, maxW: 62 },
      { t: 'base', x: 2, y: 272, w: 60, d: 60 }, { t: 'label', text: 'WASHER', x: 32, y: 295, maxW: 50 }, { t: 'label', text: 'DRYER', x: 32, y: 309, maxW: 50 },
      { t: 'base', x: 123, y: 222, w: 60, d: 36 }, { t: 'label', text: 'BASKETS', x: 153, y: 240, maxW: 50 },
      { t: 'tub', x: 358, y: 249, w: 70, d: 157 }, { t: 'toilet', x: 302, y: 249, w: 38, d: 62 },
      { t: 'base', x: 206, y: 249, w: 58, d: 44 }, { t: 'sink', x: 214, y: 255, w: 42, d: 30, r: 12 },
      { t: 'door', x: 355, y: 407, w: 70, d: 1, to: [0, -1], from: [-1, 0] }, // hinged on the bathtub side (owner)
      { t: 'label', text: 'UNDER', x: 491, y: 92, maxW: 80 }, { t: 'label', text: 'THE STAIRS', x: 491, y: 107, maxW: 80 }, { t: 'door', x: 525, y: 238, w: 70, d: 1, to: [0, -1], from: [-1, 0] }, // the boys' room runs in under the stairs; its door is in front of them
    ],
    after: [
      // window wall, from the living room end: marble end panel, narrow unit, wide drawers under the cooktop, drawers, corner
      { t: 'panel', x: 0, y: 287, w: 64, d: 3, h: 90, mat: 'counter', plan: false },
      { t: 'base', x: 0, y: 255, w: 64, d: 32, f: 'e', noTop: true, n: 1, style: 'base' },
      { t: 'base', x: 0, y: 165, w: 64, d: 90, f: 'e', noTop: true, n: 1, style: 'drawers' },
      { t: 'base', x: 0, y: 75, w: 64, d: 90, f: 'e', noTop: true, n: 1, style: 'drawers' },
      { t: 'base', x: 0, y: 0, w: 64, d: 75, f: 'e', noTop: true, noFronts: true },
      { t: 'cook', x: 8, y: 178, w: 49, d: 75, induction: true },
      // back wall: sink, dishwasher, two drawer units, corner
      { t: 'base', x: 64, y: 0, w: 8, d: 64, f: 's', noTop: true, noFronts: true },
      { t: 'base', x: 72, y: 0, w: 47, d: 64, f: 's', noTop: true, n: 1, style: 'door' },
      { t: 'base', x: 119, y: 0, w: 62, d: 64, f: 's', noTop: true, n: 1, style: 'door' },
      { t: 'base', x: 181, y: 0, w: 46, d: 64, f: 's', noTop: true, n: 1, style: 'door' },
      { t: 'base', x: 227, y: 0, w: 60, d: 64, f: 's', noTop: true, noFronts: true },
      { t: 'dw', x: 227, y: 4, w: 60, d: 58, f: 's', at: [257, 49] },
            { t: 'base', x: 287, y: 0, w: 76, d: 64, f: 's', noTop: true, n: 1, style: 'drawers' },
      { t: 'base', x: 363, y: 0, w: 65, d: 64, f: 'w', noTop: true, noFronts: true },
      { t: 'sink', x: 121, y: 14, w: 57, d: 42, r: 10, tapAt: [174, 9], tapMat: 'gunmetal' },
      { t: 'block', x: 185, y: 0, w: 20, d: 21, plan: false },
      { t: 'counter', x: 0, y: 0, w: 428, d: 290, only2d: true, pts: [[0, 0], [428, 0], [428, 64], [64, 64], [64, 290], [0, 290], [0, 0]] },
      { t: 'slab', plan: false, pts: [[0, 0], [428, 0], [428, 64], [366, 64], [366, 66], [66, 66], [66, 290], [0, 290]] },
      { t: 'label', text: 'DRAWERS', x: 32, y: 120, maxW: 56 }, { t: 'label', text: 'DRAWERS', x: 328, y: 48, maxW: 56 },
      // wall cabinets: an open oak unit, then two rows of lift-up doors
      { t: 'upper', x: 60, y: 0, w: 244, d: 35, only2d: true }, { t: 'upper', x: 60, y: 0, w: 22, d: 35, f: 's', mat: 'open', z0: 147, z1: 230, plan: false },
      { t: 'shelf', x: 61, y: 2, w: 20, d: 28, z: 173, plan: false }, { t: 'shelf', x: 61, y: 2, w: 20, d: 28, z: 201, plan: false },
      { t: 'upper', x: 82, y: 0, w: 222, d: 35, f: 's', n: 2, z0: 147, z1: 188, plan: false },
      { t: 'upper', x: 82, y: 0, w: 222, d: 35, f: 's', n: 2, z0: 188, z1: 230, plan: false },
      { t: 'hood', x: 60, y: 0, w: 244, d: 35, z0: 230, z1: 240, plan: false },
      // tall wall: the corner with a covered counter space, oven, fridge, oven
      { t: 'hood', x: 368, y: 60, w: 60, d: 4, z0: 90, z1: 230, plan: false },
      { t: 'upper', x: 368, y: 0, w: 60, d: 60, f: 'w', mat: 'open', flush: true, n: 1, z0: 147, z1: 182, plan: false },
      { t: 'seam', pts: [[368, 0], [368, 64]], dash: true }, { t: 'label', text: 'SHELF', x: 398, y: 32, maxW: 52 }, // the open shelf over the counter
      { t: 'upper', x: 368, y: 0, w: 60, d: 60, f: 'w', n: 1, z0: 182, z1: 230, plan: false },
      { t: 'ovens', x: 368, y: 64, w: 60, d: 61, f: 'w', count: 1, zOvens: 76, split: 184, h: 230, label: 'OVEN', built: true },
      { t: 'fridge', x: 356, y: 126, w: 70, d: 92, f: 'w', h: 182, cap: false, doors4: true, plan: false }, { t: 'fridge', x: 356, y: 125, w: 72, d: 94, only2d: true },
      { t: 'upper', x: 368, y: 125, w: 60, d: 94, f: 'w', n: 1, z0: 186, z1: 230 },
      { t: 'ovens', x: 368, y: 219, w: 60, d: 60, f: 'w', count: 1, zOvens: 76, split: 184, h: 230, label: 'OVEN', built: true },
      { t: 'panel', x: 366, y: 279, w: 62, d: 11, h: 230, mat: 'white', plan: false }, { t: 'tall', x: 368, y: 279, w: 60, d: 11, only2d: true },
      { t: 'hood', x: 366, y: 0, w: 62, d: 290, z0: 230, z1: 240, plan: false },
      // island around the pillar: navy units with the sink on the fridge side, oak at the back
      { t: 'base', x: 210, y: 168, w: 54, d: 64, f: 'e', noTop: true, n: 1, style: 'drawers', mat: 'navy', plan: false },
      { t: 'base', x: 210, y: 232, w: 54, d: 62, f: 'e', noTop: true, n: 1, style: 'door', mat: 'navy', plan: false },
      { t: 'base', x: 174, y: 168, w: 36, d: 88, f: 'w', noTop: true, noHandle: true, n: 2, style: 'door', mat: 'navy', plan: false },
      { t: 'upper', x: 174, y: 256, w: 37, d: 38, f: 'w', mat: 'open', flush: true, z0: 10, z1: 86, plan: false },
      { t: 'shelf', x: 176, y: 257, w: 34, d: 36, z: 34, plan: false }, { t: 'shelf', x: 176, y: 257, w: 34, d: 36, z: 59, plan: false },
      { t: 'panel', x: 180, y: 256, w: 31, d: 32, h: 10, mat: 'toe', plan: false },
      { t: 'counter', x: 169, y: 164, w: 100, d: 150 },
      { t: 'under', x: 174, y: 168, w: 90, d: 126 },
      { t: 'pillar', x: 181, y: 206, w: 28, d: 49, chip: true, z0: 88 },
      { t: 'sink', x: 217, y: 236, w: 42, d: 52, r: 10, tapAt: [213.5, 250], tapMat: 'gunmetal' },
      { t: 'toilet', x: 463, y: 110, w: 45, d: 62, only2d: true }, { t: 'door', x: 527, y: 270, w: 70, d: 1, to: [0, -1], from: [-1, 0], only2d: true }, { t: 'label', text: 'BATHROOM', x: 486, y: 186, maxW: 78 },
      { t: 'label', text: 'DRAWERS', x: 238, y: 200, maxW: 50 }, { t: 'label', text: 'SHELVES', x: 192, y: 275, maxW: 32 },
      // model only: charcoal island and different stools on purpose, so it doesn't look drawn from the photo (owner)
      { t: 'stool', x: 175, y: 297, w: 40, d: 40, h: 62, lowBack: true, tuck: true }, { t: 'stool', x: 223, y: 297, w: 40, d: 40, h: 62, lowBack: true, tuck: true },
    ],
    eye: { pos: [120, 610, 172], look: [222, 120, 96], fov: 44 },
    render: { src: 'img/kitchen-blue-island-render.jpg', w: 1800, h: 1107, alt: 'A photo-realistic rendering of the design: an island with gray-blue doors, oak shelves and a white veined counter, built around a pillar clad in gray stone, with a sink and two cream stools, white framed cabinets with brass handles, a cooktop by the window, and a steel fridge between two black ovens.' },
    boardImage: { src: 'img/kitchen-blue-island-board.jpg', w: 1152, h: 864, alt: 'Materials board: white stone with soft gray veins, small split-face gray stone, oak, a gray-blue framed door, a white framed door with a brass handle, a gray floor tile, a dark metal faucet and a charcoal window frame.' },
    dots: [['#515a63', 'Gray-blue'], ['#97765a', 'Oak'], ['#f3f3f1', 'White'], ['#ecebe8', 'Pale veined stone'], ['#98958e', 'Gray stone pillar'], ['#c9a45c', 'Brass'], ['#a39f97', 'Gray floor tile']],
    text: D5({
      s0: 'The original space: before the renovation, this held a bathroom, a laundry room with the water heater, and the boys’ room, which ran in under the stairs. The walls between them came down. One concrete pillar in the middle had to stay.',
      s1: 'The layout keeps dairy and meat completely separate, around a pillar that had to stay. The island is for dairy, with its own sink and drawers on the side facing the fridge, cabinets and open shelves on the side facing the cooktop, and two stools at the end. The counter that wraps around it is for meat, with the cooktop by the window, deep drawers underneath, and a second sink and the dishwasher on the back wall. The fridge stands between two oven towers, one for dairy and one for meat. The new bathroom sits behind that wall, under the stairs. The kitchen opens to the living room along its whole front.',
      s3: 'The materials: gray-blue framed doors and oak for the island, white framed doors with brass handles for the rest, pale stone with gray veins for the counters and the backsplash, small split-face stones on the pillar, and large gray floor tiles.',
      sR: 'A photo-realistic rendering, made from the 3D model with the chosen materials, showing the island built around the pillar, with the cooktop by the window and the fridge between the two ovens.',
      s4: 'The finished kitchen, seen from the living room side.',
      sP: 'Teenagers crowd into this kitchen alongside their mother, trading jokes, sharing recipes, and bringing big appetites. Separate zones give everyone room to work side by side without bumping elbows. The island and right oven hold dairy, while the wraparound counter and left oven stay meat, keeping busy afternoons foolproof.',
    }),
  },
  {
    // The owner's own home. Measured from their 2015 drawings: "Svei Current" (the floor as it was), the building plan of
    // 16 Apr 2015 (terrace enclosed, 230 x 440) and the May 2015 3D pictures; checked against the finished photos.
    // There was no kitchen here before: it was the dining area, with a strip of roof terrace behind its outer wall. The
    // pillar is the corner of that wall. North on the site = the window wall. x < 0 is the living room.
    id: 'stone-pillar', name: 'Kitchen in Kiryat Sefer, Modiin Illit', originalName: 'The original space', pad: 72,
    people: { src: 'img/kitchen-stone-pillar-family.jpg', w: 1376, h: 768, alt: 'The finished kitchen at lunchtime: a smiling woman with a baby on her hip sets a plate on the counter, and three red-haired children eat on the seats across from her.' },
    photo: { src: 'img/kitchen-stone-pillar-finished.jpg', w: 1376, h: 768, fit: 'contain', alt: 'The finished kitchen: a dark stone peninsula with a sink, white bar stools, a stone-clad pillar and white cabinets under a charcoal-framed window.' },
    room: { w: 230, d: 440, h: 260 },
    walls: [{ side: 'n', from: -25, to: 242 }, 'e', { rect: [-25, 0, 25, 100] }, { rect: [-70, 75, 45, 25] }, { rect: [-330, 75, 260, 25], plan: false }, { rect: [130, 440, 112, 12] }, { rect: [0, 440, 130, 12], gap: [95, 260] }],
    wallsBefore: [{ rect: [-70, 75, 45, 25] }, { rect: [-25, 75, 25, 124] }, { rect: [-25, 174, 267, 25], win: [46, 169] }, { rect: [230, 199, 12, 253] }, { rect: [230, 0, 12, 174], gap: [100, 260] }, { rect: [-70, -12, 312, 12], gap: [100, 260] }, { rect: [0, 440, 230, 6], gap: [95, 260] }],
    windows: [{ wall: 'n', from: 58, to: 162, sill: 100, head: 241, split: true }],
    colors: { front: '#f4f4f3', counter: '#4b4d50', counterTex: 'veined', vein: '#9b9c9e', vein2: '#2f3033', upperGlass: '#a9adb2', upper2: '#f4f4f3', windowFrame: '#3b3d40', floor: '#5a4030', floorTex: 'wood', stool: '#f3f1ea', stoolLeg: '#c3c6c8', handle: '#a3a5a6', backsplash: '#f2f2f0', pendant: '#b9bbbc' },
    splash: [{ wall: 'n', from: 0, to: 58, top: 140 }, { wall: 'n', from: 58, to: 162, top: 97 }, { wall: 'n', from: 162, to: 230, top: 140 }, { wall: 'e', from: 0, to: 182, top: 134 }],
    before: [
      { t: 'terrace', x: 0, y: 0, w: 230, d: 174, label: 'ROOF TERRACE' },
      { t: 'table', x: 0, y: 272, w: 186, d: 101, label: 'DINING TABLE' },
      ...[24, 73, 122].flatMap((x) => [{ t: 'chair', x, y: 236, w: 40, d: 32 }, { t: 'chair', x, y: 377, w: 40, d: 32 }]),
      { t: 'chair', x: -36, y: 302, w: 32, d: 40 }, { t: 'chair', x: 190, y: 302, w: 32, d: 40 },
    ],
    after: [
      // peninsula, on the line of the old wall: two drawer units, the pillar, the dishwasher, a narrow open shelf unit, the sink, white panel at the end and behind
      { t: 'base', x: 0, y: 60, w: 68, d: 40, f: 'e', noTop: true, n: 1, style: 'drawers' }, { t: 'base', x: -6, y: 100, w: 74, d: 60, f: 'e', noTop: true, n: 1, style: 'drawers' },
      { t: 'base', x: -6, y: 160, w: 74, d: 30, f: 'e', noTop: true, n: 1, style: 'door' }, { t: 'base', x: -6, y: 190, w: 74, d: 60, f: 'e', noTop: true, noFronts: true },
      { t: 'dw', x: 8, y: 190, w: 60, d: 60, f: 'e' },
      { t: 'label', text: 'DRAWERS', x: 34, y: 80, maxW: 60 }, { t: 'label', text: 'DRAWERS', x: 33, y: 127, maxW: 44 }, { t: 'label', text: 'DRAWERS', x: 118, y: 52, maxW: 60 }, { t: 'label', text: 'GARBAGE', x: 200, y: 151.5, maxW: 55, bg: true },
      { t: 'upper', x: 8, y: 250, w: 58, d: 22, f: 'e', mat: 'open', shell: 'white', z0: 8, z1: 86, plan: false },
      { t: 'base', x: -6, y: 250, w: 74, d: 95, plan: true, f: 'e', noTop: true, n: 1, style: 'door', only2d: true },
      { t: 'base', x: -6, y: 272, w: 74, d: 71, f: 'e', noTop: true, n: 1, style: 'door', plan: false },
      { t: 'panel', x: -9.5, y: 100, w: 3.5, d: 245, h: 86, mat: 'white', plan: false }, { t: 'panel', x: -9.5, y: 343, w: 77.5, d: 2, h: 86, mat: 'white', plan: false },
      { t: 'counter', x: -38, y: 60, w: 106, d: 287, only2d: true, pts: [[0, 0], [230, 0], [230, 182], [170, 182], [170, 60], [68, 60], [68, 347], [-38, 347], [-38, 100], [0, 100], [0, 0]] }, { t: 'seam', pts: [[170, 121], [230, 121]] },
      { t: 'seam', dash: true, pts: [[-8, 100], [-8, 347]] }, // the back of the deep cabinets, in line with the pillar
      { t: 'pillar', x: -8.6, y: 160, w: 55, d: 28 },
      { t: 'cook', x: 7, y: 99, w: 52, d: 56, rows: [.21, .79] },
      { t: 'sink', x: 13, y: 275, w: 48, d: 60, r: 12, tapAt: [13, 274] },
      // window wall: a three-drawer unit with the two-burner hob above it
      { t: 'base', x: 0, y: 0, w: 68, d: 60, f: 's', noTop: true, noFronts: true },
      { t: 'base', x: 68, y: 0, w: 102, d: 60, f: 's', noTop: true, n: 1, style: 'drawers' },
      { t: 'cook', x: 92, y: 14, w: 52, d: 30, burners: 2 },
      // long wall: corner, sink 61, garbage 61, tall 50, oven 60, tall 50, fridge 90
      { t: 'base', x: 170, y: 0, w: 60, d: 60, f: 'w', noTop: true, noFronts: true },
      { t: 'base', x: 170, y: 60, w: 60, d: 61, f: 'w', noTop: true, n: 2, style: 'door' },
      { t: 'base', x: 170, y: 121, w: 60, d: 61, f: 'w', noTop: true, n: 1, style: 'door' },
      { t: 'sink', x: 175, y: 68, w: 45, d: 45, r: 12, tap: 'e' },
      { t: 'tall', x: 170, y: 182, w: 60, d: 50, f: 'w', h: 230, label: 'PANTRY' },
      { t: 'ovens', x: 170, y: 232, w: 60, d: 60, f: 'w', count: 1, zOvens: 70, split: 182, h: 230, label: 'OVEN', built: true },
      { t: 'tall', x: 170, y: 292, w: 60, d: 50, f: 'w', h: 230, label: 'UTILITY' },
      { t: 'fridge', x: 160, y: 345, w: 68, d: 88, f: 'w', h: 180, white: true, cap: false, built: true, at: [200, 389] },
      { t: 'upper', x: 170, y: 342, w: 60, d: 94, f: 'w', z0: 184, z1: 230, n: 2 },
      { t: 'upper', x: 195, y: 0, w: 35, d: 182, f: 'w', mat: 'glass', z0: 134, z1: 182, n: 2, light: true },
      { t: 'upper', x: 195, y: 0, w: 35, d: 182, f: 'w', mat: 'upper2', z0: 182, z1: 230, n: 3, plan: false },
      // gypsum above the cabinets, up to the ceiling
      { t: 'hood', x: 168, y: 180, w: 62, d: 260, z0: 230, z1: 260, plan: false }, { t: 'hood', x: 193, y: 0, w: 37, d: 182, z0: 230, z1: 260, plan: false },
      { t: 'slab', plan: false, pts: [[0, 0], [230, 0], [230, 182], [168, 182], [168, 62], [68, 62], [68, 347], [-38, 347], [-38, 100], [0, 100]] },
      ...[110, 171, 232, 293].map((y) => ({ t: 'chair', tuck: true, x: -52, y, w: 40, d: 40, back: 'w', h: 62, bh: 34 })),
      { t: 'shelf', x: -18, y: 100, w: 28, d: 61, z: 150, plan: false }, { t: 'shelf', x: -18, y: 100, w: 28, d: 61, z: 185, plan: false },
      ...[173, 142, 111].flatMap((z) => [-84, -120, -156].map((x) => ({ t: 'frame', x, y: 100, w: 25, h: 19, z, plan: false }))),
      { t: 'pendant', x: 14, y: 245, z: 164, r: 17, plan: false },
      { t: 'pendant', x: 14, y: 308, z: 164, r: 17, plan: false },
    ],
    eye: { pos: [-235, 425, 152], look: [92, 158, 90], fov: 45 },
    render: { src: 'img/kitchen-stone-pillar-living-view.jpg', w: 1800, h: 936, alt: 'A photo-realistic rendering of the design, seen from the living room: a dark stone peninsula with four white seats and a sink, a stone-clad pillar rising from the counter, two metal dome lamps, a charcoal window behind the pillar, and white cabinets with a built-in oven and a fridge along the far wall.' },
    boardImage: { src: 'img/kitchen-stone-pillar-board.jpg', w: 1152, h: 864, alt: 'The materials laid out together: a slab of dark gray-brown stone with fine pale veins, rough travertine bricks, a flat white cabinet front, gray glass, a charcoal window frame corner, dark wood-look floor tile, a steel bar handle and a steel pull-out tap.' },
    board: [
      { label: 'Stone-clad pillar', x: 505, y: 150, w: 240, h: 390 },
      { label: 'Dark stone', x: 200, y: 600, w: 380, h: 168 },
      { label: 'Charcoal window frame', x: 820, y: 45, w: 305, h: 405 },
      { label: 'Sink and tap', x: 560, y: 410, w: 460, h: 290 },
      { label: 'Gray glass', x: 1200, y: 150, w: 170, h: 210 },
    ],
    dots: [['#57504a', 'Dark stone'], ['#d0aa7c', 'Travertine'], ['#f4f4f3', 'White'], ['#8b9496', 'Gray glass'], ['#5d4635', 'Wood-look floor'], ['#3b3d40', 'Charcoal frame']],
    text: D5({
      s0: 'There wasn’t a kitchen here to begin with. This was the dining area, with a table for eight, and behind its outer wall was an open strip of the roof terrace. The old kitchen stood in another part of the same floor.',
      s1: 'We enclosed the strip of terrace, moved the kitchen into the longer room, and opened its wall to the living room. The corner of the old wall holds up the building, so it stayed as a pillar and the peninsula was planned around it: a cooktop, the dishwasher and a sink on one side, four seats on the other. A second sink, the garbage, a pantry, the oven, a utility cabinet and the fridge run along the long wall, with a small cooktop under the new window. The cabinets from the old kitchen were reused.',
      s3: 'The materials: dark stone with fine pale veins for the counters, travertine bricks for the pillar, flat white cabinet fronts, gray glass for the lift-up doors, dark wood-look floor tile, a charcoal window frame, and steel handles and taps.',
      sR: 'A photo-realistic rendering, made from the 3D model with the chosen materials, showing the peninsula built around the pillar, with the long wall of cabinets on the right.',
      s4: 'The finished kitchen, seen from the peninsula sink.',
      sP: 'Five years in, her old kitchen still wasn’t the one she had asked for—she had known exactly what she wanted, but her vision hadn’t been heard, leaving two sinks pressed side by side and almost nowhere to chop. Spending time there quietly made her sad, leaving her eager to get out as fast as she came in. Even though we relocated the kitchen entirely, the modular cabinets were in great shape, so we moved them over and added to them. Now the sinks sit far apart, drawers hold everything within reach, and she gladly lingers at lunch surrounded by her children, savoring the time together.',
    }),
  },
];
