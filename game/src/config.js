// Tidewater Vale — world constants, landmarks, road graph and quest data.
// One valley, five biomes: the Saffron Coast, Whisperwood forest, the green
// heartland, the Embermesa desert and the Frostcap snowfield, joined by
// roads a courier can follow on foot, by sun-cart or by sail skiff.

export const WORLD = { width: 3840, height: 2560 };
export const VIEW = { width: 1280, height: 720 };
export const STEP = 1 / 60;
export const START = { x: 1560, y: 1470 };
export const DAY_LENGTH = 480; // seconds of play per full day/night cycle

export const LANDMARKS = [
  { id: 'bramblewick', name: 'Bramblewick Village', x: 1560, y: 1420, icon: 'village', blurb: 'Lantern-keepers, orchards and the old courier post.' },
  { id: 'port', name: 'Port Saffron', x: 760, y: 1820, icon: 'harbor', blurb: 'Fishing boats, spice crates and gulls with opinions.' },
  { id: 'lighthouse', name: 'Gullspire Lighthouse', x: 500, y: 680, icon: 'lighthouse', blurb: 'Its lamp guides every skiff home through the mist.' },
  { id: 'shrine', name: 'Whisperwood Shrine', x: 1180, y: 560, icon: 'shrine', blurb: 'Stone lanterns hum when the wind is right.' },
  { id: 'mill', name: 'Pinwheel Mill', x: 2240, y: 2020, icon: 'mill', blurb: 'Grinds wheat and, on windy days, clouds.' },
  { id: 'lake', name: 'Mirrormere', x: 2450, y: 1050, icon: 'lake', blurb: 'A lake so still the sky falls in twice.' },
  { id: 'observatory', name: 'Frostcap Observatory', x: 3020, y: 430, icon: 'observatory', blurb: 'Above the snowline, watching for falling stars.' },
  { id: 'ruins', name: 'Embermesa Ruins', x: 3260, y: 1720, icon: 'ruins', blurb: 'Red stone arches of the first lantern-keepers.' },
  { id: 'chapel', name: 'Sunken Bell Chapel', x: 1050, y: 2260, icon: 'chapel', blurb: 'Its bell rings under the tide, twice a day.' },
  { id: 'bridge', name: 'Stonebridge Crossing', x: 2300, y: 1500, icon: 'bridge', blurb: 'The only dry way east across the outflow.' },
];

export function landmarkById(id) {
  return LANDMARKS.find((l) => l.id === id) || null;
}

// Road graph: nodes are junctions and destinations, edges are dirt roads.
// The route finder (world.js) runs Dijkstra over this graph, so the golden
// route line on the map and minimap follows real roads, bridges included.
export const ROAD_NODES = [
  { x: 1560, y: 1420 }, { x: 1180, y: 1500 }, { x: 760, y: 1820 },
  { x: 640, y: 1280 }, { x: 510, y: 720 }, { x: 1180, y: 600 },
  { x: 1560, y: 900 }, { x: 2080, y: 1360 }, { x: 2520, y: 1560 },
  { x: 2240, y: 2020 }, { x: 1850, y: 2080 }, { x: 1050, y: 2260 },
  { x: 2780, y: 840 }, { x: 3020, y: 470 }, { x: 2940, y: 1520 },
  { x: 3260, y: 1720 }, { x: 2160, y: 1080 }, { x: 900, y: 950 },
  { x: 2450, y: 740 }, { x: 2860, y: 2080 },
];
export const ROAD_EDGES = [
  [0, 1], [1, 2], [1, 17], [17, 3], [3, 4], [17, 5], [5, 6], [6, 0],
  [6, 16], [0, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 2], [10, 0],
  [8, 14], [14, 15], [8, 12], [12, 13], [6, 18], [18, 12], [16, 18],
  [9, 19], [19, 15], [2, 3], [7, 16],
];

// River outflow and lake: water the skiff can sail and feet can wade.
export const RIVER = [
  { x: 2620, y: -40 }, { x: 2540, y: 420 }, { x: 2480, y: 760 },
  { x: 2450, y: 1050 }, { x: 2340, y: 1380 }, { x: 2220, y: 1700 },
  { x: 2040, y: 2080 }, { x: 1920, y: 2600 },
];
export const LAKE = { x: 2450, y: 1050, rx: 300, ry: 205 };

// The quest chain: eight courier tasks. Each one lights a lantern; with the
// village lantern already burning, nine flames carry the vale through winter.
// Stage kinds: talk (reach an NPC and press E), reach (arrive at a place),
// gather (collect N of an item kind anywhere in the world).
export const QUESTS = [
  {
    id: 'elder', title: 'The Courier’s Satchel', reward: 20,
    brief: 'Elder Marigold is waiting by the Bramblewick lantern post.',
    stages: [{ kind: 'talk', npc: 'marigold', label: 'Speak with Elder Marigold in Bramblewick' }],
    done: '“The nine lanterns are going dark, courier. Carry the flame road by road.”',
  },
  {
    id: 'seeds', title: 'Seed Satchel for Port Saffron', reward: 45,
    brief: 'Take the spring seed satchel west to Harbormaster Bram. The sun-cart by the post is charged.',
    stages: [{ kind: 'talk', npc: 'bram', label: 'Deliver the seed satchel to Bram at Port Saffron' }],
    done: 'Bram stamps your ledger. “Roads or sails, you always arrive.”',
  },
  {
    id: 'pearls', title: 'Tide Pearls for the Lamp Oil', reward: 60,
    brief: 'Gather three tide pearls along the Saffron Coast, then bring them back to Bram.',
    stages: [
      { kind: 'gather', item: 'pearl', count: 3, label: 'Gather tide pearls on the coast' },
      { kind: 'talk', npc: 'bram', label: 'Return the tide pearls to Bram' },
    ],
    done: 'The pearls dissolve into lamp oil that burns blue and steady.',
  },
  {
    id: 'lighthouse', title: 'Light Gullspire', reward: 80,
    brief: 'Carry the blue lamp oil north up the coast road and light Gullspire Lighthouse.',
    stages: [{ kind: 'reach', landmark: 'lighthouse', radius: 90, label: 'Light the lamp at Gullspire Lighthouse' }],
    done: 'Gullspire sweeps the coast. Every skiff in the vale can see home.',
  },
  {
    id: 'lens', title: 'A Lens for the Whisperwood', reward: 90,
    brief: 'The shrine lantern needs its crystal lens, kept at the Pinwheel Mill. Fetch it, then climb to the shrine.',
    stages: [
      { kind: 'talk', npc: 'wren', label: 'Collect the crystal lens from Wren at Pinwheel Mill' },
      { kind: 'reach', landmark: 'shrine', radius: 90, label: 'Set the lens in the Whisperwood Shrine lantern' },
    ],
    done: 'The shrine lanterns hum in harmony. The forest exhales.',
  },
  {
    id: 'shards', title: 'Sky Shards over Mirrormere', reward: 110,
    brief: 'Falling stars left sky shards scattered over the vale. Gather four, wherever you find them.',
    stages: [{ kind: 'gather', item: 'shard', count: 4, label: 'Gather sky shards across the vale' }],
    done: 'The shards chime like distant bells. Sella will want these.',
  },
  {
    id: 'observatory', title: 'Star Chart to Frostcap', reward: 140,
    brief: 'Climb the snow road east of Mirrormere and deliver the shards and star chart to Astronomer Sella.',
    stages: [{ kind: 'talk', npc: 'sella', label: 'Deliver the sky shards to Sella at Frostcap Observatory' }],
    done: 'Sella plots the last lantern’s star. “One flame left, courier: the Embermesa.”',
  },
  {
    id: 'final', title: 'The Ninth Lantern', reward: 200,
    brief: 'Cross the Stonebridge, brave the Embermesa desert and light the ninth lantern in the ruins.',
    stages: [{ kind: 'reach', landmark: 'ruins', radius: 100, label: 'Light the ninth lantern at the Embermesa Ruins' }],
    done: 'Nine lanterns burn from coast to snowcap. The vale is lit for winter.',
  },
];

export const NPC_DEFS = [
  { id: 'marigold', name: 'Elder Marigold', role: 'Lantern-keeper', x: 1490, y: 1380, coat: '#8e4a8b', hat: '#f2c14e',
    lines: ['Mind the puddles on the coast road, dear.', 'A lantern lit is a promise kept.', 'The cartwright Juno keeps the sun-cart charged.'] },
  { id: 'juno', name: 'Juno', role: 'Cartwright', x: 1660, y: 1490, coat: '#c95d3a', hat: '#5a3a26',
    lines: ['Press E to climb into the sun-cart. Shift is the boost.', 'Charge drains as you drive; park by a lantern post to refill.', 'Roads are faster than grass. Usually.'] },
  { id: 'bram', name: 'Bram', role: 'Harbormaster', x: 800, y: 1760, coat: '#2e5f7a', hat: '#e8e3d3',
    lines: ['Tide pearls wash up after every storm.', 'The skiff at the dock is yours. Mind the wind arrow.', 'Port Saffron: best chowder this side of the snow.'] },
  { id: 'pip', name: 'Pip', role: 'Fisher', x: 660, y: 1900, coat: '#3f7d5a', hat: '#d9a441',
    lines: ['Saw a sky shard sparkle by the chapel once.', 'Gulls stole my sandwich. Again.', 'Swim if you must, but the skiff is quicker.'] },
  { id: 'wren', name: 'Wren', role: 'Miller', x: 2190, y: 1970, coat: '#7a5aa0', hat: '#efe6d0',
    lines: ['The mill sails turn even when I sleep. Especially then.', 'Wheat, wind and patience: that is the recipe.', 'Careful crossing the outflow — use the Stonebridge.'] },
  { id: 'mira', name: 'Mira', role: 'Shrine keeper', x: 1230, y: 620, coat: '#4a7d8c', hat: '#f4ead5',
    lines: ['The shrine lanterns sing to the wind.', 'Deer come at dawn. Walk softly.', 'Every road in the vale ends at a lantern.'] },
  { id: 'sella', name: 'Sella', role: 'Astronomer', x: 2970, y: 520, coat: '#3a4a8c', hat: '#cfd8ff',
    lines: ['Frostcap sees every falling star first.', 'Sky shards hum in a key only telescopes hear.', 'Snow slows feet and wheels alike. Dress warm, courier.'] },
  { id: 'tam', name: 'Old Tam', role: 'Ruins keeper', x: 3190, y: 1790, coat: '#a05a2c', hat: '#e0cfa8',
    lines: ['The Embermesa remembers the first flame.', 'Cacti bloom after rain. Rare, but worth it.', 'Nine lanterns, and winter cannot find us.'] },
  { id: 'noor', name: 'Noor', role: 'Bell ringer', x: 1010, y: 2210, coat: '#b03a5a', hat: '#f2e3c9',
    lines: ['The sunken bell rings when the tide turns.', 'I ring the dry one. Safer.', 'Pearls hide in the wet sand south of here.'] },
  { id: 'fen', name: 'Fen', role: 'Ferryman', x: 2120, y: 1030, coat: '#54683a', hat: '#c9b458',
    lines: ['Mirrormere is calm enough to sail at dawn.', 'The lake skiff is tied at the west dock.', 'Route line too straight? The roads know better.'] },
];

export const VEHICLE_DEFS = [
  { id: 'cart1', kind: 'cart', name: 'Sun-Cart', x: 1640, y: 1540, angle: 2.85, paint: '#d98a2b' },
  { id: 'cart2', kind: 'cart', name: 'Harbor Cart', x: 860, y: 1890, angle: 2.6, paint: '#3f7d8c' },
  { id: 'skiff1', kind: 'skiff', name: 'Sail Skiff', x: 348, y: 1880, angle: -1.2, paint: '#8c5a2b' },
  { id: 'skiff2', kind: 'skiff', name: 'Lake Skiff', x: 2226, y: 1080, angle: 0.2, paint: '#5a7d4a' },
];
